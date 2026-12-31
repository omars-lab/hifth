import { keptChoice } from "./kept-choice";

/**
 * Where a chosen verse's look-alikes show first, and where the reader's choice
 * is kept (docs/design/lookalike-rows.md, question ㉑).
 *
 * The owner found the buttons easy to pass over: they stand at the page's top
 * corner, often far from the verse (page comment of 2026-12-28).
 *
 *   buttons  the small buttons beside the page, as before
 *   card     a card by the verse: its look-alikes first, its tools under them
 *
 * On a phone there is no room beside a verse, so a phone keeps the buttons.
 */
export type LookalikePlace = "buttons" | "card";

/** In settings order. */
export const LOOKALIKE_PLACES: readonly LookalikePlace[] = ["buttons", "card"];

/** Versioned: a place that later changes what it does gets a new key. */
export const LOOKALIKE_PLACE_KEY = "hifth.lookalike-place.v1";

/** The place this device chose, or the buttons when it never chose. */
export const [savedLookalikePlace, rememberLookalikePlace, useLookalikePlace] = keptChoice<LookalikePlace>(LOOKALIKE_PLACE_KEY, LOOKALIKE_PLACES, "buttons");

type Box = { left: number; right: number; top: number; bottom: number };
const GAP = 12;
const EDGE = 8;

/** The whole card's width, in rem: VerseCard.module.css sets the same. */
export const CARD_REM = 20;

/**
 * Whether the desk at the page's outer side holds the whole card. Asked of the
 * whole card's width, never of the card as drawn: the slim one is narrower, and
 * a desk between the two widths would swap them for ever.
 */
export function deskHolds(page: Box, side: "left" | "right", width: number, viewWidth: number): boolean {
  return side === "right" ? page.right + GAP + width <= viewWidth - EDGE : page.left - GAP - width >= EDGE;
}

/**
 * Where the card stands: on the desk, level with the verse; or on the page,
 * under the verse or over it, clear of its lines. Null when neither side of the
 * verse has room in the window (a verse scrolled out of it has none), so the
 * card never stands on the verse it is about, nor out of sight.
 */
export function placeCard(
  on: "desk" | "page",
  verse: Box,
  page: Box,
  side: "left" | "right",
  card: { width: number; height: number },
  view: { width: number; top: number; bottom: number },
): { left: number; top: number } | null {
  if (on === "desk") {
    return {
      left: side === "right" ? page.right + GAP : page.left - GAP - card.width,
      top: Math.max(view.top + EDGE, Math.min(verse.top, view.bottom - EDGE - card.height)),
    };
  }
  const outer = side === "right" ? page.right - card.width - GAP : page.left + GAP;
  const left = Math.max(EDGE, Math.min(outer, view.width - EDGE - card.width));
  const top = [verse.bottom + GAP, verse.top - GAP - card.height].find(
    (y) => y >= view.top + EDGE && y + card.height <= view.bottom - EDGE,
  );
  return top === undefined ? null : { left, top };
}
