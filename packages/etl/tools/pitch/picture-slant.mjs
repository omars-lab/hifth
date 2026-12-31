/**
 * The slant read off the page pictures, for the notes nobody read by hand.
 *
 * page-words.swift reads every word of a captured picture with its box and how
 * far its letters lean: upright type leans about 0 degrees, the book's italic
 * about 10. Each note is found among the words of its surah's pictures by runs
 * of at least three words in the same order (the picture also holds the verse
 * and the other notes, so a shorter likeness is not trusted), and each of its
 * words takes the lean of the word it was found as. Which leans are slanted is
 * learned from the notes read by hand, word by word (word-lean.mjs).
 * Neighbouring slanted words make one run, a comma, stop or parenthesis at its
 * edge left outside and a question mark, exclamation, closing quote or bracket
 * it ends on taken in, as the book sets them.
 *
 * Measured on the 1,742 notes read by hand by 2026-12-31, each surah judged by
 * what the others taught (picture-slant-score.mjs; docs/issues/italics-from-page-pictures.md).
 */
import { SLANT_END, SLANT_START } from "./italics.mjs";
import { slantedWords } from "./word-lean.mjs";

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

/** A note's words as word-lean.mjs takes them: each with its lean, null where no picture shows it. */
const leansOf = (note, tokens, at, stream) =>
  tokens.map((t, i) => ({ text: note.slice(t.start, t.end), slant: at[i] >= 0 ? stream[at[i]].slant : null }));

/**
 * Which of a note's words lean, by one line drawn at 6 degrees for every word.
 * Only for a build with too few notes read by hand to learn from.
 */
function leaningWords(tokens, at, stream) {
  const word = (i) => (i >= 0 && i < tokens.length && at[i] >= 0 ? stream[at[i]] : null);
  const slanted = tokens.map((_, i) => Boolean(word(i) && leans(word(i).slant)));
  const sameLine = (a, b) => a && b && a.pic === b.pic && a.line === b.line;
  // A word between two slanted ones on the same printed line goes into the
  // run when it is short (too little ink to measure well) or leans a little:
  // the print does not end a run for one word. Two such words in a row do end
  // it (measured: they bring in more upright words than slanted ones).
  return slanted.map((s, i) => {
    if (s || !slanted[i - 1] || !slanted[i + 1]) return s;
    const [before, after, self] = [word(i - 1), word(i + 1), word(i)];
    const faint = self && self.slant >= SLIGHT && self.slant <= 20;
    return (tokens[i].key.length <= SHORT || faint) && sameLine(before, after) && (!self || sameLine(self, before));
  });
}

function slantNote(note, stream, index, lean) {
  const tokens = tokensOf(note);
  const at = align(tokens, stream, index);
  const carried = lean ? slantedWords(lean, leansOf(note, tokens, at, stream)) : leaningWords(tokens, at, stream);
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
/** In a picture that repeats a page, a repeated stretch shorter than this many words is kept. */
const STRETCH = 6;
/** A named picture is a page shown twice when over this share of its three-word runs is already taken. */
const NAMED_REPEATS = 0.5;
/** In such a named picture, a repeated stretch shorter than this many words is kept. */
const NAMED_STRETCH = 12;

/**
 * Every word to read one surah's notes against, each `{ text, slant, line, pic }`.
 *
 * The capture names a picture per block, and that is not always every picture
 * a note is printed on. In eleven surahs (87, 99, 103 to 111) a note runs on
 * to a picture no block names, so only 30 to 91 in 100 of those surahs' note
 * words were found among the named pictures and whole quoted passages stayed
 * upright (measured 2026-12-23). So after the named pictures, take the
 * surah's other pictures, then the last picture of the surah before and the
 * first of the surah after, where a note can begin or end.
 *
 * An added picture gives only words that are new: a neighbour's edge often
 * shows a page already taken, and a passage that stands in two places is
 * matched to neither (see `align`), so a repeat would take slant away. A
 * picture that hardly repeats is taken whole. One that repeats a page gives
 * the words outside the repeat; taking only the new words of every added
 * picture was tried and lost slant in 15 notes, because a short phrase that
 * also stands elsewhere cut a picture's own lines in two.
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
  // The words of one picture that are new. All of them, as its lines stand,
  // when at most `limit` of its three-word runs are already among the pictures
  // taken. Else the picture repeats a page, and it gives only the words
  // outside each repeated stretch of `stretch` words or more: a word is a
  // repeat when a three-word run it stands in is already taken, and a shorter
  // stretch is a phrase that also stands elsewhere, so it stays.
  const freshOf = (all, limit, stretch) => {
    const ws = all.filter((x) => normWord(x.text));
    const runs = runsOf(ws);
    let repeated = 0;
    for (const r of runs) if (taken.has(r)) repeated++;
    if (repeated <= limit * runs.size) return ws;
    const repeat = new Uint8Array(ws.length);
    for (let k = 0; k + 2 < ws.length; k++) {
      if (taken.has(normWord(ws[k].text) + " " + normWord(ws[k + 1].text) + " " + normWord(ws[k + 2].text))) repeat[k] = repeat[k + 1] = repeat[k + 2] = 1;
    }
    for (let k = 0; k < ws.length; ) {
      if (!repeat[k]) {
        k++;
        continue;
      }
      let end = k;
      while (end < ws.length && repeat[end]) end++;
      if (end - k < stretch) repeat.fill(0, k, end);
      k = end;
    }
    return ws.filter((_, k) => !repeat[k]);
  };
  // A named picture is nearly always new. In four surahs the last one shows a
  // page already pictured (nine tenths of it), and a passage that stands in
  // two pictures is set in neither, so such a picture gives its new words
  // only (measured 2026-12-23: 32 notes gain slant; at a stretch of 6 words
  // 8 notes lose 20, at 12 words 7 lose 12, at 40 fewer notes gain).
  const named = picturesOf(src);
  for (const png of named) {
    const all = wordsOf(png);
    if (!all) {
      unread.push(png);
      continue;
    }
    const fresh = freshOf(all, NAMED_REPEATS, NAMED_STRETCH);
    if (fresh.length >= 3) take(png, fresh, runsOf(fresh));
  }
  // An added picture that hardly repeats is taken whole (measured: at a
  // stretch of 6 words no note loses slant, at 12 two do).
  const added = [...of(surah), ...of(surah - 1).slice(-1), ...of(surah + 1).slice(0, 1)].filter((png) => !named.includes(png));
  for (const png of added) {
    const fresh = freshOf(wordsOf(png) ?? [], REPEATS, STRETCH);
    if (fresh.length >= 3) take(png, fresh, runsOf(fresh));
  }
  return { words, unread };
}

/** The pictures' words as the matcher reads them, and where each three-word run stands. */
function streamOf(words) {
  const stream = words.map((w) => ({ ...w, key: normWord(w.text) })).filter((w) => w.key);
  const index = new Map();
  for (let j = 0; j + 2 < stream.length; j++) {
    const key = stream[j].key + " " + stream[j + 1].key + " " + stream[j + 2].key;
    const places = index.get(key);
    if (places) places.push(j);
    else index.set(key, [j]);
  }
  return { stream, index };
}

/**
 * How many of the notes' words the build can set in one place among `words`
 * (the words read off the pictures): `{ words, placed }`. Only a placed word
 * can take its slant from the print. A word is not placed when its passage is
 * on no picture read for the surah, or stands in two places there (see
 * `align`); counting words merely found somewhere missed the second kind
 * (2026-12-23: reading every extra picture found more words and slanted 761
 * fewer). picture-slant-score.mjs lists the surahs where much is not placed.
 */
export function placedShare(notes, words) {
  const { stream, index } = streamOf(words);
  let all = 0;
  let placed = 0;
  for (const note of notes) {
    const tokens = tokensOf(note.replaceAll(SLANT_START, "").replaceAll(SLANT_END, ""));
    all += tokens.length;
    for (const j of align(tokens, stream, index)) if (j >= 0) placed++;
  }
  return { words: all, placed };
}

/**
 * Slant, in place, the notes of one surah not in `read` (the notes read by
 * hand), from `words`: every word read off the surah's pictures, in reading
 * order, each `{ text, slant, line, pic }`. `lean` is what word-lean.mjs
 * learned from the notes read by hand, null when there are too few. A note
 * already holding a slanted run is left as it is.
 */
export function slantFromPictures(verses, words, read, lean = null) {
  const { stream, index } = streamOf(words);
  const done = new Map();
  for (const entry of Object.values(verses))
    entry.commentary = entry.commentary.map((note) => {
      if (read.has(note) || note.includes(SLANT_START)) return note;
      if (!done.has(note)) done.set(note, slantNote(note, stream, index, lean));
      return done.get(note);
    });
}

/**
 * The words of notes slanted by hand, for word-lean.mjs to learn from: each
 * note a list of `{ text, slant, slanted }`, with the lean its picture shows.
 */
export function readingsOf(notes, words) {
  const { stream, index } = streamOf(words);
  return notes.map((note) => {
    let plain = "";
    let on = false;
    const slanted = [];
    for (const ch of note) {
      if (ch === SLANT_START) on = true;
      else if (ch === SLANT_END) on = false;
      else {
        for (let k = 0; k < ch.length; k++) slanted.push(on);
        plain += ch;
      }
    }
    const tokens = tokensOf(plain);
    return leansOf(plain, tokens, align(tokens, stream, index), stream).map((w, i) => ({ ...w, slanted: slanted[tokens[i].start] }));
  });
}
