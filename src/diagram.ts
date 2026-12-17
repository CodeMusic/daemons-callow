// A lesson's diagram (the user, 2026-12-16: "callow lessons to have diagrams too"): the teacher names its parts, in one
// of five shapes (the companion's teaching.ts), and here it is worked out into what the screen draws, row by row, without
// React. Whatever the site hands over is checked; a shape that does not hold together draws nothing. Every word DRAFT.

export type Diagram =
  | { kind: "flow" | "cycle"; title: string; steps: string[] }
  | { kind: "parts"; title: string; whole: string; parts: string[] }
  | { kind: "compare"; title: string; sides: [string, string]; rows: [string, string][] }
  | { kind: "map"; title: string; links: { from: string; to: string; label: string }[] };

/** what the screen draws, top to bottom */
export type Row =
  | { kind: "box"; text: string; strong?: boolean }          // a box on its own line
  | { kind: "arrow"; text: string }                          // a downward arrow, and what it says
  | { kind: "grid"; items: string[] }                        // boxes side by side, wrapping
  | { kind: "pair"; left: string; right: string; head?: boolean }   // two columns
  | { kind: "link"; from: string; to: string; label: string };      // from, an arrow that says, to

const MOST = 40;
const str = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, MOST) : "");
const strs = (v: unknown, most: number) => (Array.isArray(v) ? v.map(str).filter(Boolean).slice(0, most) : []);

/** the diagram the site handed over, checked; null when there is none or it does not hold together */
export function diagramIn(v: unknown): Diagram | null {
  if (!v || typeof v !== "object") return null;
  const d = v as Record<string, unknown>, title = str(d.title);
  if (d.kind === "flow" || d.kind === "cycle") { const steps = strs(d.steps, 7); return steps.length >= 2 ? { kind: d.kind, title, steps } : null; }
  if (d.kind === "parts") { const whole = str(d.whole), parts = strs(d.parts, 7); return whole && parts.length >= 2 ? { kind: "parts", title, whole, parts } : null; }
  if (d.kind === "compare") {
    const sides = strs(d.sides, 2), rows = (Array.isArray(d.rows) ? d.rows : []).map((r) => strs(r, 2)).filter((r) => r.length === 2).slice(0, 6);
    return sides.length === 2 && rows.length ? { kind: "compare", title, sides: [sides[0], sides[1]], rows: rows.map((r) => [r[0], r[1]] as [string, string]) } : null;
  }
  if (d.kind === "map") {
    const links = (Array.isArray(d.links) ? d.links : []).map((l) => (l && typeof l === "object" ? l as Record<string, unknown> : {}))
      .map((l) => ({ from: str(l.from), to: str(l.to), label: str(l.label) })).filter((l) => l.from && l.to).slice(0, 8);
    return links.length >= 2 ? { kind: "map", title, links } : null;
  }
  return null;
}

/** the rows to draw */
export function rowsOf(d: Diagram): Row[] {
  if ("steps" in d) {
    const out: Row[] = [];
    d.steps.forEach((s, i) => { if (i) out.push({ kind: "arrow", text: "" }); out.push({ kind: "box", text: s }); });
    if (d.kind === "cycle") out.push({ kind: "arrow", text: `and back to ${d.steps[0]}` });
    return out;
  }
  if (d.kind === "parts") return [{ kind: "box", text: d.whole, strong: true }, { kind: "arrow", text: "is made of" }, { kind: "grid", items: d.parts }];
  if (d.kind === "compare") return [{ kind: "pair", left: d.sides[0], right: d.sides[1], head: true }, ...d.rows.map(([left, right]): Row => ({ kind: "pair", left, right }))];
  return d.links.map((l): Row => ({ kind: "link", from: l.from, to: l.to, label: l.label || "leads to" }));
}

/** the diagram in words, for VoiceOver */
export function diagramSaid(d: Diagram): string {
  const t = d.title ? `${d.title}. ` : "";
  if ("steps" in d) return t + d.steps.join(", then ") + (d.kind === "cycle" ? `, and back to ${d.steps[0]}.` : ".");
  if (d.kind === "parts") return t + `${d.whole} is made of ${d.parts.join(", ")}.`;
  if (d.kind === "compare") return t + d.rows.map(([a, b]) => `${d.sides[0]}: ${a}. ${d.sides[1]}: ${b}.`).join(" ");
  return t + d.links.map((l) => `${l.from} ${l.label || "leads to"} ${l.to}.`).join(" ");
}
