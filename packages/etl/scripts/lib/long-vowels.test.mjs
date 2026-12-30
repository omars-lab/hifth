/**
 * Which letters are ordinary long vowels, on words small enough to check by
 * hand: made-up letter strings, written as escapes, and one name. The whole
 * print is measured by `probe-long-vowels.mjs`, which needs the page cache.
 */
import { describe, expect, it } from "vitest";
import { ordinaryLongVowels } from "./long-vowels.mjs";

const B = "\u0628", M = "\u0645", L = "\u0644", H = "\u0647";
const ALIF = "\u0627", WAW = "\u0648", YA = "\u064a", JOINING_ALIF = "\u0671";
const A = "\u064e", U = "\u064f", I = "\u0650", SHADDA = "\u0651", SUKUN = "\u06e1", TANWIN = "\u064b";
const MADDAH = "\u0653", SILENT = "\u0652", TATWEEL = "\u0640";
const w = (hafs, mark = false) => ({ hafs, mark });
const places = (...words) => ordinaryLongVowels(words.map((x) => (typeof x === "string" ? w(x) : x))).map((p) => [p.word, p.letter]);
const END = B + A; // a last word with no long vowel, so nothing before it is at the stop

describe("ordinaryLongVowels", () => {
  it("finds an alif, waw or ya after the vowel that matches it", () => {
    expect(places(B + A + ALIF, M + U + WAW + B, B + I + YA + M, END)).toEqual([[1, 1], [2, 1], [3, 1]]);
  });

  it("does not take a waw or ya after another vowel, or one with a sign of its own", () => {
    expect(places(B + A + WAW + SUKUN, B + A + YA, M + U + WAW + A, B + I + YA + SHADDA + A, END)).toEqual([]);
  });

  it("finds each small sign, on the letter it sits on", () => {
    for (const small of ["\u0670", "\u06e5", "\u06e6", TATWEEL + "\u06e7"]) {
      expect(places(M + A + B + small + L, END)).toEqual([[1, 1]]);
    }
  });

  it("leaves out a long vowel with a maddah: that one is a longer kind", () => {
    expect(places(B + A + ALIF + MADDAH, B + U + "\u06e5" + MADDAH, END)).toEqual([]);
  });

  it("leaves out an alif that is silent or only follows a doubled ending", () => {
    expect(places(B + A + ALIF + SILENT, M + TANWIN + ALIF, END)).toEqual([]);
  });

  it("leaves out a last long vowel when the next word starts with a joining alif, across a pause mark too", () => {
    expect(places(B + A + ALIF, JOINING_ALIF + L + SUKUN + M, END)).toEqual([]);
    expect(places(B + A + ALIF, w("\u06da", true), JOINING_ALIF + L + SUKUN + M, END)).toEqual([]);
    expect(places(B + A + ALIF + M, JOINING_ALIF + L + SUKUN + M, END)).toEqual([[1, 1]]);
  });

  it("finds the unwritten long vowel in the name Allah, and not in a word that only looks like it", () => {
    const name = JOINING_ALIF + L + L + SHADDA + A + H;
    expect(places(name + U, END)).toEqual([[1, 2]]);
    expect(places(name + U + M + SHADDA + A, END)).toEqual([[1, 2]]);
    expect(places(name + A + B + I, END)).toEqual([]);
  });

  it("marks the one before the stop, which is two counts only if the reader goes on", () => {
    expect(ordinaryLongVowels([w(B + A + ALIF + M), w(B + I + YA + M)])).toEqual([
      { word: 1, letter: 1, beforeStop: false, afterHamza: false },
      { word: 2, letter: 1, beforeStop: true, afterHamza: false },
    ]);
  });

  it("says when the vowel follows a hamza that has no letter of its own", () => {
    const longThenHamza = B + I + YA + MADDAH + TATWEEL + "\u0654" + A + "\u0670" + M;
    expect(ordinaryLongVowels([w(longThenHamza), w(END)])).toEqual([{ word: 1, letter: 1, beforeStop: false, afterHamza: true }]);
  });

  it("leaves out a last waw with a silent alif when the next word joins on, and keeps it otherwise", () => {
    const wawAlif = B + U + WAW + ALIF + SILENT;
    expect(places(wawAlif, JOINING_ALIF + L + SUKUN + M, END)).toEqual([]);
    expect(places(wawAlif, END)).toEqual([[1, 1]]);
    expect(ordinaryLongVowels([w(wawAlif)])[0].beforeStop).toBe(false);
  });

  it("does not take a small ya or waw with its own vowel or doubling: that is a consonant", () => {
    for (const own of [A, I, SHADDA + I]) expect(places(M + B + I + "\u06e6" + own, END)).toEqual([]);
    expect(places(M + B + U + "\u06e5" + A, END)).toEqual([]);
  });

  it("finds an alif under a pause sign or a line sign, which change no sound", () => {
    for (const sign of ["\u06dc", "\u06e4"]) expect(places(B + A + ALIF + sign, END)).toEqual([[1, 1]]);
  });

  it("does not take an alif that carries a softened hamza", () => {
    expect(places(B + A + ALIF + "\u06ec" + M, END)).toEqual([]);
  });

  it("finds the opening letters held two counts, only as a verse's first word", () => {
    const TA = "\u0637", RA = "\u0631";
    expect(ordinaryLongVowels([w(TA + H)]).map((p) => [p.letter, p.beforeStop])).toEqual([[0, false], [1, false]]);
    expect(places(ALIF + L + MADDAH + RA, END)).toEqual([[1, 2]]);
    expect(places(YA + M + MADDAH, END)).toEqual([[1, 0]]);
    expect(places(END, TA + H, END)).toEqual([]);
  });
});
