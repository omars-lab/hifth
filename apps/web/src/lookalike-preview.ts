import { keptChoice } from "./kept-choice";
import type { Edge } from "@hifth/core";

/**
 * What a closed look-alike row shows of the words the two verses share, and
 * where the reader's choice is kept (docs/design/lookalike-rows.md, item 6).
 *
 * A row whose two verses share one stretch had nothing under its name; the
 * shared words, which are exactly where a hafiz slides, showed only once the
 * row was opened. Every way is built and kept here as a setting:
 *
 *   picture  the shared words cut from the printed page, under the row's name
 *   count    how many words they share ("Shares 4 words")
 *   none     the row as it was; the comparison is one tap away
 */
export type LookalikePreview = "picture" | "count" | "none";

/** In settings order. */
export const LOOKALIKE_PREVIEWS: readonly LookalikePreview[] = ["picture", "count", "none"];

/** Versioned: a way that later changes what it does gets a new key. */
export const LOOKALIKE_PREVIEW_KEY = "hifth.lookalike-preview.v1";

const DEFAULT: LookalikePreview = "picture";

/** The way this device chose, or the picture when it never chose. */
export const [savedLookalikePreview, rememberLookalikePreview, useLookalikePreview] = keptChoice<LookalikePreview>(LOOKALIKE_PREVIEW_KEY, LOOKALIKE_PREVIEWS, DEFAULT);

/** The other verse's shared words, as the print numbers them. */
export interface SharedRun {
  /** Bare `"2:123"`: the verse the words are cut from. */
  readonly key: string;
  /** The page that verse is printed on. */
  readonly page: number;
  readonly from: number;
  readonly to: number;
  /** How many print words the run covers. */
  readonly words: number;
}

/**
 * The run a closed row shows, or null when the pair does not share one stretch
 * (a pair alike loosely, or whose words come more than once, already says so in
 * its own line). It is the other verse's side, because the reader knows their
 * own verse; for a passage, the verse inside it that matches best.
 */
export function sharedRun(edge: Edge): SharedRun | null {
  if (edge.match || !edge.span || !edge.toSpan) return null;
  const [from, to] = edge.toSpan.from;
  if (to < from || edge.span.from[1] < edge.span.from[0]) return null;
  const key = (edge.like?.to ?? edge.to).split("/").pop() as string;
  return { key, page: edge.like?.page ?? edge.page, from, to, words: to - from + 1 };
}
