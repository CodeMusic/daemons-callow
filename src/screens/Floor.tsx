// A floor: its placard by the stairs, the syllabus on the desk, and its five topics.
import { Pressable, Text, View } from "react-native";
import { Sheet } from "@daemons/kit/components";
import type { View as V } from "../site";
import { DIM, INK, Page, Words } from "./ui";

export function Floor(p: { view: V; floor: string; placard: string | null; back: () => void; open: (lesson: string) => void }) {
  const f = p.view.course.floors.find((x) => x.floor === p.floor)!, read = new Set(p.view.read ?? []);
  return (
    <Page title={`${f.floor}  ${f.subject}`} back={p.back}>
      {p.placard && <Sheet><Words>{p.placard.split("\n\n").slice(1).join("\n\n")}</Words></Sheet>}
      {f.topics.map((t) => (
        <Pressable key={t.n} accessibilityRole="button" onPress={() => p.open(t.n)}>
          <Sheet><View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: INK, fontWeight: "700" }}>{t.n}  {t.title}</Text>
            <Text style={{ color: DIM }}>{read.has(t.n) ? "✓ read" : t.topic}</Text>
          </View></Sheet>
        </Pressable>
      ))}
    </Page>
  );
}
