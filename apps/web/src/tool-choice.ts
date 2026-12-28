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
 * Changing the choice is in tool-choice-edit.ts, which loads with the settings:
 * the bar needs only what is here.
 *
 * Its own module, free of React and CSS, so the e2e tier imports the key rather
 * than retyping it, as with `mark-tools.ts`.
 */
import { isMarkAim, type MarkTools } from "./mark-tools";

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
