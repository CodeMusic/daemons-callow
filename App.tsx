// CALLOW SCHOOL (the daemon apps, stages 3.4 and 4): the house course, and a member's own courses with their teacher, on a phone. One screen at a time, each a step from COURSES;
// everything it knows comes from the house site's /api/school (src/site.ts). Every word DRAFT.
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { nextLesson, Refused, type Lesson as L, type Marked, type Paper as P, type View as V } from "./src/site";
import { Sessions, type Session } from "./src/session";
import { Certificates, Review } from "./src/screens/Certificates";
import { Courses } from "./src/screens/Courses";
import { Floor } from "./src/screens/Floor";
import { Lesson } from "./src/screens/Lesson";
import { Paper } from "./src/screens/Paper";
import { Result } from "./src/screens/Result";
import { SignIn } from "./src/screens/SignIn";
import { courseApi, pollAfter, type ChatLine, type Course, type CourseMarked, type CoursePaper as CP, type Written } from "./src/course";
import { MyCourse, NewCourse } from "./src/screens/MyCourse";
import { CourseLesson } from "./src/screens/CourseLesson";
import { CoursePaper, CourseResult } from "./src/screens/CoursePaper";
import { Teacher } from "./src/screens/Teacher";
import { Page, Said, DESK } from "./src/screens/ui";

type Screen =
  | { at: "courses" }
  | { at: "floor"; floor: string; placard: string | null }
  | { at: "lesson"; lesson: L }
  | { at: "paper"; paper: P; exam: boolean }
  | { at: "result"; marked: Marked; paper: P }
  | { at: "certificates" } | { at: "review" }
  // stage 4: a member's own course
  | { at: "course"; id: string }
  | { at: "course-lesson"; course: string; written: Written }
  | { at: "course-paper"; course: string; paper: CP; exam: boolean }
  | { at: "course-result"; course: string; marked: CourseMarked; exam: boolean }
  | { at: "teacher"; course: string; module: string; chat: ChatLine[] };

const sessions = new Sessions();

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [view, setView] = useState<V | null>(null), [screen, setScreen] = useState<Screen>({ at: "courses" });
  const [said, setSaid] = useState(""), [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<Course[]>([]), [course, setCourse] = useState<Course | null>(null), [tries, setTries] = useState(0);

  useEffect(() => { void sessions.resume().then(setSession).catch(() => setSession(null)); }, []);
  const load = useCallback(async (s: Session) => {
    try {
      setView(await s.site.view()); setSaid("");
      if (s.kind === "member") setMine(await courseApi(s.site).list().catch(() => []));
    }
    catch (e) {
      if (e instanceof Refused && e.status === 401) { await sessions.signOut(); setSession(null); return; }
      setSaid(e instanceof Error ? e.message : String(e));
    }
  }, []);
  useEffect(() => { if (session) void load(session); }, [session, load]);
  // the teacher works in the background: a page waiting on it asks again, less often the longer it waits
  const waiting = (screen.at === "course" && !!course?.asking) || (screen.at === "course-lesson" && screen.written.writing)
    || (screen.at === "course-paper" && screen.paper.writing);
  useEffect(() => {
    const after = pollAfter(waiting, tries);
    if (after === null || !session) return;
    const t = setTimeout(() => {
      const api = courseApi(session.site);
      setTries((n) => n + 1);
      if (screen.at === "course") void api.get(screen.id).then(setCourse).catch(() => {});
      if (screen.at === "course-lesson") void api.lesson(screen.written.id).then((w) => setScreen({ ...screen, written: w })).catch(() => {});
      if (screen.at === "course-paper") void api.readPaper(screen.paper.id).then((paper) => setScreen({ ...screen, paper })).catch(() => {});
    }, after);
    return () => clearTimeout(t);
  }, [waiting, tries, session, screen]);

  const act = async <T,>(f: () => Promise<T>, then: (x: T) => void) => {
    setBusy(true); setSaid("");
    try { then(await f()); } catch (e) { setSaid(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };

  if (session === undefined) return <View style={{ flex: 1, backgroundColor: DESK, justifyContent: "center" }}><ActivityIndicator /></View>;
  if (!session) return <SafeAreaProvider><SignIn sessions={sessions} done={setSession} /></SafeAreaProvider>;
  if (!view) return <SafeAreaProvider><Page title="CALLOW SCHOOL">{said ? <Said text={said} /> : <ActivityIndicator />}</Page></SafeAreaProvider>;

  const s = session, home = () => { setScreen({ at: "courses" }); void load(s); };
  const openLesson = (n: string) => act(() => s.site.lesson(n), (lesson) => setScreen({ at: "lesson", lesson }));
  const api = courseApi(s.site);
  const openCourse = (id: string) => act(() => api.get(id), (c) => { setCourse(c); setTries(0); setScreen({ at: "course", id }); });
  const keep = (c: Course) => { setCourse(c); setTries(0); };
  let page;
  switch (screen.at) {
    case "courses":
      page = <Courses view={view} who={s.who} member={s.kind === "member"}
        enrol={() => act(() => s.site.enrol(), setView)}
        signOut={() => act(() => sessions.signOut(), () => { setSession(null); setView(null); })}
        privacy={s.site.privacyUrl()}
        deleteAccount={(pw) => act(() => sessions.deleteAccount(pw), () => { setSession(null); setView(null); })}
        open={(to) => {
          if (to.lesson) return void openLesson(to.lesson);
          if (to.floor) return void act(() => s.site.lesson(`${to.floor![0]}.1`), (l) => setScreen({ at: "floor", floor: to.floor!, placard: l.placard }));
          if (to.paper) return void act(() => (to.paper === "exam" ? s.site.sit() : s.site.quiz()), (paper) => setScreen({ at: "paper", paper, exam: to.paper === "exam" }));
          if (to.page) setScreen({ at: to.page });
        }}
        mine={<NewCourse member={s.kind === "member"} courses={mine} busy={busy} open={openCourse}
          start={(subject) => act(() => api.start(subject), (c) => { setMine([c, ...mine]); keep(c); setScreen({ at: "course", id: c.id }); })} />} />;
      break;
    case "floor":
      page = <Floor view={view} floor={screen.floor} placard={screen.placard} back={home} open={openLesson} />;
      break;
    case "lesson": {
      const l = screen.lesson, read = (view.read ?? []).includes(l.n), after = nextLesson(view);
      page = <Lesson key={l.n} lesson={l} read={read} back={home}
        markRead={() => act(() => s.site.read(l.n), setView)}
        next={after ? () => openLesson(after) : null} />;
      break;
    }
    case "paper": {
      const paper = screen.paper;
      page = <Paper paper={paper} exam={screen.exam} busy={busy} back={home}
        handIn={(answers) => act(() => s.site.answer(paper.id, answers), (marked) => setScreen({ at: "result", marked, paper }))} />;
      break;
    }
    case "result":
      page = <Result marked={screen.marked} paper={screen.paper} teacher={view.course.teacher} done={home} />;
      break;
    case "certificates":
      page = <Certificates certificates={view.certificates ?? (view.certificate ? [view.certificate] : [])} back={home}
        teacherOf={(name) => mine.find((c) => c.teacher.name === name)?.teacher ?? (name === view.course.teacher.name ? view.course.teacher : { id: view.course.teacher.id, name })} />;
      break;
    case "review":
      page = <Review back={home} />;
      break;
    case "course": {
      if (!course) { page = <Page title="A COURSE" back={home}><ActivityIndicator /></Page>; break; }
      const cid = course.id;
      page = <MyCourse course={course} back={home} act={{
        rename: (id, title) => act(() => api.rename(id, title), keep),
        regenerate: (module, lesson) => act(() => api.regenerate(cid, module, lesson), keep),
        another: () => act(() => api.anotherTeacher(cid), keep),
        decide: (proposal, yes) => act(() => api.decide(proposal, yes), keep),
        lesson: (id) => act(() => api.lesson(id), (written) => { setTries(0); setScreen({ at: "course-lesson", course: cid, written }); }),
        paper: (which) => act(() => api.paper(cid, which), (paper) => { setTries(0); setScreen({ at: "course-paper", course: cid, paper, exam: which === "exam" }); }),
        teacher: (module) => act(() => api.chat(module), (chat) => setScreen({ at: "teacher", course: cid, module, chat })),
      }} />;
      break;
    }
    case "course-lesson": {
      const w = screen.written, cid = screen.course, done = !!course?.modules.some((m) => m.lessons.some((l) => l.id === w.id && l.done));
      page = <CourseLesson written={w} teacher={course?.teacher.name ?? "The teacher"} done={done} back={() => openCourse(cid)}
        markDone={() => act(() => api.done(w.id), (c) => { keep(c); setScreen({ at: "course", id: cid }); })} />;
      break;
    }
    case "course-paper": {
      const sc = screen;
      page = <CoursePaper paper={sc.paper} teacher={course?.teacher.name ?? "The teacher"} busy={busy} back={() => openCourse(sc.course)}
        handIn={(answers) => act(() => api.answer(sc.paper.id, answers), (marked) => setScreen({ at: "course-result", course: sc.course, marked, exam: sc.exam }))} />;
      break;
    }
    case "course-result": {
      const sc = screen;
      page = <CourseResult marked={sc.marked} exam={sc.exam} done={() => openCourse(sc.course)} />;
      break;
    }
    case "teacher": {
      const sc = screen, m = course?.modules.find((x) => x.id === sc.module);
      page = <Teacher module={m?.title ?? ""} teacher={course?.teacher ?? { id: 255, name: "The teacher" }} chat={sc.chat} busy={busy} back={() => openCourse(sc.course)}
        ask={(said) => { setScreen({ ...sc, chat: [...sc.chat, { who: "learner", said }] });
                         void act(() => api.ask(sc.module, said), (r) => setScreen({ ...sc, chat: r.chat })); }} />;
      break;
    }
  }
  return (
    <SafeAreaProvider>
      {page}
      {said ? <View style={{ position: "absolute", left: 16, right: 16, bottom: 32, backgroundColor: "#fff3ec", borderRadius: 8, padding: 10 }}><Said text={said} /></View> : null}
    </SafeAreaProvider>
  );
}
