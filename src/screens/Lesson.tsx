// A lesson, THE BOARD, THEN THE BOOK (spec 7.3): the objectives; PREDICT, THEN SEE (two buttons before the board is shown:
// learning comes from the gap); the board in five lines of chalk; then the book. The floor's review after its last topic.
import { useState } from "react";
import { Text, View } from "react-native";
import { Board, Sheet } from "@daemons/kit/components";
import type { Lesson as L } from "../site";
import { Book } from "./Book";
import { Button, INK, Page, Words } from "./ui";

export function Lesson(p: { lesson: L; read: boolean; back: () => void; markRead: () => void; next: (() => void) | null }) {
  const l = p.lesson, [shown, setShown] = useState(p.read), [guessed, setGuessed] = useState(false);
  return (
    <Page title={`${l.n}  ${l.title.toUpperCase()}`} back={p.back}>
      {l.intro && <Sheet><Book text={l.intro} /></Sheet>}
      <Sheet>
        <Text style={{ color: INK, fontWeight: "800", letterSpacing: 1, marginBottom: 6 }}>YOU WILL BE ABLE TO</Text>
        {l.objectives.map((o, i) => <Words key={i}>{i + 1}. {o}</Words>)}
      </Sheet>
      {!shown ? (
        <Sheet>
          <Text style={{ color: INK, fontWeight: "800", letterSpacing: 1 }}>PREDICT, THEN SEE</Text>
          <Words>The board says something about {l.topic}. Before you look, what do you think it says? Hold your guess in mind.</Words>
          <View style={{ gap: 8, marginTop: 10 }}>
            <Button label="I HAVE A GUESS" onPress={() => { setGuessed(true); setShown(true); }} />
            <Button label="JUST SHOW ME" quiet onPress={() => setShown(true)} />
          </View>
        </Sheet>
      ) : (
        <>
          <Board lines={l.board.split(/\n\s*\n/).map((x) => x.replace(/\n/g, " "))} />
          {guessed && <Words>Was it what you guessed? The gap is where the learning is.</Words>}
          <Sheet><Book text={l.book} /></Sheet>
          {l.review && (
            <Sheet>
              <Text style={{ color: INK, fontWeight: "800", letterSpacing: 1, marginBottom: 6 }}>THE FLOOR IN SUMMARY</Text>
              {l.review.summary.map((s, i) => <Words key={i}>• {s}</Words>)}
              <Text style={{ color: INK, fontWeight: "800", letterSpacing: 1, marginVertical: 6 }}>REVIEW QUESTIONS</Text>
              {l.review.questions.map((q, i) => <Words key={i}>{i + 1}. {q}</Words>)}
            </Sheet>
          )}
          {p.read ? (p.next ? <Button label="NEXT LESSON" onPress={p.next} /> : <Words>Read.</Words>) : <Button label="I'VE READ IT" onPress={p.markRead} />}
        </>
      )}
    </Page>
  );
}
