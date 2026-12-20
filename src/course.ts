// A course of the member's own (stage 4): the site's /api/school courses, the teacher's words kept there, asked of the hub
// in the background. What the screens show is worked out here, without React. Every word DRAFT.
import type { Certificate, Site } from "./site";

export type CourseLesson = { id: string; title: string; edited: boolean; written: boolean; done: boolean };
export type CourseModule = { id: string; title: string; edited: boolean; done: boolean; quizAfter: boolean; examAfter: boolean; lessons: CourseLesson[] };
/** the teacher as a learner meets it (the CALLOW SCHOOL design, 2026-12-20; the site's faculty.ts): who it is, never its mood */
export type TeacherCard = { nature: { word: string; pips: number }[]; teaches: string; faculty: { discipline: string; strength: number }[] };
export type Course = {
  id: string; subject: string; teacher: { id: number; name: string; card?: TeacherCard | null }; asking: boolean; error: string | null; done: boolean;
  modules: CourseModule[]; proposals: { id: string; title: string; module: string }[];
  quiz: { id: string; mark: number | null }[]; exam: { id: string; mark: number | null }[];
  certificate?: Certificate | null;
};
export type BoardLesson = { placard: string; objectives: string[]; board: string[]; book: string[]; spotlight: string; source: boolean;
                            tryit: string; closer: string; predict: string; see: string; diagram?: unknown };   // diagram: checked by diagram.ts
export type Written = { id: string; title: string; writing: boolean; lesson: BoardLesson | null };
export type PaperQ = { n: number; kind: "choice"; text: string; choices: string[] } | { n: number; kind: "short"; text: string };
export type CoursePaper = { id: string; title: string; writing: boolean; questions: PaperQ[] };
export type CourseMarked = { mark: number; passed: boolean; right: number[]; unmarked: number[]; key: (number | string)[]; certificate?: Certificate | null };
export type ChatLine = { who: "learner" | "teacher"; said: string };

const post = <T,>(s: Site, body: Record<string, unknown>) => s.send<T>("POST", "/api/school", body);
export const courseApi = (s: Site) => ({
  list: () => s.send<{ courses: Course[] }>("GET", "/api/school/courses").then((r) => r.courses),
  get: (id: string) => s.send<Course>("GET", `/api/school/course/${id}`),
  start: (subject: string) => post<Course>(s, { do: "start", subject }),
  anotherTeacher: (course: string) => post<Course>(s, { do: "another-teacher", course }),
  rename: (id: string, title: string) => post<Course>(s, { do: "rename", id, title }),
  regenerate: (course: string, module?: string, lesson?: string) => post<Course>(s, { do: "regenerate", course, module, lesson }),
  lesson: (id: string) => s.send<Written>("GET", `/api/school/course-lesson/${id}`),
  done: (lesson: string) => post<Course>(s, { do: "lesson-done", lesson }),
  decide: (proposal: string, accept: boolean) => post<Course>(s, { do: "decide", proposal, accept }),
  paper: (course: string, which: "quiz" | "exam") => post<CoursePaper>(s, { do: which === "quiz" ? "course-quiz" : "course-exam", course }),
  readPaper: (id: string) => s.send<CoursePaper>("GET", `/api/school/paper/${id}`),
  answer: (id: string, answers: Record<number, number | string>) => post<CourseMarked>(s, { do: "course-answer", id, answers }),
  chat: (module: string) => s.send<{ chat: ChatLine[] }>("GET", `/api/school/chat/${module}`).then((r) => r.chat),
  ask: (module: string, said: string) => post<{ chat: ChatLine[]; proposed: string | null }>(s, { do: "ask-teacher", module, said }),
});

/** what to do next in a course, as its page offers it */
export function courseNext(c: Course): { kind: "wait" } | { kind: "failed"; error: string } | { kind: "lesson"; id: string; title: string }
  | { kind: "quiz" } | { kind: "exam" } | { kind: "done" } {
  if (c.asking) return { kind: "wait" };
  if (!c.modules.length) return { kind: "failed", error: c.error ?? "The teacher gave no syllabus. Ask again." };   // DRAFT
  if (c.done) return { kind: "done" };
  for (const m of c.modules) {
    for (const l of m.lessons) if (!l.done) return { kind: "lesson", id: l.id, title: l.title };
    if (m.quizAfter && !c.quiz.some((q) => q.mark !== null)) return { kind: "quiz" };
  }
  return { kind: "exam" };
}
/** a page waits on the teacher: ask again after this long (ms), or not at all */
export const pollAfter = (waiting: boolean, tries: number) => (waiting ? Math.min(30_000, 2_000 * 2 ** Math.min(tries, 4)) : null);
/** the answers as the site takes them: a choice by its index, a short answer by its words; unanswered left out */
export function handIn(p: CoursePaper, given: Record<number, number | string | undefined>): Record<number, number | string> {
  const out: Record<number, number | string> = {};
  for (const q of p.questions) {
    const g = given[q.n];
    if (q.kind === "choice" && typeof g === "number" && g >= 0 && g < q.choices.length) out[q.n] = g;
    if (q.kind === "short" && typeof g === "string" && g.trim()) out[q.n] = g.trim().slice(0, 300);
  }
  return out;
}

// ---- the teacher, read at a glance (the CALLOW SCHOOL design, 2026-12-20) -------------------------------------------
const pips = (n: number, most: number) => "●".repeat(n) + "○".repeat(Math.max(0, most - n));
/** its NATURE in words (a pip is two points), how it teaches, and what it loves to teach (FACULTY), each a line or null */
export function teacherLines(card: TeacherCard | null | undefined): { nature: string | null; teaches: string | null; loves: string | null } {
  if (!card) return { nature: null, teaches: null, loves: null };
  return {
    nature: card.nature.length ? card.nature.map((x) => `${x.word} ${pips(x.pips, 5)}`).join("  ") : null,
    teaches: card.teaches || null,
    loves: card.faculty.length ? `Loves teaching: ${card.faculty.map((f) => `${f.discipline} ${pips(f.strength, 3)}`).join("  ")}` : null,   // DRAFT
  };
}
/** THE SCHOLAR proctors every final exam, as the Owl does at the front of the game's exam room (DRAFT) */
export const PROCTOR = "Proctored by THE SCHOLAR.";
export const proctored = (title: string) => /FINAL EXAM/i.test(title);
