// ASK THE TEACHER, for one module (stage 4.4): the chat so far, kept by the site; the teacher answers from this module's
// lessons, citing them by number, and may suggest a lesson, which comes back to the course page to accept or decline.
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { Daemon, Sheet } from "@daemons/kit/components";
import type { ChatLine } from "../course";
import { Button, DIM, INK, Page, PAPER, Words } from "./ui";

export function Teacher(p: { module: string; teacher: { id: number; name: string }; chat: ChatLine[]; busy: boolean; back: () => void; ask: (said: string) => void }) {
  const [said, setSaid] = useState("");
  return (
    <Page title={`ASK ${p.teacher.name}`} back={p.back}>
      <Words dim>About {p.module}. The numbers in brackets are this module's lessons.</Words>
      {p.chat.map((l, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 8, alignSelf: l.who === "learner" ? "flex-end" : "flex-start", maxWidth: "88%" }}>
          {l.who === "teacher" && <Daemon id={p.teacher.id} size={28} named={false} mood="glad" />}
          <Sheet><Text style={{ color: INK }}>{l.said}</Text></Sheet>
        </View>
      ))}
      {p.busy && <Text style={{ color: DIM }}>{p.teacher.name} is thinking…</Text>}
      <TextInput value={said} onChangeText={setSaid} placeholder="Ask about this module" multiline maxLength={2000}
        style={{ borderWidth: 1, borderColor: PAPER.rule, borderRadius: 8, padding: 10, minHeight: 60, color: INK, backgroundColor: PAPER.bg }} />
      <Button label="ASK" disabled={!said.trim() || p.busy} onPress={() => { p.ask(said.trim()); setSaid(""); }} />
    </Page>
  );
}
