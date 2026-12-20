// A member's course's midway quiz or final exam: four choices, and a few short answers marked by the teacher against
// their keys. Handed in once. While an exam is open the teacher's chat is closed.
import { useState } from "react";
import { Pressable, Text, TextInput } from "react-native";
import { Sheet } from "@daemons/kit/components";
import { handIn, PROCTOR, proctored, type CourseMarked, type CoursePaper as P } from "../course";
import { LETTERS } from "./Paper";
import { Button, DIM, INK, Page, PAPER, Words } from "./ui";

export function CoursePaper(p: { paper: P; teacher: string; busy: boolean; back: () => void; handIn: (a: Record<number, number | string>) => void }) {
  const [given, setGiven] = useState<Record<number, number | string>>({});
  if (p.paper.writing) return <Page title={p.paper.title} back={p.back}><Words dim>{p.teacher} is setting the paper. It will appear here.</Words></Page>;
  return (
    <Page title={p.paper.title} back={p.back}>
      {p.paper.questions.map((q) => (
        <Sheet key={q.n}>
          <Text style={{ color: INK, fontSize: 16, marginBottom: 8 }}>{q.n + 1}. {q.text}</Text>
          {q.kind === "choice" ? q.choices.map((c, i) => {
            const on = given[q.n] === i;
            return (
              <Pressable key={i} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setGiven({ ...given, [q.n]: i })}
                style={{ flexDirection: "row", gap: 10, padding: 10, marginTop: 6, borderRadius: 8, borderWidth: 1, borderColor: on ? INK : PAPER.rule, backgroundColor: on ? "#e8dfc8" : "transparent" }}>
                <Text style={{ color: INK, fontWeight: "800" }}>{LETTERS[i]}</Text><Text style={{ color: INK, flex: 1 }}>{c}</Text>
              </Pressable>
            );
          }) : (
            <TextInput value={String(given[q.n] ?? "")} onChangeText={(t) => setGiven({ ...given, [q.n]: t })} placeholder="A short answer" maxLength={300}
              style={{ borderWidth: 1, borderColor: PAPER.rule, borderRadius: 6, padding: 8, color: INK }} />
          )}
        </Sheet>
      ))}
      {proctored(p.paper.title) && <Words dim>{PROCTOR}</Words>}
      <Words dim>Choices are marked by the school; a short answer by {p.teacher}, against its key.</Words>
      <Button label="HAND IN" disabled={p.busy} onPress={() => p.handIn(handIn(p.paper, given))} />
    </Page>
  );
}

export function CourseResult(p: { marked: CourseMarked; exam: boolean; done: () => void }) {
  const m = p.marked;
  return (
    <Page title={p.exam ? "THE EXAM, MARKED" : "THE QUIZ, MARKED"}>
      <Sheet>
        <Text style={{ color: INK, fontSize: 32, fontWeight: "800" }}>{m.mark}</Text>
        <Words>{p.exam ? (m.passed ? "Passed: 80 or better." : "Not yet: 80 passes. Read again and sit it later.") : "The midway quiz: it shows where you are."}</Words>
        {m.certificate && <Words>Certificate {m.certificate.number}: it is on CERTIFICATES.</Words>}
        {m.unmarked.length > 0 && <Text style={{ color: DIM }}>{m.unmarked.length} short answers could not be marked by the teacher just now, and count as not right.</Text>}
      </Sheet>
      <Button label="BACK TO THE COURSE" onPress={p.done} />
    </Page>
  );
}
