import { keptChoice } from "./kept-choice";
import type { PassageRows } from "@hifth/core";

/**
 * What a look-alike list does with a passage row when a verse inside the
 * passage is listed on its own too, and where the reader's choice is kept.
 *
 * About 40 verses list both, mostly in the Moses and Iblis stories, so a hafiz
 * sees two or three rows for one memory (docs/design/knowledge-graph-commentary.md,
 * item 47). All three ways are built and kept here as a setting. The owner
 * picked the verse under its passage on 2026-10-12, so that is the default:
 *
 *   group  the verses inside the passage sit, indented, right under it
 *   both   every row where it was
 *   drop   the passage row is left out; its verses keep their own rows
 */
export type { PassageRows };

/** In settings order. */
export const PASSAGE_ROWS: readonly PassageRows[] = ["group", "both", "drop"];

/** Versioned: a way that later changes what it does gets a new key. */
export const PASSAGE_ROWS_KEY = "hifth.passage-rows.v1";

/** The way this device chose, or the verse under its passage when it never chose. */
export const [savedPassageRows, rememberPassageRows, usePassageRows] = keptChoice<PassageRows>(PASSAGE_ROWS_KEY, PASSAGE_ROWS, "group");
