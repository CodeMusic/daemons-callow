// CALLOW SCHOOL (the daemon apps, stage 3.4): the house course on a phone. One screen at a time, each a step from COURSES;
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
import { Page, Said, DESK } from "./src/screens/ui";

type Screen =
  | { at: "courses" }
  | { at: "floor"; floor: string; placard: string | null }
  | { at: "lesson"; lesson: L }
  | { at: "paper"; paper: P; exam: boolean }
  | { at: "result"; marked: Marked; paper: P }
  | { at: "certificates" } | { at: "review" };

const sessions = new Sessions();

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [view, setView] = useState<V | null>(null), [screen, setScreen] = useState<Screen>({ at: "courses" });
  const [said, setSaid] = useState(""), [busy, setBusy] = useState(false);

  useEffect(() => { void sessions.resume().then(setSession).catch(() => setSession(null)); }, []);
  const load = useCallback(async (s: Session) => {
    try { setView(await s.site.view()); setSaid(""); }
    catch (e) {
      if (e instanceof Refused && e.status === 401) { await sessions.signOut(); setSession(null); return; }
      setSaid(e instanceof Error ? e.message : String(e));
    }
  }, []);
  useEffect(() => { if (session) void load(session); }, [session, load]);

  const act = async <T,>(f: () => Promise<T>, then: (x: T) => void) => {
    setBusy(true); setSaid("");
    try { then(await f()); } catch (e) { setSaid(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };

  if (session === undefined) return <View style={{ flex: 1, backgroundColor: DESK, justifyContent: "center" }}><ActivityIndicator /></View>;
  if (!session) return <SafeAreaProvider><SignIn sessions={sessions} done={setSession} /></SafeAreaProvider>;
  if (!view) return <SafeAreaProvider><Page title="CALLOW SCHOOL">{said ? <Said text={said} /> : <ActivityIndicator />}</Page></SafeAreaProvider>;

  const s = session, home = () => { setScreen({ at: "courses" }); void load(s); };
  const openLesson = (n: string) => act(() => s.site.lesson(n), (lesson) => setScreen({ at: "lesson", lesson }));
  let page;
  switch (screen.at) {
    case "courses":
      page = <Courses view={view} who={s.who} member={s.kind === "member"}
        enrol={() => act(() => s.site.enrol(), setView)}
        signOut={() => act(() => sessions.signOut(), () => { setSession(null); setView(null); })}
        open={(to) => {
          if (to.lesson) return void openLesson(to.lesson);
          if (to.floor) return void act(() => s.site.lesson(`${to.floor![0]}.1`), (l) => setScreen({ at: "floor", floor: to.floor!, placard: l.placard }));
          if (to.paper) return void act(() => (to.paper === "exam" ? s.site.sit() : s.site.quiz()), (paper) => setScreen({ at: "paper", paper, exam: to.paper === "exam" }));
          if (to.page) setScreen({ at: to.page });
        }} />;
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
      page = <Certificates certificate={view.certificate ?? null} teacher={view.course.teacher} back={home} />;
      break;
    case "review":
      page = <Review back={home} />;
      break;
  }
  return (
    <SafeAreaProvider>
      {page}
      {said ? <View style={{ position: "absolute", left: 16, right: 16, bottom: 32, backgroundColor: "#fff3ec", borderRadius: 8, padding: 10 }}><Said text={said} /></View> : null}
    </SafeAreaProvider>
  );
}
