/**
 * Where does one letter end and the next begin, in the print's own ink?
 *
 * The one implementation of the cut that docs/decisions/letter-parts.md chose
 * (A): `probe-letter-cuts.mjs` draws it for the eye, `build-letters.mjs` ships
 * the dividing lines it finds. Both call `cutPage`, so what was looked at is
 * what ships.
 *
 * ## How a word is cut
 *
 * 1. The word's box is rasterised from the page, and split into its separate
 *    pieces of ink. A piece that sits almost wholly inside a vowel-sign's
 *    rectangle (the mark shard) is a sign, not a letter, and is set aside; a
 *    piece another word's box holds more of is that word's.
 * 2. The corpus spells the word as a string of letters (QAC, via the committed
 *    word alignment). Arabic letters only join forward from some letters — alif,
 *    dal, dhal, ra, zay, waw never reach the next one — so the spelling splits
 *    into runs, and each run should be one body of ink, taken right to left.
 * 3. Inside a run of k letters, k−1 cuts are chosen where the ink is thinnest,
 *    pulled toward widths each letter usually takes, then each cut is let bend
 *    around the ink as a seam from top to bottom. The seams only cut across the
 *    writing line; ink above or below it goes with the letter it is joined to.
 * 4. Dots go to the letter whose slice they sit over.
 *
 * Words the corpus holds as one word but the print draws as two (or the other
 * way round) are skipped, as are words whose body count does not match the
 * spelling's run count: a word left uncut shows no letters, which is better
 * than letters that are wrong.
 *
 * The spelling is used here, at build time, and never leaves: what ships is
 * geometry only (see `dividers`).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readPageInk, rasterise } from "./ink.mjs";
import { openAlignment, EDITION, WORDS_DIR } from "./segmentation.mjs";
import { wordsByAyah } from "../morphology.mjs";
import { printSpellingsForPage } from "./letter-spelling.mjs";

// ------------------------------------------------------------ the letters --

/** Letters that never join the one after them. Hamza joins neither side. */
const NO_NEXT = new Set([..."Adrz*w'"]);

/**
 * How wide each letter usually runs in this print, relative to a medial ba.
 * Rough on purpose: the cut follows the ink, these only break ties.
 */
const WIDTH = {
  A: 0.7, b: 1, t: 1, v: 1, n: 1, y: 1, j: 1.8, H: 1.8, x: 1.8, d: 1.3, "*": 1.3, r: 1.8, z: 1.8,
  s: 2.6, $: 2.6, S: 3, D: 3, T: 2.2, Z: 2.2, E: 1.5, g: 1.5, f: 1.4, q: 1.4, k: 2, l: 1, m: 1.3,
  h: 1.3, w: 2.2, "'": 1,
};
/** Letters that grow a tail when they end a run. */
const TAILED = new Set([..."bvtnyjHxsS$DEgfqklmh"]);

export function runsOf(letters) {
  const runs = [];
  let cur = [];
  for (let i = 0; i < letters.length; i += 1) {
    cur.push(letters[i]);
    const next = letters[i + 1];
    if (next === undefined || NO_NEXT.has(letters[i]) || next === "'") {
      runs.push(cur);
      cur = [];
    }
  }
  return runs;
}

// ------------------------------------------------------------ the pieces --

export function piecesOf(mask, cols, rows) {
  const lab = new Int32Array(cols * rows);
  const stack = new Int32Array(cols * rows);
  const out = [];
  for (let s = 0; s < mask.length; s += 1) {
    if (!mask[s] || lab[s]) continue;
    const id = out.length + 1;
    const px = [];
    let sp = 0;
    lab[s] = id;
    stack[sp++] = s;
    while (sp) {
      const q = stack[--sp];
      px.push(q);
      const qi = q % cols;
      const qj = (q - qi) / cols;
      const nb = [qi > 0 ? q - 1 : -1, qi < cols - 1 ? q + 1 : -1, qj > 0 ? q - cols : -1, qj < rows - 1 ? q + cols : -1];
      for (const r of nb) if (r >= 0 && mask[r] && !lab[r]) { lab[r] = id; stack[sp++] = r; }
    }
    let i0 = cols, i1 = 0, j0 = rows, j1 = 0, sx = 0;
    for (const q of px) {
      const i = q % cols, j = (q - i) / cols;
      if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j;
      sx += i;
    }
    out.push({ id, px, i0, i1, j0, j1, cx: sx / px.length, cy: 0 });
  }
  for (const p of out) p.cy = p.px.reduce((a, q) => a + Math.floor(q / cols), 0) / p.px.length;
  return { lab, pieces: out };
}

// -------------------------------------------------------------- the cuts --

/** A flat kaf's two strokes: at least this long side by side, with this much white between, in page units. */
const FLAT_LONG = 8, FLAT_GAP = [0.5, 4.5];
/** The usual width of a flat kaf without that stretch, on the scale of `WIDTH`: its bend. */
const FLAT_REST = 0.8;
/** How far over the top of a flat kaf's bend an upright stands, in page units. */
const FLAT_UP = 3;

/**
 * Where a flat kaf runs as two strokes, one over the other, with white between
 * them for a long way: `{ from, to, low }`, its first and last column and the
 * middle row of the lower stroke at each of the two, or null. Both strokes are
 * the kaf's, so no line between letters belongs there. At its left end the kaf's
 * arm folds back over the two, a third stroke whose slanted end can read as a fourth,
 * so the lowest two are followed whatever stands above them.
 */
export function flatKaf(px, cols, rows, RES) {
  const ink = new Uint8Array(cols * rows);
  for (const q of px) ink[q] = 1;
  const low = new Int32Array(cols), two = new Uint8Array(cols);
  for (let i = 0; i < cols; i += 1) {
    let strokes = 0, white = 0, last = -2, start = 0;
    for (let j = 0; j < rows; j += 1) {
      if (!ink[j * cols + i]) continue;
      if (j - last > 1) { strokes += 1; white = j - last - 1; start = j; }
      last = j;
    }
    low[i] = Math.round((start + last) / 2);
    if (strokes >= 2 && white >= FLAT_GAP[0] * RES && white <= FLAT_GAP[1] * RES) two[i] = 1;
  }
  let best = null;
  for (let i = 0, from = -1; i <= cols; i += 1) {
    if (i < cols && two[i]) { if (from < 0) from = i; continue; }
    if (from >= 0 && i - from >= FLAT_LONG * RES && (!best || i - from > best.to - best.from + 1)) best = { from, to: i - 1, low: [low[from], low[i - 1]] };
    from = -1;
  }
  return best;
}

/**
 * Whether line `n` at column `x` is wrong for the flat kaf, letter `kaf` of its
 * run: it gives a neighbour some of the kaf, or the kaf the upright before it.
 */
const wrongForKaf = (x, n, kaf, flat) => (n < kaf ? x <= flat.to || (n === kaf - 1 && x > flat.upright) : x >= flat.from);

/**
 * k−1 cut columns across one body, right to left, by dynamic programming over
 * columns: thin ink is cheap to cut, a slice far from its letter's usual width
 * is dear. The leftmost cut is never right of `leftmostFrom`, nor the rightmost
 * one right of `firstFrom`. `flat`, a flat kaf's two strokes (`flatKaf`), stays
 * whole: the letters before the kaf are cut right of it and the letters after
 * left of it, and its length counts for no letter's width.
 */
function cutColumns(prof, tall, onLine, i0, i1, letters, RES, debug, leftmostFrom = Infinity, widths = 1, firstFrom = Infinity, flat = null) {
  const k = letters.length;
  if (k === 1) return [];
  const W = i1 - i0 + 1;
  const w = letters.map((l, n) => (flat && l === "k" ? FLAT_REST : WIDTH[l] ?? 1.2) * (n === k - 1 && TAILED.has(l) ? 1.8 : 1));
  const sum = w.reduce((a, b) => a + b, 0);
  const long = flat ? flat.to - flat.from + 1 : 0;
  const want = w.map((x) => (x / sum) * (W - long));
  const kaf = letters.indexOf("k");
  // A column's place once the flat kaf's length is taken out.
  const at0 = (x) => (!flat || x + i0 < flat.from ? x : Math.max(flat.from - i0, x - long));
  const stroke = Math.max(1, [...prof.slice(i0, i1 + 1)].filter((c) => c > 0).sort((a, b) => a - b)[Math.floor(W * 0.2)] ?? 1);
  // A tall stroke starts its letter at its right: a cut just left of one hands
  // the stroke to the letter before it, so that is dear — unless that letter is
  // a lam, which is little more than its stroke, so the cut just left of the
  // stroke is its own (the lam of خٰلِدُونَ went with the dal without this).
  const reach = Math.round(1.2 * RES);
  // thin(x, n): the cost of cut n at column x; letter n lies to its right.
  const thin = (x, n) => {
    // One stroke along the line is as cheap as any other: only extra ink costs.
    let t = Math.max(0, prof[x] / stroke - 1.3);
    if (letters[n] !== "l") for (let d = 1; d <= reach && x + d <= i1; d += 1) if (tall[x + d]) { t += 3; break; }
    // Letters join on the writing line; a thin tail below it is not a join.
    if (!onLine[x]) t += 4;
    // The ends of a body taper, and a cut there leaves a letter of nothing.
    if (x - i0 < RES || i1 - x < RES) t += 4;
    if (flat && wrongForKaf(x, n, kaf, flat)) t += 1e6;
    return t;
  };
  // cost[n][x]: best cost with the n-th cut at column x (letters 0..n to its right).
  const INF = 1e18;
  // No letter is narrower than a unit.
  const MIN = RES;
  const cost = Array.from({ length: k - 1 }, () => new Float64Array(W).fill(INF));
  const back = Array.from({ length: k - 1 }, () => new Int32Array(W).fill(-1));
  const dev = (n, width) => widths * ((width - want[n]) / Math.max(want[n], 4)) ** 2;
  // Room is kept for the cuts left of it.
  const first = Math.max(firstFrom - i0, k * MIN);
  for (let x = 0; x < W; x += 1) cost[0][x] = W - 1 - x < MIN || x > first ? INF : thin(i0 + x, 0) * 2 + dev(0, at0(W - 1) - at0(x));
  for (let n = 1; n < k - 1; n += 1) {
    for (let x = 0; x < W; x += 1) {
      let best = INF, arg = -1;
      for (let y = x + MIN; y < W; y += 1) {
        const c = cost[n - 1][y] + dev(n, at0(y) - at0(x));
        if (c < best) { best = c; arg = y; }
      }
      cost[n][x] = best + thin(i0 + x, n) * 2;
      back[n][x] = arg;
    }
  }
  if (debug) for (let x = 0; x < W; x += 1) console.log(i0 + x, prof[i0 + x], tall[i0 + x], onLine[i0 + x], thin(i0 + x, 0).toFixed(2));
  let best = Infinity, at = -1;
  for (let x = MIN; x < W - MIN && i0 + x <= leftmostFrom; x += 1) {
    const c = cost[k - 2][x] + dev(k - 1, at0(x));
    if (c < best) { best = c; at = x; }
  }
  const cuts = [];
  for (let n = k - 2; n >= 0; n -= 1) { cuts.push(i0 + at); at = back[n][at]; }
  return cuts.sort((a, b) => b - a);
}

/** Letters that are one small ridge on the writing line when they join the next. */
const ONE_RIDGE = new Set(["b", "t", "v", "n", "y"]);
/** How far a ridge stands over the ink on both sides of it, in page units. */
const RIDGE_RISE = 0.6;
/** The least ink a ridge keeps on each side of its tip, in page units: a cut on the tip itself halves it. */
const RIDGE_SIDE = 1.5;
/** How far outside its own piece a letter's ridge is looked for, in page units. */
const RIDGE_REACH = 3;

/**
 * The numbers a person may turn on the letter-line page (`make letter-lines`).
 * These values are the shipped ones: `cutPage` without `tune` uses them.
 * `widths` is how much a letter's usual width counts against thin ink; `even`
 * is how far a middle letter's two sides are brought level round its ridge, 0
 * (not at all) to 1 (`evenSides`), and `kaf` at 1 also stops a kaf that holds a
 * hanging meem before its neighbour's ridge and dot, as "neck-ridge" does; both
 * under `hung: "ridges"` only, which without `kaf` leaves 27:18 word 12 wrong.
 */
export const TUNE = Object.freeze({ rise: RIDGE_RISE, side: RIDGE_SIDE, reach: RIDGE_REACH, even: 0, widths: 1, kaf: 0 });

/**
 * The columns of a body's small ridges, left to right: where the top edge of its
 * lowest stroke stands at least `RIDGE_RISE` higher than somewhere on each side,
 * before the next ridge.
 */
export function ridgesOf(px, cols, rows, RES, least = RIDGE_RISE) {
  const rise = least * RES;
  const mask = new Uint8Array(cols * rows), foot = new Int32Array(cols).fill(-1);
  for (const q of px) { mask[q] = 1; const i = q % cols; foot[i] = Math.max(foot[i], Math.floor(q / cols)); }
  const edge = [];
  for (let i = 0; i < cols; i += 1) {
    if (foot[i] < 0) continue;
    let j = foot[i];
    while (j > 0 && mask[(j - 1) * cols + i]) j -= 1;
    edge.push({ i, up: rows - j });
  }
  const out = [];
  // The lowest point since the last ridge, and the highest since that.
  let low = Infinity, peak = null;
  for (const { i, up } of edge) {
    if (peak && peak.up - up >= rise) { out.push(peak.i); peak = null; low = up; continue; }
    low = Math.min(low, up);
    if (peak ? up > peak.up : up - low >= rise) peak = { i, up };
  }
  return out;
}

/**
 * Cuts round the small ridge of the letter before the last, moved so the letter
 * reaches as far on one side of its ridge as on the other (owner, 2027-01-01).
 *
 * The shorter side decides, so the letter is trimmed and does not grow into its
 * neighbours beyond `RIDGE_SIDE`, and it stops halfway to the next ridge. `cuts` run right to left.
 * They come back as they were where the letter is no single ridge, has none near,
 * is the first of its run, or would meet the cut before.
 */
export function evenAtRidge(cuts, ridges, letters, RES, right = Infinity) {
  const n = letters.length - 2;
  if (n < 1 || !ONE_RIDGE.has(letters[n])) return cuts;
  const [end, start] = [cuts[n], cuts[n - 1]];
  const at = ridges.findIndex((c) => c >= end);
  if (at < 0) return cuts;
  const ridge = ridges[at];
  const shorter = Math.min(ridge - end, start > ridge ? start - ridge : Infinity);
  const half = Math.round(Math.min(Math.max(shorter, RIDGE_SIDE * RES), ((ridges[at + 1] ?? Infinity) - ridge) / 2));
  if (half < RES || ridge + half > (cuts[n - 2] ?? right) - RES) return cuts;
  return [...cuts.slice(0, n - 1), ridge + half, ridge - half];
}

/** Letters with a bump of their own that reads as a ridge: a loop, a head, an upright. They keep one. */
const OWN_BUMP = new Set(["m", "h", "T", "Z", "w", "E", "g"]);

/** The columns (1 or 0 each) where white is shut in by ink, as in a meem's head. */
export function holeColumns(px, cols, rows) {
  // One empty pixel all round, so the white outside is one piece.
  const C = cols + 2, R = rows + 2;
  const shut = new Uint8Array(C * R).fill(1);
  for (const q of px) shut[(Math.floor(q / cols) + 1) * C + (q % cols) + 1] = 2;
  const todo = [0];
  shut[0] = 0;
  while (todo.length) {
    const q = todo.pop(), i = q % C;
    for (const s of [i > 0 ? q - 1 : -1, i < C - 1 ? q + 1 : -1, q - C, q + C]) {
      if (s < 0 || s >= C * R || shut[s] !== 1) continue;
      shut[s] = 0;
      todo.push(s);
    }
  }
  const out = new Uint8Array(cols);
  shut.forEach((v, q) => { if (v === 1) out[(q % C) - 1] = 1; });
  return out;
}

/**
 * Cuts moved so each one-ridge letter in the middle of a run holds a ridge
 * (owner, 2027-01-01). A letter with none takes the nearest one a neighbour can
 * spare, within `RIDGE_REACH`; a letter keeps what it needs for itself, and a
 * bump over a closed hole is a loop, not a ridge. `cuts` run right to left, and
 * the run's ink reaches from column `left` to column `right`.
 */
export function ownRidge(cuts, ridges, letters, RES, left, right, hole = [], { side = RIDGE_SIDE, reach = RIDGE_REACH } = {}) {
  const out = [...cuts], last = letters.length - 1;
  const from = (k) => (k === last ? left : out[k]);
  const to = (k) => (k === 0 ? right + 1 : out[k - 1]);
  const held = (k) => ridges.filter((c) => c >= from(k) && c < to(k));
  const needs = (k) => {
    const c = letters[k];
    if (c === "s" || c === "$") return 3;
    // A final lam's upright reads as a ridge: its bowl hangs below the line.
    return ONE_RIDGE.has(c) || OWN_BUMP.has(c) || (c === "l" && k === last) ? 1 : 0;
  };
  const near = Math.round(RES / 2);
  const overHole = (c) => { for (let i = c - near; i <= c + near; i += 1) if (hole[i]) return true; return false; };
  for (let k = 1; k < last; k += 1) {
    if (!ONE_RIDGE.has(letters[k]) || held(k).length) continue;
    const before = held(k - 1), after = held(k + 1);
    const offers = [];
    if (before.length > needs(k - 1)) offers.push({ c: before[0], gap: before[0] - to(k), side: 1 });
    if (after.length > needs(k + 1)) offers.push({ c: after.at(-1), gap: from(k) - after.at(-1), side: -1 });
    const [best] = offers.filter((o) => o.gap <= reach * RES && !overHole(o.c)).sort((a, b) => a.gap - b.gap);
    if (!best) continue;
    // Past the ridge by its least side, and at most halfway to the next one.
    const next = ridges[ridges.indexOf(best.c) + best.side];
    const half = Math.round(Math.min(side * RES, next === undefined ? Infinity : Math.abs(next - best.c) / 2));
    if (half < RES / 2) continue;
    const moved = best.c + best.side * half;
    // The neighbour keeps some ink.
    if (best.side > 0 ? moved > to(k - 1) - RES : moved < from(k + 1) + RES) continue;
    out[best.side > 0 ? k - 1 : k] = moved;
  }
  return out;
}

/**
 * Lines brought level round each middle one-ridge letter that holds one ridge:
 * the letter reaches as far on one side of it as on the other. The shorter side
 * decides, but never under `side` units. Between two such letters the line goes
 * halfway from ridge to ridge. `even` is how much of the way each line is moved.
 * `cuts` run right to left, over ink from column `left` to column `right`.
 */
export function evenSides(cuts, ridges, letters, RES, left, right, even, side = RIDGE_SIDE) {
  if (!even) return cuts;
  const last = letters.length - 1;
  const from = (k) => (k === last ? left : cuts[k]);
  const to = (k) => (k === 0 ? right + 1 : cuts[k - 1]);
  const ridge = letters.map((c, k) => {
    if (k === 0 || k === last || !ONE_RIDGE.has(c)) return null;
    const held = ridges.filter((x) => x >= from(k) && x < to(k));
    return held.length === 1 ? held[0] : null;
  });
  const half = ridge.map((x, k) => (x === null ? 0 : Math.max(side * RES, Math.min(x - from(k), to(k) - x))));
  const out = cuts.map((c, n) => {
    // Line n has letter n on its right and letter n + 1 on its left.
    const a = ridge[n], b = ridge[n + 1];
    if (a === null && b === null) return c;
    const want = a !== null && b !== null ? (a + b) / 2 : a !== null ? a - half[n] : b + half[n + 1];
    return Math.round(c + even * (want - c));
  });
  // A line that would meet the next, or the end of the ink, spoils the word: leave all as they were.
  return out.every((c, n) => c < (n ? out[n - 1] : right) - RES / 2 && c > left + RES / 2) ? out : cuts;
}

/** Let a straight cut bend around the ink: a top-to-bottom path through the fewest inked pixels, within a band. */
function seam(body, cols, rows, x, band) {
  const lo = Math.max(0, x - band), hi = Math.min(cols - 1, x + band);
  const Wb = hi - lo + 1;
  let prev = new Float64Array(Wb);
  const from = [];
  for (let j = 0; j < rows; j += 1) {
    const cur = new Float64Array(Wb).fill(Infinity);
    const bk = new Int8Array(Wb);
    for (let d = 0; d < Wb; d += 1) {
      const c = (body[j * cols + lo + d] ? 10 : 0) + Math.abs(lo + d - x) * 0.05;
      for (const s of [-1, 0, 1]) {
        const e = d + s;
        if (e < 0 || e >= Wb) continue;
        const v = (j === 0 ? 0 : prev[e]) + c + (s ? 0.3 : 0);
        if (v < cur[d]) { cur[d] = v; bk[d] = s; }
      }
    }
    from.push(bk);
    prev = cur;
  }
  let d = 0;
  for (let e = 1; e < Wb; e += 1) if (prev[e] < prev[d]) d = e;
  const path = new Int32Array(rows);
  for (let j = rows - 1; j >= 0; j -= 1) { path[j] = lo + d; d += from[j][d]; }
  return path;
}

// ------------------------------------------------------------- the page --

/** The least ink a hanging last letter holds, in square page units (a final meem with its tail is 20 to 30). */
const HUNG_MIN = 12;

/** Page units of margin round each word's grid, and of paper the word tool keeps round each copy. */
const GRID_MARGIN = 4;
export const PAD = 2.5;

/** The least ink a letter may keep, in square units; less and the word stays uncut. */
const THIN = 0.8;

/**
 * The writing line through one body: its busiest row, where its letters join.
 * A body that sits off the word's line — a kaf's meem dropping below it — joins
 * on its own line, not the word's. A body with no run along a row (a lone
 * upright) keeps the word's.
 *
 * Today's rule, and what ships. It is wrong for a body that ends in a long
 * flat tail (a waw, a ra, the bowl of a final letter): the tail's row is the
 * busiest, so the cut takes the tail for the place letters join and cuts its
 * tip off (seen 2026-12-23). `lineOf` is the rule on trial in its place.
 */
function busiestRowOf(body, cols, rows, wordLine, RES) {
  const perRow = new Int32Array(rows);
  for (const q of body.px) perRow[Math.floor(q / cols)] += 1;
  let line = wordLine;
  for (let j = 0; j < rows; j += 1) if (perRow[j] > perRow[line]) line = j;
  return perRow[line] >= 2.5 * RES ? line : wordLine;
}

/**
 * The writing line through one body, on trial (`line: "text"`): a body with a
 * run of ink along the line of text it sits on joins there, however long a
 * tail it drops below. A body with none — a kaf's meem dropping below the
 * line — joins on its own busiest row. A body with no run along any row (a
 * lone upright) keeps the text's line.
 */
export function lineOf(body, cols, rows, textLine, RES) {
  const perRow = new Int32Array(rows);
  for (const q of body.px) perRow[Math.floor(q / cols)] += 1;
  const run = 2.5 * RES;
  const at = Math.min(rows - 1, Math.max(0, textLine));
  const near = Math.round(0.8 * RES);
  let on = at;
  for (let j = Math.max(0, at - near); j <= Math.min(rows - 1, at + near); j += 1) if (perRow[j] > perRow[on]) on = j;
  if (perRow[on] >= run) return on;
  let line = at;
  for (let j = 0; j < rows; j += 1) if (perRow[j] > perRow[line]) line = j;
  return perRow[line] >= run ? line : at;
}

/**
 * The row from `from` to `to` that holds the most ink, the first of equals;
 * null when none of them holds any. `rowsInk` maps a row to its ink.
 *
 * With the letter ink of a whole page, and a word's box as the span, this is
 * the writing line of the line of text the word sits on: every word on that
 * line joins along it, so one word's long tail cannot outweigh it.
 */
export function busiestRowIn(rowsInk, from, to) {
  let best = null;
  for (let row = from; row <= to; row += 1) {
    const c = rowsInk.get(row) ?? 0;
    if (c > 0 && (best === null || c > rowsInk.get(best))) best = row;
  }
  return best;
}

/**
 * Whether a cut under these rules needs the line of text each word sits on (the
 * page's own count of letter ink on each row). The line rule on trial does, and
 * so does the dot rule on trial, which uses it to tell a dot's side.
 */
export function needsTextLine(lineRule, dotRule, hungRule = "neck", hooks = false) {
  return hooks || lineRule === "text" || dotRule === "spelling" || hungRule === "neck-ridge" || hungRule === "ridges";
}

/**
 * Whether a dot sits above its letter. `ink` is the word grid's letter ink (one
 * byte a pixel, `cols` by `rows`), `d` the dot's box and middle row (`i0..i1`,
 * `j0..j1`, `cy`). Letter ink only below the dot, in the dot's own columns,
 * puts it above; only above it, below. With ink on both sides (a jeem's dot
 * inside its bowl) or on neither, `line` decides: the row of the line of text.
 */
export function dotIsAbove(ink, cols, rows, d, line) {
  let up = false, down = false;
  for (let i = d.i0; i <= d.i1; i += 1) {
    for (let j = 0; j < d.j0 && !up; j += 1) if (ink[j * cols + i]) up = true;
    for (let j = d.j1 + 1; j < rows && !down; j += 1) if (ink[j * cols + i]) down = true;
  }
  if (up !== down) return down;
  return d.cy < line;
}

/**
 * Which letters of one run the cut left with next to no ink of the run's body:
 * their numbers within the run. `px` is the body's pixels, `from` the number
 * of the run's first letter in the word, `min` the least pixels a letter keeps.
 */
export function lettersLeftBare(letterOf, px, from, count, min) {
  const ink = new Int32Array(count);
  for (const q of px) {
    const l = letterOf[q] - from;
    if (l >= 0 && l < count) ink[l] += 1;
  }
  return [...ink].flatMap((c, l) => (c < min ? [l] : []));
}

// ------------------------------------------------- a letter that hangs --

/** How thin a neck is, against one stroke of the body: an ordinary join is a whole stroke thick. */
const NECK_THIN = 0.85;
/** How far past the start of the hanging letter's head the neck may be, in page units along the ink. */
const NECK_REACH = 9;

/**
 * Where a last letter that hangs from the foot of the letter before it meets
 * that letter (a final meem under a kaf whose arm rises). The two sit in the
 * same columns, so no line from top to bottom parts them.
 *
 * `px` is one body's pixels on a `cols` by `rows` grid at `res` pixels a unit.
 * The ink is walked from its lowest point, and its width counted at each step
 * of the walk: the tail, then the head (the first step a stroke and a half
 * wide), then, soon after, a step thinner than a stroke that is followed by
 * ink at least twice as wide lying above it. That thin step is the neck.
 *
 * Returns `{ before, row, col, width }` (the pixels walked before the neck, the
 * neck's middle and its width in pixels), or null where there is no such neck:
 * a join along the line, a thin place that leads sideways, one that never
 * widens again, or one far from the head.
 */
export function hangingNeck(px, cols, rows, res) {
  if (!px.length) return null;
  const STEP = Math.max(1, Math.round(res / 2));
  const mask = new Uint8Array(cols * rows);
  const prof = new Int32Array(cols);
  let tip = px[0];
  for (const q of px) {
    mask[q] = 1;
    prof[q % cols] += 1;
    const j = Math.floor(q / cols), tj = Math.floor(tip / cols);
    if (j > tj || (j === tj && q % cols < tip % cols)) tip = q;
  }
  // One stroke of this body: its thinner columns, as the cut itself takes it.
  const inked = [...prof].filter((c) => c > 0).sort((a, b) => a - b);
  const stroke = Math.max(1, inked[Math.floor(inked.length * 0.2)]);
  const dist = new Int32Array(cols * rows).fill(-1);
  const steps = [];
  let front = [tip];
  dist[tip] = 0;
  while (front.length) {
    const d = dist[front[0]];
    const f = (steps[Math.floor(d / STEP)] ??= { n: 0, si: 0, sj: 0 });
    const next = [];
    for (const q of front) {
      const i = q % cols, j = Math.floor(q / cols);
      f.n += 1; f.si += i; f.sj += j;
      for (let dj = -1; dj <= 1; dj += 1) for (let di = -1; di <= 1; di += 1) {
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= cols || b >= rows) continue;
        const t = b * cols + a;
        if (!mask[t] || dist[t] >= 0) continue;
        dist[t] = d + 1;
        next.push(t);
      }
    }
    front = next;
  }
  const w = steps.map((f) => f.n / STEP);
  const head = w.findIndex((x) => x >= 1.5 * stroke);
  if (head < 0) return null;
  const middle = (from, to) => {
    let n = 0, si = 0, sj = 0;
    for (let b = Math.max(0, from); b < Math.min(steps.length, to); b += 1) { n += steps[b].n; si += steps[b].si; sj += steps[b].sj; }
    return n ? [si / n, sj / n] : null;
  };
  const last = Math.min(w.length - 2, head + Math.round((NECK_REACH * res) / STEP));
  for (let b = head + 1; b <= last; b += 1) {
    if (w[b] > NECK_THIN * stroke) continue;
    // The thinnest of this step and the three after it.
    const lo = Math.min(...w.slice(b, b + 4));
    const at = b + w.slice(b, b + 4).indexOf(lo);
    b = at;
    if (at > last) break;
    if (Math.max(...w.slice(at + 1, at + 7)) < 2 * lo) continue;
    const under = middle(at - 5, at), over = middle(at + 1, at + 6);
    // The ink past the neck lies above the ink before it, not beside it.
    if (!under || !over || !(under[1] - over[1] > Math.abs(over[0] - under[0]))) continue;
    const [col, row] = middle(at, at + 1);
    return { before: px.filter((q) => dist[q] < at * STEP), row, col, width: lo };
  }
  return null;
}

/** Letters whose head lies low and long, so a tooth that starts a joined part is drawn above it. */
const LOW_HEAD = new Set(["j", "H", "x"]);
/**
 * What a letter drawn above the next one can look like, in page units: the least
 * and most ink it holds (square units), and how far from its part's right end its
 * own may be. Measured over the whole print (2027-01-02): real hooks hold 8.5 to
 * 16 and end within 7.5 of the part's right end. The wrong ones were the end of
 * the next letter's head (under 5), a run of letters (over 50) and a round letter
 * further along (24 or more from the end).
 */
const HOOK_MIN = 7, HOOK_MAX = 25, HOOK_BACK = 14;

/**
 * Where a first letter drawn as a hook above the next letter's head meets that
 * head. The two share their columns, so no line from top to bottom parts them.
 *
 * The white wedge between them is open on the right and closes on the left, in
 * the corner where the two strokes meet. The cut is the shortest way from that
 * corner up through the ink to the white above.
 *
 * Returns `{ hook, row, col }` (the hook's pixels and the corner), or null where
 * the ink is not so drawn: no wedge that closes on the left, or a cut that does
 * not take one piece off above the head.
 */
export function hookAbove(px, cols, rows, res) {
  const mask = new Uint8Array(cols * rows);
  let right = -1, left = cols;
  for (const q of px) { mask[q] = 1; const i = q % cols; if (i > right) right = i; if (i < left) left = i; }
  // The white stretches of a column that have ink above and below.
  const gaps = (i) => {
    const out = [];
    let end = -1;
    for (let j = 0; j < rows; j += 1) if (mask[j * cols + i]) { if (end >= 0 && j > end + 1) out.push([end + 1, j - 1]); end = j; }
    return out;
  };
  const shared = (a, b) => Math.min(a[1], b[1]) - Math.max(a[0], b[0]) + 1;
  for (let from = right; from > left; from -= 1) {
    const first = gaps(from)[0];
    if (!first) continue;
    // Follow the wedge left until it closes.
    let gap = first, i = from, open = false;
    for (;;) {
      const next = gaps(i - 1).filter((g) => shared(g, gap) > 0).sort((a, b) => shared(b, gap) - shared(a, gap))[0];
      if (next) { gap = next; i -= 1; continue; }
      // White on the left of it means the wedge runs out into the page there.
      for (let j = gap[0]; j <= gap[1]; j += 1) if (!mask[j * cols + i - 1]) open = true;
      break;
    }
    if (open) continue;
    const row = Math.round((gap[0] + gap[1]) / 2);
    // The nearest white above the upper stroke.
    let best = null, least = Infinity;
    const reach = 6 * res;
    for (let c = Math.max(0, i - reach); c <= Math.min(cols - 1, i + reach); c += 1) {
      let j = 0;
      while (j < rows && !mask[j * cols + c]) j += 1;
      if (j >= rows || j > row) continue;
      const d = Math.hypot(c - i, j - 1 - row);
      if (d < least) { least = d; best = [c, j - 1]; }
    }
    if (!best || least > reach) continue;
    const wall = [];
    const steps = Math.max(1, 2 * Math.ceil(least));
    const cut = mask.slice();
    for (let s = 0; s <= steps; s += 1) {
      const c = Math.round(i + ((best[0] - i) * s) / steps), j = Math.round(row + ((best[1] - row) * s) / steps);
      for (const q of [j * cols + c, j * cols + c + 1]) if (cut[q]) { cut[q] = 0; wall.push(q); }
    }
    const { lab, pieces } = piecesOf(cut, cols, rows);
    const over = lab[(first[0] - 1) * cols + from], under = lab[(first[1] + 1) * cols + from];
    if (!over || !under || over === under) continue;
    const hook = pieces.find((p) => p.id === over);
    const ink = hook.px.length / (res * res);
    if (ink < HOOK_MIN || ink > HOOK_MAX || hook.px.length > px.length / 2) continue;
    if (right - hook.px.reduce((m, q) => Math.max(m, q % cols), 0) > HOOK_BACK * res) continue;
    return { hook: [...hook.px, ...wall], row, col: i };
  }
  return null;
}

// ------------------------------------------------------------- the dots --

/** How many dots a letter carries over the writing line, by its code. */
const DOTS_ABOVE = { t: 2, v: 3, x: 1, "*": 1, z: 1, $: 3, D: 1, Z: 1, g: 1, f: 1, q: 2, n: 1 };
/** And under it. */
const DOTS_BELOW = { b: 1, j: 1, y: 2 };
/**
 * Letters whose code also stands for a shape this print writes bare: a final
 * yeh, an alif written as a yeh, and the yeh a hamza sits on are all "y".
 */
const DOTS_MAYBE = new Set(["y"]);
/**
 * A piece's dots, from its size in square page units. Measured on five pages
 * (7, 50, 89, 300, 355; 2026-12-23): one dot is 2.8 to 3.5, a pair 5.6 to
 * 6.6, nothing sits between, and no piece holds three (a three-dot letter is
 * a pair and a single). Under 1.4 is a speck, not a dot.
 */
const dotsIn = (units) => (units < 1.4 ? 0 : units < 4.5 ? 1 : units < 8 ? 2 : 3);

/**
 * Which letter each dot belongs to, from the word's own spelling.
 *
 * The rule that ships gives a dot to whichever letter its middle falls beside.
 * In this print a letter's dots often sit over the join to the next letter, so
 * about one dot piece in five landed on a neighbour that carries none (84 of
 * 399 on pages 7 and 89). The spelling says which letters carry dots, on which
 * side of the line and how many, so the dots on each side are dealt out right
 * to left, in the letters' own order, each letter taking exactly its count.
 * Where two ways fit (a yeh that may be bare), the one that keeps the dots
 * nearest their letters' ink wins.
 *
 * `dots` are `{ cx, above, units }`: the piece's middle column, its side of
 * the writing line, and its size in square page units. `letters` are
 * `{ code, i0, i1 }` in reading order: the letter's code in the cutter's
 * alphabet and the columns its body ink spans.
 *
 * Returns one letter number per dot, in the order given, or −1 for a dot this
 * rule does not place: a speck, or any dot on a side whose dots do not fit the
 * spelling. The caller keeps the old rule for those.
 */
export function dotsBySpelling(dots, letters) {
  const out = dots.map(() => -1);
  for (const above of [true, false]) {
    const table = above ? DOTS_ABOVE : DOTS_BELOW;
    const wants = letters.flatMap((l, k) => (table[l.code] ? [{ k, count: table[l.code], maybe: DOTS_MAYBE.has(l.code), i0: l.i0, i1: l.i1 }] : []));
    const mine = dots
      .map((d, n) => ({ n, cx: d.cx, count: dotsIn(d.units) }))
      .filter((d) => d.count > 0 && dots[d.n].above === above)
      .sort((a, b) => b.cx - a.cx);
    if (!mine.length) continue;
    const far = (d, w) => (d.cx > w.i1 ? d.cx - w.i1 : d.cx < w.i0 ? w.i0 - d.cx : 0);
    // best[p][w]: the least total distance with the first p dots dealt to the first w letters.
    const best = Array.from({ length: mine.length + 1 }, () => new Array(wants.length + 1).fill(Infinity));
    const took = Array.from({ length: mine.length + 1 }, () => new Array(wants.length + 1).fill(-1));
    best[0][0] = 0;
    for (let w = 1; w <= wants.length; w += 1) {
      const want = wants[w - 1];
      for (let p = 0; p <= mine.length; p += 1) {
        if (want.maybe && best[p][w - 1] < best[p][w]) { best[p][w] = best[p][w - 1]; took[p][w] = 0; }
        let sum = 0, cost = 0;
        for (let m = 1; m <= p; m += 1) {
          const d = mine[p - m];
          sum += d.count;
          cost += far(d, want);
          if (sum > want.count) break;
          if (sum === want.count && best[p - m][w - 1] + cost < best[p][w]) { best[p][w] = best[p - m][w - 1] + cost; took[p][w] = m; }
        }
      }
    }
    if (best[mine.length][wants.length] === Infinity) continue;
    for (let p = mine.length, w = wants.length; w > 0; w -= 1) {
      const m = took[p][w];
      for (let i = 1; i <= m; i += 1) out[mine[p - i].n] = wants[w - 1].k;
      p -= m;
    }
  }
  return out;
}

let shared = null;
/** The alignment and the spellings, read once per process. */
function corpus() {
  shared ??= { align: openAlignment(), qac: wordsByAyah() };
  return shared;
}

/** How a final meem that hangs from a kaf is cut: by lines alone, at its neck, at its neck with the kaf kept off its neighbours' dots (and their ridges), or at its neck with every middle ridge in the word given to its own letter. */
export const HUNG_RULES = ["line", "neck", "neck-dots", "neck-ridge", "ridges"];

/**
 * How far right a kaf with a meem hanging from it may reach, as a column.
 *
 * With the meem taken off, the kaf is the last letter of what is left and is
 * given the extra width of a letter with a tail. It then often takes the small
 * tooth of the letter before it, with that letter's dot. A kaf carries no dots,
 * so every dot of the run stands to the right of its cut.
 *
 * `letters` is the run without the meem, `neckCol` the neck's column. A dot left
 * of the neck is the line above's, over the kaf's arm; one outside the body's ink
 * is another body's. Infinity means no limit: no dotted letter, no such dot, or
 * no room left for a kaf.
 */
export function kafReach(dots, letters, neckCol, ink, RES) {
  if (!letters.slice(0, -1).some((l) => DOTS_ABOVE[l] || DOTS_BELOW[l])) return Infinity;
  const at = Math.min(Infinity, ...dots.map((d) => d.cx).filter((cx) => cx > neckCol && cx <= ink.i1));
  return at - Math.max(neckCol, ink.i0) < RES ? Infinity : Math.round(at);
}

/**
 * Cut every word on one page.
 *
 * Returns the page's ink (`vb`, `shapes`) and one result per print word:
 * `{ tag, key, print, status, x0, y0, cols, rows, pieces }`, where `x0, y0` is
 * the word grid's corner in pixels at `res` per unit. A word with `status:
 * "cut"` also carries `n` (its letter count), `letterOf` (each grid pixel's
 * letter, right to left from 0, or −1 for none), `letters` (its spelling, for
 * counting; never print or save it) and `seams` (for drawing:
 * `{ paths, line, band }` per body). Under `hung: "neck"` (what
 * build-letters.mjs asks for) it also carries `hung`, the runs whose last letter was taken off at
 * its neck, and `hungLeft`, the runs where a neck was found and left alone.
 * `hung: "neck-dots"` (on trial) also keeps the kaf before such a letter clear of the
 * dots of the letters before it (`kafReach`).
 * Other statuses are "mismatch" (bodies and
 * runs disagree in number) and "skip" with a `why`.
 * `hung: "neck-ridge"` (on trial) does that too, stops the kaf before the first small
 * ridge, and gives the letter beside it as much ink on one side of its ridge as on the other, and
 * deals the dots of such a word by its spelling (`dotsBySpelling`).
 *
 * `hooks: true` (on trial) parts a first letter drawn as a hook above the next
 * letter's head, where the two meet (`hookAbove`), and cuts the rest as usual.
 * `hooked` counts a word's parts cut so.
 *
 * `kafs: true` (on trial) keeps a flat kaf's two long strokes whole (`flatKaf`): a
 * part with a line through them is cut again, and every other part is left as it was.
 *
 * For the letter-line page (packages/etl/tools/letter-lines), none used by a build:
 * `keep`, an object the caller holds on to, so a page is read once and cut many
 * times; `only`, a Set of tags to cut; `tune`, the rule's numbers (`TUNE`); and
 * `hand`, a Map of tag to `{ lines, dots }` placed by a person. `lines[r][n]` is
 * line n of run r as a page x; `dots` lists `[x, y, letter]`. A line placed by
 * hand is used as it stands, then bends and colours as any other.
 */
export function cutPage(page, { res = 12, word = null, perBody = true, spelling = "corpus", line: lineRule = "busiest", dots: dotRule = "nearest", hung: hungRule = "line", hooks = false, kafs = false, keep = {}, only = null, tune = {}, hand = null } = {}) {
  const RES = res;
  if (dotRule !== "nearest" && dotRule !== "spelling") throw new Error(`cutPage: no dot rule "${dotRule}"; use "nearest" or "spelling"`);
  if (!HUNG_RULES.includes(hungRule)) throw new Error(`cutPage: no rule "${hungRule}" for a hanging last letter; use ${HUNG_RULES.join(", ")}`);
  const T = { ...TUNE, ...tune };
  for (const k of Object.keys(T)) if (!(k in TUNE) || !Number.isFinite(T[k])) throw new Error(`cutPage: no setting "${k}" with that value; use numbers for ${Object.keys(TUNE).join(", ")}`);
  if (keep.page !== undefined && (keep.page !== page || keep.res !== RES || keep.spelling !== spelling)) throw new Error(`cutPage: the kept page is ${keep.page}, not ${page}, or was read another way`);
  const spellDots = dotRule === "spelling";
  const kafStops = hungRule === "neck-ridge" || (hungRule === "ridges" && T.kaf === 1);
  const fromPrint = spelling === "print";
  const { align, qac } = fromPrint ? { align: null, qac: null } : corpus();
  if (keep.page === undefined) {
    const ASSETS = join(WORDS_DIR, "..");
    const svg = readFileSync(join(ASSETS, "pages", EDITION, `${page}.svg`), "utf8");
    Object.assign(keep, {
      page, res: RES, spelling,
      printSpelled: fromPrint ? printSpellingsForPage(page) : null,
      words: JSON.parse(readFileSync(join(WORDS_DIR, EDITION, `${page}.json`), "utf8")).words,
      marks: JSON.parse(readFileSync(join(ASSETS, "marks", EDITION, `${page}.json`), "utf8")).marks,
      ink: readPageInk(svg, 1 / (4 * RES)),
      analysed: new Map(), pageRows: null,
    });
  }
  const { printSpelled, words, marks, analysed } = keep;
  const { vb, shapes } = keep.ink;
  const ALL_BOXES = Object.values(words).flatMap((e) => e.boxes);
  // Any sign on the page: a neighbour's wasla can sit inside this word's box.
  const ALL_SIGNS = Object.values(marks).flat().map((m) => m.r);
  const results = [];
  const unshared = [];

  // The ink of one print word: its separate pieces, sorted into bodies, dots and signs.
  const analyseBox = (here) => {
    if (analysed.has(here)) return analysed.get(here);
    const [bx, by, bw, bh] = here;
    // A margin past the box, so a neighbour's letter the box clips is seen whole
    // and can be told apart by how much of it sits outside.
    const M = GRID_MARGIN;
    const x0 = Math.floor((bx - M) * RES), y0 = Math.floor((by - M) * RES);
    const cols = Math.ceil((bw + 2 * M) * RES), rows = Math.ceil((bh + 2 * M) * RES);
    const mask = rasterise(shapes, x0 / RES, y0 / RES, cols, rows, RES);
    const { pieces } = piecesOf(mask, cols, rows);
    const at = (q) => [(x0 + (q % cols) + 0.5) / RES, (y0 + Math.floor(q / cols) + 0.5) / RES];
    const inSign = (p) => {
      let hit = 0;
      for (const q of p.px) {
        const [x, y] = at(q);
        if (ALL_SIGNS.some(([rx, ry, rw, rh]) => x >= rx - 0.3 && x <= rx + rw + 0.3 && y >= ry - 0.3 && y <= ry + rh + 0.3)) hit += 1;
      }
      return hit / p.px.length >= 0.8;
    };
    const kept = pieces.filter((p) => {
      if (inSign(p)) { p.kind = "sign"; return false; }
      // Ink poking in from a neighbouring word: some other word's box holds
      // more of it than this one does.
      const share = (b) => p.px.filter((q) => {
        const [x, y] = at(q);
        return x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
      }).length;
      const inside = share(here);
      if (ALL_BOXES.some((b) => b !== here && share(b) > inside)) { p.kind = "other"; return false; }
      if (inside / p.px.length < 0.6) { p.kind = "other"; return false; }
      return true;
    });
    // Dots, alone or run together in twos and threes, stay under five units a
    // side; every letter body in this print is taller than that.
    const isDot = (p) => p.j1 - p.j0 + 1 <= 5 * RES && p.i1 - p.i0 + 1 <= 5.5 * RES && p.px.length <= 10 * RES * RES;
    const bodies = kept.filter((p) => !isDot(p)).sort((a, b) => b.i1 - a.i1);
    const dots = kept.filter((p) => !bodies.includes(p));
    for (const p of bodies) p.kind = "body";
    for (const p of dots) p.kind = "dot";
    const got = { x0, y0, cols, rows, pieces, kept, bodies, dots };
    analysed.set(here, got);
    return got;
  };
  // On trial: how much letter ink the whole page has on each row, so each word
  // can take the writing line of the line of text it sits on (`busiestRowIn`).
  const pageRows = keep.pageRows ?? new Map();
  if (!keep.pageRows && (hand || needsTextLine(lineRule, dotRule, hungRule, hooks))) {
    keep.pageRows = pageRows;
    for (const box of ALL_BOXES) {
      const { y0, cols, bodies } = analyseBox(box);
      for (const body of bodies) for (const q of body.px) {
        const row = y0 + Math.floor(q / cols);
        pageRows.set(row, (pageRows.get(row) ?? 0) + 1);
      }
    }
  }

  for (const [key, entry] of Object.entries(words)) {
    // From the print, each print word is its own spelling: one row per word, no sharing out.
    const ownWords = fromPrint ? printSpelled.get(key) : null;
    const map = fromPrint
      ? ownWords && entry.boxes.map((_, i) => ({ print: entry.from + i, qac: entry.from + i, qacSpan: 1 }))
      : align.mapOf(key);
    const spelled = fromPrint
      ? ownWords && entry.boxes.map((_, i) => ownWords.get(entry.from + i)?.join("") ?? "")
      : qac.get(key);
    if (fromPrint && spelled) for (const row of map) row.qac = row.print - entry.from + 1;
    if (!map || !spelled) {
      for (let i = 0; i < entry.boxes.length; i += 1) results.push({ tag: `${key}#${entry.from + i}`, key, print: entry.from + i, status: "skip", why: "no alignment" });
      continue;
    }
    const analyse = (print) => analyseBox(entry.boxes[print - entry.from]);
    // Where the corpus holds one word and the print draws several, share the
    // spelling out: the first split, shortest prefix first, whose runs match
    // every piece's bodies.
    const lettersOf = new Map();
    const seen = new Set();
    for (const row of map) {
      if (seen.has(row.qac) || row.qacSpan !== 1) continue;
      seen.add(row.qac);
      const group = map.filter((r) => r.qac === row.qac).map((r) => r.print);
      const all = [...spelled[row.qac - 1]];
      if (group.length === 1) { lettersOf.set(group[0], all); continue; }
      const want = group.map((g) => analyse(g).bodies.length);
      const split = (from, g) => {
        if (g === group.length - 1) return runsOf(all.slice(from)).length === want[g] && from < all.length ? [all.slice(from)] : null;
        for (let e = from + 1; e < all.length; e += 1) {
          if (runsOf(all.slice(from, e)).length !== want[g]) continue;
          const rest = split(e, g + 1);
          if (rest) return [all.slice(from, e), ...rest];
        }
        return null;
      };
      const parts = split(0, 0);
      if (parts) group.forEach((g, n) => lettersOf.set(g, parts[n]));
      else unshared.push({ key, group, want });
    }
    for (const row of map) {
      const tag = `${key}#${row.print}`;
      if (only && !only.has(tag)) continue;
      const placed = hand?.get(tag);
      const base = { tag, key, print: row.print };
      if (row.qacSpan !== 1) { results.push({ ...base, status: "skip", why: "one print word holds two corpus words" }); continue; }
      const letters = lettersOf.get(row.print);
      if (!letters) { results.push({ ...base, status: "skip", why: "no way to share a word's letters between its pieces" }); continue; }
      if (!letters.length) { results.push({ ...base, status: "skip", why: "no letters in the word's spelling" }); continue; }
      const here = entry.boxes[row.print - entry.from];
      const { x0, y0, cols, rows, pieces, kept, bodies, dots } = analyseBox(here);
      const runs = runsOf(letters);
      const grid = { x0, y0, cols, rows, pieces };
      if (bodies.length !== runs.length) {
        results.push({
          ...base, ...grid, status: "mismatch", bodies: bodies.length, runs: runs.length, letters: letters.length,
          sizes: kept.map((p) => [+(p.px.length / RES / RES).toFixed(1), +((p.i1 - p.i0 + 1) / RES).toFixed(1), +((p.j1 - p.j0 + 1) / RES).toFixed(1), p.kind]),
        });
        continue;
      }
      // The writing line: the busiest row across the word's bodies.
      const perRow = new Int32Array(rows);
      for (const b of bodies) for (const q of b.px) perRow[Math.floor(q / cols)] += 1;
      let wordLine = 0;
      for (let j = 1; j < rows; j += 1) if (perRow[j] > perRow[wordLine]) wordLine = j;
      const letterOf = new Int32Array(cols * rows).fill(-1);
      // The runs whose last letter was taken off at its neck, and those where a
      // neck was found and left alone.
      const hungRuns = new Set(), hungLeft = new Set(), hookedRuns = new Set();
      const slices = [];
      const seams = [];
      // The number of each run's first letter in the word.
      const starts = [];
      let before = 0;
      for (const run of runs) { starts.push(before); before += run.length; }
      // Cut one body into its run's letters. `onLineRow` names the writing line
      // to use, for a run that is cut a second time.
      // Whether a line of this word was moved to give a letter its ridge.
      let lineMoved = false;
      const cutBody = (body, r, onLineRow = null) => {
        let n = starts[r];
        let run = runs[r];
        // The ink the lines cut across: the whole body, or what is left of it
        // once a hanging last letter has been taken off at its neck.
        let ink = body;
        let hungPx = null;
        let leftmostFrom = Infinity, firstFrom = Infinity;
        let ridges = [];
        const without = (px, gone) => {
          const off = new Set(gone), left = px.filter((q) => !off.has(q));
          let i0 = cols, i1 = -1;
          for (const q of left) { const i = q % cols; if (i < i0) i0 = i; if (i > i1) i1 = i; }
          return { px: left, i0, i1 };
        };
        // On trial (`hooks`): a tooth that starts its part above a low head is taken
        // off where the two meet. Kept to these letters, the only ones looked at.
        if (hooks && run.length >= 2 && ONE_RIDGE.has(run[0]) && LOW_HEAD.has(run[1])) {
          const found = hookAbove(ink.px, cols, rows, RES);
          if (found) {
            for (const q of found.hook) letterOf[q] = n;
            ink = without(ink.px, found.hook);
            run = run.slice(1);
            n += 1;
            hookedRuns.add(r);
            // The next letter's head runs left past the corner. On 121 pages a right line stood
            // 3 units or more past it, and the wrong ones under 1.
            firstFrom = found.col - 2 * RES;
          }
        }
        // `hung: "neck"`, how the shipped files are cut: a final meem that hangs from the foot of a
        // kaf sits under the kaf's own stroke, and a cut by lines alone gives its region
        // the kaf too. Take the meem off at the neck and cut the rest as usual.
        // Kept to this one ending, the only one checked by eye.
        if (hungRule !== "line" && run.length >= 2 && run.at(-1) === "m" && run.at(-2) === "k") {
          const neck = hangingNeck(ink.px, cols, rows, RES);
          // The hanging part holds at least about half a final meem's ink; less
          // is some other thin place, left alone.
          const units = neck ? neck.before.length / RES / RES : 0;
          if (neck && units >= HUNG_MIN) {
            hungPx = neck.before;
            ink = without(ink.px, hungPx);
            run = run.slice(0, -1);
            hungRuns.add(r);
            if (hungRule === "neck-dots" || kafStops) leftmostFrom = kafReach(dots, run, neck.col, ink, RES);
            if (kafStops) {
              ridges = ridgesOf(ink.px, cols, rows, RES, T.rise).filter((c) => c > neck.col + RES);
              // A kaf has no ridge of its own, so it stops before the first one.
              if (ridges.length) leftmostFrom = Math.min(leftmostFrom, ridges[0]);
            }
          } else if (neck) hungLeft.add(r);
        }
        const onText = lineRule === "text" ? busiestRowIn(pageRows, Math.floor(here[1] * RES), Math.ceil((here[1] + here[3]) * RES)) : null;
        const line = onLineRow !== null ? onLineRow
          : !perBody ? wordLine
          : onText !== null ? lineOf(body, cols, rows, onText - y0, RES)
          : busiestRowOf(body, cols, rows, wordLine, RES);
        const bmask = new Uint8Array(cols * rows);
        for (const q of ink.px) bmask[q] = 1;
        const prof = new Int32Array(cols);
        const top = new Int32Array(cols).fill(rows), bot = new Int32Array(cols).fill(-1);
        for (const q of ink.px) {
          const i = q % cols, j = Math.floor(q / cols);
          prof[i] += 1;
          if (j < top[i]) top[i] = j;
          if (j > bot[i]) bot[i] = j;
        }
        const tall = new Uint8Array(cols);
        for (let i = 0; i < cols; i += 1) tall[i] = bot[i] - top[i] > 6 * RES && prof[i] > 4 * RES ? 1 : 0;
        const onLine = new Uint8Array(cols);
        for (const q of ink.px) {
          const j = Math.floor(q / cols);
          if (Math.abs(j - line) <= 0.8 * RES) onLine[q % cols] = 1;
        }
        const debug = tag === word;
        const columns = (flat = null) => cutColumns(prof, tall, onLine, ink.i0, ink.i1, run, RES, debug, leftmostFrom, T.widths, firstFrom, flat);
        let placedAt = columns();
        // The rows line `n` cuts across, and those that say whose the ink of column `i` is: a band
        // round the writing line, which beside a flat kaf slopes with the kaf's lower stroke.
        const band = Math.round(1.5 * RES);
        let lineRows = () => [line - band, line + band], columnRows = lineRows;
        // On trial (`kafs`): where a line runs through a flat kaf, the part is cut again with the kaf kept whole.
        const flat = kafs && run.filter((c) => c === "k").length === 1 ? flatKaf(ink.px, cols, rows, RES) : null;
        if (flat) {
          // The first upright right of the kaf, well above its top, is a letter before it.
          const up = top.findIndex((t, i) => i > flat.to && tall[i] && t < top[flat.to] - FLAT_UP * RES);
          flat.upright = up < 0 ? Infinity : up;
        }
        if (flat && placedAt.some((x, n) => wrongForKaf(x, n, run.indexOf("k"), flat))) {
          // Its lower stroke slopes, so at its two ends it is the line to go by.
          for (const q of ink.px) {
            const i = q % cols, near = i < flat.from ? flat.low[0] : flat.low[1];
            if ((i < flat.from || i > flat.to) && Math.abs(Math.floor(q / cols) - near) <= 0.8 * RES) onLine[i] = 1;
          }
          placedAt = columns(flat);
          // The line right of the kaf parts its whole bend from the letter before.
          const kaf = run.indexOf("k");
          const [left, right] = flat.low.map((low) => [Math.min(line, low) - band, Math.max(line, low) + band]);
          lineRows = (n) => (n >= kaf ? left : n === kaf - 1 ? [Math.min(right[0], top[flat.to] - RES), right[1]] : right);
          columnRows = (i) => (i < flat.from ? left : i > flat.to ? right : [line - band, line + band]);
        }
        // A move made for a small letter's ridge never takes a line that stood right into a flat kaf.
        const offKaf = (to, was) => {
          if (!flat) return to;
          const wrong = (x, n) => wrongForKaf(x, n, run.indexOf("k"), flat);
          const out = to.map((x, n) => (wrong(x, n) && !wrong(was[n], n) ? was[n] : x));
          return out.every((x, n) => !n || x < out[n - 1]) ? out : was;
        };
        let cuts = offKaf(evenAtRidge(placedAt, ridges, run, RES, ink.i1), placedAt);
        if (hungRule === "ridges") {
          const found = ridgesOf(ink.px, cols, rows, RES, T.rise);
          const own = evenSides(ownRidge(cuts, found, run, RES, ink.i0, ink.i1, holeColumns(ink.px, cols, rows), T), found, run, RES, ink.i0, ink.i1, T.even, T.side);
          const kept = offKaf(own, cuts);
          if (kept.some((c, k) => c !== cuts[k])) lineMoved = true;
          cuts = kept;
        }
        const byHand = placed?.lines?.[r];
        if (byHand?.length) {
          if (byHand.length !== cuts.length) throw new Error(`${tag}: ${byHand.length} line(s) placed by hand in part ${r + 1}, which has ${cuts.length}`);
          cuts = byHand.map((x) => Math.min(cols - 1, Math.max(0, Math.round(x * RES) - x0)));
          lineMoved = true;
        }
        if (debug) console.log("cuts", cuts, run.join(""));
        const paths = cuts.map((c) => seam(bmask, cols, rows, c, Math.round(1.2 * RES)));
        // Letter of a body pixel by the seams alone: how many lie to its right.
        const seamAt = (i, j) => paths.filter((p) => i < p[j]).length;
        // The seams cut only across the writing line. Ink above or below it —
        // a kaf's long top stroke leaning back over the letter before — goes
        // with the letter it stays joined to. Where a letter stays joined to two
        // (a loop that closes above the line), the plain seams decide.
        const lamAlif = new Set(run.flatMap((l, i) => (l === "l" && run[i + 1] === "A" ? [i] : [])));
        const wall = new Uint8Array(cols * rows);
        for (const [n, p] of paths.entries()) for (let [j, end] = lineRows(n).map((v) => Math.max(0, Math.min(rows - 1, v))); j <= end; j += 1) { wall[j * cols + p[j]] = 1; if (p[j] + 1 < cols) wall[j * cols + p[j] + 1] = 1; }
        const cut = new Uint8Array(cols * rows);
        for (const q of ink.px) if (!wall[q]) cut[q] = 1;
        for (const part of piecesOf(cut, cols, rows).pieces) {
          const votes = new Map();
          for (const q of part.px) {
            const j = Math.floor(q / cols);
            const [from, to] = columnRows(q % cols);
            if (j < from || j > to) continue;
            const l = seamAt(q % cols, j);
            votes.set(l, (votes.get(l) ?? 0) + 1);
          }
          const only = votes.size === 1 ? [...votes.keys()][0] : -1;
          // Lam-alif is drawn as two crossed strokes meeting at the foot: its
          // strokes are split by the seam, not by what they are joined to.
          const crossed = only >= 0 && (lamAlif.has(only) || lamAlif.has(only - 1));
          for (const q of part.px) letterOf[q] = n + (only >= 0 && !crossed ? only : seamAt(q % cols, Math.floor(q / cols)));
        }
        // The wall's own pixels.
        for (const q of ink.px) if (letterOf[q] < 0) letterOf[q] = n + seamAt(q % cols, Math.floor(q / cols));
        if (hungPx) for (const q of hungPx) letterOf[q] = n + run.length;
        slices[r] = { n, i0: body.i0, i1: body.i1, paths, line };
        seams[r] = { paths, line, band, cuts, i0: ink.i0, i1: ink.i1, first: n, ...(hookedRuns.has(r) ? { hook: n - 1 } : {}) };
      };
      bodies.forEach((body, r) => cutBody(body, r));
      // The line rule on trial takes every join to sit on the line of text. A
      // letter stacked above the next joins higher up, and the cut then leaves
      // it with no ink of its own (2:40 word 14). Such a run goes back to its
      // own busiest row, today's rule.
      if (lineRule === "text") {
        bodies.forEach((body, r) => {
          if (!lettersLeftBare(letterOf, body.px, starts[r], runs[r].length, THIN * RES * RES).length) return;
          cutBody(body, r, busiestRowOf(body, cols, rows, wordLine, RES));
        });
      }
      const n = letters.length;
      // Dots go to the slice they sit over.
      const over = (d) => {
        const i = Math.round(d.cx);
        let best = slices[0], gap = Infinity;
        for (const s of slices) {
          const g = i > s.i1 ? i - s.i1 : i < s.i0 ? s.i0 - i : 0;
          if (g < gap) { gap = g; best = s; }
        }
        return best;
      };
      // On trial (`dots: "spelling"`): the word's spelling says which letters
      // carry dots, so a dot over a join goes to the letter that takes one.
      let bySpelling = null;
      let span = null;
      const spans = () => {
        const out = letters.map((code) => ({ code, i0: cols, i1: -1 }));
        for (const b of bodies) for (const q of b.px) {
          const l = out[letterOf[q]], i = q % cols;
          if (i < l.i0) l.i0 = i;
          if (i > l.i1) l.i1 = i;
        }
        return out;
      };
      const gapOf = (d, l) => (d.i0 > l.i1 ? d.i0 - l.i1 : d.i1 < l.i0 ? l.i0 - d.i1 : 0);
      // A word cut round a ridge deals its dots by the spelling too: the trimmed letter
      // no longer reaches under a dot that leans over the kaf, and a kaf has none.
      const ridgeWord = lineMoved || hookedRuns.size > 0 || (kafStops && hungRuns.size > 0);
      if (spellDots || ridgeWord) {
        span = spans();
        // A dot's side of the line: over the letter ink in its own columns, or
        // under it. With ink on both sides (a jeem's dot inside its bowl) or on
        // neither, the line of text decides; a word's own line can be a tail's.
        const ink = new Uint8Array(cols * rows);
        for (const b of bodies) for (const q of b.px) ink[q] = 1;
        const textLine = busiestRowIn(pageRows, Math.floor(here[1] * RES), Math.ceil((here[1] + here[3]) * RES));
        // A word always has letter ink on its own rows, so no line of text here
        // means the page's rows were never counted. That once passed in silence,
        // and the dots' sides were judged from a tail's row instead.
        if (textLine === null) throw new Error(`${tag}: no line of text for the dot rule "${dotRule}"; the page's rows were not counted (needsTextLine)`);
        bySpelling = dotsBySpelling(dots.map((d) => ({ cx: d.cx, above: dotIsAbove(ink, cols, rows, d, textLine - y0), units: d.px.length / RES / RES })), span);
      }
      // How far each dot the spelling placed sits from its letter's own ink,
      // in page units. A dot is never far from its letter, so a long way is a
      // sign of a line in the wrong place.
      const dotGaps = [];
      dots.forEach((d, k) => {
        if (bySpelling && bySpelling[k] >= 0) {
          const l = span[bySpelling[k]];
          dotGaps.push(+(gapOf(d, l) / RES).toFixed(2));
          for (const q of d.px) letterOf[q] = bySpelling[k];
          return;
        }
        const i = Math.round(d.cx), j = Math.round(d.cy);
        const best = over(d);
        const at = best.paths.filter((p) => i < p[Math.min(rows - 1, Math.max(0, j))]).length;
        for (const q of d.px) letterOf[q] = best.n + at;
      });
      // A dot a person gave to a letter, found by where its middle is.
      for (const [x, y, l] of placed?.dots ?? []) {
        const d = dots.find((e) => Math.hypot((x0 + e.cx) / RES - x, (y0 + e.cy) / RES - y) < 0.5);
        if (!d || !(l >= 0 && l < n)) throw new Error(`${tag}: no dot at ${x}, ${y}, or no letter ${l}, for a dot placed by hand`);
        for (const q of d.px) letterOf[q] = l;
      }
      // A letter left with next to no ink means the cut went wrong: leave the
      // word uncut rather than ship a letter of nothing.
      const ink = new Int32Array(n);
      if (ridgeWord) {
        // The spelling can hand a letter its dots where no line gave it any ink of its
        // own, so there a letter's dots do not count towards it.
        for (const b of bodies) for (const q of b.px) ink[letterOf[q]] += 1;
      } else for (const l of letterOf) if (l >= 0) ink[l] += 1;
      if (ink.some((c) => c < THIN * RES * RES)) { results.push({ ...base, ...grid, status: "thin", n, letterOf, seams, ink: [...ink].map((c) => +(c / RES / RES).toFixed(1)) }); continue; }
      results.push({ ...base, ...grid, status: "cut", n, letters, letterOf, seams, ...(hungRule !== "line" ? { hung: hungRuns.size, hungLeft: hungLeft.size } : {}), ...(hookedRuns.size ? { hooked: hookedRuns.size } : {}), ...(bySpelling ? { dotsPlaced: dotGaps.length, dotsKept: dots.length - dotGaps.length, dotGaps } : {}) });
    }
  }
  return { vb, shapes, results, unshared };
}

// ----------------------------------------------------------- the dividers --

/** Douglas–Peucker over a polyline of [x, y] points. */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    let far = -1, fd = tol;
    for (let k = a + 1; k < b; k += 1) {
      const d = Math.abs(dy * (pts[k][0] - ax) - dx * (pts[k][1] - ay)) / len;
      if (d > fd) { fd = d; far = k; }
    }
    if (far >= 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  return pts.filter((_, k) => keep[k]);
}

/**
 * What ships for a cut word: n−1 dividing lines, each running from the top of
 * the word's grid to the bottom, with letters 0..j to its right and j+1.. to
 * its left. Letter i is the region between line i−1 and line i (the word's own
 * edges beyond the first and last). Nothing here spells anything: a reader of
 * the shard learns only where the ink may be divided.
 *
 * Each line is swept row by row out from the writing line, kept clear of both
 * sides' ink by a small margin where there is room; where the two sides' ink
 * overlaps on one row (a dot over the letter before) it runs between them and
 * the row is counted in `overlap`, so a word whose line had to cross ink can be
 * found.
 *
 * Returns `{ lines, overlap }`, each line in tenths of a page unit: a single
 * number x for a line that runs straight down, else a flat [x, y, x, y, …]
 * from top to bottom.
 */
export function dividers(r, res, { tol = 0.3, margin = 0.3 } = {}) {
  const { cols, rows, x0, y0, letterOf, n } = r;
  const line = r.seams[0]?.line ?? Math.floor(rows / 2);
  const m = margin * res;
  const lines = [];
  let overlap = 0;
  for (let j = 0; j < n - 1; j += 1) {
    // Per row: the leftmost ink of the letters to the right, the rightmost of those to the left.
    const hi = new Float64Array(rows).fill(Infinity);
    const lo = new Float64Array(rows).fill(-Infinity);
    let rMin = Infinity, lMax = -Infinity;
    for (let q = 0; q < letterOf.length; q += 1) {
      const l = letterOf[q];
      if (l < 0) continue;
      const i = q % cols, y = (q - i) / cols;
      if (l <= j) { if (i < hi[y]) hi[y] = i; if (i < rMin) rMin = i; }
      else { if (i + 1 > lo[y]) lo[y] = i + 1; if (i + 1 > lMax) lMax = i + 1; }
    }
    const xs = new Float64Array(rows);
    const place = (y, prev) => {
      const a = lo[y], b = hi[y];
      if (a > b) { overlap += 1; return (a + b) / 2; }
      const room = b - a > 2 * m;
      const lo2 = a === -Infinity ? a : a + (room ? m : (b - a) / 2);
      const hi2 = b === Infinity ? b : b - (room ? m : (b - a) / 2);
      return Math.min(Math.max(prev, lo2), hi2);
    };
    const start = (rMin + lMax) / 2;
    xs[line] = place(line, start);
    for (let y = line - 1; y >= 0; y -= 1) xs[y] = place(y, xs[y + 1]);
    for (let y = line + 1; y < rows; y += 1) xs[y] = place(y, xs[y - 1]);
    // Only as far past the box as the word tool's copies reach.
    const pts = [];
    const reach = Math.round((GRID_MARGIN - PAD) * res);
    for (let y = reach; y <= rows - reach; y += 1) pts.push([(x0 + xs[Math.min(y, rows - 1)]) / res, (y0 + y) / res]);
    const kept = simplify(pts, tol).map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
    // A line that runs straight down is one number: its x.
    const xs2 = kept.map(([x]) => x);
    const upright = Math.max(...xs2) - Math.min(...xs2) <= 3;
    lines.push(upright ? Math.round(xs2.reduce((a, b) => a + b, 0) / xs2.length) : kept.flat());
  }
  return { lines, overlap };
}

/**
 * One word's lines as the shard stores them, measured from the word's own box
 * so the numbers stay small: x from the box's left edge and y from the top of
 * the word tool's copy (PAD above the box), both in tenths of a page unit.
 * An upright line is its x alone. Any other is [x, dy, dx, dy, dx, …]: its top
 * point, then each next point as a step down and across. Its last point runs
 * on straight to the bottom of the copy.
 */
export function encodeLines(lines, [bx, by]) {
  const ox = Math.round(bx * 10);
  const oy = Math.round((by - PAD) * 10);
  return lines.map((l) => {
    if (typeof l === "number") return l - ox;
    const out = [l[0] - ox];
    let px = l[0], py = oy;
    for (let k = 2; k < l.length; k += 2) {
      out.push(l[k + 1] - py, l[k] - px);
      px = l[k]; py = l[k + 1];
    }
    // A last step straight down says nothing the reader does not assume.
    while (out.length > 1 && out[out.length - 1] === 0) out.length -= 2;
    return out.length === 1 ? out[0] : out;
  });
}
