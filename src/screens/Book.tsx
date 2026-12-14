// THE BOOK: the section's text as blocks (book.ts), its boxes on a card of their own, a diagram named by its caption.
import { Text, View } from "react-native";
import { blocks, type Block, type Span } from "../book";
import { DIM, INK, PAPER } from "./ui";

const Line = ({ spans, size = 15 }: { spans: Span[]; size?: number }) => (
  <Text style={{ color: INK, fontSize: size, lineHeight: size * 1.5 }}>
    {spans.map((s, i) => <Text key={i} style={{ fontWeight: s.bold ? "700" : "400", fontStyle: s.italic ? "italic" : "normal" }}>{s.text}</Text>)}
  </Text>
);
const BOX_TINT = { spotlight: "#efe4c8", tryit: "#dfead8", caution: "#ecdcd6" } as const;

function One({ b }: { b: Block }) {
  if (b.kind === "para") return <Line spans={b.spans} />;
  if (b.kind === "list")
    return <View style={{ gap: 4 }}>{b.items.map((it, i) => (
      <View key={i} style={{ flexDirection: "row", gap: 8 }}><Text style={{ color: INK, width: 18 }}>{b.ordered ? `${i + 1}.` : "•"}</Text><View style={{ flex: 1 }}><Line spans={it} /></View></View>))}</View>;
  if (b.kind === "diagram")
    return <View style={{ borderWidth: 1, borderColor: PAPER.rule, borderRadius: 6, padding: 10 }}><Text style={{ color: DIM, fontStyle: "italic" }}>{b.caption.map((s) => s.text).join("")}</Text></View>;
  return (
    <View style={{ backgroundColor: BOX_TINT[b.box], borderRadius: 8, padding: 12, gap: 8 }}>
      <Text style={{ color: INK, fontWeight: "800", letterSpacing: 1 }}>{b.title}</Text>
      {b.blocks.map((x, i) => <One key={i} b={x} />)}
    </View>
  );
}

export function Book({ text }: { text: string }) {
  return <View style={{ gap: 12 }}>{blocks(text).map((b, i) => <One key={i} b={b} />)}</View>;
}
