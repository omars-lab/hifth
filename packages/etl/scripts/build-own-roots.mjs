#!/usr/bin/env node
/**
 * Build the app's root shards from our own root table (own-root-table, step 5), into a folder
 * git ignores. The app keeps today's shards: the table still lacks about 1,600 words a person
 * has to settle, and a scholar looks at it before it reaches readers. So nothing this writes
 * ships until a later change points the app at it.
 *
 * Inputs, all openly licensed or our own:
 *   --table  the validator's table, chapter,verse,word,root (quran-root-validator `make draft`)
 *   --masaq  MASAQ version 5 (CC BY 4.0), to line its word numbers up with the print's
 *   the print's own word files (the same ligature cache the letter lines use) and
 *   data/pages/ayah-pages.json for each verse's page.
 *
 *   node packages/etl/scripts/build-own-roots.mjs --table <draft.csv> --masaq <MASAQ.csv> [--out <dir>]
 *
 * Output: <out>/ayah/<surah>.json, <out>/root/<bucket>.json, NOTICE.txt, report.json (counts).
 *
 * With --review <review.csv> (the validator's `make review` sheet) it writes, instead, a page
 * linking each place on the sheet to the reader at its printed word, so the person reviewing
 * reads the word on the page they know (default packages/etl/out/own-roots/review-links.html,
 * --review-out to change), and the same links as a JSON file beside it (review-links.json) for
 * the validator's review hub. Positions only, no text. `make own-roots-review`.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { TOTAL_AYAHS } from "@hifth/core";
import { printLetters, printSpellingsForPage } from "./lib/letter-spelling.mjs";
import { alignVerse, buildOwnShards, byLine, readMasaq, readReview, readTable, reviewLinks, reviewPage } from "./lib/own-roots.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..", "..");
const DATA = join(HERE, "..", "data");
const PAGES = 604;
const GZ_LIMIT = 50 * 1024;

const log = (ev, fields = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${fields}`.trim());

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) {
    if (fallback !== undefined) return fallback;
    throw new Error(`ev=own_roots_missing_arg want=--${name}: see the usage at the top of build-own-roots.mjs`);
  }
  return process.argv[i + 1];
}

const tablePath = resolve(arg("table"));
const masaqPath = resolve(arg("masaq"));
const edition = JSON.parse(readFileSync(join(REPO, "apps", "web", "public", "assets", "manifest.json"), "utf8")).edition;
const outDir = resolve(arg("out", join(REPO, "packages", "etl", "out", "own-roots", edition)));

log("own_roots_start", `table=${tablePath} masaq=${masaqPath} out=${outDir}`);
const rows = readTable(readFileSync(tablePath, "utf8"));
const masaq = readMasaq(readFileSync(masaqPath, "utf8"), printLetters);

const AYAH_PAGES = JSON.parse(readFileSync(join(DATA, "pages", "ayah-pages.json"), "utf8"));
if (AYAH_PAGES.length !== TOTAL_AYAHS) throw new Error(`ev=own_roots_bad_pages entries=${AYAH_PAGES.length} want=${TOTAL_AYAHS}`);

log("own_roots_print_read_start", `pages=${PAGES}`);
const print = new Map(); // "s:a" → [{idx, letters}]
for (let page = 1; page <= PAGES; page++) {
  for (const [key, words] of printSpellingsForPage(page)) {
    if (!print.has(key)) print.set(key, []);
    for (const [idx, letters] of words) print.get(key).push({ idx, letters });
  }
}
log("own_roots_print_read_done", `verses=${print.size}`);

const places = new Map();
for (const [key, tokens] of print) {
  const words = masaq.get(key);
  places.set(key, words ? alignVerse(words, tokens) : null);
}

// --review <review.csv>: also write a page linking each place on the validator's review sheet
// to the reader at its printed word (own-root-table step 4), then stop.
const reviewPath = process.argv.includes("--review") ? resolve(arg("review")) : null;
if (reviewPath) {
  const reviewOut = resolve(arg("review-out", join(REPO, "packages", "etl", "out", "own-roots", "review-links.html")));
  const reviewRows = readReview(readFileSync(reviewPath, "utf8"));
  mkdirSync(dirname(reviewOut), { recursive: true });
  const placesOf = (s, a) => places.get(`${s}:${a}`) ?? null;
  const base = `https://hifth.app/read/#/${edition}`;
  writeFileSync(reviewOut, reviewPage(reviewRows, placesOf, base));
  // The same links as a file the validator's review hub reads (make hub LINKS=…).
  const linksOut = reviewOut.replace(/\.html$/, "") + ".json";
  const links = reviewLinks(reviewRows, placesOf, base);
  writeFileSync(linksOut, JSON.stringify(links));
  log("own_roots_review_done", `rows=${reviewRows.length} places=${reviewRows.reduce((n, r) => n + r.places.length, 0)} linked=${Object.keys(links).length} out=${reviewOut} links=${linksOut}`);
  process.exit(0);
}

const built = buildOwnShards({
  rows,
  placesOf: (s, a) => places.get(`${s}:${a}`) ?? null,
  pageOf: (abs) => AYAH_PAGES[abs - 1],
});

rmSync(outDir, { recursive: true, force: true });
mkdirSync(join(outDir, "ayah"), { recursive: true });
mkdirSync(join(outDir, "root"), { recursive: true });
let largest = 0;
const write = (relative, json) => {
  const gz = gzipSync(json, { level: 9 }).length;
  if (gz >= GZ_LIMIT) throw new Error(`ev=own_roots_over_budget file=${relative} gz=${gz} limit=${GZ_LIMIT}`);
  largest = Math.max(largest, gz);
  writeFileSync(join(outDir, relative), json);
};
for (let surah = 1; surah <= 114; surah++) write(join("ayah", `${surah}.json`), byLine(built.ayah.get(surah) ?? []));
built.root.forEach((bucket, b) => write(join("root", `${b}.json`), byLine(bucket)));
writeFileSync(
  join(outDir, "NOTICE.txt"),
  "Roots from our own root table, built from openly licensed sources:\n" +
    "- MASAQ version 5 (Sawalha and others), CC BY 4.0, Mendeley Data 9yvrzxktmr version 5: the word pieces.\n" +
    "- Camel Morph MSA version 1.0 (CAMeL Lab, NYU Abu Dhabi), CC BY 4.0: the candidate roots.\n" +
    "Checked by https://github.com/omars-lab/quran-root-validator. These files hold roots and word places only, no Qur'an text.\n" +
    "Generated by packages/etl/scripts/build-own-roots.mjs.\n",
);
const report = { ...built.stats, largestGz: largest, versesLinedUp: [...places.values()].filter(Boolean).length };
writeFileSync(join(outDir, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
log("own_roots_done", Object.entries(report).map(([k, v]) => `${k}=${v}`).join(" "));
