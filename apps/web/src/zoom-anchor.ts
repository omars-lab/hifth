import { keptChoice } from "./kept-choice";

/**
 * Where the zoom buttons grow the page from, and where the reader's choice is
 * kept (docs/PLAN.md, item 66).
 *
 * A button has no finger to grow from, so the stage picks the height. It used
 * to be the middle of the page, always: with a verse chosen low on the page,
 * three presses carried the whole verse below the screen, and its note was left
 * pointing at nothing. Both ways are built and kept here as a setting:
 *
 *   verse   the page grows from the chosen verse, so the verse stays where the
 *           reader was looking (the default); with no verse chosen, the middle.
 *   middle  the page grows from its middle, as it always did.
 *
 * Only the height: across the page is `zoom-across.ts` (PLAN item 100).
 * Its own module, free of CSS, as `run-follow.ts` is.
 */
export type ZoomAnchor = "verse" | "middle";

/** In settings order. */
export const ZOOM_ANCHORS: readonly ZoomAnchor[] = ["verse", "middle"];

/** Versioned: a way that later changes what it does gets a new key. */
export const ZOOM_ANCHOR_KEY = "hifth.zoom.anchor.v1";

/** A verse's lines, top of the first to bottom of the last, in screen pixels. */
export interface VerseSpan {
  top: number;
  bottom: number;
}

/** The way this device chose, or the chosen verse when it never chose. */
export const [savedZoomAnchor, rememberZoomAnchor, useZoomAnchor] = keptChoice<ZoomAnchor>(ZOOM_ANCHOR_KEY, ZOOM_ANCHORS, "verse");

/** The verse a press grows from: the chosen one, unless the reader set the middle. */
export function verseToGrowFrom(choice: ZoomAnchor, verse: VerseSpan | null): VerseSpan | null {
  return choice === "middle" ? null : verse;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/**
 * The height a press grows the page from: the middle of the verse, kept inside
 * the page's box, or the middle of the box with no verse to follow.
 *
 * Growing by `k` about a height `y` puts a point `p` at `y + (p - y) * k`. When
 * a note covers part of the stage, `free` is the part it leaves, and growing
 * from the verse's middle can carry the verse's last line under the note (an
 * iPad held upright, the note across the page's foot: docs/PLAN.md, item 68).
 * So, growing, the height moves just enough that the grown verse stays inside
 * the free part; a verse too tall for it keeps its first line at the top, where
 * a hafiz starts reading. Shrinking never pushes the verse out, so it shrinks
 * from its middle.
 */
export function zoomAnchorY(verse: VerseSpan | null, box: VerseSpan, k = 1, free: VerseSpan = box): number {
  if (!verse) return (box.top + box.bottom) / 2;
  const middle = clamp((verse.top + verse.bottom) / 2, box.top, box.bottom);
  if (k <= 1) return middle;
  // The lowest height that keeps the last line above the free part's foot,
  // and the highest that keeps the first line below its top.
  const lowest = (verse.bottom * k - free.bottom) / (k - 1);
  const highest = (verse.top * k - free.top) / (k - 1);
  return lowest <= highest ? clamp(middle, lowest, highest) : highest;
}
