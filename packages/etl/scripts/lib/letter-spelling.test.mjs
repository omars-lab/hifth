/**
 * The letter lines spell each word from the print's own text, not the corpus's
 * (own-root-table step 6). These tests use made-up letter strings, never a word
 * of the book.
 */
import { describe, expect, it } from "vitest";

import { printLetters, printSpellingsOf } from "./letter-spelling.mjs";

describe("printLetters", () => {
  it("turns letters into the cut's alphabet, in order", () => {
    expect(printLetters("بتك")).toEqual(["b", "t", "k"]);
  });

  it("drops vowel signs and the small marks above and below", () => {
    expect(printLetters("بَتِكْ")).toEqual(["b", "t", "k"]);
    expect(printLetters("بۥتۦ")).toEqual(["b", "t"]);
  });

  it("reads every alif shape as alif, and keeps a hamza on the line as its own letter", () => {
    expect(printLetters("أإآٱا")).toEqual(["A", "A", "A", "A", "A"]);
    expect(printLetters("بء")).toEqual(["b", "'"]);
  });

  it("drops a dagger alif, which the print writes above the line, not as a letter", () => {
    expect(printLetters("بٰت")).toEqual(["b", "t"]);
  });
});

describe("printSpellingsOf", () => {
  it("keys each word by its verse and its print number, skipping pause marks", () => {
    const svg = [
      '<g id="md-word-1" data-surah="9" data-aya="2" data-word-index-in-ayah="1" data-hafs="بت"><path d="M0 0L1 1"/></g>',
      '<g id="md-word-2" data-surah="9" data-aya="2" data-word-index-in-ayah="2" data-hafs="ۖ"><path d="M0 0L1 1"/></g>',
      '<g id="md-word-3" data-surah="9" data-aya="2" data-word-index-in-ayah="3" data-hafs="كم"><path d="M0 0L1 1"/></g>',
    ].join("\n");
    const got = printSpellingsOf(svg);
    expect([...got.get("9:2")]).toEqual([
      [1, ["b", "t"]],
      [3, ["k", "m"]],
    ]);
  });
});
