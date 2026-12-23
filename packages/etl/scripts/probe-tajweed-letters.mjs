/**
 * probe:tajweed-letters — does a tajweed rule's span land on a printed LETTER
 * the app can already outline?
 *
 * `probe-tajweed-words.mjs` showed that a span lands in one printed word (or
 * two neighbours). The app ships a dividing line between every two letters of
 * a word (`assets/letters/…`, cut by `build-letters.mjs`), so the last step to
 * colouring the letter a rule is about, and not the whole verse, is: which
 * letter of that word? `lib/tajweed-letters.mjs` answers it for one span; this
 * runs it over every span in the source and counts what comes out.
 *
 * ## What it checks first, and stops on
 *
 * For every word in the shipped letter files, the number of dividing lines
 * must be one less than the number of letters THIS probe counts in the same
 * word. That proves the two things everything below leans on: the word
 * numbers here are the cutter's word numbers, and the spelling here is the
 * cutter's spelling. One mismatch and the letter numbers below mean nothing,
 * so the probe stops there.
 *
 * ## The classes: every span falls in exactly one, and they sum to the total
 *
 *   lettersCut      covers at least one letter, and every word it takes a
 *                   letter from has its dividing lines: drawable today
 *   lettersNotCut   covers a letter in a word the cutter left out
 *   signsOnly       covers no letter, only signs that sit on one (a vowel, a
 *                   small madd letter): the marks' job, not the letters'
 *   noLetterUnder   covers only codepoints that sit on no letter at all
 *   openingLine     touches the opening line the source sets before a
 *                   surah's first verse, which is not this verse's ink
 *   noWord          touches no word (a space)
 *   pastEnd         runs past the end of the rebuilt text
 *   foldRefused     the verse's words and the rebuilt text did not line up
 *
 * ## What this is not
 *
 * It checks numbers, not ink. "Letter 3 of word 5" is right by construction
 * only if the cutter's third outline is the third letter a reader sees; that
 * was looked at by eye on three pages when the cuts were made
 * (`docs/issues/letter-cut-lam-stroke.md`), not here. Whether the letter found
 * is the one a reader would point to for that rule is a reader's question and
 * is parked on the manual-testing list.
 *
 * A probe and not a gate, for the fold's reason: it reads the gitignored page
 * cache. Run with `--write` to save the counts; nothing but counts, rule names
 * and verse numbers is written.
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pin } from "./lib/candidate-pages.mjs";
import { printLetters } from "./lib/letter-spelling.mjs";
import { readPrintWords, wordsOf } from "./lib/print-word-text.mjs";
import { oracleOf } from "./lib/tajweed-fold.mjs";
import { foldWithLetters, piecesOf } from "./lib/tajweed-letters.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const TAJWEED = join(HERE, "..", "data", "tajweed", "tajweed.hafs.uthmani-pause-sajdah.json");
const RESULT = join(HERE, "..", "data", "tajweed", "tajweed-letters.probe.json");
const WORDS_RESULT = join(HERE, "..", "data", "tajweed", "tajweed-words.probe.json");
const LETTERS = join(HERE, "..", "..", "..", "apps", "web", "public", "assets", "letters", "hafs-kfqc");

const fetchMissing = process.argv.includes("--fetch");
const write = process.argv.includes("--write");
const pct = (n, d) => (d ? `${((n / d) * 100).toFixed(2)}%` : "n/a");
const line = (label, n, d) => console.log(`  ${label.padEnd(34)}: ${String(n).padStart(6)}${d ? `  (${pct(n, d)})` : ""}`);

console.log(`\n  probe:tajweed-letters — ${pin.candidate.repo} @ ${pin.candidate.commit.slice(0, 12)}`);
console.log("  from each tajweed span to the printed letters it covers\n");

const { byAyah } = await readPrintWords({ fetchMissing });

// ------------------------------------------------- the shipped letter lines --

/** "surah:ayah" → Map(print word number → how many dividing lines it has). */
const cut = new Map();
let cutWords = 0;
for (const file of readdirSync(LETTERS).filter((f) => /^\d+\.json$/.test(f))) {
  const page = JSON.parse(readFileSync(join(LETTERS, file), "utf8"));
  for (const [key, words] of Object.entries(page.words)) {
    if (!cut.has(key)) cut.set(key, new Map());
    for (const [idx, lines] of Object.entries(words)) {
      cut.get(key).set(Number(idx), lines.length);
      cutWords += 1;
    }
  }
}

// ---- check 1: the cutter's words and letters are this probe's words and letters
const mismatches = [];
for (const [key, words] of cut) {
  for (const [idx, lines] of words) {
    const word = byAyah.get(key)?.get(idx);
    const letters = word ? printLetters(word.hafs).length : null;
    if (letters === null || letters - 1 !== lines) mismatches.push({ key, word: idx, lines, letters });
  }
}
// The other direction, for the record: words with letters that have no entry.
let printWords = 0;
let leftOut = 0;
for (const [key, words] of byAyah) {
  for (const [idx, word] of words) {
    if (word.mark) continue;
    if (printLetters(word.hafs).length === 0) continue;
    printWords += 1;
    if (!cut.get(key)?.has(idx)) leftOut += 1;
  }
}

console.log("  check 1 — the letter files and this read agree on every word");
line("words in the letter files", cutWords);
line("lines ≠ letters − 1", mismatches.length, cutWords);
line("print words with letters", printWords);
line("of those, left out by the cutter", leftOut, printWords);
if (mismatches.length) {
  console.log("\n  ✗ stopped: the letter files and this read disagree, so no letter number below would mean anything.");
  for (const m of mismatches.slice(0, 10)) console.log(`      ${m.key} word ${m.word}: ${m.lines} lines, ${m.letters ?? "no such word"} letters`);
  console.log("    Rebuild the letter lines (make etl-check-slow says how) or find why the read differs.\n");
  process.exit(1);
}

// ----------------------------------------------------------------- the spans --

const CLASSES = ["lettersCut", "lettersNotCut", "signsOnly", "noLetterUnder", "openingLine", "noWord", "pastEnd", "foldRefused"];
const zero = () => Object.fromEntries(CLASSES.map((c) => [c, 0]));
const total = zero();
const byRule = new Map();
const odd = new Map(CLASSES.map((c) => [c, new Set()])); // verse numbers, for the classes that should be rare
const shape = { oneWord: 0, twoWords: 0, moreWords: 0 };
const width = { oneLetter: 0, twoLetters: 0, threeOrMore: 0 };
const signs = { carrierCut: 0, carrierNotCut: 0 };
const start = { onLetter: 0, onSign: 0, respelled: 0, notInWord: 0 };
// What counting letters on the typed text would have got wrong: spans whose
// first letter has a different number there than on the print's own spelling.
const typedCount = { same: 0, differs: 0 };
const typedCountVerses = new Set();
// Inside lettersCut: places that ALSO cover a sign whose own letter they do
// not cover (a vowel or a small madd letter, then the next letter). Filling
// the letters alone draws only part of such a place.
const alsoSigns = { lettersOnly: 0, lettersAndSigns: 0 };
let annotations = 0;
let ayahsRead = 0;
let oracleHits = 0;

// The verses the word-level probe names as not lining up with the typed text.
// A span there is classed like any other, but its place is known to be off by
// a codepoint or two from some point in the verse, so its letter is not to be
// trusted. They are counted apart so nobody reads "classed" as "right".
const leftover = new Set(Object.keys(JSON.parse(readFileSync(WORDS_RESULT, "utf8")).residual.named));
const inLeftover = zero();

const basmala = wordsOf(byAyah, "1:1");
const tajweed = JSON.parse(readFileSync(TAJWEED, "utf8"));

const hasCut = (key, piece) => cut.get(key)?.get(piece.print) === piece.of - 1;

/** The number a span's first letter would get if letters were counted on the typed text; null if it covers none. */
function firstLetterOnTypedText(fold, a) {
  for (const host of fold.hosts) {
    if (!(a.start < host.to && a.end > host.from) || host.print === null) continue;
    for (let i = Math.max(a.start, host.from); i < Math.min(a.end, host.to); i += 1) {
      const owner = host.owners[host.origin[i - host.from]];
      if (owner.sign || owner.k === null) continue;
      let before = 0;
      for (let j = host.from; j < i; j += 1) before += printLetters(fold.cps[j]).length;
      return { typed: before, print: owner.k };
    }
  }
  return null;
}

function classify(key, fold, a) {
  if (a.end > fold.cps.length) return "pastEnd";
  const pieces = piecesOf(fold.hosts, a.start, a.end);
  if (!pieces.length) return "noWord";
  if (pieces.some((p) => p.print === null)) return "openingLine";
  const lettered = pieces.filter((p) => p.letters.length);
  if (!lettered.length) {
    const carried = pieces.filter((p) => p.signsOn.length);
    if (!carried.length) return "noLetterUnder";
    if (carried.every((p) => hasCut(key, p))) signs.carrierCut += 1;
    else signs.carrierNotCut += 1;
    return "signsOnly";
  }
  if (!lettered.every((p) => hasCut(key, p))) return "lettersNotCut";
  if (lettered.length === 1) shape.oneWord += 1;
  else if (lettered.length === 2) shape.twoWords += 1;
  else shape.moreWords += 1;
  if (pieces.some((p) => p.signsOn.length)) alsoSigns.lettersAndSigns += 1;
  else alsoSigns.lettersOnly += 1;
  const n = lettered.reduce((t, p) => t + p.letters.length, 0);
  if (n === 1) width.oneLetter += 1;
  else if (n === 2) width.twoLetters += 1;
  else width.threeOrMore += 1;
  return "lettersCut";
}

for (const rec of tajweed) {
  const key = `${rec.surah}:${rec.ayah}`;
  const words = wordsOf(byAyah, key);
  if (!words) continue;
  ayahsRead += 1;

  let fold = null;
  try {
    fold = foldWithLetters({ surah: rec.surah, ayah: rec.ayah, words, basmala });
  } catch {
    fold = null;
  }

  for (const a of rec.annotations) {
    annotations += 1;
    const cls = fold ? classify(key, fold, a) : "foldRefused";
    total[cls] += 1;
    if (leftover.has(key)) inLeftover[cls] += 1;
    if (!byRule.has(a.rule)) byRule.set(a.rule, zero());
    byRule.get(a.rule)[cls] += 1;
    if (cls !== "lettersCut" && cls !== "signsOnly" && cls !== "lettersNotCut") odd.get(cls).add(key);
    if (fold && (cls === "lettersCut" || cls === "lettersNotCut")) {
      const first = firstLetterOnTypedText(fold, a);
      if (first) typedCount[first.typed === first.print ? "same" : "differs"] += 1;
      if (first && first.typed !== first.print) typedCountVerses.add(key);
    }

    // Where the span STARTS, for the spans whose first codepoint is the one
    // the rule expects (the fold's own check). Numbers, not ink: it says the
    // way back from the typed text lands on the same codepoint in the print.
    if (!fold) continue;
    const o = oracleOf(fold.cps, a);
    if (!o?.hit) continue;
    oracleHits += 1;
    const host = fold.hosts.find((h) => a.start >= h.from && a.start < h.to);
    if (!host || host.print === null) {
      start.notInWord += 1;
      continue;
    }
    const printCp = [...words[host.print - 1].hafs][host.origin[a.start - host.from]];
    if (printCp !== fold.cps[a.start]) start.respelled += 1;
    else if (host.owners[host.origin[a.start - host.from]].sign) start.onSign += 1;
    else start.onLetter += 1;
  }
}

const sum = CLASSES.reduce((t, c) => t + total[c], 0);

console.log("\n  the spans, each in exactly one class");
line("verses read", ayahsRead);
line("spans", annotations);
for (const c of CLASSES) line(c, total[c], annotations);
line("classes sum to", sum);

const leftoverSpans = CLASSES.reduce((t, c) => t + inLeftover[c], 0);
console.log("\n  of those, in the verses the word-level probe names as not lining up");
line("verses", leftover.size);
line("spans", leftoverSpans, annotations);
line("classed lettersCut there", inLeftover.lettersCut);

console.log("\n  spans drawable on letters today (lettersCut)");
line("in one word", shape.oneWord, total.lettersCut);
line("across two words", shape.twoWords, total.lettersCut);
line("across more", shape.moreWords, total.lettersCut);
line("one letter", width.oneLetter, total.lettersCut);
line("two letters", width.twoLetters, total.lettersCut);
line("three or more", width.threeOrMore, total.lettersCut);
line("letters only", alsoSigns.lettersOnly, total.lettersCut);
line("letters, and a sign besides", alsoSigns.lettersAndSigns, total.lettersCut);

console.log("\n  spans on signs only");
line("the letter under them has its lines", signs.carrierCut, total.signsOnly);
line("it does not", signs.carrierNotCut, total.signsOnly);

console.log("\n  by rule: letters cut · letters not cut · signs only · other");
for (const [rule, t] of [...byRule].sort((a, b) => a[0].localeCompare(b[0]))) {
  const other = CLASSES.filter((c) => !["lettersCut", "lettersNotCut", "signsOnly"].includes(c)).reduce((n, c) => n + t[c], 0);
  console.log(`    ${rule.padEnd(22)} ${String(t.lettersCut).padStart(6)} ${String(t.lettersNotCut).padStart(6)} ${String(t.signsOnly).padStart(6)} ${String(other).padStart(5)}`);
}

console.log("\n  where a span starts, when its first codepoint is the one its rule expects");
line("spans checked", oracleHits);
line("on a letter", start.onLetter, oracleHits);
line("on a sign", start.onSign, oracleHits);
line("on a respelled codepoint", start.respelled, oracleHits);
line("not in a word of this verse", start.notInWord, oracleHits);

console.log("\n  the first letter's number, counted on the typed text instead of the print's spelling");
line("the same number", typedCount.same, typedCount.same + typedCount.differs);
line("a different number", typedCount.differs, typedCount.same + typedCount.differs);

const whole = sum === annotations && total.foldRefused === 0;
const verdict = whole ? "every span classed" : "spans unaccounted for";
console.log(`\n  verdict: ${verdict}\n`);

if (write) {
  writeFileSync(
    RESULT,
    `${JSON.stringify(
      {
        $comment:
          "Which printed letters does each tajweed span cover, and can the app already outline them? Counts, rule names and verse numbers only; no text. Written by probe-tajweed-letters.mjs --write, which reads the gitignored page cache, so this file is a saved measurement and not a gate.",
        $classes: {
          lettersCut: "covers at least one letter, and every word it takes a letter from has its dividing lines",
          lettersNotCut: "covers a letter in a word the letter cut left out",
          signsOnly: "covers no letter, only signs that sit on one",
          noLetterUnder: "covers only codepoints that sit on no letter",
          openingLine: "touches the opening line the source sets before a surah's first verse",
          noWord: "touches no word",
          pastEnd: "runs past the end of the rebuilt text",
          foldRefused: "the verse's words and the rebuilt text did not line up",
        },
        $blindSpots:
          "Numbers, not ink: a letter's number is right only if the cut's outlines are in reading order, which was looked at by eye on three pages when the cuts were made and not here. Whether the letter found is the one a reader would point to for a rule is not checked.",
        ranOn: new Date().toISOString().slice(0, 10),
        verdict,
        candidate: { repo: pin.candidate.repo, commit: pin.candidate.commit },
        letterFiles: { words: cutWords, linesDisagree: mismatches.length, printWordsWithLetters: printWords, leftOut },
        ayahsRead,
        spans: { total: annotations, ...total, sum },
        inVersesThatDoNotLineUp: {
          $comment: "The verses tajweed-words.probe.json names under residual.named. Spans here are classed, but their places are known to be off, so their letters are not to be trusted.",
          verses: leftover.size,
          spans: leftoverSpans,
          ...inLeftover,
        },
        lettersCut: { ...shape, ...width, ...alsoSigns },
        signsOnly: signs,
        byRule: Object.fromEntries([...byRule].sort((a, b) => a[0].localeCompare(b[0]))),
        startOfSpan: { checked: oracleHits, ...start },
        firstLetterCountedOnTypedText: {
          ...typedCount,
          verses: [...typedCountVerses].sort((a, b) => a.localeCompare(b, "en", { numeric: true })),
        },
        verses: Object.fromEntries(
          [...odd].filter(([, set]) => set.size).map(([c, set]) => [c, [...set].sort((a, b) => a.localeCompare(b, "en", { numeric: true })).slice(0, 40)]),
        ),
      },
      null,
      2,
    )}\n`,
  );
  console.log(`  wrote ${RESULT}\n`);
}
