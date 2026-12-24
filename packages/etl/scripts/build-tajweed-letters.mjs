#!/usr/bin/env node
/**
 * build:tajweed-letters: which printed letters each tajweed rule covers, one
 * file per page, for the app to draw a rule on its letter and not on the whole
 * verse.
 *
 * A TRIAL, ON THREE PAGES. This is the data for a rough build
 * (`apps/web/src/tajweed-letters/overlay.ts`, reached only through
 * `make dev-tajweed-letters`). The files go beside that module, not among the
 * app's public files, so no public build carries them. It writes
 * pages 7, 89 and 355 unless `--pages` says otherwise: two pages whose letter
 * cut has been looked at word by word, and the page with the most two-count
 * madd places. When it goes to all 604 pages it gets a fingerprint that is
 * checked offline, like the letter files.
 *
 * Input:
 *   - data/tajweed/tajweed.hafs.uthmani-pause-sajdah.json (see PROVENANCE.md):
 *     each rule as a span of codepoints in a typed text this repo does not hold
 *   - the print's own words (`lib/print-word-text.mjs`, the gitignored page
 *     cache), which `lib/tajweed-letters.mjs` folds the spans onto
 *   - assets/words/<edition>/<page>.json: which page each print word is on
 *   - assets/letters/<edition>/<page>.json: which words the letter cut holds
 *   - data/tajweed/letter-cuts-found-wrong.json: words whose cut a person
 *     looked at and found wrong
 *   - data/tajweed/tajweed-words.probe.json: the verses whose typed text does
 *     not line up with the print (ten today); their places are left out
 *
 * Output: apps/web/src/tajweed-letters/trial-pages/<page>.json
 *   { page, v: 1, verses: { "<surah>:<ayah>": { "<source rule>": [word, letter, kind, …] } } }
 * `kind` is `KIND` in `lib/tajweed-letters.mjs`. The rule names are the
 * source's eighteen, as in the tajweed shards; which colour a rule paints as
 * is decided when the page is painted (skins/<edition>/tajweed/rules.json).
 * The file says what the source says and nothing about how to draw it.
 *
 *   node scripts/build-tajweed-letters.mjs              write the trial pages
 *   node scripts/build-tajweed-letters.mjs --check      fail if a written file differs from what would be written
 *   node scripts/build-tajweed-letters.mjs --pages 7,89 other pages
 *
 * Prints counts only, as `ev=` lines.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readPrintWords, wordsOf } from "./lib/print-word-text.mjs";
import { KIND, entriesOf, foldWithLetters, piecesOf } from "./lib/tajweed-letters.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const EDITION = "hafs-kfqc";
const DATA = join(HERE, "..", "data", "tajweed");
const ASSETS = join(HERE, "..", "..", "..", "apps", "web", "public", "assets");
// Beside the trial module, which the bundler drops from every normal build with all it imports.
const OUT = join(HERE, "..", "..", "..", "apps", "web", "src", "tajweed-letters", "trial-pages");
const TRIAL_PAGES = [7, 89, 355];

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1];
};
const check = process.argv.includes("--check");
const pages = arg("--pages", TRIAL_PAGES.join(",")).split(",").map(Number);
const log = (ev, fields) => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${Object.entries(fields).map(([k, v]) => `${k}=${v}`).join(" ")}`);

const pagesOf = (folder) => readdirSync(join(ASSETS, folder, EDITION)).filter((f) => /^\d+\.json$/.test(f));
const read = (path) => JSON.parse(readFileSync(path, "utf8"));

const tajweed = read(join(DATA, "tajweed.hafs.uthmani-pause-sajdah.json"));
const notLinedUp = new Set(Object.keys(read(join(DATA, "tajweed-words.probe.json")).residual.named));
const foundWrong = new Set(Object.values(read(join(DATA, "letter-cuts-found-wrong.json")).words).flat());

/** "s:a" → Map(print word number → page). A verse can run over two pages. */
const pageOf = new Map();
for (const file of pagesOf("words")) {
  const shard = read(join(ASSETS, "words", EDITION, file));
  for (const [key, w] of Object.entries(shard.words)) {
    if (!pageOf.has(key)) pageOf.set(key, new Map());
    for (let i = 0; i < w.boxes.length; i += 1) pageOf.get(key).set(Number(w.from) + i, Number(shard.page));
  }
}

/** Words the letter files hold, as "s:a#word". A word of one letter is held, with no lines. */
const cutWords = new Set();
for (const file of pagesOf("letters")) {
  for (const [key, words] of Object.entries(read(join(ASSETS, "letters", EDITION, file)).words)) {
    for (const idx of Object.keys(words)) cutWords.add(`${key}#${idx}`);
  }
}

const { byAyah } = await readPrintWords({ fetchMissing: process.argv.includes("--fetch") });
const basmala = wordsOf(byAyah, "1:1");
const want = new Set(pages);
const byPage = new Map(pages.map((p) => [p, {}]));
const count = { places: 0, entries: 0, signOnly: 0, wholeWord: 0, versesLeftOut: 0 };

for (const rec of tajweed) {
  const key = `${rec.surah}:${rec.ayah}`;
  const onPages = new Set(pageOf.get(key)?.values() ?? []);
  if (![...onPages].some((p) => want.has(p))) continue;
  const words = wordsOf(byAyah, key);
  if (!words) throw new Error(`build:tajweed-letters: no print words for ${key}. Run with --fetch to fill the page cache.`);
  if (notLinedUp.has(key)) {
    count.versesLeftOut += 1;
    continue;
  }
  // A fold that throws stops the build: these three pages were measured clean
  // (`probe-tajweed-letters.mjs`), so a throw is a change someone must look at.
  const fold = foldWithLetters({ surah: rec.surah, ayah: rec.ayah, words, basmala });
  for (const a of rec.annotations) {
    if (a.end > fold.cps.length) continue;
    const pieces = piecesOf(fold.hosts, a.start, a.end);
    let counted = false;
    for (const page of onPages) {
      if (!want.has(page)) continue;
      const entries = entriesOf(pieces, {
        keep: (word) => pageOf.get(key).get(word) === page,
        wholeWord: (word) => !cutWords.has(`${key}#${word}`) || foundWrong.has(`${key}#${word}`),
      });
      if (entries.length === 0) continue;
      const rules = (byPage.get(page)[key] ??= {});
      (rules[a.rule] ??= []).push(...entries);
      if (!counted) count.places += 1;
      counted = true;
      for (let i = 2; i < entries.length; i += 3) {
        count.entries += 1;
        if (entries[i] & KIND.sign) count.signOnly += 1;
        if (entries[i] & KIND.whole) count.wholeWord += 1;
      }
    }
  }
}

let differ = 0;
for (const page of pages) {
  const text = `${JSON.stringify({ page, v: 1, verses: byPage.get(page) })}\n`;
  const path = join(OUT, `${page}.json`);
  if (check) {
    const same = existsSync(path) && readFileSync(path, "utf8") === text;
    if (!same) differ += 1;
    log("tajweed_letters_check", { page, same });
  } else {
    mkdirSync(OUT, { recursive: true });
    writeFileSync(path, text);
    log("tajweed_letters_wrote", { page, bytes: text.length, verses: Object.keys(byPage.get(page)).length });
  }
}
log("tajweed_letters_counted", { pages: pages.length, places: count.places, entries: count.entries, sign_only: count.signOnly, whole_word: count.wholeWord, verses_left_out: count.versesLeftOut });
if (differ) {
  console.error(`build:tajweed-letters: ${differ} page file(s) differ from what the build would write. Run it without --check and read the diff.`);
  process.exit(1);
}
