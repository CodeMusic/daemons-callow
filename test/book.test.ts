import { describe, expect, it } from "vitest";
import { blocks, spans } from "../src/book";

describe("THE BOOK's small markdown", () => {
  it("reads bold and italic, and leaves the rest plain", () => {
    expect(spans("a **b** and *c* d")).toEqual([{ text: "a " }, { text: "b", bold: true }, { text: " and " }, { text: "c", italic: true }, { text: " d" }]);
  });
  it("joins a paragraph's lines and splits on a blank line", () => {
    expect(blocks("one\ntwo\n\nthree")).toEqual([{ kind: "para", spans: [{ text: "one two" }] }, { kind: "para", spans: [{ text: "three" }] }]);
  });
  it("reads a list, ordered or not, with a line carried on", () => {
    const b = blocks("- first\n  goes on\n- second\n\n1. a\n2. b");
    expect(b[0]).toEqual({ kind: "list", ordered: false, items: [[{ text: "first goes on" }], [{ text: "second" }]] });
    expect(b[1]).toMatchObject({ kind: "list", ordered: true });
  });
  it("reads a box with its own title, or its kind's", () => {
    const b = blocks("::: {.box .tryit}\n[Watch a daemon]{.bh}\nDo **this**.\n:::\n\n::: {.box .spotlight}\nA study.\n:::");
    expect(b[0]).toEqual({ kind: "box", box: "tryit", title: "Watch a daemon", blocks: [{ kind: "para", spans: [{ text: "Do " }, { text: "this", bold: true }, { text: "." }] }] });
    expect(b[1]).toMatchObject({ kind: "box", box: "spotlight", title: "Research Spotlight" });
  });
  it("reads a diagram and its caption", () => {
    expect(blocks("::: diagram loop\nThe *loop*.\n:::\n")).toEqual([{ kind: "diagram", name: "loop", caption: [{ text: "The " }, { text: "loop", italic: true }, { text: "." }] }]);
  });
});
