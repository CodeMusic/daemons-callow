// A lesson's diagram, laid out as src/diagram.ts works it out: boxes and arrows in the house's paper and ink, no picture
// to load and nothing a model drew. VoiceOver reads it as words. Every word DRAFT.
import { Text, View } from "react-native";
import { Sheet } from "@daemons/kit/components";
import { diagramIn, diagramSaid, rowsOf, type Row } from "../diagram";
import { DIM, INK } from "./ui";

const box = { borderWidth: 2, borderColor: INK, borderRadius: 6, paddingVertical: 6, paddingHorizontal: 10, alignItems: "center" as const };
const Box = ({ text, strong }: { text: string; strong?: boolean }) => (
  <View style={[box, strong ? { backgroundColor: INK } : null]}>
    <Text style={{ color: strong ? "#fff" : INK, fontWeight: strong ? "800" : "600", textAlign: "center" }}>{text}</Text>
  </View>
);
const Arrow = ({ text }: { text: string }) => (
  <View style={{ alignItems: "center", marginVertical: 2 }}>
    <Text style={{ color: INK, fontSize: 18, lineHeight: 20 }}>↓</Text>
    {text ? <Text style={{ color: DIM, fontStyle: "italic", fontSize: 12 }}>{text}</Text> : null}
  </View>
);

function RowOf({ r }: { r: Row }) {
  if (r.kind === "box") return <Box text={r.text} strong={r.strong} />;
  if (r.kind === "arrow") return <Arrow text={r.text} />;
  if (r.kind === "grid") return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>{r.items.map((t, i) => <Box key={i} text={t} />)}</View>
  );
  if (r.kind === "pair") return (
    <View style={{ flexDirection: "row", gap: 6, marginBottom: 6 }}>
      <View style={{ flex: 1 }}><Box text={r.left} strong={r.head} /></View>
      <View style={{ flex: 1 }}><Box text={r.right} strong={r.head} /></View>
    </View>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 }}>
      <View style={{ flex: 1 }}><Box text={r.from} /></View>
      <View style={{ alignItems: "center", maxWidth: 90 }}>
        <Text style={{ color: DIM, fontStyle: "italic", fontSize: 12, textAlign: "center" }}>{r.label}</Text>
        <Text style={{ color: INK, fontSize: 18 }}>→</Text>
      </View>
      <View style={{ flex: 1 }}><Box text={r.to} /></View>
    </View>
  );
}

export function Diagram({ value }: { value: unknown }) {
  const d = diagramIn(value);
  if (!d) return null;
  return (
    <Sheet>
      <View accessible accessibilityLabel={`Diagram. ${diagramSaid(d)}`}>
        <Text style={{ color: INK, fontWeight: "800", letterSpacing: 1, marginBottom: 8 }}>{d.title ? d.title.toUpperCase() : "THE DIAGRAM"}</Text>
        {rowsOf(d).map((r, i) => <RowOf key={i} r={r} />)}
      </View>
    </Sheet>
  );
}
