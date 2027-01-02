/**
 * What the letter-line page stands on: cut one word, compare a rule's lines with
 * the ones a person placed, and look for the settings that come closest.
 *
 * Everything here runs the real cutter (`cutPage`), never a copy of it, so a
 * line moved on the page colours the word the way the shipped files would.
 * It always reads the print's own spelling; the cutter's other source is
 * licensed data this project keeps out.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deserialize, serialize } from "node:v8";
import { cutPage, ridgesOf, TUNE } from "../../scripts/lib/letter-cuts.mjs";
import { EDITION, WORDS_DIR } from "../../scripts/lib/segmentation.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ETL = join(HERE, "..", "..");
export const WORDS_FILE = join(HERE, "words.json");
/** `LETTER_LINES_ANSWERS` points a trial at a file of its own, so it never writes over a person's. */
export const ANSWERS_FILE = process.env.LETTER_LINES_ANSWERS || join(ETL, "data", "qa", "letter-lines.json");
const KEPT = join(ETL, "out", "letter-lines");
const RES = 12;

/** A line this close to the person's, in page units, counts as the same line. */
export const CLOSE = 0.75;
/** The rules the page sets side by side. */
export const RULES = { today: { hung: "neck" }, wider: { hung: "ridges" }, mine: { hung: "ridges", tuned: true, hooks: true, kafs: true } };
/** The settings tried when looking for the best fit. */
export const STEPS = {
  rise: [0.3, 0.45, 0.6, 0.8, 1, 1.3], side: [0.75, 1, 1.5, 2, 2.5, 3], reach: [0, 1, 2, 3, 4, 6],
  even: [0, 0.25, 0.5, 0.75, 1], widths: [0.25, 0.5, 1, 1.5, 2, 3], kaf: [0, 1],
};

// ------------------------------------------------------------- the pages --

const stamp = (page) => {
  const h = createHash("sha256");
  const assets = join(WORDS_DIR, "..");
  const lib = join(ETL, "scripts", "lib");
  for (const f of [join(lib, "letter-cuts.mjs"), join(lib, "ink.mjs"), join(lib, "letter-spelling.mjs"), join(assets, "pages", EDITION, `${page}.svg`), join(assets, "marks", EDITION, `${page}.json`), join(WORDS_DIR, EDITION, `${page}.json`)]) h.update(readFileSync(f));
  return h.digest("hex").slice(0, 16);
};
const keptFile = (page) => join(KEPT, `${page}-${stamp(page)}.bin`);

/** Read a page once (about ten seconds) and keep what its listed words need. */
export function preparePage(page, tags) {
  const keep = {};
  cutPage(page, { spelling: "print", hung: "ridges", keep, only: new Set() });
  const boxes = new Set(tags.map((t) => boxOf(keep.words, t)));
  // The page's ink is left out on purpose: a word nobody asked for then fails
  // loudly instead of coming back as a word with no ink.
  const small = { ...keep, tags, ink: { vb: keep.ink.vb, shapes: null }, analysed: new Map([...keep.analysed].filter(([b]) => boxes.has(b))) };
  mkdirSync(KEPT, { recursive: true });
  const file = keptFile(page);
  writeFileSync(`${file}.part`, serialize(small));
  renameSync(`${file}.part`, file);
}

export function boxOf(words, tag) {
  const [key, print] = tag.split("#");
  const e = words[key];
  return e?.boxes[Number(print) - e.from];
}

const open = new Map();
/** The kept page, or null when it has not been read for these words yet. */
export function keptPage(page, tags) {
  const has = (k) => k && tags.every((t) => k.tags.includes(t));
  if (has(open.get(page))) return open.get(page);
  const file = keptFile(page);
  if (!existsSync(file)) return null;
  const keep = deserialize(readFileSync(file));
  if (!has(keep)) return null;
  open.set(page, keep);
  return keep;
}

// -------------------------------------------------------------- one word --

/** One word cut by a rule, or by hand when `hand` holds lines or dots. */
export function cutWord({ tag, keep, rule = "wider", tune = {}, hand = null }) {
  const R = RULES[rule];
  if (!R) throw new Error(`no rule "${rule}"; use ${Object.keys(RULES).join(", ")}`);
  const [r] = cutPage(keep.page, {
    spelling: "print", hung: R.hung, hooks: R.hooks ?? false, kafs: R.kafs ?? false, tune: R.tuned ? tune : {}, keep,
    only: new Set([tag]), hand: hand ? new Map([[tag, hand]]) : null,
  }).results;
  if (!r) throw new Error(`${tag} is not on page ${keep.page}`);
  return r;
}

const at = (v) => +v.toFixed(3);
/** The lines of a cut word, one list per joined part, as page x positions. */
export const linesOf = (r) => r.seams.map((s) => s.cuts.map((c) => at((r.x0 + c) / RES)));
/** The dots of a cut word: where each one's middle is, and its letter. */
export const dotsOf = (r) => r.pieces.filter((p) => p.kind === "dot").map((p) => [at((r.x0 + p.cx) / RES), at((r.y0 + p.cy) / RES), r.letterOf[p.px[0]]]);

/** The top row of the lowest stroke in one column of a body's ink. */
function tip(px, cols, c) {
  const rows = px.filter((q) => q % cols === c).map((q) => Math.floor(q / cols)).sort((a, b) => b - a);
  let k = 0;
  while (rows[k + 1] === rows[k] - 1) k += 1;
  return rows[k];
}

/** What the page draws: a byte a pixel (0 nothing, 1 a vowel sign, 2 and up a letter). */
export function drawn(r, tune = TUNE) {
  const px = Uint8Array.from(r.letterOf, (v) => (v < 0 ? 0 : v + 2));
  for (const p of r.pieces) if (p.kind === "sign") for (const q of p.px) px[q] = 1;
  const bodies = r.pieces.filter((p) => p.kind === "body").sort((a, b) => b.i1 - a.i1);
  // A letter drawn above the next one's head has no line, only a place to put its number.
  const hookOf = (s, k) => {
    if (s.hook === undefined) return {};
    const own = bodies[k].px.filter((q) => r.letterOf[q] === s.hook), cols = own.map((q) => q % r.cols), rows = own.map((q) => Math.floor(q / r.cols));
    const most = (v, f) => v.reduce((a, b) => f(a, b));
    return { hook: [at((r.x0 + most(cols, Math.max)) / RES), at((r.y0 + (most(rows, Math.min) + most(rows, Math.max)) / 2) / RES)] };
  };
  return {
    status: r.status, res: RES, x0: r.x0, y0: r.y0, cols: r.cols, rows: r.rows, n: r.n, hung: r.hung ?? 0,
    px: Buffer.from(px).toString("base64"),
    lines: linesOf(r), dots: dotsOf(r),
    parts: r.seams.map((s, k) => ({
      first: s.first, from: at((r.x0 + s.i0) / RES), to: at((r.x0 + s.i1) / RES),
      ...hookOf(s, k),
      // Each ridge with the height of its tip, so the mark can sit on it.
      ridges: ridgesOf(bodies[k].px.filter((q) => r.letterOf[q] !== s.hook), r.cols, r.rows, RES, tune.rise ?? TUNE.rise).map((c) => [at((r.x0 + c) / RES), at((r.y0 + tip(bodies[k].px, r.cols, c)) / RES)]),
    })),
  };
}

// ----------------------------------------------------------- the answers --

const NOTE = "Where a person says the lines between letters go, placed on the letter-line page (make letter-lines). Positions on the printed page and letter numbers only, counted from the right; never a letter or a spelling.";
export function readAnswers(file = ANSWERS_FILE) {
  if (!existsSync(file)) return { $comment: NOTE, words: {} };
  return JSON.parse(readFileSync(file, "utf8"));
}
const num = (v) => typeof v === "number" && Number.isFinite(v);
/**
 * One answer as it is saved: `moved` names the lines ("part.line") and `dotsMoved`
 * the dots a person placed. The rest they only left as the rule drew them, which
 * is weaker proof, so the score counts the two apart.
 *
 * What is saved: known fields of the right kind, and nothing else.
 */
export function cleanAnswer({ page, lines, dots, rule, tune, moved = [], dotsMoved = [] }, when = new Date().toISOString()) {
  const good = Number.isInteger(page) && RULES[rule]
    && Array.isArray(lines) && lines.every((l) => Array.isArray(l) && l.every(num))
    && Array.isArray(dots) && dots.every((d) => Array.isArray(d) && d.length === 3 && d.every(num) && Number.isInteger(d[2]))
    && Array.isArray(moved) && moved.every((m) => /^\d+\.\d+$/.test(m) && num(lines[m.split(".")[0]]?.[m.split(".")[1]]))
    && Array.isArray(dotsMoved) && dotsMoved.every((k) => Number.isInteger(k) && dots[k]);
  if (!good) throw new Error("an answer needs page, rule, lines (lists of numbers) and dots ([x, y, letter number]), and may name only lines and dots it has as moved");
  const t = Object.fromEntries(Object.keys(TUNE).filter((k) => num(tune?.[k])).map((k) => [k, tune[k]]));
  return { page, lines: lines.map((l) => l.map(at)), dots: dots.map(([x, y, l]) => [at(x), at(y), l]), moved: [...new Set(moved)].sort(), dotsMoved: [...new Set(dotsMoved)].sort((a, b) => a - b), startedFrom: rule, ...(rule === "mine" ? { tune: t } : {}), at: when };
}
export function writeAnswers(answers, file = ANSWERS_FILE) {
  writeFileSync(`${file}.part`, `${JSON.stringify(answers, null, 1)}\n`);
  renameSync(`${file}.part`, file);
}

// ------------------------------------------------------------- the score --

/** How one cut word compares with the person's: each line's miss, and the dots. */
export function compare(answer, r) {
  const mine = linesOf(r);
  const misses = answer.lines.flatMap((l, k) => l.map((x, n) => (mine[k]?.length === l.length ? Math.abs(mine[k][n] - x) : Infinity)));
  const byHand = answer.lines.flatMap((l, k) => l.map((_, n) => (answer.moved ?? []).includes(`${k}.${n}`)));
  const theirs = dotsOf(r);
  const dots = answer.dots.map(([x, y, l]) => theirs.some((d) => d[2] === l && Math.hypot(d[0] - x, d[1] - y) < 0.5));
  return { misses, byHand, dots, dotsByHand: dots.map((_, k) => (answer.dotsMoved ?? []).includes(k)), whole: r.status !== "cut", same: r.status === "cut" && misses.every((m) => m <= CLOSE) && dots.every(Boolean) };
}
/** Only the lines and dots a person placed: of those, how many a rule gets right. */
const placed = (list) => {
  const right = list.flatMap((c) => [...c.misses.map((m) => !c.whole && m <= CLOSE).filter((_, k) => c.byHand[k]), ...c.dots.map((d) => !c.whole && d).filter((_, k) => c.dotsByHand[k])]);
  return { placed: right.length, placedSame: right.filter(Boolean).length };
};
/**
 * The scores of many words, added up. A word the app would leave whole matches in
 * nothing, however close its lines: a reader gets no letters in it.
 */
export function total(list) {
  const misses = list.flatMap((c) => c.misses.map((m) => (c.whole ? Infinity : m))), dots = list.flatMap((c) => c.dots.map((d) => !c.whole && d));
  return {
    words: list.length, wordsSame: list.filter((c) => c.same).length, leftWhole: list.filter((c) => c.whole).length,
    lines: misses.length, linesClose: misses.filter((m) => m <= CLOSE).length,
    ...placed(list),
    dots: dots.length, dotsSame: dots.filter(Boolean).length,
  };
}
/** What the search makes small: a far miss counts as 3 units, a wrong dot as 1, a word left whole as 3. */
export const cost = (c) => c.misses.reduce((a, m) => a + Math.min(m, 3), 0) + c.dots.filter((d) => !d).length + (c.whole ? 3 : 0);

/**
 * The settings with the least cost over `tags`, one setting at a time, until a
 * round changes nothing. `costOf(tag, tune)` may be slow; each is asked once.
 * A tie keeps what is there, so settings the words say nothing about stay put.
 */
export async function bestTune(tags, costOf, steps = STEPS, pause = async () => {}) {
  let best = { ...TUNE };
  const sum = (tune) => tags.reduce((a, t) => a + costOf(t, tune), 0);
  let least = sum(best);
  for (let round = 0; round < 3; round += 1) {
    let moved = false;
    for (const [k, values] of Object.entries(steps)) for (const v of values) {
      const tune = { ...best, [k]: v };
      const c = sum(tune);
      if (c < least - 1e-9) { least = c; best = tune; moved = true; }
      await pause();
    }
    if (!moved) break;
  }
  return best;
}

/** Two halves of the words, the same split every time. */
export function halves(tags) {
  const order = [...tags].sort((a, b) => (createHash("md5").update(a).digest("hex") < createHash("md5").update(b).digest("hex") ? -1 : 1));
  return [order.filter((_, i) => i % 2 === 0), order.filter((_, i) => i % 2 === 1)];
}

/** Only the page itself, on this laptop, may call: another site open in the browser may not. */
export const fromHere = (h, ...ports) => {
  const ok = ports.flatMap((p) => [`127.0.0.1:${p}`, `localhost:${p}`]);
  return ok.includes(h.host) && h["content-type"] === "application/json" && (!h.origin || ok.some((o) => h.origin === `http://${o}`));
};
