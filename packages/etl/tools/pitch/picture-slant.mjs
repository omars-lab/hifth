/**
 * The slant read off the page pictures, for the notes nobody read by hand.
 *
 * page-words.swift reads every word of a captured picture with its box and how
 * far its letters lean: upright type leans about 0 degrees, the book's italic
 * about 10. Each note is found among the words of its surah's pictures by runs
 * of at least three words in the same order (the picture also holds the verse
 * and the other notes, so a shorter likeness is not trusted), and each of its
 * words takes the lean of the word it was found as. A word leaning between 6
 * and 20 degrees is slanted; so is a word between two slanted ones on the
 * same printed line that is short (three letters or fewer, too little ink to
 * measure well) or leans at least 3 degrees. Neighbouring slanted words make
 * one run, a comma, stop or parenthesis at its edge left outside and a
 * question mark, exclamation, closing quote or bracket it ends on taken in, as
 * the book sets them.
 *
 * Measured on the 1,542 notes read by hand by 2026-12-23, with the
 * transliteration marks laid on after it: it slants 93 in 100 of the words the
 * book slants, and 99 in 100 of the words it slants are slanted in the book
 * (docs/issues/italics-from-page-pictures.md).
 */
import { SLANT_END, SLANT_START } from "./italics.mjs";

/** A word as the matcher compares it: no marks, no case, letters and digits only. */
export const normWord = (w) =>
  w
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** The print's italic, in degrees. Steeper is a misreading of the ink. */
export const leans = (slant) => slant >= 6 && slant <= 20;

const SHORT = 3;
/** A word between two slanted ones leaning at least this much is taken as slanted too. */
const SLIGHT = 3;
const LONGEST_SEARCH = 64;

/** Where a note's words stand in the picture's words: for each, the word's index or -1. */
function align(tokens, stream, index) {
  const at = tokens.map(() => -1);
  const taken = new Uint8Array(stream.length);
  for (let i = 0; i + 2 < tokens.length; i++) {
    if (at[i] >= 0) continue;
    const places = index.get(tokens[i].key + " " + tokens[i + 1].key + " " + tokens[i + 2].key);
    if (!places) continue;
    let best = null;
    let tie = false;
    for (const j of places.slice(0, LONGEST_SEARCH)) {
      let back = 0;
      while (i - back > 0 && j - back > 0 && at[i - back - 1] < 0 && !taken[j - back - 1] && tokens[i - back - 1].key === stream[j - back - 1].key) back++;
      let len = back;
      while (i - back + len < tokens.length && j - back + len < stream.length && at[i - back + len] < 0 && !taken[j - back + len] && tokens[i - back + len].key === stream[j - back + len].key) len++;
      if (!best || len > best.len) [best, tie] = [{ i: i - back, j: j - back, len }, false];
      else if (len === best.len) tie = true;
    }
    if (!best || tie || best.len < 3) continue;
    for (let k = 0; k < best.len; k++) {
      at[best.i + k] = best.j + k;
      taken[best.j + k] = 1;
    }
  }
  return at;
}

/** The note's words, with where each one's letters begin and end. */
function tokensOf(note) {
  const out = [];
  for (const m of note.matchAll(/[^\s\u00a0]+/gu)) {
    const key = normWord(m[0]);
    if (!key) continue;
    const first = m[0].search(/[\p{L}\p{N}]/u);
    const core = m[0].search(/[^\p{L}\p{M}\p{N}]*$/u);
    // The book sets these inside a run that ends on them (in the notes read by
    // hand, 115 times against 11); a comma, stop or parenthesis stays outside.
    const last = core + (m[0].slice(core).match(/^[?!\u201d\]]+/u)?.[0].length ?? 0);
    out.push({ key, start: m.index + first, end: m.index + last });
  }
  return out;
}

function slantNote(note, stream, index) {
  const tokens = tokensOf(note);
  const at = align(tokens, stream, index);
  if (at.every((j) => j < 0)) return note;
  const word = (i) => (i >= 0 && i < tokens.length && at[i] >= 0 ? stream[at[i]] : null);
  const slanted = tokens.map((_, i) => Boolean(word(i) && leans(word(i).slant)));
  const sameLine = (a, b) => a && b && a.pic === b.pic && a.line === b.line;
  // A word between two slanted ones on the same printed line goes into the
  // run when it is short (too little ink to measure well) or leans a little:
  // the print does not end a run for one word. Two such words in a row do end
  // it (measured: they bring in more upright words than slanted ones).
  const carried = slanted.map((s, i) => {
    if (s || !slanted[i - 1] || !slanted[i + 1]) return s;
    const [before, after, self] = [word(i - 1), word(i + 1), word(i)];
    const faint = self && self.slant >= SLIGHT && self.slant <= 20;
    return (tokens[i].key.length <= SHORT || faint) && sameLine(before, after) && (!self || sameLine(self, before));
  });
  const runs = [];
  carried.forEach((s, i) => {
    if (!s) return;
    if (carried[i - 1]) runs.at(-1)[1] = tokens[i].end;
    else runs.push([tokens[i].start, tokens[i].end]);
  });
  let out = note;
  for (const [s, e] of runs.reverse()) out = out.slice(0, s) + SLANT_START + out.slice(s, e) + SLANT_END + out.slice(e);
  return out;
}

/** The pictures a surah's notes were read from (each captured block names its own), in page order. */
export function picturesOf(src) {
  const named = [
    ...(src.entries ?? []).flatMap((e) => (e.commentary ?? []).flatMap((c) => (c.blocks ?? []).map((b) => b.png))),
    ...(src.orphans ?? []).map((o) => o.png),
  ].filter(Boolean);
  const page = (png) => Number(png.match(/_p(\d+)\.png$/)?.[1] ?? 0);
  return [...new Set(named)].sort((a, b) => page(a) - page(b) || a.localeCompare(b));
}

/** At most this share of an added picture's three-word runs may already stand in the pictures taken. */
const REPEATS = 0.1;

/**
 * Every word to read one surah's notes against, each `{ text, slant, line, pic }`.
 *
 * The capture names a picture per block, and that is not always every picture
 * a note is printed on. In eleven surahs (87, 99, 103 to 111) a note runs on
 * to a picture no block names, so 30 to 67 in 100 of those surahs' note words
 * were never found and whole quoted passages stayed upright (measured
 * 2026-12-23). So after the named pictures, take the surah's other pictures,
 * then the last picture of the surah before and the first of the surah after,
 * where a note can begin or end.
 *
 * An added picture is taken only when its words are new: a neighbour's edge
 * often shows a page already taken, and a passage that stands in two places
 * is matched to neither (see `align`), so a repeat would take slant away.
 *
 * `read` names the pictures read for their lean; `wordsOf(png)` gives one
 * picture's words, or null when nobody has read it. `unread` lists the named
 * pictures with no words, for the build to report.
 */
export function wordsToRead(surah, src, read, wordsOf) {
  const page = (png) => Number(png.match(/_p(\d+)\.png$/)?.[1] ?? 0);
  const of = (n) => read.filter((png) => png.startsWith(`chapter-${n}_p`)).sort((a, b) => page(a) - page(b));
  const runsOf = (ws) => {
    const keys = ws.map((x) => normWord(x.text)).filter(Boolean);
    const runs = new Set();
    for (let k = 0; k + 2 < keys.length; k++) runs.add(keys[k] + " " + keys[k + 1] + " " + keys[k + 2]);
    return runs;
  };
  const words = [];
  const unread = [];
  const taken = new Set();
  const take = (png, ws, runs) => {
    for (const x of ws) words.push({ ...x, pic: png });
    for (const r of runs) taken.add(r);
  };
  const named = picturesOf(src);
  for (const png of named) {
    const ws = wordsOf(png);
    if (ws) take(png, ws, runsOf(ws));
    else unread.push(png);
  }
  const added = [...of(surah), ...of(surah - 1).slice(-1), ...of(surah + 1).slice(0, 1)].filter((png) => !named.includes(png));
  for (const png of added) {
    const ws = wordsOf(png);
    if (!ws) continue;
    const runs = runsOf(ws);
    let repeated = 0;
    for (const r of runs) if (taken.has(r)) repeated++;
    if (runs.size && repeated <= REPEATS * runs.size) take(png, ws, runs);
  }
  return { words, unread };
}

/**
 * How many of the notes' words stand, three in a row, among `words` (the words
 * read off the pictures): `{ words, found }`. A surah where much is not found
 * has a note printed on a picture that was not read for it, and the slant
 * there is lost with the words (picture-slant-score.mjs lists such surahs).
 */
export function foundShare(notes, words) {
  const keys = words.map((w) => normWord(w.text)).filter(Boolean);
  const runs = new Set();
  for (let k = 0; k + 2 < keys.length; k++) runs.add(keys[k] + " " + keys[k + 1] + " " + keys[k + 2]);
  let all = 0;
  let found = 0;
  for (const note of notes) {
    const t = note.replaceAll(SLANT_START, "").replaceAll(SLANT_END, "").split(/[\s\u00a0]+/u).map(normWord).filter(Boolean);
    const got = new Uint8Array(t.length);
    for (let k = 0; k + 2 < t.length; k++) if (runs.has(t[k] + " " + t[k + 1] + " " + t[k + 2])) got[k] = got[k + 1] = got[k + 2] = 1;
    all += t.length;
    for (const g of got) found += g;
  }
  return { words: all, found };
}

/**
 * Slant, in place, the notes of one surah not in `read` (the notes read by
 * hand), from `words`: every word read off the surah's pictures, in reading
 * order, each `{ text, slant, line, pic }`. A note already holding a slanted run
 * is left as it is.
 */
export function slantFromPictures(verses, words, read) {
  const stream = words.map((w) => ({ ...w, key: normWord(w.text) })).filter((w) => w.key);
  const index = new Map();
  for (let j = 0; j + 2 < stream.length; j++) {
    const key = stream[j].key + " " + stream[j + 1].key + " " + stream[j + 2].key;
    const places = index.get(key);
    if (places) places.push(j);
    else index.set(key, [j]);
  }
  const done = new Map();
  for (const entry of Object.values(verses))
    entry.commentary = entry.commentary.map((note) => {
      if (read.has(note) || note.includes(SLANT_START)) return note;
      if (!done.has(note)) done.set(note, slantNote(note, stream, index));
      return done.get(note);
    });
}
