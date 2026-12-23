/**
 * The print's words, verse by verse, read from the cached ligature pages.
 *
 * Moved here from `probe-tajweed-words.mjs` on 2026-12-23, unchanged, when a
 * second probe (`probe-tajweed-letters.mjs`) needed the same read. Two copies
 * of a reader are two chances to disagree about what a word is, and both
 * probes fold what this returns.
 *
 * A local attribute scan rather than `readTheirs`: that reader exists to build
 * geometry and parses every path in the file to do it, which is minutes of work
 * for a question that needs no boxes at all — and it drops `data-waw-alatf`,
 * which the fold's second correction is entirely about.
 *
 * The pages live only in the gitignored cache (`lib/candidate-pages.mjs`), and
 * nothing read here is written to the repo by this file.
 */
import { candidatePage } from "./candidate-pages.mjs";
import { WAQF } from "./mushaf-frame.mjs";

const WORD = /<g id="md-word-\d+"([^>]*)>/g;
const attr = (s, name) => {
  const m = s.match(new RegExp(`${name}="([^"]*)"`));
  return m ? m[1] : null;
};
const unescape = (s) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

/** A word that is nothing but pause/hizb marks — ink the Tanzil text does not carry. */
export const isMark = (text) => [...text].length > 0 && [...text].every((c) => WAQF.has(c));

/**
 * Every page's words: `byAyah` is "surah:ayah" → Map(printIndex → { hafs, waw,
 * mark }), and `bytes` is how much was read. `fetchMissing` downloads a page
 * the cache lacks; without it a missing page is an error naming the fix.
 * `onPage(page)` is called after each page, for a caller that reports progress.
 */
export async function readPrintWords({ fetchMissing = false, onPage } = {}) {
  const byAyah = new Map();
  let bytes = 0;
  for (let page = 1; page <= 604; page += 1) {
    const { body } = await candidatePage(page, { offline: !fetchMissing });
    bytes += body.length;
    const svg = body.toString("utf8");
    for (const m of svg.matchAll(WORD)) {
      const a = m[1];
      const surah = Number(attr(a, "data-surah"));
      const aya = Number(attr(a, "data-aya"));
      const idx = Number(attr(a, "data-word-index-in-ayah"));
      const hafs = attr(a, "data-hafs");
      if (!surah || !aya || !idx || hafs == null) continue;
      const key = `${surah}:${aya}`;
      if (!byAyah.has(key)) byAyah.set(key, new Map());
      const text = unescape(hafs);
      // `mark` is decided here, not in the fold: WAQF is a fact about this
      // corpus and the fold is arithmetic over it. See lib/tajweed-fold.mjs.
      byAyah
        .get(key)
        .set(idx, { hafs: text, waw: attr(a, "data-waw-alatf") === "true", mark: isMark(text) });
    }
    onPage?.(page);
  }
  return { byAyah, bytes };
}

/** The print's words for one ayah, or null if the indices are not 1..n contiguous. */
export function wordsOf(byAyah, key) {
  const m = byAyah.get(key);
  if (!m) return null;
  const idxs = [...m.keys()].sort((a, b) => a - b);
  for (let i = 0; i < idxs.length; i += 1) if (idxs[i] !== i + 1) return null;
  return idxs.map((i) => m.get(i));
}
