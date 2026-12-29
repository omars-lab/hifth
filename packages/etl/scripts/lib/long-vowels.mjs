/**
 * The ordinary long vowels of a verse: the ones held two counts and never
 * stretched.
 *
 * The tajweed source marks a long vowel only where the print writes a small
 * sign or a rule makes it longer. The tilawa coach needs the plain ones too:
 * they are the letters a student must leave alone, and their length is the
 * student's own measure of one count.
 *
 * Read from the print's own spelling, where a long vowel is one of:
 *   - an alif, waw or ya with no sign of its own, after the vowel that matches it
 *   - a small alif, small waw or small ya (the ya has two signs, low and raised)
 *   - the name Allah, whose long vowel the print does not write at all
 *
 * Left out, because it is not two counts there:
 *   - one with a maddah sign (a longer kind, which the tajweed source marks)
 *   - one at the end of a word when the next word starts with a joining alif:
 *     it is not sounded when the two are joined
 *   - an alif that carries a silent sign or follows a doubled ending vowel
 *
 * `beforeStop` marks the one with a single letter after it at the verse's end.
 * It is two counts only if the reader does not stop there.
 *
 * `afterHamza` marks one that follows a small hamza the letter cut does not
 * count as a letter. Its number is then the letter BEFORE the hamza, which can
 * carry a longer vowel of its own (7:161, 71:25), so a caller must not draw it
 * on that letter.
 *
 * Nothing here reads a page or writes a file. Places only, never text.
 */
import { lettersUnder } from "./tajweed-letters.mjs";

const FATHA = "\u064e", DAMMA = "\u064f", KASRA = "\u0650", SHADDA = "\u0651";
const ALIF = "\u0627", WAW = "\u0648", YA = "\u064a", YA_NO_DOTS = "\u0649";
const LAM = "\u0644", HEH = "\u0647", MEEM = "\u0645", JOINING_ALIF = "\u0671";
const MADDAH = "\u0653", SMALL_HAMZA = "\u0654", TATWEEL = "\u0640";
const SMALL = new Set(["\u0670", "\u06e5", "\u06e6", "\u06e7"]);
const VOWEL_BEFORE = new Map([[ALIF, FATHA], [WAW, DAMMA], [YA, KASRA], [YA_NO_DOTS, KASRA]]);

/** The codepoints of one word that carry an ordinary long vowel, before its neighbours are looked at. */
function placesIn(cps, owners) {
  const isSign = (i) => i < cps.length && owners[i].sign && cps[i] !== TATWEEL && !SMALL.has(cps[i]);
  const out = [];
  for (let i = 0; i < cps.length; i += 1) {
    if (SMALL.has(cps[i])) {
      if (cps[i + 1] !== MADDAH) out.push(i);
    } else if (VOWEL_BEFORE.has(cps[i])) {
      if (cps[i - 1] === VOWEL_BEFORE.get(cps[i]) && !isSign(i + 1) && !SMALL.has(cps[i + 1])) out.push(i);
    } else if (cps[i] === LAM && cps[i + 1] === SHADDA && cps[i + 2] === FATHA && cps[i + 3] === HEH) {
      // The name Allah, alone or with the ending of a call: lam, doubled lam, heh, then nothing or a meem.
      const before = cps.slice(0, i).filter((_, j) => !owners[j].sign).at(-1);
      const after = cps.slice(i + 4).filter((_, j) => !owners[i + 4 + j].sign);
      if (before === LAM && (after.length === 0 || (after.length === 1 && after[0] === MEEM))) out.push(i);
    }
  }
  return out;
}

/** `[{ word, letter, beforeStop, afterHamza }]`, in reading order; words count from 1 and letters from 0, as the letter cut counts them. */
export function ordinaryLongVowels(words) {
  const spoken = words.map((w, i) => ({ ...w, n: i + 1 })).filter((w) => !w.mark);
  const out = [];
  spoken.forEach((w, at) => {
    const cps = [...w.hafs];
    const { owners, letters } = lettersUnder(w.hafs);
    const next = spoken[at + 1];
    for (const i of placesIn(cps, owners)) {
      const letter = owners[i].k;
      if (letter === null) continue;
      const lettersAfter = letters - 1 - letter;
      const soundsAfter = cps.slice(i + 1).some((_, j) => !owners[i + 1 + j].sign);
      if (!soundsAfter && next?.hafs.startsWith(JOINING_ALIF)) continue;
      const at0 = owners.findIndex((o) => o.k === letter && !o.sign);
      // A hamza on a tatweel is its own sound with no letter; one written on a letter belongs to that letter.
      const afterHamza = cps.slice(at0 + 1, i).some((c, j) => c === SMALL_HAMZA && cps[at0 + j] === TATWEEL);
      out.push({ word: w.n, letter, beforeStop: !next && lettersAfter === 1, afterHamza });
    }
  });
  return out;
}
