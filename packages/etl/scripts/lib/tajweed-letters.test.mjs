/**
 * From a place in the tajweed source's typed text to a printed letter, on
 * words small enough to count by hand.
 *
 * Like the fold's own tests, these hold the arithmetic and nothing else: the
 * whole print is measured by `probe-tajweed-letters.mjs`, which needs the
 * gitignored page cache. The words are bare letters and single marks, written
 * as escapes; no passage is here.
 */
import { describe, expect, it } from "vitest";
import { ALL_CORRECTIONS } from "./tajweed-fold.mjs";
import { printLetters } from "./letter-spelling.mjs";
import { CLASSES, KIND, classOf, entriesOf, foldWithLetters, lettersUnder, piecesOf } from "./tajweed-letters.mjs";

const w = (hafs, extra = {}) => ({ hafs, waw: false, mark: false, ...extra });
const all = new Set(ALL_CORRECTIONS);

const B = "\u0628"; // beh
const L = "\u0644"; // lam
const M = "\u0645"; // meem
const FATHA = "\u064e";
const SUKUN = "\u06e1";
const ALEF_MADDA = "\u0623\u0653"; // one printed letter, two typed ones
const SMALL_MADDA = "\u06e4"; // written by the print, absent from the typed text
const PAUSE = "\u06d6"; // a pause mark the print numbers as a word

const fold = (words, extra = {}) => foldWithLetters({ surah: 2, ayah: 2, words, on: all, ...extra });

describe("lettersUnder", () => {
  it("numbers the letters as the letter cut does, and gives each sign the letter it sits on", () => {
    const u = lettersUnder(B + FATHA + L + SUKUN + M);
    expect(u.letters).toBe(3);
    expect(u.owners).toEqual([
      { k: 0, sign: false },
      { k: 0, sign: true },
      { k: 1, sign: false },
      { k: 1, sign: true },
      { k: 2, sign: false },
    ]);
  });

  it("counts the same letters as the letter cut's own spelling of the word", () => {
    for (const word of [B, B + FATHA + L, ALEF_MADDA + B, B + SMALL_MADDA + L + SUKUN, "\u0671" + L + "\u0651" + M]) {
      expect(lettersUnder(word).letters).toBe(printLetters(word).length);
    }
  });

  it("a sign with no letter before it has no letter under it", () => {
    expect(lettersUnder(FATHA + B).owners[0]).toEqual({ k: null, sign: true });
  });
});

describe("piecesOf", () => {
  // Two words: beh-fatha-lam, then meem. Typed: B FATHA L space M → 0 1 2 3 4.
  const two = fold([w(B + FATHA + L), w(M)]);

  it("names the letter a one-codepoint span is on", () => {
    expect(piecesOf(two.hosts, 2, 3)).toEqual([{ print: 1, letters: [1], signsOn: [], unowned: 0, of: 2 }]);
  });

  it("says a span on a sign alone covers no letter, and which letter carries the sign", () => {
    expect(piecesOf(two.hosts, 1, 2)).toEqual([{ print: 1, letters: [], signsOn: [0], unowned: 0, of: 2 }]);
  });

  it("a letter taken with its own sign is the letter", () => {
    expect(piecesOf(two.hosts, 0, 2)).toEqual([{ print: 1, letters: [0], signsOn: [], unowned: 0, of: 2 }]);
  });

  it("gives a span across two words one piece per word", () => {
    expect(piecesOf(two.hosts, 2, 5)).toEqual([
      { print: 1, letters: [1], signsOn: [], unowned: 0, of: 2 },
      { print: 2, letters: [0], signsOn: [], unowned: 0, of: 1 },
    ]);
  });

  it("the space between two words belongs to neither", () => {
    expect(piecesOf(two.hosts, 3, 4)).toEqual([]);
  });

  it("after an alef with madda, later letters keep the print's numbers, not the typed text's", () => {
    // Print: alef-with-hamza, madda, beh → two letters, beh is the second.
    // Typed: hamza, fatha, alef, beh → beh is the fourth codepoint and would
    // be the THIRD letter if letters were counted on the typed text.
    const f = fold([w(ALEF_MADDA + B)]);
    expect(piecesOf(f.hosts, 3, 4)).toEqual([{ print: 1, letters: [1], signsOn: [], unowned: 0, of: 2 }]);
    // All three typed codepoints are the print's one letter.
    expect(piecesOf(f.hosts, 0, 3)).toEqual([{ print: 1, letters: [0], signsOn: [], unowned: 0, of: 2 }]);
    expect(piecesOf(f.hosts, 1, 2)).toEqual([{ print: 1, letters: [0], signsOn: [], unowned: 0, of: 2 }]);
  });

  it("a mark the typed text does not carry shifts nothing", () => {
    // Print: beh, small madda, lam. Typed: beh, lam.
    const f = fold([w(B + SMALL_MADDA + L)]);
    expect(piecesOf(f.hosts, 1, 2)).toEqual([{ print: 1, letters: [1], signsOn: [], unowned: 0, of: 2 }]);
  });

  it("a pause mark is no word here, and the word after it keeps its print number", () => {
    const f = fold([w(B), w(PAUSE, { mark: true }), w(M)]);
    // Typed: B space M → the meem is at 2, and it is print word 3.
    expect(piecesOf(f.hosts, 2, 3)).toEqual([{ print: 3, letters: [0], signsOn: [], unowned: 0, of: 1 }]);
  });

  it("a word of the opening line set before a surah's first verse has no print number", () => {
    const f = foldWithLetters({ surah: 2, ayah: 1, words: [w(M)], basmala: [w(B), w(L)], on: all });
    // Typed: B space L space M.
    expect(piecesOf(f.hosts, 0, 1)).toEqual([{ print: null, letters: [0], signsOn: [], unowned: 0, of: 1 }]);
    expect(piecesOf(f.hosts, 4, 5)).toEqual([{ print: 1, letters: [0], signsOn: [], unowned: 0, of: 1 }]);
  });

  it("refuses a fold whose words and hosts do not line up", () => {
    expect(() => foldWithLetters({ surah: 2, ayah: 2, words: [w(B)], indices: [1, 2], on: all })).toThrow(/line up/);
  });
});

describe("classOf", () => {
  const lines = (...printsWithLines) => (piece) => printsWithLines.includes(piece.print);
  const piece = (print, letters, signsOn = [], of = 5) => ({ print, letters, signsOn, unowned: 0, of });

  it("names every class it can return, once", () => {
    expect(new Set(CLASSES).size).toBe(CLASSES.length);
  });
  it("a place past the end of the text is pastEnd, whatever it touches", () => {
    expect(classOf([piece(1, [0])], { pastEnd: true, hasLines: lines(1) })).toBe("pastEnd");
  });
  it("a place that touches no word is noWord", () => {
    expect(classOf([], { hasLines: lines() })).toBe("noWord");
  });
  it("a place that touches an opening-line word is openingLine, even with a letter elsewhere", () => {
    expect(classOf([piece(null, [0]), piece(1, [0])], { hasLines: lines(1) })).toBe("openingLine");
  });
  it("letters in a word that has its lines: lettersCut", () => {
    expect(classOf([piece(3, [2])], { hasLines: lines(3) })).toBe("lettersCut");
  });
  it("letters in two words, one without lines: lettersNotCut", () => {
    expect(classOf([piece(3, [4]), piece(4, [0])], { hasLines: lines(3) })).toBe("lettersNotCut");
  });
  it("a word it takes only a sign from does not need lines", () => {
    expect(classOf([piece(3, [], [4]), piece(4, [0])], { hasLines: lines(4) })).toBe("lettersCut");
  });
  it("signs only, on some letter: signsOnly", () => {
    expect(classOf([piece(3, [], [1])], { hasLines: lines() })).toBe("signsOnly");
  });
  it("nothing that sits on a letter: noLetterUnder", () => {
    expect(classOf([{ print: 3, letters: [], signsOn: [], unowned: 1, of: 5 }], { hasLines: lines(3) })).toBe("noLetterUnder");
  });
});

describe("entriesOf: a place as the app's file holds it", () => {
  const piece = (print, letters, signsOn = [], of = 5) => ({ print, letters, signsOn, unowned: 0, of });
  const none = () => false;

  it("writes one [word, letter, kind] for each letter covered, in order", () => {
    expect(entriesOf([piece(3, [1, 2])], { wholeWord: none })).toEqual([3, 1, 0, 3, 2, 0]);
  });
  it("marks a letter the place only covers a sign on", () => {
    expect(entriesOf([piece(3, [1], [2])], { wholeWord: none })).toEqual([3, 1, 0, 3, 2, KIND.sign]);
  });
  it("marks every entry of a word whose letters cannot be told apart, signs too", () => {
    expect(entriesOf([piece(3, [4], [3]), piece(4, [0])], { wholeWord: (word) => word === 3 })).toEqual([
      3, 4, KIND.whole,
      3, 3, KIND.whole + KIND.sign,
      4, 0, 0,
    ]);
  });
  it("gives nothing for the opening line's words, which have no number in this verse", () => {
    expect(entriesOf([piece(null, [0]), piece(1, [0])], { wholeWord: none })).toEqual([1, 0, 0]);
  });
  it("leaves out a word on another page", () => {
    expect(entriesOf([piece(7, [4]), piece(8, [0])], { wholeWord: none, keep: (word) => word === 8 })).toEqual([8, 0, 0]);
  });
  it("keeps the two flags apart, so they can be added", () => {
    expect([KIND.sign & KIND.whole, KIND.sign | KIND.whole]).toEqual([0, 3]);
  });
});
