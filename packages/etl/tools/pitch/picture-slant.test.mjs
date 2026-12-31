import { describe, expect, it } from "vitest";
import { SLANT_END, SLANT_START } from "./italics.mjs";
import { placedShare, readingsOf, slantFromPictures, wordsToRead } from "./picture-slant.mjs";
import { learnLean } from "./word-lean.mjs";

// Made-up notes and made-up words read off a made-up picture: the shape of the
// book, none of its words. A word's lean is in degrees; 10 is the print's slant,
// 0 upright, -99 too little ink to say.
const S = SLANT_START;
const E = SLANT_END;
const read = (text, leans = {}, { line = 1, pic = "chapter-9_p01.png" } = {}) =>
  text.split(" ").map((t, i) => ({ text: t, slant: leans[i] ?? 0, line: leans.lines?.[i] ?? line, pic }));
const one = (note, words, read = new Set()) => {
  const v = { "9:1": { commentary: [note] } };
  slantFromPictures(v, words, read);
  return v["9:1"].commentary[0];
};

describe("slantFromPictures", () => {
  it("slants the words that lean in the picture, as one run", () => {
    const words = read("1 the elder said the well is deep and dry", { 4: 11, 5: 10, 6: 12, 7: 10 });
    expect(one("1 The elder said, the well is deep and dry.", words)).toBe(`1 The elder said, ${S}the well is deep${E} and dry.`);
  });

  it("keeps the punctuation at a run's edge outside it", () => {
    const words = read("1 a word called the hollow, then more", { 4: 10, 5: 11 });
    expect(one("1 A word called (the hollow), then more.", words)).toBe(`1 A word called (${S}the hollow${E}), then more.`);
  });

  it("takes in a question mark, an exclamation, a closing quote or bracket the run ends on, as the book does", () => {
    const words = read("1 a book called who is near? then more", { 4: 10, 5: 10, 6: 11 });
    expect(one("1 A book called Who Is Near? then more.", words)).toBe(`1 A book called ${S}Who Is Near?${E} then more.`);
    const quoted = read("1 he said deep well and left", { 3: 10, 4: 11 });
    expect(one("1 He said “deep well!” and left.", quoted)).toBe(`1 He said “${S}deep well!”${E} and left.`);
  });

  it("carries a short word between two leaning ones on the same line", () => {
    const words = read("2 they read stone of fire here today", { 3: 10, 4: 2, 5: 11 });
    expect(one("2 They read stone of fire here today.", words)).toBe(`2 They read ${S}stone of fire${E} here today.`);
    // Not across a line: the print could end a run there.
    const broken = read("2 they read stone of fire here today", { 3: 10, 4: 2, 5: 11, lines: { 5: 2, 6: 2, 7: 2 } });
    expect(one("2 They read stone of fire here today.", broken)).toBe(`2 They read ${S}stone${E} of ${S}fire${E} here today.`);
  });

  it("carries a word leaning a little between slanted words on one line", () => {
    // A word the ink makes look nearly upright (4 degrees) inside a slanted
    // quotation: the run goes on through it, as the print does.
    const words = read("2 it says and indeed gave stones to them", { 3: 8, 4: 9, 5: 4, 6: 10, 7: 9 });
    expect(one("2 It says, And indeed gave stones to them.", words)).toBe(`2 It says, ${S}And indeed gave stones to${E} them.`);
    // Two such words in a row end the run.
    const pair = read("2 it says and indeed thus gave stones to them", { 3: 8, 4: 9, 5: 4, 6: 4, 7: 10, 8: 9 });
    expect(one("2 It says, And indeed thus gave stones to them.", pair)).toBe(`2 It says, ${S}And indeed${E} thus gave ${S}stones to${E} them.`);
    // An upright word between two slanted ones stays upright: that is two runs.
    const two = read("2 it says stone then fire here", { 3: 10, 4: 0, 5: 11 });
    expect(one("2 It says stone, then fire here.", two)).toBe(`2 It says ${S}stone${E}, then ${S}fire${E} here.`);
  });

  it("leaves a word upright when the picture cannot say: too little ink, or too far over", () => {
    const words = read("3 the reed bent low in wind", { 2: -99, 3: 40 });
    expect(one("3 The reed bent low in wind.", words)).toBe("3 The reed bent low in wind.");
  });

  it("finds the note's words wherever they stand among the picture's other words", () => {
    // The picture also holds the verse in upright type, and another note.
    const words = [
      ...read("the verse says the well is deep indeed"),
      ...read("4 a note of other things entirely here"),
      ...read("5 the reader said the well is deep and went on", { 4: 10, 5: 10, 6: 10, 7: 11 }),
    ];
    expect(one("5 The reader said the well is deep and went on.", words)).toBe(`5 The reader said ${S}the well is deep${E} and went on.`);
  });

  it("leaves alone a note it finds no words for, and a note read by hand", () => {
    const words = read("6 the stone is cold here now", { 2: 10 });
    expect(one("6 A note with nothing alike in it.", words)).toBe("6 A note with nothing alike in it.");
    const hand = "6 The stone is cold here now.";
    expect(one(hand, words, new Set([hand]))).toBe(hand);
  });

  it("reads a word the picture shows with or without its marks alike", () => {
    const words = read("7 the word qarya means a town", { 3: 10 });
    expect(one("7 The word qaryā means a town.", words)).toBe(`7 The word ${S}qaryā${E} means a town.`);
  });

  it("slants a note filed under two verses the same way under both", () => {
    const shared = "8–9 The elder said the well is deep and dry.";
    const v = { "9:8": { commentary: [shared] }, "9:9": { commentary: [shared] } };
    slantFromPictures(v, read("8–9 the elder said the well is deep and dry", { 4: 10, 5: 10 }), new Set());
    expect(v["9:8"].commentary[0]).toBe(`8–9 The elder said ${S}the well${E} is deep and dry.`);
    expect(v["9:9"].commentary[0]).toBe(v["9:8"].commentary[0]);
  });
});

describe("with the words' usual leans learned from the notes read by hand", () => {
  it("slants a word that leans far less than six degrees when that is its slant", () => {
    // "weave" set upright measures -12 and slanted -2; the other words 0 and 10.
    const line = "1 the old stone and weave of it, then the weave was dry.";
    const words = read("1 the old stone and weave of it then the weave was dry", { 3: 10, 4: 10, 5: -2, 10: -12 });
    const hand = `1 the old ${S}stone and weave${E} of it, then the weave was dry.`;
    const lean = learnLean(Array.from({ length: 80 }, () => readingsOf([hand], words)[0]));
    const v = { "9:1": { commentary: [line] } };
    slantFromPictures(v, words, new Set(), lean);
    expect(v["9:1"].commentary[0]).toBe(hand);
    expect(one(line, words)).not.toBe(hand);
  });
});

describe("readingsOf", () => {
  it("gives each word of a hand-read note its lean, and whether the reader slanted it", () => {
    const words = read("1 the well is deep", { 2: 10 });
    expect(readingsOf([`1 the ${S}well${E}, is deep beyond.`], words)).toEqual([
      [
        { text: "1", slant: 0, slanted: false },
        { text: "the", slant: 0, slanted: false },
        { text: "well", slant: 10, slanted: true },
        { text: "is", slant: 0, slanted: false },
        { text: "deep", slant: 0, slanted: false },
        { text: "beyond", slant: null, slanted: false },
      ],
    ]);
  });
});

describe("wordsToRead", () => {
  // Made-up capture and made-up words: surah 9's notes name its first picture only.
  const src = { entries: [{ commentary: [{ blocks: [{ png: "chapter-9_p00.png" }] }] }] };
  const w = (text) => text.split(" ").map((t) => ({ text: t, slant: 0, line: 1 }));
  const pictures = {
    "chapter-8_p00.png": w("far away and not looked at by anyone here"),
    "chapter-8_p01.png": w("the river ran low that year"),
    "chapter-9_p00.png": w("the stone is cold here now and the well is dry"),
    "chapter-9_p01.png": w("a second page nobody named holds these other words"),
    "chapter-10_p00.png": w("a second page nobody named holds these other words"),
    "chapter-10_p01.png": w("further on again and never read for this"),
  };
  const read = Object.keys(pictures);
  const pics = (over = {}) => {
    const all = { ...pictures, ...over };
    return wordsToRead(9, src, Object.keys(all), (png) => all[png] ?? null);
  };
  const names = (out) => [...new Set(out.words.map((x) => x.pic))];

  it("adds a picture of the same surah that no note names: a short surah's note runs onto it", () => {
    expect(names(pics())).toContain("chapter-9_p01.png");
  });

  it("adds the facing edge of each neighbouring surah when its words are new, and nothing further off", () => {
    expect(names(pics({ "chapter-10_p00.png": w("the next surah opens with words of its own") }))).toEqual([
      "chapter-9_p00.png",
      "chapter-9_p01.png",
      "chapter-8_p01.png",
      "chapter-10_p00.png",
    ]);
  });

  it("leaves out an added picture that shows a page already taken: a passage found twice is trusted nowhere", () => {
    expect(names(pics())).not.toContain("chapter-10_p00.png");
    const twice = pics({ "chapter-9_p01.png": pictures["chapter-9_p00.png"] });
    expect(names(twice)).not.toContain("chapter-9_p01.png");
  });

  it("takes only the new words of an added picture that partly repeats a page already taken", () => {
    // The first eleven words repeat surah 9's own picture; the rest stand nowhere else.
    const out = pics({
      "chapter-10_p00.png": w("the stone is cold here now and the well is dry then words nobody had read yet stand here"),
    });
    const from10 = out.words.filter((x) => x.pic === "chapter-10_p00.png").map((x) => x.text);
    expect(from10.join(" ")).toBe("then words nobody had read yet stand here");
  });

  it("keeps a short phrase in the new part of a repeating picture, though the phrase stands elsewhere too", () => {
    // The first eleven words are surah 9's own picture again; "the stone is" further on is only a phrase.
    const out = pics({
      "chapter-10_p00.png": w("the stone is cold here now and the well is dry then words nobody had read the stone is yet standing here"),
    });
    const from10 = out.words.filter((x) => x.pic === "chapter-10_p00.png").map((x) => x.text);
    expect(from10.join(" ")).toBe("then words nobody had read the stone is yet standing here");
  });

  it("takes whole a picture that hardly repeats, so a short phrase found elsewhere does not cut its lines", () => {
    // Three words in forty stand on surah 9's own picture too ("the stone is").
    const long = "one two three four five six seven eight nine ten eleven twelve the stone is thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty more words go on after this to the foot of the page and then they stop here";
    const out = pics({ "chapter-10_p00.png": w(long) });
    expect(out.words.filter((x) => x.pic === "chapter-10_p00.png").map((x) => x.text).join(" ")).toBe(long);
  });

  it("keeps every named picture, and says which of them nobody has read yet", () => {
    const out = wordsToRead(9, src, read.filter((png) => png !== "chapter-9_p00.png"), (png) =>
      png === "chapter-9_p00.png" ? null : pictures[png],
    );
    expect(out.unread).toEqual(["chapter-9_p00.png"]);
  });

  describe("a named picture that shows a page already named", () => {
    // Made-up words. Surah 9's notes name two pictures here; the second shows the first's page again.
    const named = { entries: [{ commentary: [{ blocks: [{ png: "chapter-9_p00.png" }, { png: "chapter-9_p01.png" }] }] }] };
    const first = "the stone is cold here now and the well is dry and nobody draws from it any more";
    const second = (text) => {
      const all = { "chapter-9_p00.png": w(first), "chapter-9_p01.png": w(text) };
      const out = wordsToRead(9, named, Object.keys(all), (png) => all[png]);
      return out.words.filter((x) => x.pic === "chapter-9_p01.png").map((x) => x.text).join(" ");
    };

    it("gives only its new words: a passage standing in two pictures is set in neither", () => {
      expect(second(first + " then words of its own")).toBe("then words of its own");
    });

    it("keeps a repeated passage of under twelve words, which is a phrase and not the page again", () => {
      // The first eighteen words are the page again. The eight further on are a phrase from it.
      const text = first + " new words stand between these two parts the well is dry and nobody draws from again at last";
      expect(second(text)).toBe("new words stand between these two parts the well is dry and nobody draws from again at last");
    });

    it("is taken whole when under half of it repeats, as its lines stand", () => {
      // Fourteen words of the first page, then thirty of its own: a long quotation, not the page again.
      const text =
        "the stone is cold here now and the well is dry and nobody draws then thirty words that stand on no other page follow in a row here so that the share which repeats stays well under one half of this whole made up picture";
      expect(second(text)).toBe(text);
    });
  });
});

describe("placedShare", () => {
  it("counts the notes' words the build can set in one place among the pictures' words", () => {
    const words = "the stone is cold and far away".split(" ").map((text) => ({ text }));
    // "The stone is cold" is placed; "here now" is on no picture read for this surah.
    expect(placedShare([`The ${S}stone${E} is cold here now.`], words)).toEqual({ words: 6, placed: 4 });
  });

  it("does not count a passage that stands in two places: the build slants neither", () => {
    const words = "the stone is cold then the stone is cold".split(" ").map((text) => ({ text }));
    expect(placedShare(["The stone is cold."], words)).toEqual({ words: 4, placed: 0 });
  });

  it("places nothing when no pictures were read", () => {
    expect(placedShare(["The stone is cold."], [])).toEqual({ words: 4, placed: 0 });
  });
});
