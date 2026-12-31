/**
 * Which words of a note are slanted, judged against each word's own usual lean.
 *
 * The lean measured off a picture (page-words.swift) is thrown off by letters
 * with diagonal strokes, by much the same amount every time: "We" set upright
 * measures about -19 degrees and slanted about -5, so one line drawn at 6
 * degrees for every word leaves it upright in both. The notes read by hand say
 * what each word measures set either way. This learns that from them, and for a
 * word they never hold, from its letters.
 *
 * A word is then judged with its neighbours: a run seldom starts or ends, so a
 * word that measures between the two takes the side of the words around it. A
 * transliterated term (its marks, and no capital) starts out likely slanted, and
 * a verse number or "v." is never slanted, as in every note read by hand.
 *
 * Nothing learned is saved: each build learns again from the notes read so far.
 */

/** The word without its punctuation, case and marks kept: they change how it measures. */
const letters = (word) => word.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]/gu, "");
const TERM = /[āīūḥṣṭẓḍʿʾ]/u;
const CAPITAL = /\p{Lu}/u;
const REFERENCE = /\p{N}|^(?:vv?|[cC]f)$/u;

/** A reading steeper than this is a misreading of the ink. */
const STEEPEST = 30;
/** One reading in this many is taken to be wrong, so that no single one decides. */
const MISREAD = 0.01;
/** How strongly a transliterated term, and a reference, lean the judgement (natural logs). */
const TERM_WEIGHT = 5;
const REFERENCE_WEIGHT = -6;
/**
 * The least lean, in degrees, that speaks for the slant of a word the read notes
 * never set upright, and how strongly. A rare word has only its letters' guess to
 * go by, which is too unsure to call a lone word slanted; but the words that
 * measure this much upright ("of", "see", a commentator's initials) are common.
 */
const CLEAR = 6;
const CLEAR_WEIGHT = 3;
/** How much the neighbours count beside the measure. */
const NEIGHBOURS = 0.7;
/** Word lengths measured alike from here up. */
const LONG = 8;
/** How many readings of a word its letters' guess is worth. */
const GUESS = 4;
/** How many readings of a word the usual spread around its lean is worth. */
const GUESS_SPREAD = 5;
/** How far one reading of a word speaks for the leans beside it, in degrees. */
const OWN = 1;

const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Solve the square system `a x = b` (Gaussian elimination, largest pivot first). */
function solve(a, b) {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = c + 1; r < n; r++) {
      const f = m[r][c] / m[c][c];
      if (f) for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k];
    }
  }
  const x = Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = m[r][n];
    for (let k = r + 1; k < n; k++) s -= m[r][k] * x[k];
    x[r] = s / m[r][r];
  }
  return x;
}

/** How one style (upright, or slanted) measures: by word, by letters, and how much readings scatter. */
function learnStyle(readings) {
  const words = [...readings.keys()];
  const alphabet = [...new Set(words.flatMap((w) => [...w]))].sort();
  const place = new Map(alphabet.map((c, i) => [c, i]));
  const size = alphabet.length + 1;
  const share = (word) => {
    const v = Array(size).fill(0);
    for (const c of word) if (place.has(c)) v[place.get(c)] += 1 / [...word].length;
    v[size - 1] = 1;
    return v;
  };
  const a = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => (i !== j ? 0 : i === size - 1 ? 1e-3 : 2)));
  const b = Array(size).fill(0);
  for (const w of words) {
    const v = share(w);
    const weight = Math.min(readings.get(w).length, 20);
    const y = median(readings.get(w));
    v.forEach((vi, i) => {
      if (!vi) return;
      b[i] += weight * vi * y;
      v.forEach((vj, j) => (a[i][j] += weight * vi * vj));
    });
  }
  const beta = solve(a, b);
  const guess = (word) => share(word).reduce((s, v, i) => s + v * beta[i], 0);
  const usual = new Map(words.map((w) => {
    const r = readings.get(w);
    return [w, (r.length * median(r) + GUESS * guess(w)) / (r.length + GUESS)];
  }));
  const off = new Map();
  for (const w of words)
    for (const s of readings.get(w)) {
      const k = Math.min(w.length, LONG);
      if (!off.has(k)) off.set(k, []);
      off.get(k).push(Math.min(Math.abs(s - usual.get(w)), 12));
    }
  const scatter = new Map([...off].map(([k, d]) => [k, Math.max(1.2, (1.25 * d.reduce((x, y) => x + y, 0)) / d.length)]));
  return {
    knows: (word) => readings.has(word),
    /** How likely a word set in this style is to measure `lean`. */
    odds(word, lean) {
      const q = scatter.get(Math.min(word.length, LONG)) ?? 3;
      const near = (from, wide) => Math.exp(-Math.abs(lean - from) / wide) / (2 * wide);
      const own = readings.get(word) ?? [];
      // A word read often enough shows its own spread, which can be wide ("was"
      // set upright measures anywhere from -19 to -2); a rarer one takes the usual.
      const like = (GUESS_SPREAD * near(usual.get(word) ?? guess(word), q) + own.reduce((s, r) => s + near(r, OWN), 0)) / (GUESS_SPREAD + own.length);
      return Math.log((1 - MISREAD) * like + MISREAD / (2 * STEEPEST));
    },
  };
}

/** Fewer hand-read words than this in either style teach nothing. */
const LEAST = 200;

/**
 * Learn from notes read by hand: each a list of `{ text, slant, slanted }`,
 * the word, its lean off the picture (null when it was not found on one) and
 * whether the book slants it. Null when there are too few to learn from.
 */
export function learnLean(notes) {
  const readings = [new Map(), new Map()];
  const steps = [[1, 1], [1, 1]];
  const first = [1, 1];
  const counts = [0, 0];
  for (const note of notes) {
    let before = null;
    for (const { text, slant, slanted } of note) {
      const style = slanted ? 1 : 0;
      if (before === null) first[style]++;
      else steps[before][style]++;
      before = style;
      const word = letters(text);
      if (slant === null || Math.abs(slant) > STEEPEST || !word) continue;
      counts[style]++;
      const r = readings[style].get(word);
      if (r) r.push(slant);
      else readings[style].set(word, [slant]);
    }
  }
  if (Math.min(...counts) < LEAST) return null;
  return {
    styles: readings.map(learnStyle),
    step: steps.map((row) => row.map((n) => NEIGHBOURS * Math.log(n / (row[0] + row[1])))),
    first: first.map((n) => Math.log(n / (first[0] + first[1]))),
  };
}

function evidence(model, { text, slant }) {
  const word = letters(text);
  if (REFERENCE.test(word)) return [0, REFERENCE_WEIGHT];
  const odds = slant === null || Math.abs(slant) > STEEPEST || !word ? [0, 0] : model.styles.map((s) => s.odds(word, slant));
  if (slant !== null && slant >= CLEAR && slant <= STEEPEST && word && !model.styles[0].knows(word)) odds[1] += CLEAR_WEIGHT;
  if (TERM.test(word) && !CAPITAL.test(word)) odds[1] += TERM_WEIGHT;
  return odds;
}

/** For each word of a note, `{ text, slant }`, whether the book slants it: the likeliest reading of the whole note. */
export function slantedWords(model, words) {
  if (!words.length) return [];
  const came = [];
  let score = evidence(model, words[0]).map((e, s) => e + model.first[s]);
  for (const w of words.slice(1)) {
    const e = evidence(model, w);
    const from = [0, 1].map((s) => (score[1] + model.step[1][s] > score[0] + model.step[0][s] ? 1 : 0));
    score = [0, 1].map((s) => score[from[s]] + model.step[from[s]][s] + e[s]);
    came.push(from);
  }
  let style = score[1] > score[0] ? 1 : 0;
  const out = [style];
  for (const from of came.reverse()) out.push((style = from[style]));
  return out.reverse().map(Boolean);
}
