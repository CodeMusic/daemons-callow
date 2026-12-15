// The house's site, the only door (DAEMONS apps plan: "the site is the only door"): CALLOW SCHOOL talks to /api/school on
// it and nothing else, as a member (the one sign-in's token, daemons-kit) or as a visitor (DAEBOOK's visitor token: card C,
// the house course is open to both). Handed a fetch, so the tests run without a phone.
import type { Fetch } from "@daemons/kit/signin";

export type Learner = { kind: "member"; token: string } | { kind: "visitor"; token: string };
export type Outline = { floor: string; subject: string; title: string; topics: { n: string; topic: string; title: string }[] }[];
export type Certificate = { number: string; learner: string; course: string; mark: number; letter: string; teacher: string; day: string };
export type View = {
  course: { title: string; school: string; teacher: { id: number; name: string }; pass_mark: number; floors: Outline };
  enrolled: boolean; read?: string[];
  quiz?: { open: boolean; sittings: { id: string; mark: number | null }[] };
  exam?: { open: boolean; best: { mark: number; letter: string; passed: boolean } | null; sittings: number; next: string | null };
  certificate?: Certificate | null;
  /** every certificate held, the house course's and a member's own courses' (stage 4) */
  certificates?: Certificate[];
};
export type Lesson = { floor: string; subject: string; placard: string; objectives: string[]; intro: string | null; n: string; topic: string;
                       title: string; board: string; book: string;
                       review: { summary: string[]; terms: string; questions: string[]; reading: string } | null };
export type Drawn = { id: string; section: string; title: string; text: string; choices: string[] };
export type Paper = { id: string; title: string; questions: Drawn[] };
export type Marked = { mark: number; letter: string; passed: boolean; right: string[]; wrong: { id: string; answer: number }[];
                       certificate: Certificate | null; counts: string };

export class Refused extends Error { constructor(message: string, readonly status: number) { super(message); } }

export class Site {
  constructor(readonly base: string, private readonly learner: Learner, private readonly fetch: Fetch) {}
  /** PRIVACY (the daemon apps 8.2; App Review 5.1.1(i)): the site's own page, what it keeps and who to write to */
  privacyUrl() { return `${this.base.replace(/\/+$/, "")}/privacy`; }

  private headers(json: boolean): Record<string, string> {
    const h: Record<string, string> = json ? { "content-type": "application/json" } : {};
    if (this.learner.kind === "member") h.authorization = `Bearer ${this.learner.token}`;
    else h["x-daebook-visitor"] = this.learner.token;
    return h;
  }
  /** any of the school's routes (stage 4's course client, src/course.ts) */
  send<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> { return this.call<T>(method, path, body); }
  private async call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
    const r = await this.fetch(this.base.replace(/\/+$/, "") + path, { method, headers: this.headers(body !== undefined), body: body === undefined ? undefined : JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    if (r.status !== 200) throw new Refused(String(j.error ?? `The school answered ${r.status}.`), r.status);
    return j as T;
  }

  view() { return this.call<View>("GET", "/api/school"); }
  lesson(n: string) { return this.call<{ lesson: Lesson }>("GET", `/api/school/lesson/${encodeURIComponent(n)}`).then((r) => r.lesson); }
  enrol() { return this.call<View>("POST", "/api/school", { do: "enrol" }); }
  read(n: string) { return this.call<View>("POST", "/api/school", { do: "read", lesson: n }); }
  quiz() { return this.call<Paper>("POST", "/api/school", { do: "quiz" }); }
  sit() { return this.call<Paper>("POST", "/api/school", { do: "sit" }); }
  answer(id: string, answers: Record<string, number>) { return this.call<Marked>("POST", "/api/school", { do: "answer", id, answers }); }
}

/** a visitor, made the way DAEBOOK makes one (no account): {handle, token} */
export async function becomeVisitor(base: string, fetch: Fetch, avatar: number | null = null) {
  const r = await fetch(base.replace(/\/+$/, "") + "/api/daebook/visitor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ avatar }) });
  const j = (await r.json().catch(() => ({}))) as { handle?: string; token?: string; error?: string };
  if (r.status !== 201 && r.status !== 200 || !j.token || !j.handle) throw new Refused(j.error ?? "The site did not make a visitor.", r.status);
  return { handle: j.handle, token: j.token, avatar };
}

/** where a learner is in the course: the next lesson unread, by the course's order */
export function nextLesson(v: View): string | null {
  const read = new Set(v.read ?? []);
  for (const f of v.course.floors) for (const t of f.topics) if (!read.has(t.n)) return t.n;
  return null;
}
/** how much of a floor is read, as the floor list shows it */
export function floorRead(v: View, floor: string) {
  const f = v.course.floors.find((x) => x.floor === floor);
  const read = new Set(v.read ?? []);
  return f ? { read: f.topics.filter((t) => read.has(t.n)).length, of: f.topics.length } : { read: 0, of: 0 };
}
