/**
 * Which tools stand on the page's tool bar, and in what order: the reader's
 * choice, and where it is kept.
 *
 * The owner asked on 2026-12-28 for the bar to be the reader's own. A tool put
 * away is only off the bar. Its key and its links still pick it, and while it
 * is on it stands on the bar again, so a reader can always see what is on and
 * put it down.
 *
 * Read and Select are never put away: they are how every other tool is put down.
 *
 * While Note, Harakat and Word share one button (mark-tools.ts) they are one
 * item here too, kept under Note's name. Hiding Note alone would otherwise take
 * all three away, since the shared button stands in Note's place.
 *
 * Its own module, free of React and CSS, so the e2e tier imports the key rather
 * than retyping it, as with `mark-tools.ts`.
 */
import { MARK_AIMS, isMarkAim, type MarkTools } from "./mark-tools";

export interface ToolChoice {
  /** Tools by name, in the reader's order. One not named keeps its usual place. */
  readonly order: readonly string[];
  /** Tools put away. */
  readonly hidden: readonly string[];
}

/** Every tool, in the usual order. */
export const USUAL_TOOLS: ToolChoice = { order: [], hidden: [] };

/** Versioned: a shape that later changes what it does gets a new key. */
export const TOOL_CHOICE_KEY = "hifth.tools.choice.v1";

/** The tools that can't be put away. */
export const KEPT_TOOLS: readonly string[] = ["read", "select"];

/** Ready-made sets, each naming the tools it shows. */
export const TOOL_SETS = {
  revise: ["read", "select", "mistake", "jump", "bookmark"],
  study: ["read", "select", "highlight", "note", "sign", "word", "bookmark"],
  teach: ["read", "select", "mistake", "note", "sign", "word", "highlight", "crop"],
} as const;
export type ToolSet = keyof typeof TOOL_SETS;

const names = (x: unknown): string[] =>
  Array.isArray(x) ? [...new Set(x.filter((n): n is string => typeof n === "string"))] : [];

export function savedToolChoice(): ToolChoice {
  try {
    const raw = JSON.parse(localStorage.getItem(TOOL_CHOICE_KEY) ?? "null") as Partial<ToolChoice> | null;
    if (!raw || typeof raw !== "object") return USUAL_TOOLS;
    return { order: names(raw.order), hidden: names(raw.hidden).filter((n) => !KEPT_TOOLS.includes(n)) };
  } catch {
    // Private mode, or a value that is not ours: the usual tools.
    return USUAL_TOOLS;
  }
}

export function rememberToolChoice(choice: ToolChoice): void {
  try {
    localStorage.setItem(TOOL_CHOICE_KEY, JSON.stringify(choice));
  } catch {
    /* nothing to do: see savedToolChoice */
  }
}

/** The name a tool is chosen under: Note's, for the one button that stands for three. */
export function choiceName(tool: string, shape: MarkTools): string {
  return shape === "one" && isMarkAim(tool) ? "note" : tool;
}

/** Every tool in the reader's order, those put away included: what the settings list shows. */
export function inOrder<T extends { tool: string }>(tools: readonly T[], choice: ToolChoice, shape: MarkTools): T[] {
  const place = (x: T) => choice.order.indexOf(choiceName(x.tool, shape));
  const placed = tools.filter((x) => place(x) >= 0).sort((a, b) => place(a) - place(b));
  // A tool the order does not name (one added since it was saved) goes straight
  // after the tool it usually follows, so an update never sends it to the end.
  const out = [...placed];
  tools.forEach((x, i) => {
    if (place(x) >= 0) return;
    const before = i === 0 ? -1 : out.indexOf(tools[i - 1]!);
    out.splice(before + 1, 0, x);
  });
  return out;
}

/** The tools the bar shows: the reader's, and whichever tool is on. */
export function chosenTools<T extends { tool: string }>(tools: readonly T[], choice: ToolChoice, shape: MarkTools, on: string): T[] {
  return inOrder(tools, choice, shape).filter((x) => x.tool === on || !choice.hidden.includes(choiceName(x.tool, shape)));
}

/**
 * Put a tool away, or bring it back. The one button for three takes all three
 * with it, so switching to three buttons later does not bring two of them back.
 */
export function toggleTool(choice: ToolChoice, name: string, shape: MarkTools): ToolChoice {
  if (KEPT_TOOLS.includes(name)) return choice;
  const names: readonly string[] = shape === "one" && name === "note" ? MARK_AIMS : [name];
  const others = choice.hidden.filter((n) => !names.includes(n));
  return { ...choice, hidden: choice.hidden.includes(name) ? others : [...others, ...names] };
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
