import { describe, expect, it } from "vitest";
import { mendRunOns, runOns } from "./run-ons.mjs";

// Made-up words throughout: no held text in the repository.
const note = (lemma, ...texts) => ({ lemma, blocks: texts.map((text) => ({ text, page: 3 })) });
const texts = (entry) => entry.commentary.map((c) => c.blocks.map((b) => b.text));

// The print: "4–5 The lamp was lit, as told in vv. 4–7 and it burned all night. A second paragraph."
const first = note([4, 5], "4–5 The lamp was lit, as told in vv.");
const second = note([4, 7], "4–7 and it burned all night.", "A second paragraph.");
const own6 = note([6, 6], "6 The well was deep.");
const surah = () => [
  { key: "x/9:4", commentary: [first, second] },
  { key: "x/9:5", commentary: [first, second] },
  { key: "x/9:6", commentary: [second, own6] },
  { key: "x/9:7", commentary: [second] },
];

describe("a note cut where its sentence names a verse by number", () => {
  it("finds the place once, however many verses hold it", () => {
    expect(runOns(surah()).map((p) => [p.note.lemma, p.taken.lemma])).toEqual([[[4, 5], [4, 7]]]);
  });

  it("leaves a note that ends on a full sentence, or one followed by words, alone", () => {
    const whole = note([1, 1], "1 The lamp was lit in v. 3.");
    const cut = note([2, 2], "2 As told in v.");
    expect(runOns([{ key: "x/9:1", commentary: [whole, note([3, 3], "3 The well.")] }])).toEqual([]);
    expect(runOns([{ key: "x/9:2", commentary: [cut, note([2, 2], "The well.")] }])).toEqual([]);
  });

  it("reads the sentence straight on, under every verse of the first note, and nowhere else", () => {
    const mended = mendRunOns(surah(), [{ surah: 9, note: [4, 5], taken: [4, 7], reads: "sentence", page: "page_0003" }]);
    const whole = [["4–5 The lamp was lit, as told in vv. 4–7 and it burned all night.", "A second paragraph."]];
    expect(texts(mended[0])).toEqual(whole);
    expect(texts(mended[1])).toEqual(whole);
    expect(texts(mended[2])).toEqual([["6 The well was deep."]]);
    expect(texts(mended[3])).toEqual([]);
    expect(mended[0].commentary[0].lemma).toEqual([4, 5]);
  });

  it("leaves a place alone that the other hand-read lists already put right", () => {
    const a = note([4, 5], "4–5 The lamp was lit, which v. 5 forbids in v.");
    const b = note([5, 5], "5 Keep the lamp is read as a warning.", "A third paragraph.");
    const captured = [
      { key: "x/9:4", commentary: [a] },
      { key: "x/9:5", commentary: [a, b] },
    ];
    expect(mendRunOns(captured, [{ surah: 9, note: [4, 5], taken: [5, 5], reads: "settled", page: "page_0003" }])).toEqual(captured);
  });

  it("mends two notes with the same verses apart, by their own words", () => {
    const a = note([4, 5], "4–5 The lamp. Then, at the end of vv.");
    const b = note([4, 5], "4–5 the well ran dry.");
    const mended = mendRunOns([{ key: "x/9:4", commentary: [a, b] }], [{ surah: 9, note: [4, 5], taken: [4, 5], reads: "sentence", page: "page_0003" }]);
    expect(texts(mended[0])).toEqual([["4–5 The lamp. Then, at the end of vv. 4–5 the well ran dry."]]);
  });

  it("stops on a place nobody has read on the page, and on a row that matches nothing", () => {
    expect(() => mendRunOns(surah(), [])).toThrow(/9:4.*print-run-ons\.json/s);
    const stale = { surah: 9, note: [8, 9], taken: [9, 9], reads: "sentence", page: "page_0003" };
    expect(() => mendRunOns([{ key: "x/9:6", commentary: [own6] }], [stale])).toThrow(/8.9.*no longer/s);
    expect(() => mendRunOns(surah(), [{ surah: 9, note: [4, 5], taken: [4, 7], reads: "somehow", page: "page_0003" }])).toThrow(/reads/);
  });

  it("changes nothing in a surah with no such place", () => {
    const plain = [{ key: "x/9:6", commentary: [own6] }];
    expect(mendRunOns(plain, [])).toEqual(plain);
  });
});
