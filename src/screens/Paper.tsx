// The midway quiz or the final exam: four choices each, handed in once, marked by the site in code. During the exam the
// teacher's chat is closed (spec 7.5).
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Sheet } from "@daemons/kit/components";
import type { Paper as P } from "../site";
import { Button, DIM, INK, Page, PAPER, Words } from "./ui";
import { PROCTOR } from "../course";

export const LETTERS = ["A", "B", "C", "D"];

export function Paper(p: { paper: P; exam: boolean; back: () => void; handIn: (answers: Record<string, number>) => void; busy: boolean }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const left = p.paper.questions.filter((q) => answers[q.id] === undefined).length;
  return (
    <Page title={p.paper.title} back={p.back}>
      <Words dim>{p.exam ? "The final exam. Mark: correct answers out of the paper's, 80 (B-) or better gives the certificate. The teacher's chat is closed until you hand it in."
                         : "The midway quiz: five questions to see where you are. It never counts on the certificate."}</Words>
      {p.exam && <Words dim>{PROCTOR}</Words>}
      {p.paper.questions.map((q, n) => (
        <Sheet key={q.id}>
          <Text style={{ color: DIM, fontSize: 12, letterSpacing: 1 }}>{n + 1}. {q.section} · {q.title.toUpperCase()}</Text>
          <Text style={{ color: INK, fontSize: 16, marginVertical: 8 }}>{q.text.replace(/\n/g, " ")}</Text>
          <View style={{ gap: 6 }}>
            {q.choices.map((c, i) => {
              const on = answers[q.id] === i;
              return (
                <Pressable key={i} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setAnswers({ ...answers, [q.id]: i })}
                  style={{ flexDirection: "row", gap: 10, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: on ? INK : PAPER.rule, backgroundColor: on ? "#e8dfc8" : "transparent" }}>
                  <Text style={{ color: INK, fontWeight: "800" }}>{LETTERS[i]}</Text><Text style={{ color: INK, flex: 1 }}>{c}</Text>
                </Pressable>
              );
            })}
          </View>
        </Sheet>
      ))}
      <Button label={left ? `HAND IN (${left} unanswered)` : "HAND IN"} disabled={p.busy} onPress={() => p.handIn(answers)} />
    </Page>
  );
}
