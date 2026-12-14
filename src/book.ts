// THE BOOK as the app draws it: the house course's text (DAEMONS tools/school_export.py) is a small markdown -- paragraphs,
// **bold**, *italic*, lists, and ::: boxes (Research Spotlight, Try It, A Closer Look) and ::: diagram blocks. This turns it
// into blocks without React, so the tests read it as the screen will.
export type Span = { text: string; bold?: boolean; italic?: boolean };
export type BoxKind = "spotlight" | "tryit" | "caution";
export type Block =
  | { kind: "para"; spans: Span[] }
  | { kind: "list"; ordered: boolean; items: Span[][] }
  | { kind: "box"; box: BoxKind; title: string; blocks: Block[] }
  | { kind: "diagram"; name: string; caption: Span[] };

/** **bold** and *italic*, in that order; anything else is plain words */
export function spans(text: string): Span[] {
  const out: Span[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let at = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push(m[1] !== undefined ? { text: m[1], bold: true } : { text: m[2], italic: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out.filter((s) => s.text.length);
}

const BOX: Record<string, BoxKind> = { spotlight: "spotlight", tryit: "tryit", caution: "caution" };
/** a box's own title is its first line, [Title]{.bh}; a box with none takes its kind's (DRAFT) */
export const BOX_TITLE: Record<BoxKind, string> = { spotlight: "Research Spotlight", tryit: "Try It", caution: "A Closer Look" };

export function blocks(md: string): Block[] {
  const lines = md.replace(/\r/g, "").split("\n");
  const out: Block[] = [];
  let i = 0;
  const para: string[] = [];
  const flush = () => { if (para.length) out.push({ kind: "para", spans: spans(para.join(" ").replace(/\s+/g, " ").trim()) }); para.length = 0; };
  while (i < lines.length) {
    const line = lines[i];
    const open = /^:::\s*(.*)$/.exec(line);
    if (open && open[1]) {
      flush();
      const inner: string[] = [];
      for (i++; i < lines.length && !/^:::\s*$/.test(lines[i]); i++) inner.push(lines[i]);
      i++;
      const diag = /^diagram (\w+)$/.exec(open[1].trim());
      if (diag) { out.push({ kind: "diagram", name: diag[1], caption: spans(inner.join(" ").trim()) }); continue; }
      const cls = /\.(spotlight|tryit|caution)\b/.exec(open[1]);
      const head = /^\[(.+)\]\{\.bh\}\s*$/.exec(inner[0] ?? "");
      const box = BOX[cls?.[1] ?? "spotlight"];
      out.push({ kind: "box", box, title: head ? head[1] : BOX_TITLE[box], blocks: blocks((head ? inner.slice(1) : inner).join("\n")) });
      continue;
    }
    const item = /^(\s*)(-|\d+\.)\s+(.*)$/.exec(line);
    if (item) {
      flush();
      const ordered = item[2] !== "-", items: string[] = [];
      while (i < lines.length) {
        const m = /^(\s*)(-|\d+\.)\s+(.*)$/.exec(lines[i]);
        if (m) items.push(m[3]);
        else if (lines[i].trim() && /^\s+/.test(lines[i]) && items.length) items[items.length - 1] += " " + lines[i].trim();
        else break;
        i++;
      }
      out.push({ kind: "list", ordered, items: items.map((t) => spans(t)) });
      continue;
    }
    if (!line.trim()) flush(); else para.push(line.trim());
    i++;
  }
  flush();
  return out;
}
