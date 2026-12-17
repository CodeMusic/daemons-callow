// A lesson of a member's own course, THE BOARD, THEN THE BOOK as the teacher wrote it: the placard and objectives;
// PREDICT, THEN SEE; the board, never more than five lines; the book; its diagram, when it has one; the Spotlight, Try It
// and A Closer Look.
import { useState } from "react";
import { Text, View } from "react-native";
import { Board, Sheet } from "@daemons/kit/components";
import type { Written } from "../course";
import { Diagram } from "./Diagram";
import { Button, INK, Page, Words } from "./ui";

const Box = ({ title, text }: { title: string; text: string }) => text ? (
  <Sheet><Text style={{ color: INK, fontWeight: "800", letterSpacing: 1, marginBottom: 4 }}>{title}</Text><Words>{text}</Words></Sheet>
) : null;

export function CourseLesson(p: { written: Written; teacher: string; done: boolean; back: () => void; markDone: () => void }) {
  const w = p.written, l = w.lesson, [shown, setShown] = useState(p.done);
  if (!l) return <Page title={w.title.toUpperCase()} back={p.back}><Words dim>{p.teacher} is writing this lesson. It will appear here.</Words></Page>;
  return (
    <Page title={w.title.toUpperCase()} back={p.back}>
      <Sheet>
        <Text style={{ color: INK, fontWeight: "800", fontSize: 18 }}>{l.placard}</Text>
        {l.objectives.map((o, i) => <Words key={i}>{i + 1}. {o}</Words>)}
      </Sheet>
      {!shown ? (
        <Sheet>
          <Text style={{ color: INK, fontWeight: "800", letterSpacing: 1 }}>PREDICT, THEN SEE</Text>
          <Words>{l.predict || "Before you look: what do you think the board says?"}</Words>
          <View style={{ marginTop: 10 }}><Button label="SHOW ME" onPress={() => setShown(true)} /></View>
        </Sheet>
      ) : (
        <>
          <Board lines={l.board} />
          {l.see ? <Box title="SEE" text={l.see} /> : null}
          <Sheet>{l.book.map((b, i) => <Words key={i}>{b}</Words>)}</Sheet>
          <Diagram value={l.diagram} />
          <Box title={l.source ? "FROM THE SOURCE" : "RESEARCH SPOTLIGHT"} text={l.spotlight} />
          <Box title="TRY IT" text={l.tryit} />
          <Box title="A CLOSER LOOK" text={l.closer} />
          {p.done ? <Words>Read.</Words> : <Button label="I'VE READ IT" onPress={p.markDone} />}
        </>
      )}
    </Page>
  );
}
