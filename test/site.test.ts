import { describe, expect, it } from "vitest";
import { becomeVisitor, floorRead, nextLesson, Refused, Site, type View } from "../src/site";

type Call = { url: string; method: string; headers: Record<string, string>; body?: string };
function fake(status: number, body: unknown) {
  const calls: Call[] = [];
  const fetch = async (url: string, init: { method: string; headers: Record<string, string>; body?: string }) => {
    calls.push({ url, ...init });
    return { status, json: async () => body };
  };
  return { calls, fetch };
}

const view: View = {
  course: { title: "T", school: "CALLOW SCHOOL", teacher: { id: 255, name: "PERIHELION" }, pass_mark: 80, floors: [
    { floor: "1", subject: "S", title: "A", topics: [{ n: "1.1", topic: "x", title: "x" }, { n: "1.2", topic: "y", title: "y" }] },
    { floor: "2", subject: "S", title: "B", topics: [{ n: "2.1", topic: "z", title: "z" }] },
  ] },
  enrolled: true, read: ["1.1"],
};

describe("the site, the only door", () => {
  it("sends a member's token as a bearer", async () => {
    const f = fake(200, view);
    await new Site("http://site/", { kind: "member", token: "eua_1" }, f.fetch).view();
    expect(f.calls[0].url).toBe("http://site/api/school");
    expect(f.calls[0].headers.authorization).toBe("Bearer eua_1");
  });
  it("sends a visitor's token in DAEBOOK's header, and asks in a POST what to do", async () => {
    const f = fake(200, view);
    await new Site("http://site", { kind: "visitor", token: "v1" }, f.fetch).read("1.2");
    expect(f.calls[0].headers["x-daebook-visitor"]).toBe("v1");
    expect(f.calls[0].headers.authorization).toBeUndefined();
    expect(JSON.parse(f.calls[0].body!)).toEqual({ do: "read", lesson: "1.2" });
  });
  it("throws the site's own words when it refuses", async () => {
    const f = fake(429, { error: "Sit again tomorrow." });
    const e = await new Site("http://site", { kind: "member", token: "t" }, f.fetch).sit().catch((x) => x);
    expect(e).toBeInstanceOf(Refused);
    expect(e.message).toBe("Sit again tomorrow.");
    expect(e.status).toBe(429);
  });
  it("makes a visitor the way DAEBOOK does", async () => {
    const f = fake(201, { handle: "quiet-fern", token: "v9" });
    expect(await becomeVisitor("http://site/", f.fetch)).toEqual({ handle: "quiet-fern", token: "v9", avatar: null });
    expect(f.calls[0].url).toBe("http://site/api/daebook/visitor");
  });
  it("knows the next lesson and how much of a floor is read", () => {
    expect(nextLesson(view)).toBe("1.2");
    expect(nextLesson({ ...view, read: ["1.1", "1.2", "2.1"] })).toBeNull();
    expect(floorRead(view, "1")).toEqual({ read: 1, of: 2 });
    expect(floorRead(view, "9")).toEqual({ read: 0, of: 0 });
  });
  it("points PRIVACY at the site's own page", () => {
    expect(new Site("http://site/", { kind: "visitor", token: "v1" }, async () => { throw new Error("no call"); }).privacyUrl()).toBe("http://site/privacy");
  });
});
