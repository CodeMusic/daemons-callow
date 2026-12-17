import { describe, expect, it } from "vitest";
import { diagramIn, diagramSaid, rowsOf } from "../src/diagram";

describe("a lesson's diagram", () => {
  it("draws a flow as boxes and arrows, and a cycle back round", () => {
    const c = diagramIn({ kind: "cycle", title: "Rain", steps: ["Sea", "Cloud", "Rain"] })!;
    expect(rowsOf(c)).toEqual([{ kind: "box", text: "Sea" }, { kind: "arrow", text: "" }, { kind: "box", text: "Cloud" },
      { kind: "arrow", text: "" }, { kind: "box", text: "Rain" }, { kind: "arrow", text: "and back to Sea" }]);
    expect(diagramSaid(c)).toBe("Rain. Sea, then Cloud, then Rain, and back to Sea.");
  });
  it("draws parts, a comparison and a map", () => {
    expect(rowsOf(diagramIn({ kind: "parts", title: "", whole: "Cell", parts: ["Nucleus", "Wall"] })!))
      .toEqual([{ kind: "box", text: "Cell", strong: true }, { kind: "arrow", text: "is made of" }, { kind: "grid", items: ["Nucleus", "Wall"] }]);
    expect(rowsOf(diagramIn({ kind: "compare", title: "", sides: ["Oak", "Pine"], rows: [["broad", "needles"]] })!)[0])
      .toEqual({ kind: "pair", left: "Oak", right: "Pine", head: true });
    expect(rowsOf(diagramIn({ kind: "map", title: "", links: [{ from: "Sun", to: "Grass", label: "" }, { from: "Grass", to: "Rabbit", label: "feeds" }] })!))
      .toEqual([{ kind: "link", from: "Sun", to: "Grass", label: "leads to" }, { kind: "link", from: "Grass", to: "Rabbit", label: "feeds" }]);
  });
  it("draws nothing for what does not hold together, and keeps labels short", () => {
    expect(diagramIn(null)).toBeNull();
    expect(diagramIn({ kind: "spiral", steps: ["a", "b"] })).toBeNull();
    expect(diagramIn({ kind: "flow", steps: ["only"] })).toBeNull();
    expect(diagramIn({ kind: "compare", sides: ["a"], rows: [["x", "y"]] })).toBeNull();
    const long = diagramIn({ kind: "flow", steps: ["x".repeat(90), "b", 3, "c", "d", "e", "f", "g", "h"] }) as { steps: string[] };
    expect(long.steps[0].length).toBe(40);
    expect(long.steps).toHaveLength(7);
  });
});
