import { describe, expect, it } from "vitest";
import { busiestRowIn, lineOf } from "./letter-cuts.mjs";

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
