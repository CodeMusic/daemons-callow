// The mark, as the game marks it, and each one missed with its right answer, so a learner sees why.
import { Text, View } from "react-native";
import { Daemon, Sheet } from "@daemons/kit/components";
import type { Marked, Paper } from "../site";
import { LETTERS } from "./Paper";
import { Button, INK, Page, Words } from "./ui";
import { Certificate } from "./Certificates";

export function Result(p: { marked: Marked; paper: Paper; teacher: { id: number; name: string }; done: () => void }) {
  const m = p.marked, q = new Map(p.paper.questions.map((x) => [x.id, x]));
  return (
    <Page title="MARKED">
      <Sheet>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Daemon id={p.teacher.id} size={64} named={false} mood={m.passed ? "proud" : m.mark >= 60 ? "glad" : "sad"} />
          <View>
            <Text style={{ color: INK, fontSize: 34, fontWeight: "800" }}>{m.mark} <Text style={{ fontSize: 22 }}>({m.letter})</Text></Text>
            <Words dim>{m.right.length} of {m.right.length + m.wrong.length} right · {m.counts}</Words>
          </View>
        </View>
      </Sheet>
      {m.certificate && <Certificate c={m.certificate} teacher={p.teacher} />}
      {m.wrong.map((w) => {
        const x = q.get(w.id);
        return x ? (
          <Sheet key={w.id}>
            <Words>{x.text.replace(/\n/g, " ")}</Words>
            <Words dim>The answer: {LETTERS[w.answer]}, {x.choices[w.answer]}</Words>
          </Sheet>
        ) : null;
      })}
      <Button label="BACK TO THE COURSE" onPress={p.done} />
    </Page>
  );
}
