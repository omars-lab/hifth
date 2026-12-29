/**
 * probe:long-vowels — does `lib/long-vowels.mjs` find the ordinary long vowels
 * a separate source also marks, over the whole print?
 *
 * The tajweed source marks a two-count long vowel (`madd_2`) wherever the print
 * writes it with a small sign, and it was made by other people from another
 * text. So every one of those places must be found here too. The source says
 * nothing about a long vowel written with a plain alif, waw or ya, or about the
 * name Allah: those are held by the finder's own tests and by a person's look
 * at the verse the tilawa coach uses.
 *
 * It stops with an error if a marked place is missed in a verse whose text
 * lines up with the print (`tajweed-words.probe.json` names the ten that do
 * not), or if a longer kind is taken for an ordinary one.
 *
 * A probe and not a gate: it reads the gitignored page cache. `--write` saves
 * the counts. Counts and verse numbers only, never text.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ordinaryLongVowels } from "./lib/long-vowels.mjs";
import { readPrintWords, wordsOf } from "./lib/print-word-text.mjs";
import { ALL_CORRECTIONS } from "./lib/tajweed-fold.mjs";
import { foldWithLetters, piecesOf } from "./lib/tajweed-letters.mjs";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "tajweed");
const RESULT = join(DATA, "long-vowels.probe.json");
const read = (name) => JSON.parse(readFileSync(join(DATA, name), "utf8"));

const source = read("tajweed.hafs.uthmani-pause-sajdah.json");
const notLinedUp = new Set(Object.keys(read("tajweed-words.probe.json").residual.named));
const { byAyah } = await readPrintWords({ fetchMissing: process.argv.includes("--fetch") });
const basmala = wordsOf(byAyah, "1:1");
const on = new Set(ALL_CORRECTIONS);
/** The longer kinds that carry a maddah sign: none of their letters may come out as an ordinary one. */
const LONGER = new Set(["madd_munfasil", "madd_muttasil", "madd_6"]);

const count = { places: 0, beforeStop: 0, afterHamza: 0, marked: 0, found: 0, missedInVersesNotLinedUp: 0 };
const missed = [];
const wrong = [];
for (const { surah, ayah, annotations = [] } of source) {
  const key = `${surah}:${ayah}`;
  const words = wordsOf(byAyah, key);
  const places = ordinaryLongVowels(words);
  count.places += places.length;
  count.beforeStop += places.filter((p) => p.beforeStop).length;
  count.afterHamza += places.filter((p) => p.afterHamza).length;
  const name = (p) => `${p.word}/${p.letter}`;
  const found = new Set(places.map(name));
  // One after a letterless hamza shares its number with the vowel before the hamza, and says so.
  const onItsLetter = new Set(places.filter((p) => !p.afterHamza).map(name));
  const { hosts } = foldWithLetters({ surah, ayah, words, basmala, on });
  for (const { rule, start, end } of annotations) {
    if (rule !== "madd_2" && !LONGER.has(rule)) continue;
    // A longer kind's span can run on to the hamza after it, so only its first letter is asked about.
    const pieces = piecesOf(hosts, start, rule === "madd_2" ? end : start + 1).filter((p) => p.print !== null);
    const at = pieces.flatMap((p) => [...p.letters, ...p.signsOn].map((k) => `${p.print}/${k}`));
    if (!at.length) continue;
    const hit = at.some((place) => (rule === "madd_2" ? found : onItsLetter).has(place));
    if (rule === "madd_2") {
      count.marked += 1;
      if (hit) count.found += 1;
      else if (notLinedUp.has(key)) count.missedInVersesNotLinedUp += 1;
      else missed.push(key);
    } else if (hit && !notLinedUp.has(key)) wrong.push(`${key} ${rule}`);
  }
}

console.log(`ordinary long vowels: ${count.places} in ${source.length} verses, ${count.beforeStop} of them before the stop`);
console.log(`the tajweed source marks ${count.marked}; found ${count.found}, and ${count.missedInVersesNotLinedUp} more are in verses that do not line up`);
if (missed.length || wrong.length) {
  console.error(`✗ missed: ${missed.join(", ") || "none"}\n  a longer kind taken for an ordinary one: ${wrong.join(", ") || "none"}\n  Fix lib/long-vowels.mjs; its header lists what counts.`);
  process.exit(1);
}
if (process.argv.includes("--write")) {
  const $comment = "How many ordinary long vowels lib/long-vowels.mjs finds in the print, and how many of the ones the tajweed source marks are among them. Counts only. Written by probe-long-vowels.mjs --write, which reads the gitignored page cache, so this is a saved measurement and not a gate.";
  writeFileSync(RESULT, `${JSON.stringify({ $comment, verses: source.length, ...count }, null, 2)}\n`);
  console.log(`wrote ${RESULT}`);
}
