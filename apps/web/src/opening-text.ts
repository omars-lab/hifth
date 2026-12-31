import { keptChoice } from "./kept-choice";

/**
 * How the book's two opening pages lay out their text, and where the reader's
 * choice is kept.
 *
 * Those two pages are drawn as the text block alone, smaller than every other
 * page's, and now sit on paper the same size as the rest
 * (docs/design/knowledge-graph-commentary.md, item 36). Both ways of filling
 * that paper were built; the owner picked the first, and the other stays here
 * as a setting rather than being thrown away:
 *
 *   large  the text spans the page's width, larger than on other pages
 *   even   the text keeps the size of type every other page uses, in the middle
 *
 * Its own module, free of CSS, so the e2e tier imports the key rather than
 * retyping it — the discipline `card-edge.ts` keeps.
 */
export type OpeningText = "large" | "even";

/** In settings order. */
export const OPENING_TEXTS: readonly OpeningText[] = ["large", "even"];

/** Versioned: a way that later changes what it does gets a new key. */
export const OPENING_TEXT_KEY = "hifth.opening.text.v1";

/** The way this device chose, or large text when it never chose. */
export const [savedOpeningText, rememberOpeningText, useOpeningText] = keptChoice<OpeningText>(OPENING_TEXT_KEY, OPENING_TEXTS, "large");
