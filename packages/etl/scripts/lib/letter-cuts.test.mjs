import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cachedPagePath } from "./candidate-pages.mjs";
import { busiestRowIn, cutPage, dotIsAbove, dotsBySpelling, lettersLeftBare, lineOf, needsTextLine } from "./letter-cuts.mjs";

/** A body of ink on a grid, from horizontal runs `[row, firstColumn, lastColumn]`. Made-up shapes, no print. */
function bodyOf(cols, runs) {
  const px = [];
  for (const [row, a, b] of runs) for (let i = a; i <= b; i += 1) px.push(row * cols + i);
  return { px };
}

describe("lineOf", () => {
  const RES = 12, cols = 200, rows = 160;

  it("keeps the text's line for a body with a long flat tail below it", () => {
    // 40 pixels along the text's line (row 50), and a 90-pixel tail on row 110.
    const body = bodyOf(cols, [[50, 120, 159], [110, 10, 99]]);
    expect(lineOf(body, cols, rows, 50, RES)).toBe(50);
  });

  it("takes the busiest row within a little of the text's line", () => {
    const body = bodyOf(cols, [[50, 120, 152], [54, 100, 159], [110, 10, 99]]);
    expect(lineOf(body, cols, rows, 50, RES)).toBe(54);
  });

  it("gives a body that sits off the text's line its own busiest row", () => {
    // Nothing near row 50; its letters join on row 110.
    const body = bodyOf(cols, [[110, 40, 99], [130, 60, 80]]);
    expect(lineOf(body, cols, rows, 50, RES)).toBe(110);
  });

  it("keeps the text's line for a lone upright with no run along any row", () => {
    const body = bodyOf(cols, Array.from({ length: 100 }, (_, j) => [20 + j, 90, 95]));
    expect(lineOf(body, cols, rows, 50, RES)).toBe(50);
  });

  it("holds a text line given from outside the grid to the grid's edge", () => {
    const body = bodyOf(cols, Array.from({ length: 100 }, (_, j) => [20 + j, 90, 95]));
    expect(lineOf(body, cols, rows, -30, RES)).toBe(0);
    expect(lineOf(body, cols, rows, 900, RES)).toBe(rows - 1);
  });
});

describe("busiestRowIn", () => {
  // Made-up rows of ink: a line of text at row 300, a tail at row 370, the next line at 730.
  const rowsInk = new Map([[300, 900], [301, 880], [370, 400], [730, 950]]);

  it("finds the text's line inside a word's box, not the next line's", () => {
    expect(busiestRowIn(rowsInk, 150, 420)).toBe(300);
  });

  it("takes the first of two equal rows", () => {
    expect(busiestRowIn(new Map([[10, 5], [12, 5]]), 0, 20)).toBe(10);
  });

  it("says null when the span holds no ink", () => {
    expect(busiestRowIn(rowsInk, 400, 700)).toBeNull();
  });
});

// Made-up words: a letter is its code in the cutter's alphabet and the columns
// its body ink spans; a dot piece is its middle column, its side of the
// writing line, and its size in square page units (one dot is about 3, a pair
// about 6). Letters run right to left, so a later letter has smaller columns.
describe("dotsBySpelling", () => {
  const letter = (code, i0, i1) => ({ code, i0, i1 });
  const dot = (cx, above, units = 3) => ({ cx, above, units });

  it("gives a pair that sits over the join to the letter that carries dots, not the nearer one", () => {
    // A meem then a yeh; the yeh's pair sits under the meem's left edge.
    const letters = [letter("m", 205, 264), letter("y", 148, 212)];
    expect(dotsBySpelling([dot(225, false, 6)], letters)).toEqual([1]);
  });

  it("shares dots between two dotted neighbours by how many each takes", () => {
    const letters = [letter("t", 250, 300), letter("n", 180, 249)];
    // The teh's pair has drifted left over the noon; the noon's one dot sits further left still.
    expect(dotsBySpelling([dot(240, true, 6), dot(200, true, 3)], letters)).toEqual([0, 1]);
    // The same teh drawn as two separate dots.
    expect(dotsBySpelling([dot(270, true), dot(240, true), dot(200, true)], letters)).toEqual([0, 0, 1]);
  });

  it("gives a three-dot letter its pair and its single", () => {
    const letters = [letter("$", 200, 320), letter("n", 120, 199)];
    expect(dotsBySpelling([dot(250, true, 6), dot(245, true, 3), dot(150, true, 3)], letters)).toEqual([0, 0, 1]);
  });

  it("passes over a yeh written without dots", () => {
    // A beh then a final yeh, which this print leaves bare; the one dot sits nearer the yeh.
    const letters = [letter("b", 200, 240), letter("y", 100, 199)];
    expect(dotsBySpelling([dot(190, false, 3)], letters)).toEqual([0]);
  });

  it("gives one pair to the nearer of two yehs", () => {
    const letters = [letter("y", 200, 260), letter("l", 150, 199), letter("y", 60, 149)];
    expect(dotsBySpelling([dot(120, false, 6)], letters)).toEqual([2]);
    expect(dotsBySpelling([dot(215, false, 6)], letters)).toEqual([0]);
  });

  it("matches the dots above and the dots below apart from each other", () => {
    const letters = [letter("j", 200, 300), letter("n", 100, 199)];
    // The noon's dot has drifted right over the jeem, the jeem's left under the noon.
    expect(dotsBySpelling([dot(210, true), dot(190, false)], letters)).toEqual([1, 0]);
  });

  it("leaves a side alone when its dots do not fit the spelling", () => {
    // A dot above, and no letter here carries one above; the dot below still finds its beh.
    const letters = [letter("b", 200, 260), letter("l", 150, 199)];
    expect(dotsBySpelling([dot(170, true), dot(230, false)], letters)).toEqual([-1, 0]);
    // Two singles below and only one beh to take one.
    expect(dotsBySpelling([dot(230, false), dot(180, false)], letters)).toEqual([-1, -1]);
  });

  it("leaves a speck alone, and does not let it spoil the fit", () => {
    const letters = [letter("b", 200, 260), letter("l", 150, 199)];
    expect(dotsBySpelling([dot(170, false, 0.4), dot(230, false)], letters)).toEqual([-1, 0]);
  });

  it("answers in the order the dots were given", () => {
    const letters = [letter("t", 250, 300), letter("n", 180, 249)];
    expect(dotsBySpelling([dot(200, true, 3), dot(240, true, 6)], letters)).toEqual([1, 0]);
  });
});

describe("lettersLeftBare", () => {
  it("names the letters of a run that hold too little of its ink", () => {
    // Six pixels of one body; the run is the word's letters 2, 3 and 4.
    const letterOf = Int32Array.from([2, 2, 2, 4, 4, 4, -1, 0]);
    expect(lettersLeftBare(letterOf, [0, 1, 2, 3, 4, 5], 2, 3, 2)).toEqual([1]);
    expect(lettersLeftBare(letterOf, [0, 1, 2, 3, 4, 5], 2, 3, 4)).toEqual([0, 1, 2]);
  });

  it("names none when every letter keeps enough", () => {
    const letterOf = Int32Array.from([0, 0, 1, 1]);
    expect(lettersLeftBare(letterOf, [0, 1, 2, 3], 0, 2, 2)).toEqual([]);
  });

  it("does not count another run's ink", () => {
    // Pixel 3 belongs to letter 0, outside this run (letters 1 and 2).
    const letterOf = Int32Array.from([1, 1, 2, 0]);
    expect(lettersLeftBare(letterOf, [0, 1, 2, 3], 1, 2, 2)).toEqual([1]);
  });
});

describe("needsTextLine", () => {
  it("is not needed by the rules that ship", () => {
    expect(needsTextLine("busiest", "nearest")).toBe(false);
  });

  it("is needed by the line rule on trial", () => {
    expect(needsTextLine("text", "nearest")).toBe(true);
  });

  // A dot rule was once left out of this condition, and every dot's side was
  // judged with no line of text. Nothing failed; a count that did not fit
  // showed it.
  it("is needed by the dot rule on trial", () => {
    expect(needsTextLine("busiest", "spelling")).toBe(true);
  });
});

// A made-up word grid, 10 columns by 12 rows, with a dot in columns 4 and 5,
// rows 5 and 6.
describe("dotIsAbove", () => {
  const cols = 10, rows = 12;
  const dot = { i0: 4, i1: 5, j0: 5, j1: 6, cy: 5.5 };
  const inkAt = (...at) => {
    const ink = new Uint8Array(cols * rows);
    for (const [row, col] of at) ink[row * cols + col] = 1;
    return ink;
  };

  it("is above when the letter's ink is under it", () => {
    // The line says "below" (row 2): the ink wins.
    expect(dotIsAbove(inkAt([9, 4]), cols, rows, dot, 2)).toBe(true);
  });

  it("is below when the letter's ink is over it", () => {
    expect(dotIsAbove(inkAt([1, 5]), cols, rows, dot, 10)).toBe(false);
  });

  it("goes by the line of text with ink on both sides", () => {
    const ink = inkAt([1, 4], [9, 4]);
    expect(dotIsAbove(ink, cols, rows, dot, 8)).toBe(true);
    expect(dotIsAbove(ink, cols, rows, dot, 3)).toBe(false);
  });

  it("goes by the line of text with ink on neither side", () => {
    expect(dotIsAbove(inkAt(), cols, rows, dot, 8)).toBe(true);
    expect(dotIsAbove(inkAt(), cols, rows, dot, 3)).toBe(false);
  });

  it("looks only at the dot's own columns", () => {
    // Ink under the dot's row, but three columns away: not this dot's letter.
    expect(dotIsAbove(inkAt([9, 1], [1, 4]), cols, rows, dot, 10)).toBe(false);
  });
});

describe("cutPage", () => {
  it("refuses a dot rule it does not know", () => {
    expect(() => cutPage(7, { dots: "pinned" })).toThrow(/no dot rule/);
  });
});

// One real page, when the print's pages are in the local cache (they are on
// the laptop the checks run on). Names words by verse and word number only.
describe.skipIf(!existsSync(cachedPagePath(7)))("the line rule on trial, on page 7", () => {
  it("still cuts the three words whose stacked letter joins above the line", () => {
    // Looking for every join on the line of text left these three with a
    // letter of no ink, and so left them whole. Such a run now goes back to
    // its own busiest row.
    const status = new Map(cutPage(7, { spelling: "print", line: "text" }).results.map((r) => [r.tag, r.status]));
    expect(["2:40#9", "2:43#10", "2:47#11"].map((tag) => status.get(tag))).toEqual(["cut", "cut", "cut"]);
  }, 120_000);
});
