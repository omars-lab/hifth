#!/usr/bin/env node
/**
 * Where each letter of each word may be divided from the next, per page.
 *
 * The data behind letters in the word tool (docs/decisions/letter-parts.md,
 * A: cut the print at the joins). lib/letter-cuts.mjs finds the cuts in the
 * print's own ink; this writes what a reader needs to see one letter of a word
 * on its own — the dividing lines between neighbouring letters — and nothing
 * else. `probe-letter-cuts.mjs` draws the same lines for the eye.
 *
 *     { "page": 7, "words": { "2:38": { "1": [121, [71, 140, 0, 15, -11], …] } } }
 *
 * Keyed like the word shard: verse, then this print's word index. A word's
 * value is its dividing lines, right to left (see `encodeLines` for how a line
 * is written). A word with n letters has n−1 lines; a word the cut could not
 * be trusted on is absent, and the word tool shows its signs and the whole word
 * as before. **No spelling ships**: the print spells each word at build time
 * (its own `data-hafs`, lib/letter-spelling.mjs) so the cut knows how many
 * letters to find, and only the lines leave. Until 2026-12-10 the corpus spelled
 * them, through the word map; the print's own spelling gives the same lines on
 * 81,080 of 81,082 words and cuts 694 more (own-root-table step 6), and
 * `--spelling corpus` still builds the old way, for comparison.
 *
 *   node packages/etl/scripts/build-letters.mjs                 every page
 *   node packages/etl/scripts/build-letters.mjs --pages 1-50    some pages
 *   node packages/etl/scripts/build-letters.mjs --jobs 8        how many at once
 *   node packages/etl/scripts/build-letters.mjs --hung line --out <dir>
 *                                                               the old way: a meem under a kaf left with it
 *   node packages/etl/scripts/build-letters.mjs --spelling corpus --out <dir>
 *                                                               the old way, into a scratch folder
 *
 * About 10 s a page, so the whole print is run a page per process, several at
 * once. Reads the committed page drawings, word and sign shards, and the local
 * cache of the print's ligature pages (pnpm align --rebuild --fetch downloads
 * it once), so it gives the same bytes wherever that cache is the pinned one.
 */
import { fork } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { cpus } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { cutPage, dividers, encodeLines, HUNG_RULES } from "./lib/letter-cuts.mjs";
import { LETTERS_PIN_FILE, pagesCopy } from "./lib/pages-copy.mjs";
import { EDITION, WORDS_DIR } from "./lib/segmentation.mjs";

const RES = 12;

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1];
};
// Where each word's letters come from: the print's own text, or (the old way) the corpus.
const SPELLING = arg("--spelling", "print");
if (!["print", "corpus"].includes(SPELLING)) throw new Error(`--spelling is print or corpus, not "${SPELLING}"`);
// How a final meem that hangs under a kaf is parted: "neck" (what ships since 2027-01-01) or "line" (the old way).
const HUNG = arg("--hung", "neck");
if (!HUNG_RULES.includes(HUNG)) throw new Error(`--hung is ${HUNG_RULES.join(", ")}, not "${HUNG}"`);
const OUT = arg("--out", join(WORDS_DIR, "..", "letters", EDITION));

/** Cut one page and write its shard; returns the counts for the summary line. */
function buildPage(page) {
  const words = JSON.parse(readFileSync(join(WORDS_DIR, EDITION, `${page}.json`), "utf8")).words;
  const { results } = cutPage(page, { res: RES, spelling: SPELLING, hung: HUNG });
  const out = {};
  const count = { words: results.length, cut: 0, uncut: 0 };
  for (const r of results) {
    if (r.status !== "cut") { count.uncut += 1; continue; }
    const { lines, overlap } = dividers(r, RES);
    // A line that had to cross a letter's ink would show part of one letter
    // with the next: leave the word whole.
    if (overlap) { count.uncut += 1; continue; }
    const entry = words[r.key];
    const box = entry.boxes[r.print - entry.from];
    (out[r.key] ??= {})[r.print] = encodeLines(lines, box);
    count.cut += 1;
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `${page}.json`), `${JSON.stringify({ page, words: out })}\n`);
  return count;
}

if (process.argv.includes("--one")) {
  // A worker: one page, its counts sent back.
  const page = Number(arg("--one"));
  process.send?.({ page, ...buildPage(page) });
} else {
  const [a, b] = (arg("--pages", "1-604")).split("-").map(Number);
  const pages = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
  const jobs = Number(arg("--jobs", String(Math.max(1, cpus().length - 1))));
  const self = fileURLToPath(import.meta.url);
  const total = { words: 0, cut: 0, uncut: 0 };
  let next = 0;
  const run = () =>
    new Promise((resolve, reject) => {
      const step = () => {
        if (next >= pages.length) return resolve();
        const page = pages[next++];
        const child = fork(self, ["--one", String(page), "--spelling", SPELLING, "--hung", HUNG, "--out", OUT], { stdio: ["ignore", "inherit", "inherit", "ipc"] });
        child.on("message", (m) => {
          for (const k of Object.keys(total)) total[k] += m[k];
          console.log(`ev=page page=${m.page} words=${m.words} cut=${m.cut} uncut=${m.uncut}`);
        });
        child.on("exit", (code) => (code === 0 ? step() : reject(new Error(`page ${page} failed (${code})`))));
      };
      step();
    });
  await Promise.all(Array.from({ length: Math.min(jobs, pages.length) }, run));
  // The whole print, built the way that ships: say which pages it was cut from.
  if (pages.length === 604 && !process.argv.includes("--out") && SPELLING === "print" && HUNG === "neck") {
    const REPO = join(fileURLToPath(import.meta.url), "..", "..", "..", "..");
    const pagePin = JSON.parse(readFileSync(join(REPO, "packages", "etl", "data", "pages", "quran-svg.pin.json"), "utf8"));
    const pin = { $comment: "Which copy of the pages the letter lines were cut from. Written by build-letters.mjs, read by gate:pages.", pagesCopy: pagesCopy(pagePin), cut: total.cut, words: total.words };
    writeFileSync(join(REPO, LETTERS_PIN_FILE), `${JSON.stringify(pin, null, 2)}\n`);
  }
  console.log(`build-letters — ${pages.length} pages, ${total.cut} of ${total.words} words cut (${((100 * total.cut) / total.words).toFixed(1)}%), ${total.uncut} left whole → ${OUT}`);
}
