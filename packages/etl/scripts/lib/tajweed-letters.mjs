/**
 * From a place in the tajweed source's typed text to a printed letter.
 *
 * The tajweed source marks each rule as a span of codepoints in a typed text
 * this repo does not hold. `lib/tajweed-fold.mjs` rebuilds that text from the
 * print's own words and says which printed word a span falls in. This file
 * takes the last step: which LETTER of that word, numbered the way the letter
 * cut numbers them (`lib/letter-spelling.mjs`, `lib/letter-cuts.mjs`), so a
 * rule can be drawn on the letter outlines the app already ships
 * (`assets/letters/…`), and whether the span is on the letter itself or only
 * on a sign that sits on it.
 *
 * Three things it must not get wrong, each held by a test:
 *
 *   1. Letters are counted on the print's own spelling, never on the typed
 *      text. One spelling correction spends two typed letters on one printed
 *      letter; counted on the typed text, the rest of that word is one off.
 *      `respellTracked` (in the fold) keeps the way back.
 *   2. "Is this a letter?" is asked of the letter cut's own rule, one
 *      codepoint at a time. There is no second table here to drift from it.
 *   3. A span is several codepoints and one in six crosses two words, so the
 *      answer is a list of pieces, one per printed word, not one letter.
 *
 * Nothing here reads a page or writes a file. The whole print is measured by
 * `probe-tajweed-letters.mjs`.
 */
import { ALL_CORRECTIONS, foldAyah, joinWords, respellTracked } from "./tajweed-fold.mjs";
import { printLetters } from "./letter-spelling.mjs";

/**
 * For each codepoint of a print word: the letter it is, or the letter it sits
 * on. `k` counts letters from the start of the word, as the letter cut does;
 * `sign` is true for anything the cut does not count as a letter (a vowel, a
 * small high mark, a tatweel). A sign with no letter before it has `k: null`.
 */
export function lettersUnder(hafs) {
  const owners = [];
  let k = -1;
  for (const ch of hafs) {
    const here = printLetters(ch);
    if (here.length > 1) throw new Error(`lettersUnder: U+${ch.codePointAt(0).toString(16)} counts as ${here.length} letters`);
    if (here.length === 1) {
      k += 1;
      owners.push({ k, sign: false });
    } else {
      owners.push({ k: k < 0 ? null : k, sign: true });
    }
  }
  return { owners, letters: k + 1 };
}

/**
 * The fold for one ayah, with what each host needs to carry a place back to a
 * printed letter: `origin` (typed codepoint → the print word's codepoint),
 * `owners` (print codepoint → letter) and `letters` (how many the word has).
 *
 * Takes what `foldAyah` takes. A host from the opening line the source sets
 * before a surah's first verse keeps `print: null`: it is ink from another
 * verse and has no word number here.
 */
export function foldWithLetters({ surah, ayah, words, basmala, indices, on }) {
  const enabled = on instanceof Set ? on : new Set(on ?? ALL_CORRECTIONS);
  if (indices && indices.length !== words.length) {
    throw new Error(`foldWithLetters: ${words.length} words and ${indices.length} word numbers do not line up (${surah}:${ayah})`);
  }
  const fold = foldAyah({ surah, ayah, words, basmala, indices, on: enabled });

  // The hosts are the prefix's kept words, then the verse's kept words, in
  // order. Read the same two lists back to get each host's own text.
  const texts = [];
  if (fold.prefix) {
    const b = joinWords(basmala, enabled, 0);
    for (let i = 0; i < basmala.length; i += 1) if (b.spans[i]) texts.push(basmala[i].hafs);
  }
  for (let i = 0; i < words.length; i += 1) if (fold.spans[i]) texts.push(words[i].hafs);
  if (texts.length !== fold.hosts.length) {
    throw new Error(`foldWithLetters: ${texts.length} words and ${fold.hosts.length} hosts do not line up (${surah}:${ayah})`);
  }

  const hosts = fold.hosts.map((host, i) => {
    const tracked = respellTracked(texts[i], enabled);
    if (tracked.cps.length !== host.to - host.from) {
      throw new Error(`foldWithLetters: a word's tracked spelling is ${tracked.cps.length} wide and its host is ${host.to - host.from} (${surah}:${ayah})`);
    }
    const under = lettersUnder(texts[i]);
    return { ...host, origin: tracked.origin, owners: under.owners, letters: under.letters };
  });
  return { ...fold, hosts };
}

/**
 * A `[start, end)` span as pieces, one per printed word it touches, in order.
 *
 *   `print`    the word's number in its verse, or null for the opening line
 *   `letters`  the letters whose own codepoint is inside the span
 *   `signsOn`  letters the span does not cover but whose signs it does
 *   `unowned`  codepoints in the span that sit on no letter at all
 *   `of`       how many letters the word has
 *
 * Half-open like `touched`, so the space between two words belongs to neither
 * and a span that only covers a space has no pieces.
 */
export function piecesOf(hosts, start, end) {
  const pieces = [];
  for (const host of hosts) {
    if (!(start < host.to && end > host.from)) continue;
    const letters = new Set();
    const signs = new Set();
    let unowned = 0;
    for (let i = Math.max(start, host.from); i < Math.min(end, host.to); i += 1) {
      const owner = host.owners[host.origin[i - host.from]];
      if (owner.k === null) unowned += 1;
      else if (owner.sign) signs.add(owner.k);
      else letters.add(owner.k);
    }
    const asc = (a, b) => a - b;
    pieces.push({
      print: host.print,
      letters: [...letters].sort(asc),
      signsOn: [...signs].filter((k) => !letters.has(k)).sort(asc),
      unowned,
      of: host.letters,
    });
  }
  return pieces;
}

/** Every class a place can fall in. A place falls in exactly one. */
export const CLASSES = ["lettersCut", "lettersNotCut", "signsOnly", "noLetterUnder", "openingLine", "noWord", "pastEnd", "foldRefused"];

/**
 * The one class a place falls in, from its pieces (`piecesOf`).
 *
 * `pastEnd` is whether the place runs past the end of the rebuilt text, and
 * `hasLines(piece)` says whether that piece's word has its dividing lines.
 * Only a word the place takes a LETTER from needs lines; a word it takes only
 * a sign from does not. `foldRefused` is the caller's: it is for a verse whose
 * fold threw, where there are no pieces to ask about.
 */
export function classOf(pieces, { pastEnd = false, hasLines }) {
  if (pastEnd) return "pastEnd";
  if (!pieces.length) return "noWord";
  if (pieces.some((p) => p.print === null)) return "openingLine";
  const lettered = pieces.filter((p) => p.letters.length);
  if (!lettered.length) return pieces.some((p) => p.signsOn.length) ? "signsOnly" : "noLetterUnder";
  return lettered.every(hasLines) ? "lettersCut" : "lettersNotCut";
}

/** The flags an entry in the app's letter file adds together (`entriesOf`). */
export const KIND = { sign: 1, whole: 2 };

/**
 * One place's pieces as the app's file holds them: a flat list of
 * [word, letter, kind, …], one triple per letter the place covers and per
 * letter it covers only a sign on.
 *
 * `kind` adds `KIND.sign` when only a sign on the letter is covered, and
 * `KIND.whole` when `wholeWord(word)` says the word's letters cannot be told
 * apart on the page (the cut left it whole, or a person found its cut wrong).
 * The app must not guess the second from the letter files: a badly cut word
 * has lines there, and they are wrong. A piece from the opening line (no word
 * number) and a word `keep(word)` refuses (it is on another page) give nothing.
 */
export function entriesOf(pieces, { wholeWord, keep = () => true }) {
  const out = [];
  for (const piece of pieces) {
    if (piece.print === null || !keep(piece.print)) continue;
    const whole = wholeWord(piece.print) ? KIND.whole : 0;
    for (const k of piece.letters) out.push(piece.print, k, whole);
    for (const k of piece.signsOn) out.push(piece.print, k, whole + KIND.sign);
  }
  return out;
}
