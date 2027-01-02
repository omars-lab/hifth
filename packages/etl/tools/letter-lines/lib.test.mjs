import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cachedPagePath } from "../../scripts/lib/candidate-pages.mjs";
import { cutPage, TUNE } from "../../scripts/lib/letter-cuts.mjs";
import { ANSWERS_FILE, bestTune, cleanAnswer, compare, cost, cutWord, dotsOf, drawn, fromHere, halves, linesOf, STEPS, total, WORDS_FILE } from "./lib.mjs";

/** A cut word of two parts, made up: lines at 20 and 10, one dot of letter 1. */
const word = ({ cuts = [240, 120], letter = 1, status = "cut" } = {}) => ({
  status, x0: 0, y0: 0, seams: [{ cuts }, { cuts: [] }], letterOf: Int32Array.from([letter]),
  pieces: [{ kind: "dot", cx: 60, cy: 60, px: [0] }],
});
const answer = { lines: [[20, 10], []], dots: [[5, 5, 1]] };

describe("compare", () => {
  it("calls the same lines and dots the same", () => {
    expect(compare(answer, word())).toMatchObject({ misses: [0, 0], dots: [true], whole: false, same: true });
  });
  it("sees a line too far off, a dot on another letter, and a word left whole", () => {
    expect(compare(answer, word({ cuts: [240, 132] })).same).toBe(false);
    expect(compare(answer, word({ cuts: [240, 126] })).same).toBe(true);
    expect(compare(answer, word({ letter: 0 }))).toMatchObject({ dots: [false], same: false });
    expect(compare(answer, word({ status: "thin" }))).toMatchObject({ whole: true, same: false });
  });
  it("counts every line as missed where a rule drew another number of them", () => {
    const c = compare(answer, word({ cuts: [240] }));
    expect(c.misses).toEqual([Infinity, Infinity]);
    expect(cost(c)).toBe(6);
  });
  it("counts apart what the person placed and what they only left alone", () => {
    const by = { ...answer, moved: ["0.1"], dotsMoved: [0] };
    expect(total([compare(by, word())])).toMatchObject({ placed: 2, placedSame: 2 });
    expect(total([compare(by, word({ cuts: [240, 180] }))])).toMatchObject({ lines: 2, linesClose: 1, placed: 2, placedSame: 1 });
  });
  it("adds words up", () => {
    expect(total([compare(answer, word()), compare(answer, word({ cuts: [240, 180], status: "thin" }))])).toEqual({ words: 2, wordsSame: 1, leftWhole: 1, lines: 4, linesClose: 2, placed: 0, placedSame: 0, dots: 2, dotsSame: 1 });
  });
  it("counts nothing as right in a word left whole, however close its lines", () => {
    const c = compare({ ...answer, moved: ["0.0"], dotsMoved: [0] }, word({ status: "thin" }));
    expect(total([c])).toMatchObject({ leftWhole: 1, linesClose: 0, dotsSame: 0, placed: 2, placedSame: 0 });
  });
});

describe("bestTune", () => {
  it("finds the setting the words ask for and leaves the others alone", async () => {
    const t = await bestTune(["a", "b"], (_, tune) => Math.abs(tune.side - 2.5));
    expect(t).toEqual({ ...TUNE, side: 2.5 });
  });
  it("tries only settings the cutter has", () => {
    expect(Object.keys(STEPS).sort()).toEqual(Object.keys(TUNE).sort());
  });
  it("splits the words in two halves with none lost or shared", () => {
    const tags = Array.from({ length: 9 }, (_, i) => `1:${i}#1`), [a, b] = halves(tags);
    expect([...a, ...b].sort()).toEqual(tags);
    expect(Math.abs(a.length - b.length)).toBe(1);
  });
});

describe("what is saved", () => {
  it("keeps positions and letter numbers only, whatever else is sent", () => {
    const a = cleanAnswer({ page: 3, lines: [[1.23456]], dots: [[1, 2, 0]], rule: "mine", tune: { side: 2, spelled: "x" }, letters: "x", px: "x" }, "now");
    expect(a).toEqual({ page: 3, lines: [[1.235]], dots: [[1, 2, 0]], moved: [], dotsMoved: [], startedFrom: "mine", tune: { side: 2 }, at: "now" });
  });
  it("refuses an answer with anything but numbers in it", () => {
    for (const bad of [{ moved: ["0.1"] }, { moved: ["x"] }, { dotsMoved: [0] }, { lines: [["x"]] }, { dots: [[1, 2, "x"]] }, { rule: "other" }, { page: "x" }]) expect(() => cleanAnswer({ page: 3, lines: [[1]], dots: [], rule: "today", ...bad })).toThrow(/an answer needs/);
  });
  it("remembers which lines and dots were placed by hand", () => {
    expect(cleanAnswer({ page: 3, lines: [[1, 2]], dots: [[1, 2, 0]], rule: "today", moved: ["0.1", "0.1"], dotsMoved: [0] })).toMatchObject({ moved: ["0.1"], dotsMoved: [0] });
  });
  it("takes calls from the page and from no other site", () => {
    const h = { host: "127.0.0.1:7131", "content-type": "application/json", origin: "http://127.0.0.1:7131" };
    expect(fromHere(h, 7131)).toBe(true);
    for (const bad of [{ origin: "http://other.test" }, { origin: "https://127.0.0.1:7131" }, { host: "other.test:7131" }, { "content-type": "text/plain" }, { origin: "http://127.0.0.1:9" }]) expect(fromHere({ ...h, ...bad }, 7131)).toBe(false);
    // Behind the comment server: the page is opened on one port and answered on another.
    expect(fromHere({ ...h, host: "127.0.0.1:5555" }, 5555, 7131)).toBe(true);
    expect(fromHere({ ...h, origin: "http://other.test" }, 5555, 7131)).toBe(false);
  });
  it("holds no Arabic in the word list or the saved lines", () => {
    for (const f of [WORDS_FILE, ANSWERS_FILE]) if (existsSync(f)) expect(/[\u0600-\u06ff]/.test(readFileSync(f, "utf8"))).toBe(false);
  });
});

describe.skipIf(!existsSync(cachedPagePath(378)))("a word cut by hand, on page 378", () => {
  const tag = "27:18#12", keep = {};
  const rule = (r, tune) => cutWord({ tag, keep: keep.page ? keep : (cutPage(378, { spelling: "print", hung: "ridges", keep, only: new Set() }), keep), rule: r, tune });
  it("keeps the rule's word when its own lines are handed back, moves with a moved line, and gives a dot away", () => {
    const r = rule("mine", { kaf: 1 }), lines = linesOf(r), dots = dotsOf(r);
    const same = cutWord({ tag, keep, rule: "mine", tune: { kaf: 1 }, hand: { lines, dots: [] } });
    expect(linesOf(same)).toEqual(lines);
    expect(Buffer.compare(Buffer.from(same.letterOf.buffer), Buffer.from(r.letterOf.buffer))).toBe(0);
    const pushed = lines.map((l) => [...l]);
    pushed[0][0] += 1;
    const moved = cutWord({ tag, keep, rule: "today", hand: { lines: pushed, dots: [[dots[0][0], dots[0][1], 0]] } });
    expect(linesOf(moved)[0][0]).toBeCloseTo(lines[0][0] + 1, 1);
    expect(dotsOf(moved)[0][2]).toBe(0);
  }, 120_000);
  it("the kaf setting gives the noon its dot, which the wider rule alone does not", () => {
    expect(dotsOf(rule("mine", { kaf: 1 }))[0][2]).toBe(3);
    expect(dotsOf(rule("wider"))[0][2]).not.toBe(3);
  }, 120_000);
  it("says so when the lines don't fit the word, the dot isn't there or a setting is unknown", () => {
    rule("wider");
    expect(() => cutWord({ tag, keep, hand: { lines: [[1]], dots: [] } })).toThrow(/placed by hand/);
    expect(() => cutWord({ tag, keep, hand: { lines: [], dots: [[0, 0, 0]] } })).toThrow(/no dot at/);
    expect(() => cutWord({ tag, keep, rule: "mine", tune: { wide: 1 } })).toThrow(/no setting "wide"/);
    expect(() => cutPage(7, { spelling: "print", keep })).toThrow(/kept page is 378/);
  }, 120_000);
});

// 2:50 word 6: its third letter is drawn above the fourth's head.
describe.skipIf(!existsSync(cachedPagePath(8)))("a letter above the next one's head, on page 8", () => {
  it("is parted in My settings, with a place for its number and no line of its own", () => {
    const keep = {}, tag = "2:50#6";
    cutPage(8, { spelling: "print", hung: "ridges", keep, only: new Set() });
    const mine = drawn(cutWord({ tag, keep, rule: "mine", tune: { kaf: 1 } })), today = drawn(cutWord({ tag, keep, rule: "today" }));
    const k = mine.parts.findIndex((p) => p.hook);
    expect(mine.parts[k].first).toBe(3);
    expect(mine.parts[k].hook[0]).toBeGreaterThan(mine.lines[k][0]);
    expect(mine.lines[k]).toHaveLength(today.lines[k].length - 1);
    expect(today.parts.some((p) => p.hook)).toBe(false);
  }, 120_000);
});
