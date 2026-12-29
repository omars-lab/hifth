/**
 * Changing which tools stand on the bar: put one away, move one, take a
 * ready-made set. Only the settings list needs this (ToolChooser.tsx), so it is
 * apart from tool-choice.ts, which loads with the page.
 */
import { MARK_AIMS, type MarkTools } from "./mark-tools";
import { KEPT_TOOLS, isAway, type ToolChoice } from "./tool-choice";

/** Ready-made sets, each naming the tools it shows. */
export const TOOL_SETS = {
  revise: ["read", "select", "mistake", "jump", "bookmark"],
  study: ["read", "select", "highlight", "note", "sign", "word", "bookmark"],
  teach: ["read", "select", "mistake", "note", "sign", "word", "highlight", "crop"],
} as const;
export type ToolSet = keyof typeof TOOL_SETS;

/**
 * Put a tool away, or bring it back. The one button for three takes all three
 * with it, so switching to three buttons later does not bring two of them back.
 */
export function toggleTool(choice: ToolChoice, name: string, shape: MarkTools): ToolChoice {
  if (KEPT_TOOLS.includes(name)) return choice;
  const names: readonly string[] = shape === "one" && name === "note" ? MARK_AIMS : [name];
  const others = choice.hidden.filter((n) => !names.includes(n));
  return { ...choice, hidden: isAway(choice, name, shape) ? others : [...others, ...names] };
}

/** Move a tool one place earlier (-1) or later (1); `shown` is the list as it stands. */
export function moveTool(choice: ToolChoice, shown: readonly string[], name: string, by: -1 | 1): ToolChoice {
  const from = shown.indexOf(name);
  const to = from + by;
  if (from < 0 || to < 0 || to >= shown.length) return choice;
  const order = [...shown];
  [order[from], order[to]] = [order[to]!, order[from]!];
  return { ...choice, order };
}

/** A ready-made set as a choice, out of the tools this bar has. */
export function setAsChoice(set: ToolSet, all: readonly string[]): ToolChoice {
  const show: readonly string[] = TOOL_SETS[set];
  // The eraser is in no set's list because it belongs to all of them, last.
  return { order: [...show, "erase"], hidden: all.filter((n) => n !== "erase" && !show.includes(n)) };
}

/** Whether two choices put the same tools away, in the same order. */
export function sameChoice(a: ToolChoice, b: ToolChoice): boolean {
  return a.order.join() === b.order.join() && [...a.hidden].sort().join() === [...b.hidden].sort().join();
}
