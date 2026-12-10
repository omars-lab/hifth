/**
 * Each word's letters for the letter cut, from the print's own text.
 *
 * The cut needs to know how many letters a word has and which of them join the
 * next (lib/letter-cuts.mjs). It took them from the Quranic Arabic Corpus,
 * through the map between the corpus's word numbers and the print's. The print
 * spells its own words (`data-hafs` on the MushafDatabase ligature pages,
 * candidate-pages.mjs), word for word with the ink the cut divides, so neither
 * the corpus nor the map is needed (own-root-table, step 6). The same move put
 * the look-alike runs on the print's own words (decision adjacency-span-source).
 *
 * The ligature pages live only in a local cache, and nothing here is written to
 * the repo: the spelling is used at build time and only the dividing lines ship.
 */
import { existsSync, readFileSync } from "node:fs";
import { cachedPagePath } from "./candidate-pages.mjs";
import { readTheirs, WAQF } from "./mushaf-frame.mjs";
import { buckwalter } from "./segmentation.mjs";
import { normalise } from "../morphology.mjs";

/** A word's letters, right to left, in the alphabet the cut uses; signs and small marks dropped. */
export function printLetters(arabic) {
  return [...normalise(buckwalter(arabic))];
}

/** A token that is only pause marks: the print numbers it, but it has no letters to cut. */
const isMark = (text) => text.length > 0 && [...text].every((c) => WAQF.has(c) || c === " ");

/** One ligature page → `"surah:ayah"` → print word number → its letters. */
export function printSpellingsOf(svg) {
  const out = new Map();
  for (const w of readTheirs(svg).words) {
    if (!w.hafs || isMark(w.hafs)) continue;
    const key = `${w.surah}:${w.aya}`;
    if (!out.has(key)) out.set(key, new Map());
    out.get(key).set(w.idx, printLetters(w.hafs));
  }
  return out;
}

/** One page's spellings, from the local cache of ligature pages. A missing page is an error naming the fix. */
export function printSpellingsForPage(page) {
  const path = cachedPagePath(page);
  if (!existsSync(path)) throw new Error(`page ${page}'s ligature file is not in the local cache; run pnpm align --rebuild --fetch once to download them`);
  return printSpellingsOf(readFileSync(path, "utf8"));
}
