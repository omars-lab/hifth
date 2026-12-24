import { describe, expect, it } from "vitest";
import { LETTER_PAD, type LetterShard } from "./letter-parts.js";
import { isTajweedLetterShard, tajweedLetterShapes, type TajweedLetterShard } from "./tajweed-letter-shapes.js";

// Made-up geometry: one verse, three words on a line. Word 1 is cut in three
// letters (two upright lines), word 2 is one letter, word 3 is marked by the
// build as a word whose letters cannot be told apart (though the letter data
// has lines for it), and word 4 has no box on this page.
const boxes: Record<string, { x: number; y: number; width: number; height: number }> = {
  "9:9#1": { x: 100, y: 10, width: 30, height: 20 },
  "9:9#2": { x: 80, y: 10, width: 10, height: 20 },
  "9:9#3": { x: 40, y: 10, width: 30, height: 20 },
};
const boxOf = (ayah: string, word: number) => boxes[`${ayah}#${word}`] ?? null;
const letters: LetterShard = { page: 1, words: { "9:9": { "1": [200, 100], "2": [], "3": [150] } } };
const shard: TajweedLetterShard = {
  page: 1,
  v: 1,
  verses: { "9:9": { madd_2: [1, 0, 0, 1, 1, 1], ghunnah: [2, 0, 0, 3, 1, 2, 4, 0, 0] } },
};

describe("tajweedLetterShapes", () => {
  const shapes = tajweedLetterShapes(shard, letters, boxOf);

  it("gives one shape per letter entry that has a box, in the file's order", () => {
    expect(shapes.map((s) => `${s.rule} ${s.word}.${s.letter}${s.signOnly ? " sign" : ""}`)).toEqual([
      "madd_2 1.0",
      "madd_2 1.1 sign",
      "ghunnah 2.0",
      "ghunnah 3.1",
    ]);
  });

  it("draws a cut word's letter between its own two lines, right to left", () => {
    // Word 1 spans x 100..130. Its lines sit 20 and 10 units from the left.
    const xs = (i: number) => shapes[i]!.outline!.map((p) => p[0]);
    expect(Math.min(...xs(0))).toBe(120);
    expect(Math.max(...xs(0))).toBe(130 + LETTER_PAD);
    expect(Math.min(...xs(1))).toBe(110);
    expect(Math.max(...xs(1))).toBe(120);
  });

  it("gives a one-letter word its whole box as the letter", () => {
    const xs = shapes[2]!.outline!.map((p) => p[0]);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([80 - LETTER_PAD, 90 + LETTER_PAD]);
  });

  it("gives no outline for a word the build marks whole, even when the letter data has lines for it", () => {
    expect(shapes[3]!.outline).toBeNull();
    expect(shapes[3]!.box).toEqual(boxes["9:9#3"]);
  });

  it("has no outlines at all when the page's letter data did not arrive", () => {
    const bare = tajweedLetterShapes(shard, null, boxOf);
    expect(bare).toHaveLength(4);
    expect(bare.every((s) => s.outline === null)).toBe(true);
  });
});

describe("isTajweedLetterShard", () => {
  it("takes the build's shape and refuses a file of another version or kind", () => {
    expect(isTajweedLetterShard(shard)).toBe(true);
    expect(isTajweedLetterShard({ ...shard, v: 2 })).toBe(false);
    expect(isTajweedLetterShard({ page: 1, words: {} })).toBe(false);
    expect(isTajweedLetterShard(null)).toBe(false);
  });
});
