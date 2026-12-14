// Our own root table → the app's root shards (own-root-table step 5). Made-up letters only:
// no Qur'an text in a test. Letters are written as Latin so nothing here reads as Arabic.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Roots } from "@hifth/core";
import { alignVerse, buildOwnShards, readTable, byLine, readReview, placeLink, reviewLinks, reviewPage } from "./own-roots.mjs";

const word = (n, pieces) => ({
  word: n,
  letters: pieces.flatMap(([text]) => [...text]),
  stem: pieces.flatMap(([text, isStem]) => [...text].map(() => isStem)),
});
const token = (idx, text) => ({ idx, letters: [...text] });

describe("alignVerse: which print tokens each grammar word's stem sits on", () => {
  it("puts a word split in two by the print on the token holding its stem", () => {
    // grammar word 2 is "w" (a prefix) + "qwm" (the stem); the print writes "w" apart.
    const words = [word(1, [["ktb", true]]), word(2, [["w", false], ["qwm", true]])];
    const tokens = [token(1, "ktb"), token(2, "w"), token(3, "qwm")];
    const at = alignVerse(words, tokens);
    expect(at.get(1)).toEqual([1]);
    expect(at.get(2)).toEqual([3]);
  });

  it("still places words when the two spell a letter differently", () => {
    const words = [word(1, [["ktAb", true]]), word(2, [["qlm", true]])];
    const tokens = [token(1, "ktb"), token(2, "qlm")]; // the print has no long vowel
    const at = alignVerse(words, tokens);
    expect(at.get(1)).toEqual([1]);
    expect(at.get(2)).toEqual([2]);
  });

  it("falls back to every token a word matches when it has no stem piece", () => {
    const words = [word(1, [["yA", false]]), word(2, [["nAs", true]])];
    const tokens = [token(1, "yA"), token(2, "nAs")];
    expect(alignVerse(words, tokens).get(1)).toEqual([1]);
  });
});

describe("readTable", () => {
  it("reads chapter,verse,word,root rows and spaces the root's letters", () => {
    const rows = readTable("chapter,verse,word,root\n1,2,1,a.b.c\n1,2,3,d.e.f\n");
    expect(rows).toEqual([
      { surah: 1, ayah: 2, word: 1, root: "a b c" },
      { surah: 1, ayah: 2, word: 3, root: "d e f" },
    ]);
  });
});

describe("buildOwnShards: the shape the app already reads", () => {
  // Three made-up verses of chapter 1: verses 1 and 2 on page 1, verse 3 on page 2.
  const rows = [
    { surah: 1, ayah: 1, word: 1, root: "a b c" },
    { surah: 1, ayah: 1, word: 2, root: "d e f" },
    { surah: 1, ayah: 2, word: 2, root: "a b c" },
    { surah: 1, ayah: 3, word: 1, root: "a b c" },
  ];
  const places = {
    "1:1": new Map([[1, [1]], [2, [3]]]),
    "1:2": new Map([[2, [2, 3]]]),
    "1:3": null, // a verse the two could not be lined up on: no word places at all
  };
  const built = buildOwnShards({
    rows,
    placesOf: (s, a) => places[`${s}:${a}`] ?? null,
    pageOf: (abs) => (abs <= 2 ? 1 : 2),
    buckets: 2,
  });
  const b = (r) => built.bucketOf.get(r);

  it("writes each verse's roots in word order, with the print places", () => {
    const [v1, v2] = built.ayah.get(1);
    expect(v1).toEqual(["1", [{ r: "a b c", b: b("a b c"), n: 1, w: [1] }, { r: "d e f", b: b("d e f"), n: 1, w: [3] }]]);
    expect(v2).toEqual(["2", [{ r: "a b c", b: b("a b c"), n: 1, w: [2, 3] }]]);
  });

  it("leaves out the places, never half of them, where a verse could not be lined up", () => {
    expect(built.ayah.get(1)[2]).toEqual(["3", [{ r: "a b c", b: b("a b c"), n: 1 }]]);
  });

  it("lists every verse a root sits on, with its page, and no lemmas", () => {
    const [, entry] = built.root[b("a b c")].find(([r]) => r === "a b c");
    expect(entry).toEqual({ l: [], w: 3, a: [[1, 1, 1], [2, 1, 1], [3, 2, 1]] });
  });

  it("is read by the app's own root reader, which shows the family without lemma headings", () => {
    const roots = new Roots("hafs-kfqc");
    roots.addAyahShard(1, JSON.parse(byLine(built.ayah.get(1))));
    built.root.forEach((bucket, i) => roots.addRootShard(i, JSON.parse(byLine(bucket))));
    const abc = roots.familiesForKey("quran/hafs-kfqc/1:1").find((f) => f.root === "a b c");
    expect(abc.hops.map((h) => `${h.surah}:${h.ayah}`)).toEqual(["1:2", "1:3"]);
    expect(abc.at).toEqual([1]);
    expect(abc.lemmas).toEqual([]);
  });
});

describe("what the builder reads", () => {
  it("never opens the corpus, the word map between the corpus and the print, or today's root shards", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    for (const file of [join(here, "own-roots.mjs"), join(here, "..", "build-own-roots.mjs")]) {
      const src = readFileSync(file, "utf8").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "");
      expect(src, file).not.toMatch(/quranic-corpus|MORPHOLOGY|wordsByAyah|openAlignment|word-alignment|copyrightBlock|assets\/roots|"roots"/);
    }
  });
});

describe("review links: each place on the review sheet opens the reader at its printed word", () => {
  const BASE = "https://hifth.app/read/#/ed";
  // grammar word 2 of 1:1 sits on print word 3; grammar word 1 of 1:2 on print words 1 and 2.
  const placesOf = (s, a) =>
    s === 1 && a === 1 ? new Map([[2, [3]]]) : s === 1 && a === 2 ? new Map([[1, [1, 2]]]) : null;

  it("reads the sheet's rows, places and candidates", () => {
    const rows = readReview("word,places,count,candidates,why,root\n7,1:1:2 1:2:1,2,a.b.c d.e.f,several,\n");
    expect(rows).toEqual([
      { word: "7", places: ["1:1:2", "1:2:1"], count: 2, candidates: ["a.b.c", "d.e.f"], why: "several", root: "" },
    ]);
  });

  it("reads the validator's sample sheet too, whose last column is the draft's own root", () => {
    const rows = readReview("word,places,count,candidates,why,drafted\n1,1:1:2,1,a.b.c d.e.f,narrowed,a.b.c\n");
    expect(rows).toEqual([
      { word: "1", places: ["1:1:2"], count: 1, candidates: ["a.b.c", "d.e.f"], why: "narrowed", root: "a.b.c" },
    ]);
    expect(() => readReview("word,places,count,candidates,why,other\n")).toThrow(/review_bad_header/);
  });

  it("links a place to its verse with the printed words its stem sits on", () => {
    expect(placeLink("1:1:2", placesOf, BASE)).toBe("https://hifth.app/read/#/ed/1:1?w=3");
    expect(placeLink("1:2:1", placesOf, BASE)).toBe("https://hifth.app/read/#/ed/1:2?w=1-2");
  });

  it("links the verse alone when the word could not be placed, and nothing for a place it cannot read", () => {
    expect(placeLink("1:1:9", placesOf, BASE)).toBe("https://hifth.app/read/#/ed/1:1");
    expect(placeLink("2:5:1", placesOf, BASE)).toBe("https://hifth.app/read/#/ed/2:5");
    expect(placeLink("x", placesOf, BASE)).toBeNull();
  });

  it("draws a page of rows with a link per place, and carries no word of the text", () => {
    const rows = readReview("word,places,count,candidates,why,root\n7,1:1:2 1:2:1,2,a.b.c d.e.f,several,\n");
    const html = reviewPage(rows, placesOf, BASE);
    expect(html).toContain('href="https://hifth.app/read/#/ed/1:1?w=3"');
    expect(html).toContain('href="https://hifth.app/read/#/ed/1:2?w=1-2"');
    expect(html).toContain("a.b.c");
    expect(html).toContain("several");
  });

  it("lists each place's link for the review hub, leaving out a place it cannot read", () => {
    const rows = readReview("word,places,count,candidates,why,root\n7,1:1:2 1:2:1 x,3,a.b.c,several,\n");
    expect(reviewLinks(rows, placesOf, BASE)).toEqual({
      "1:1:2": "https://hifth.app/read/#/ed/1:1?w=3",
      "1:2:1": "https://hifth.app/read/#/ed/1:2?w=1-2",
    });
  });
});
