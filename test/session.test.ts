import { describe, expect, it, vi } from "vitest";
vi.mock("expo-secure-store", () => ({}));
import { Sessions } from "../src/session";

function store(start: unknown = null) {
  let v: string | null = start === null ? null : JSON.stringify(start);
  return { get: async () => v, set: async (x: string) => { v = x; }, remove: async () => { v = null; }, now: () => (v ? JSON.parse(v) : null) };
}
const nofetch = async () => { throw new Error("no call expected"); };

describe("who is learning", () => {
  it("asks when nothing is kept", async () => {
    expect(await new Sessions(store(), nofetch).resume()).toBeNull();
  });
  it("resumes a member by this app's own token", async () => {
    const s = await new Sessions(store({ site: "http://site", name: "chris", avatar: null, tokens: { callow: "eua_c" } }), nofetch).resume();
    expect(s).toMatchObject({ who: "@chris", kind: "member" });
  });
  it("does not resume on another app's token: that is asked first", async () => {
    expect(await new Sessions(store({ site: "http://site", name: "chris", avatar: null, tokens: { daebook: "eua_d" } }), nofetch).resume()).toBeNull();
  });
  it("keeps a new visitor beside the sign-in, and reuses it", async () => {
    const st = store();
    const fetch = vi.fn(async () => ({ status: 201, json: async () => ({ handle: "quiet-fern", token: "v9" }) }));
    const s = new Sessions(st, fetch);
    expect(await s.visit("http://site")).toMatchObject({ who: "@quiet-fern", kind: "visitor" });
    expect(st.now().visitor.token).toBe("v9");
    await s.visit("http://site");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(await s.resume()).toMatchObject({ who: "@quiet-fern", kind: "visitor" });
  });
});
