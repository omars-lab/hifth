import { keptChoice } from "./kept-choice";

/**
 * Which way the look-alike signs' arrows point, and where the reader's choice
 * is kept.
 *
 * The signs say where the other verse is: "≈" then a small arrow for an earlier
 * or a later surah. The book and the page slider run right to left, so later
 * pages lie to the left, and the slider's own arrows already follow the book
 * (docs/design/knowledge-graph-commentary.md, item 8). The owner chose on
 * 2026-10-12; the other way stays a setting:
 *
 *   book     later points left and earlier right, as the pages lie (the default)
 *   reading  later points right, the way "next" runs in English
 */
export type LookalikeArrows = "book" | "reading";

/** In settings order. */
export const LOOKALIKE_ARROWS: readonly LookalikeArrows[] = ["book", "reading"];

/** Versioned: a way that later changes what it does gets a new key. */
export const LOOKALIKE_ARROWS_KEY = "hifth.lookalike-arrows.v1";

/** The way this device chose, or the book's way when it never chose. */
export const [savedLookalikeArrows, rememberLookalikeArrows, useLookalikeArrows] = keptChoice<LookalikeArrows>(LOOKALIKE_ARROWS_KEY, LOOKALIKE_ARROWS, "book");

/**
 * A sign's small mark as the reader chose it. The signs are written the reading
 * way (← earlier, → later); the book's way turns the two arrows round.
 */
export function arrowFor(mark: string, choice: LookalikeArrows): string {
  if (choice === "reading") return mark;
  return mark === "←" ? "→" : mark === "→" ? "←" : mark;
}
