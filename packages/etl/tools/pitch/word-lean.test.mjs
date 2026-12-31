import { describe, expect, it } from "vitest";
import { learnLean, slantedWords } from "./word-lean.mjs";

// Made-up notes and made-up leans, the shape of what the pictures give: "weave"
// has diagonal strokes, so it measures 12 degrees behind a word like "stone"
// set either way, and one line at 6 degrees for every word would miss it.
const LEAN = { stone: [0, 10], weave: [-12, -2], lamp: [0, 10], under: [1, 11], wane: [-11, -1] };
const word = (text, slanted) => ({ text, slant: LEAN[text][slanted ? 1 : 0], slanted });
const note = (marked) => marked.split(" ").map((w) => (w.startsWith("_") ? word(w.slice(1), true) : word(w, false)));
const taught = Array.from({ length: 80 }, () => note("stone weave lamp under wane stone _weave _stone _under _wane _lamp under stone"));
const lean = learnLean(taught);
const read = (...words) => slantedWords(lean, words.map(([text, slant]) => ({ text, slant })));

describe("slantedWords", () => {
  it("judges a word by its own usual lean, not one line for every word", () => {
    // -2 is slanted for "weave" and upright for "stone".
    expect(read(["stone", 10], ["weave", -2], ["lamp", 10])).toEqual([true, true, true]);
    expect(read(["weave", -12], ["weave", -2], ["stone", -2])).toEqual([false, true, false]);
  });

  it("gives a word measured between the two the side of the words around it", () => {
    expect(read(["lamp", 10], ["stone", 5], ["under", 11])[1]).toBe(true);
    expect(read(["lamp", 0], ["stone", 5], ["under", 1])[1]).toBe(false);
  });

  it("carries a run over a word with no reading, and starts none on one", () => {
    expect(read(["lamp", 10], ["stone", null], ["under", 11])).toEqual([true, true, true]);
    expect(read(["lamp", 0], ["stone", null], ["under", 1])).toEqual([false, false, false]);
    // -99 is the reader's "too little ink to say".
    expect(read(["lamp", 10], ["stone", -99], ["under", 11])[1]).toBe(true);
  });

  it("guesses a word it never saw from its letters", () => {
    // "wave" is made of the letters of "weave", so 0 is its slant; "tone" of those of "stone", so 0 is upright.
    expect(read(["lamp", 0], ["wave", 0], ["under", 1])).toEqual([false, true, false]);
    expect(read(["lamp", 0], ["tone", 0], ["under", 1])).toEqual([false, false, false]);
  });

  it("takes a clear lean as slanted when the word was never seen upright, and not when it was", () => {
    // Both measure 7, between the two leans: "under" is often seen upright, "plum" never.
    expect(read(["lamp", 0], ["plum", 7], ["under", 1])[1]).toBe(true);
    expect(read(["lamp", 0], ["under", 7], ["under", 1])[1]).toBe(false);
  });

  it("never slants a verse number or a reference mark, however it measures", () => {
    expect(read(["stone", 0], ["4:12", 11], ["v", 10], ["lamp", 0])).toEqual([false, false, false, false]);
  });

  it("starts a transliterated term out as slanted, and a name with a capital not", () => {
    expect(read(["stone", 0], ["fūzan", null], ["lamp", 0])[1]).toBe(true);
    expect(read(["stone", 0], ["Fūzan", null], ["lamp", 0])[1]).toBe(false);
  });

  it("answers an empty note with nothing", () => {
    expect(read()).toEqual([]);
  });
});

describe("learnLean", () => {
  it("says there is nothing to learn from when few words were read by hand", () => {
    expect(learnLean([])).toBeNull();
    expect(learnLean(taught.slice(0, 3))).toBeNull();
  });
});
