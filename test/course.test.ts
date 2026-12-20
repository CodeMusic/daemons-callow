import { describe, expect, it } from "vitest";
import { courseApi, courseNext, handIn, pollAfter, proctored, teacherLines, type Course, type CoursePaper } from "../src/course";
import { Site } from "../src/site";

const lesson = (id: string, done = false) => ({ id, title: id, edited: false, written: false, done });
const course = (over: Partial<Course> = {}): Course => ({
  id: "c", subject: "trees", teacher: { id: 16, name: "PACKET" }, asking: false, error: null, done: false, proposals: [], quiz: [], exam: [],
  modules: [{ id: "m1", title: "One", edited: false, done: true, quizAfter: false, examAfter: false, lessons: [lesson("a", true)] },
            { id: "m2", title: "Two", edited: false, done: true, quizAfter: true, examAfter: false, lessons: [lesson("b", true)] },
            { id: "m3", title: "Three", edited: false, done: false, quizAfter: false, examAfter: true, lessons: [lesson("c")] }],
  ...over,
});

describe("a course of one's own", () => {
  it("waits on the teacher, then says what comes next: lessons, the midway quiz, the exam", () => {
    expect(courseNext(course({ asking: true }))).toEqual({ kind: "wait" });
    expect(courseNext(course({ modules: [], error: "No hub." }))).toEqual({ kind: "failed", error: "No hub." });
    expect(courseNext(course())).toEqual({ kind: "quiz" });
    expect(courseNext(course({ quiz: [{ id: "q", mark: 70 }] }))).toEqual({ kind: "lesson", id: "c", title: "c" });
    const all = course({ quiz: [{ id: "q", mark: 70 }] });
    all.modules[2].lessons[0].done = true;
    expect(courseNext(all)).toEqual({ kind: "exam" });
    expect(courseNext({ ...all, done: true })).toEqual({ kind: "done" });
  });
  it("asks again less often the longer it waits, and not once it is answered", () => {
    expect([0, 1, 2, 5].map((t) => pollAfter(true, t))).toEqual([2000, 4000, 8000, 30000]);
    expect(pollAfter(false, 3)).toBeNull();
  });
  it("hands in a choice by its index and a short answer by its words, leaving out the unanswered", () => {
    const p: CoursePaper = { id: "p", title: "Q", writing: false, questions: [{ n: 0, kind: "choice", text: "?", choices: ["a", "b"] }, { n: 1, kind: "short", text: "?" }, { n: 2, kind: "short", text: "?" }] };
    expect(handIn(p, { 0: 1, 1: "  roots ", 2: " " })).toEqual({ 0: 1, 1: "roots" });
    expect(handIn(p, { 0: 7 })).toEqual({});
  });
  it("talks to the school's course routes as the learner", async () => {
    const calls: { url: string; init: { method: string; headers: Record<string, string>; body?: string } }[] = [];
    const site = new Site("http://site", { kind: "member", token: "eua_1" }, async (url, init) => { calls.push({ url, init }); return { status: 200, json: async () => ({ chat: [], proposed: null }) }; });
    await courseApi(site).ask("m1", "Why?");
    expect(calls[0].url).toBe("http://site/api/school");
    expect(JSON.parse(calls[0].init.body!)).toEqual({ do: "ask-teacher", module: "m1", said: "Why?" });
    expect(calls[0].init.headers.authorization).toBe("Bearer eua_1");
  });
});

describe("the teacher at a glance, and THE SCHOLAR (the CALLOW SCHOOL design, 2026-12-20)", () => {
  it("reads the card into lines, and nothing where the site sent none", () => {
    const l = teacherLines({ nature: [{ word: "EXPLORE", pips: 3 }], teaches: "Teaches out loud.", faculty: [{ discipline: "LANGUAGE", strength: 2 }] });
    expect(l).toEqual({ nature: "EXPLORE ●●●○○", teaches: "Teaches out loud.", loves: "Loves teaching: LANGUAGE ●●○" });
    expect(teacherLines(null)).toEqual({ nature: null, teaches: null, loves: null });
    expect(teacherLines({ nature: [], teaches: "", faculty: [] })).toEqual({ nature: null, teaches: null, loves: null });
  });
  it("proctors the final exam, not the quiz", () => {
    expect(proctored("FINAL EXAM")).toBe(true);
    expect(proctored("MIDWAY QUIZ")).toBe(false);
  });
});
