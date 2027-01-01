import { describe, expect, it } from "vitest";
import { letterOutline, moveUnder, shapeMoves, starts } from "./outline-moves.mjs";

// Made-up shapes, ten units apart on one line; the new copy drifts 0.1 more at each.
const old = Array.from({ length: 30 }, (_, i) => [i * 10, 50]);
const now = old.map(([x, y], i) => [x + i * 0.1, y - i * 0.05]);

describe("starts", () => {
  it("follows relative and absolute moves, and closes back to a shape's own start", () => {
    expect(starts("m1 2h3v4zm5 5l1 1M9 9")).toEqual([[1, 2], [6, 7], [9, 9]]);
  });
});

describe("letterOutline", () => {
  it("is the page's longest path, whatever comes first", () => {
    expect(letterOutline('<path fill="x" d="m0 0h1"/><path d="m0 0h1v1h1z"/>')).toBe("m0 0h1v1h1z");
  });
});

describe("moveUnder", () => {
  it("is the move of the shape under the rectangle, not the page's average", () => {
    const [dx, dy] = moveUnder(shapeMoves(old, now), [198, 48, 4, 4]);
    expect(dx).toBeCloseTo(2);
    expect(dy).toBeCloseTo(-1);
  });

  it("takes the nearest shapes when none starts under the rectangle", () => {
    expect(moveUnder(shapeMoves(old, now), [203, 60, 2, 2])[0]).toBeCloseTo(2, 0);
  });

  it("still pairs the shapes after a stray one the new copy dropped, or kept", () => {
    const dropped = now.filter((_, i) => i !== 12);
    expect(moveUnder(shapeMoves(old, dropped), [198, 48, 4, 4])[0]).toBeCloseTo(2);
    const extra = [...now.slice(0, 12), [115, 49], ...now.slice(12)];
    expect(moveUnder(shapeMoves(old, extra), [198, 48, 4, 4])[0]).toBeCloseTo(2);
  });

  it("believes a move that drops back to nothing: the old copy stated that place in full", () => {
    const reset = old.map(([x, y], i) => [x + (i % 15) * 0.3, y]);
    expect(moveUnder(shapeMoves(old, reset), [138, 48, 4, 4])[0]).toBeCloseTo(4.2);
    expect(moveUnder(shapeMoves(old, reset), [148, 48, 4, 4])[0]).toBeCloseTo(0);
  });

  it("stops on a page with no shapes, rather than answer no move", () => {
    expect(() => moveUnder([], [0, 0, 1, 1])).toThrow(/no drawn shapes/);
  });
});
