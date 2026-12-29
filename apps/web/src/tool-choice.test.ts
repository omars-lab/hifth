import { beforeEach, describe, expect, it, vi } from "vitest";
import { toolsFor } from "./mark-tools";
import { TOOL_CHOICE_KEY, USUAL_TOOLS, chosenTools, inOrder, rememberToolChoice, savedToolChoice } from "./tool-choice";
import { TOOL_SETS, moveTool, sameChoice, setAsChoice, toggleTool } from "./tool-choice-edit";

const ALL = ["read", "select", "highlight", "bookmark", "note", "sign", "word", "mistake", "crop", "jump"].map((tool) => ({ tool }));
const list = (xs: readonly { tool: string }[]) => xs.map((x) => x.tool);

describe("which tools stand on the bar", () => {
  beforeEach(() => localStorage.clear());

  it("shows every tool in the usual order until the reader chooses", () => {
    expect(savedToolChoice()).toEqual(USUAL_TOOLS);
    expect(list(chosenTools(ALL, USUAL_TOOLS, "three", "select"))).toEqual(list(ALL));
  });

  it("puts a tool away, and shows it again only while it is on", () => {
    const c = toggleTool(USUAL_TOOLS, "crop", "three");
    expect(list(chosenTools(ALL, c, "three", "select"))).not.toContain("crop");
    expect(list(chosenTools(ALL, c, "three", "crop"))).toContain("crop");
    expect(toggleTool(c, "crop", "three")).toEqual(USUAL_TOOLS);
  });

  it("never puts Read or Select away, even from a saved value", () => {
    expect(toggleTool(USUAL_TOOLS, "read", "three")).toEqual(USUAL_TOOLS);
    localStorage.setItem(TOOL_CHOICE_KEY, JSON.stringify({ order: [], hidden: ["read", "select", "crop"] }));
    expect(savedToolChoice().hidden).toEqual(["crop"]);
  });

  it("treats the one button for Note, Harakat and Word as one tool, whichever it shows", () => {
    const c = toggleTool(USUAL_TOOLS, "note", "one");
    for (const aim of ["note", "sign", "word"] as const) {
      const one = toolsFor(ALL, "one", aim);
      expect(list(chosenTools(one, c, "one", "select"))).not.toContain(aim);
      expect(list(chosenTools(one, c, "one", aim))).toContain(aim);
      expect(list(chosenTools(one, USUAL_TOOLS, "one", "select"))).toContain(aim);
    }
    // Switched to three buttons, all three stay away, and come back together.
    for (const aim of ["note", "sign", "word"]) expect(list(chosenTools(ALL, c, "three", "select"))).not.toContain(aim);
    expect(toggleTool(c, "note", "one")).toEqual(USUAL_TOOLS);
    // As three buttons, putting Note away leaves the other two.
    const three = toggleTool(USUAL_TOOLS, "note", "three");
    expect(list(chosenTools(ALL, three, "three", "select"))).toEqual(expect.arrayContaining(["sign", "word"]));
  });

  it("keeps the one button while any of the three it stands for is not put away", () => {
    const three = toggleTool(USUAL_TOOLS, "note", "three");
    for (const aim of ["note", "sign", "word"] as const) expect(list(chosenTools(toolsFor(ALL, "one", aim), three, "one", "select"))).toContain(aim);
    // Unticking the shared row then puts all three away, and ticking it brings all three back.
    const none = toggleTool(three, "note", "one");
    expect([...none.hidden].sort()).toEqual(["note", "sign", "word"]);
    expect(toggleTool(none, "note", "one").hidden).toEqual([]);
  });

  it("keeps the place of a tool just put down", () => {
    const c = toggleTool(USUAL_TOOLS, "crop", "three");
    expect(list(chosenTools(ALL, c, "three", "select", "crop"))).toEqual(list(ALL));
  });

  it("moves a tool one place, and stops at the ends", () => {
    const shown = list(ALL);
    const c = moveTool(USUAL_TOOLS, shown, "mistake", -1);
    expect(list(inOrder(ALL, c, "three")).indexOf("mistake")).toBe(shown.indexOf("mistake") - 1);
    expect(moveTool(USUAL_TOOLS, shown, "read", -1)).toEqual(USUAL_TOOLS);
    expect(moveTool(USUAL_TOOLS, shown, "jump", 1)).toEqual(USUAL_TOOLS);
  });

  it("puts a tool added since the order was saved after the one it usually follows", () => {
    const saved = { order: ["read", "select", "mistake", "highlight"], hidden: [] };
    const now = ["read", "select", "highlight", "new", "mistake"].map((tool) => ({ tool }));
    expect(list(inOrder(now, saved, "three"))).toEqual(["read", "select", "mistake", "highlight", "new"]);
  });

  it("makes a ready-made set, and leaves the eraser on the bar", () => {
    const all = [...ALL, { tool: "erase" }];
    const c = setAsChoice("revise", list(all));
    expect(list(chosenTools(all, c, "three", "select"))).toEqual([...TOOL_SETS.revise, "erase"]);
    expect(sameChoice(c, setAsChoice("revise", list(all)))).toBe(true);
    expect(sameChoice(c, USUAL_TOOLS)).toBe(false);
  });

  it("remembers the choice, and survives a broken or refused store", () => {
    const c = { order: ["select", "read"], hidden: ["crop"] };
    rememberToolChoice(c);
    expect(savedToolChoice()).toEqual(c);
    localStorage.setItem(TOOL_CHOICE_KEY, "{not json");
    expect(savedToolChoice()).toEqual(USUAL_TOOLS);
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("private mode");
    });
    expect(savedToolChoice()).toEqual(USUAL_TOOLS);
    spy.mockRestore();
  });
});
