import { keptChoice } from "./kept-choice";

/**
 * Which sign the look-alike buttons wear, and where the reader's choice is kept.
 *
 * The owner found "≈" then a small arrow an odd pair and asked for a sign made
 * for it (page comment of 2026-12-28; docs/design/lookalike-rows.md, question ⑳).
 * Three drawn signs were built beside today's; the owner picked two rings on
 * 2026-12-29 (waiting-list row D37), since the other two already mean "list" and
 * "copy" in most apps. The rest stay a setting. The way (this surah, earlier,
 * later) stays the smaller part.
 *
 *   today  "≈", as before
 *   lines  two lines of verse alike, each ending in its verse's sign
 *   rings  two rings that overlap, as the two verses' words do (the default)
 *   pages  a page with another behind it: this verse, again, elsewhere
 */
export type LookalikeSign = "today" | "lines" | "rings" | "pages";

/** In settings order. */
export const LOOKALIKE_SIGNS: readonly LookalikeSign[] = ["today", "lines", "rings", "pages"];

/** Versioned: a sign that later changes what it means gets a new key. */
export const LOOKALIKE_SIGN_KEY = "hifth.lookalike-sign.v1";

/** What a device that never chose gets. */
export const DEFAULT_LOOKALIKE_SIGN: LookalikeSign = "rings";

/** The sign this device chose, or two rings when it never chose. */
export const [savedLookalikeSign, rememberLookalikeSign, useLookalikeSign] = keptChoice<LookalikeSign>(LOOKALIKE_SIGN_KEY, LOOKALIKE_SIGNS, DEFAULT_LOOKALIKE_SIGN);
