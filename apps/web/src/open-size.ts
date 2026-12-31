import { keptChoice } from "./kept-choice";

/**
 * How big a page opens when a link or a hop lands on a verse, with one page
 * showing, and where the reader's choice is kept.
 *
 * A link or a hop frames its verse a little closer than the whole page (155%),
 * so the letters are larger; on a large iPad held upright that fills the width
 * and runs past the foot of the screen, and the page slides. The owner asked on
 * 2026-10-13 for it to be a setting (docs/PLAN.md, item 98):
 *
 *   closer  a little closer than the whole page, as before (the default)
 *   whole   the whole page at once, so nothing slides
 *
 * With the book open both pages already show whole, so this is for one page:
 * an iPad held upright, and a phone.
 */
export type OpenSize = "closer" | "whole";

/** In settings order. */
export const OPEN_SIZES: readonly OpenSize[] = ["closer", "whole"];

/** Versioned: a size that later changes what it does gets a new key. */
export const OPEN_SIZE_KEY = "hifth.open-size.v1";

/** The size this device chose, or a little closer when it never chose. */
export const [savedOpenSize, rememberOpenSize, useOpenSize] = keptChoice<OpenSize>(OPEN_SIZE_KEY, OPEN_SIZES, "closer");

/** The size to ask a hop for, or undefined to let it frame the verse as it does. */
export function openZoom(choice: OpenSize): number | undefined {
  return choice === "whole" ? 1 : undefined;
}
