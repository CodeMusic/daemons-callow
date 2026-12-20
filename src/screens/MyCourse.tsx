// A course of the member's own (stage 4): its teacher (ask for another), the syllabus to rename a module or lesson and ask
// again, whole or in part, the teacher's proposed lessons to accept or decline, what comes next, and ASK THE TEACHER per
// module. While the teacher is at it, the page says so and asks again (src/course.ts pollAfter). Every word DRAFT.
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Daemon, Sheet } from "@daemons/kit/components";
import { courseNext, teacherLines, type Course } from "../course";
import { Button, DIM, INK, Page, PAPER, Words } from "./ui";

export type CourseAct = {
  rename: (id: string, title: string) => void; regenerate: (module?: string, lesson?: string) => void; another: () => void;
  decide: (proposal: string, yes: boolean) => void; lesson: (id: string) => void; paper: (which: "quiz" | "exam") => void; teacher: (module: string) => void;
};

function Editable({ title, edited, onSave, bold }: { title: string; edited: boolean; onSave: (t: string) => void; bold?: boolean }) {
  const [editing, setEditing] = useState(false), [t, setT] = useState(title);
  if (editing) return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
      <TextInput value={t} onChangeText={setT} autoFocus style={{ flex: 1, borderWidth: 1, borderColor: PAPER.rule, borderRadius: 6, padding: 6, color: INK }} />
      <Pressable accessibilityRole="button" onPress={() => { setEditing(false); if (t.trim() && t.trim() !== title) onSave(t.trim()); }}><Text style={{ color: INK, fontWeight: "800" }}>KEEP</Text></Pressable>
    </View>
  );
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Rename it" onLongPress={() => setEditing(true)}>
      <Text style={{ color: INK, fontWeight: bold ? "800" : "400" }}>{title}{edited ? "  ✎" : ""}</Text>
    </Pressable>
  );
}

export function MyCourse(p: { course: Course; back: () => void; act: CourseAct }) {
  const c = p.course, next = courseNext(c), who = teacherLines(c.teacher.card);
  return (
    <Page title={c.subject.toUpperCase()} back={p.back}>
      <Sheet>
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <Daemon id={c.teacher.id} size={56} named={false} mood={c.asking ? "wow" : "glad"} />
          <View style={{ flex: 1 }}>
            <Words>Taught by {c.teacher.name}.</Words>
            {who.nature && <Text style={{ color: INK, fontSize: 12, letterSpacing: 1 }}>{who.nature}</Text>}
            {who.teaches && <Words dim>{who.teaches}</Words>}
            {who.loves && <Text style={{ color: DIM, fontSize: 12 }}>{who.loves}</Text>}
            <Pressable accessibilityRole="button" onPress={p.act.another}><Text style={{ color: DIM, textDecorationLine: "underline" }}>Ask for another teacher</Text></Pressable>
          </View>
        </View>
        <View style={{ marginTop: 10, gap: 8 }}>
          {next.kind === "wait" && <Words dim>{c.teacher.name} is drafting the syllabus. This page will fill in.</Words>}
          {next.kind === "failed" && <><Words>{next.error}</Words><Button label="ASK AGAIN" onPress={() => p.act.regenerate()} /></>}
          {next.kind === "lesson" && <Button label={`CONTINUE: ${next.title}`} onPress={() => p.act.lesson(next.id)} />}
          {next.kind === "quiz" && <Button label="THE MIDWAY QUIZ" onPress={() => p.act.paper("quiz")} />}
          {next.kind === "exam" && <Button label="SIT THE FINAL EXAM" onPress={() => p.act.paper("exam")} />}
          {next.kind === "done" && <Words>Passed. Well done.</Words>}
        </View>
      </Sheet>
      {c.proposals.map((pr) => (
        <Sheet key={pr.id}>
          <Words>{c.teacher.name} suggests a lesson: <Text style={{ fontWeight: "800" }}>{pr.title}</Text></Words>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <View style={{ flex: 1 }}><Button label="ADD IT" onPress={() => p.act.decide(pr.id, true)} /></View>
            <View style={{ flex: 1 }}><Button label="NO THANKS" quiet onPress={() => p.act.decide(pr.id, false)} /></View>
          </View>
        </Sheet>
      ))}
      {c.modules.map((m) => (
        <Sheet key={m.id}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View style={{ flex: 1 }}><Editable bold title={m.title} edited={m.edited} onSave={(t) => p.act.rename(m.id, t)} /></View>
            <Text style={{ color: DIM }}>{m.done ? "✓" : ""}</Text>
          </View>
          {m.lessons.map((l) => (
            <View key={l.id} style={{ flexDirection: "row", gap: 8, alignItems: "center", marginTop: 6 }}>
              <Pressable accessibilityRole="button" onPress={() => p.act.lesson(l.id)}><Text style={{ color: l.done ? DIM : INK }}>{l.done ? "✓" : "○"}</Text></Pressable>
              <View style={{ flex: 1 }}><Editable title={l.title} edited={l.edited} onSave={(t) => p.act.rename(l.id, t)} /></View>
              <Pressable accessibilityRole="button" accessibilityLabel="Make this lesson again" onPress={() => p.act.regenerate(m.id, l.id)}><Text style={{ color: DIM }}>↻</Text></Pressable>
            </View>
          ))}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <View style={{ flex: 1 }}><Button label="ASK THE TEACHER" quiet onPress={() => p.act.teacher(m.id)} /></View>
            <View style={{ flex: 1 }}><Button label="MAKE AGAIN" quiet disabled={m.edited} onPress={() => p.act.regenerate(m.id)} /></View>
          </View>
          {m.quizAfter && <Words dim>The midway quiz comes here.</Words>}
          {m.examAfter && <Words dim>The final exam comes here.</Words>}
        </Sheet>
      ))}
      {c.modules.length > 0 && <Button label="MAKE THE SYLLABUS AGAIN (your edits stay)" quiet disabled={c.asking} onPress={() => p.act.regenerate()} />}
      <Words dim>Hold a title to rename it. ↻ makes one lesson again; nothing else changes.</Words>
    </Page>
  );
}

/** + A NEW COURSE, on COURSES: a member names a subject; a visitor is told members can */
export function NewCourse(p: { member: boolean; courses: Course[]; start: (subject: string) => void; open: (id: string) => void; busy: boolean }) {
  const [subject, setSubject] = useState("");
  return (
    <>
      {p.courses.map((c) => (
        <Pressable key={c.id} accessibilityRole="button" onPress={() => p.open(c.id)}>
          <Sheet><View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <Daemon id={c.teacher.id} size={36} named={false} mood={c.done ? "proud" : "glad"} />
            <View style={{ flex: 1 }}><Text style={{ color: INK, fontWeight: "700" }}>{c.subject}</Text>
              <Words dim>{c.asking ? `${c.teacher.name} is drafting it` : `${c.modules.length} modules · ${c.teacher.name}`}</Words></View>
          </View></Sheet>
        </Pressable>
      ))}
      <View style={{ opacity: p.member ? 1 : 0.5 }}>
        <Sheet>
          <Text style={{ color: INK, fontWeight: "700" }}>+ A NEW COURSE</Text>
          {p.member ? (
            <View style={{ gap: 8, marginTop: 8 }}>
              <TextInput value={subject} onChangeText={setSubject} placeholder="What would you like to learn?" maxLength={80}
                style={{ borderWidth: 1, borderColor: PAPER.rule, borderRadius: 6, padding: 8, color: INK }} />
              <Button label="START IT" disabled={!subject.trim() || p.busy} onPress={() => { p.start(subject.trim()); setSubject(""); }} />
              <Words dim>A teacher drafts the syllabus; you can rename or redo any part. Two new courses a week.</Words>
            </View>
          ) : <Words dim>Members can start one. A visitor takes the house course.</Words>}
        </Sheet>
      </View>
    </>
  );
}
