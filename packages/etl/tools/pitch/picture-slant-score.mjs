/**
 * How well the slant read off the page pictures stands in for a reader: every
 * note read by hand has its slanted runs taken off, the pictures' slant (and
 * then the transliteration marks) laid on again, and each run the reader marked
 * is scored against what came back. Prints counts only, never a note's words.
 *
 * Each word's usual lean is learned from the hand-read notes (word-lean.mjs), so
 * a note must not be judged by what it taught: the surahs are cut into six
 * parts, and each part is scored on what the other five taught.
 *
 *   node packages/etl/tools/pitch/picture-slant-score.mjs
 *
 * Needs the pitch notes built (extract.mjs) and the pictures read (page-words.mjs).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SLANT_END, SLANT_START, slantMarkedTerms } from "./italics.mjs";
import { placedShare, readingsOf, slantFromPictures, wordsToRead } from "./picture-slant.mjs";
import { learnLean } from "./word-lean.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../../../..");
const main = dirname(resolve(repo, execFileSync("git", ["rev-parse", "--git-common-dir"], { cwd: repo, encoding: "utf8" }).trim()));
const book = [resolve(repo, "../books/books/study-quran"), resolve(main, "../books/books/study-quran")].find((d) => existsSync(join(d, "tafseer-bundle")));
if (!book) throw new Error("no captured book beside this checkout");
const built = join(repo, "apps/web/public/assets/private/study-quran");
const { italics: rows, readUpright = [] } = JSON.parse(readFileSync(join(book, "raw/note-fixes.hand.json"), "utf8"));
const readVerses = new Set([...rows.map((r) => r.verse), ...readUpright]);

/** A note's text with its runs taken off, and where the runs were. */
function unslant(note) {
  const runs = [];
  let plain = "";
  for (const ch of note) {
    if (ch === SLANT_START) runs.push([plain.length, -1]);
    else if (ch === SLANT_END) runs.at(-1)[1] = plain.length;
    else plain += ch;
  }
  return { plain, runs };
}

const tally = { pictures: {}, "pictures then marks": {} };
const edges = { pictures: {}, "pictures then marks": {} };
/** How one edge of a run differs: the text between where the book puts it and where it came back. */
function edge(text, a, b) {
  if (a === b) return "same";
  const between = text.slice(Math.min(a, b), Math.max(a, b));
  const n = (between.match(/[\p{L}\p{N}]+/gu) ?? []).length;
  if (!n) return "by punctuation";
  return `${n > 2 ? "3+" : n} word(s) ${a < b ? "in" : "out"}`;
}
// Every picture read for its lean so far, as the build lists them (extract.mjs).
const readPictures = existsSync(join(book, ".work/slant"))
  ? readdirSync(join(book, ".work/slant"))
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.replace(/\.json$/, ".png"))
  : [];
const wordTally = { pictures: {}, "pictures then marks": {} };
let notes = 0;
let unread = 0;
const bySurah = [];
for (const surah of [...new Set([...readVerses].map((v) => Number(v.split(":")[0])))].sort((a, b) => a - b)) {
  const shard = join(built, `${surah}.json`);
  const src = join(book, "tafseer-bundle", `${String(surah).padStart(3, "0")}.json`);
  if (!existsSync(shard) || !existsSync(src)) continue;
  const verses = JSON.parse(readFileSync(shard, "utf8")).verses;
  const read = [...new Set([...readVerses].filter((v) => Number(v.split(":")[0]) === surah).flatMap((v) => verses[v]?.commentary ?? []))];
  const pictures = wordsToRead(surah, JSON.parse(readFileSync(src, "utf8")), readPictures, (png) => {
    const path = join(book, ".work/slant", png.replace(/\.png$/, ".json"));
    return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
  });
  unread += pictures.unread.length;
  bySurah.push({ read, pictureWords: pictures.words, readings: readingsOf(read, pictures.words) });
}
const PARTS = 6;
for (const [i, { read, pictureWords }] of bySurah.entries()) {
  const lean = learnLean(bySurah.filter((_, k) => k % PARTS !== i % PARTS).flatMap((s) => s.readings));
  const truth = read.map(unslant);
  notes += truth.length;
  const v = { all: { commentary: truth.map((t) => t.plain) } };
  slantFromPictures(v, pictureWords, new Set(), lean);
  const afterPictures = v.all.commentary.map((n) => unslant(n).runs);
  slantMarkedTerms(v, new Set());
  const afterMarks = v.all.commentary.map((n) => unslant(n).runs);
  for (const [name, got] of [["pictures", afterPictures], ["pictures then marks", afterMarks]]) {
    const t = tally[name];
    const w = wordTally[name];
    truth.forEach(({ plain, runs }, n) => {
      const mine = got[n];
      for (const run of runs) {
        const over = mine.filter(([s, e]) => s < run[1] && e > run[0]);
        const kind = !over.length
          ? "missed"
          : over.length > 1
            ? "split"
            : over[0][0] === run[0] && over[0][1] === run[1]
              ? "whole"
              : "edges differ";
        t[kind] = (t[kind] ?? 0) + 1;
        if (kind === "edges differ") {
          const key = `start ${edge(plain, run[0], over[0][0])}, end ${edge(plain, over[0][1], run[1])}`;
          edges[name][key] = (edges[name][key] ?? 0) + 1;
        }
      }
      for (const run of mine) if (!runs.some(([s, e]) => s < run[1] && e > run[0])) t["slanted where the book is upright"] = (t["slanted where the book is upright"] ?? 0) + 1;
      // Word by word: each word is slanted in the book or not, and here or not.
      for (const m of plain.matchAll(/[\p{L}\p{N}]+/gu)) {
        const inside = (spans) => spans.some(([s, e]) => m.index >= s && m.index < e);
        const key = `${inside(runs) ? "book slants" : "book upright"}, ${inside(mine) ? "slanted here" : "upright here"}`;
        w[key] = (w[key] ?? 0) + 1;
      }
    });
  }
}
const runs = rows.length ? Object.values(tally.pictures).reduce((a, b) => a + b, 0) - (tally.pictures["slanted where the book is upright"] ?? 0) : 0;
console.log(`notes read by hand: ${notes}, their slanted runs: ${runs}, pictures not yet read: ${unread}`);
for (const name of Object.keys(tally)) {
  console.log(`${name}: runs ${JSON.stringify(tally[name])}`);
  console.log(`${name}: words ${JSON.stringify(wordTally[name])}`);
  console.log(`${name}: edges that differ ${JSON.stringify(Object.entries(edges[name]).sort((x, y) => y[1] - x[1]))}`);
}

// Every note, read by hand or not: how many of its words the build can set in one place among the
// pictures it reads for the surah. Only such a word can take its slant from the print. Where many
// cannot, a note is printed on a picture nobody read for it (surahs 103 to 111 until 2026-12-23) or
// its passages stand in two pictures, and whole passages stay upright with no other sign.
const leanWords = (png) => {
  const path = join(book, ".work/slant", png.replace(/\.png$/, ".json"));
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
};
const LEAST = Number(process.env.LEAST_PLACED ?? 95);
const share = { words: 0, placed: 0 };
const thin = [];
const per = [];
for (let surah = 1; surah <= 114; surah++) {
  const shard = join(built, `${surah}.json`);
  const src = join(book, "tafseer-bundle", `${String(surah).padStart(3, "0")}.json`);
  if (!existsSync(shard) || !existsSync(src)) continue;
  const all = new Set(Object.values(JSON.parse(readFileSync(shard, "utf8")).verses).flatMap((v) => v.commentary ?? []));
  const one = placedShare([...all], wordsToRead(surah, JSON.parse(readFileSync(src, "utf8")), readPictures, leanWords).words);
  share.words += one.words;
  share.placed += one.placed;
  const in100 = Math.floor((100 * one.placed) / one.words);
  per.push(in100);
  if (in100 < LEAST) thin.push(`${surah} (${in100} in 100)`);
}
per.sort((a, b) => a - b);
console.log(`every note's words the build can place in the pictures read for its surah: ${share.placed} of ${share.words}`);
console.log(`by surah, in 100: lowest ${per[0]}, middle ${per[per.length >> 1]}, highest ${per.at(-1)}`);
console.log(`surahs where under ${LEAST} in 100 are placed: ${thin.length ? thin.join(", ") : "none"}`);
