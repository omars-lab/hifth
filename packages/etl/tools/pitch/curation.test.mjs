import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CURATION } from "./curation.mjs";

// The hand-written link notes are in a public file; the book's words are not
// public. Three of the nine once held a passage of its translation in quotation
// marks, and a fourth ran five words alongside it, while the file's own comment
// said none did.

const notes = Object.entries(CURATION).flatMap(([from, roads]) =>
  roads.map((road) => ({ from, to: road.to.join(":"), note: road.note })),
);

/** Passages set in quotation marks: an apostrophe inside a word is not one. */
export function quoted(text) {
  return [...text.matchAll(/(?<![\p{L}\p{N}])['‘"“](.+?)['’"”](?![\p{L}\p{N}])/gu)].map((m) => m[1]);
}
const words = (text) => text.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);

/** The longest run of words two texts share. */
export function longestSharedRun(a, b) {
  const [x, y] = [words(a), words(b)];
  let best = 0;
  let prev = new Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i++) {
    const row = new Array(y.length + 1).fill(0);
    for (let j = 1; j <= y.length; j++) {
      if (x[i - 1] === y[j - 1]) {
        row[j] = prev[j - 1] + 1;
        if (row[j] > best) best = row[j];
      }
    }
    prev = row;
  }
  return best;
}

describe("the two measures", () => {
  it("finds a quoted passage and leaves an apostrophe alone", () => {
    expect(quoted("The town's well, named again: 'the well ran dry in the night.'")).toEqual(["the well ran dry in the night."]);
    expect(quoted("The traveller's road is the town's own.")).toEqual([]);
  });
  it("counts the longest run two texts share", () => {
    expect(longestSharedRun("who the well ran dry for", "And the well ran dry, they said")).toBe(4);
    expect(longestSharedRun("rain came late", "the harvest was early")).toBe(0);
  });
});

describe("the hand-written link notes", () => {
  it("there are some to check", () => {
    expect(notes.length).toBeGreaterThan(5);
  });

  it.each(notes)("$from to $to quotes no passage", ({ note }) => {
    const long = quoted(note).filter((passage) => words(passage).length >= 3);
    // The count only: a failure must not print a passage of the book.
    expect(long.length, "passages of three or more words in quotation marks").toBe(0);
  });

  // The private notes are on the owner's laptop only. Where they are, measure
  // each note against the translation of the two verses it joins.
  const PRIVATE = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../apps/web/public/assets/private/study-quran");
  const held = (ref) => {
    const [surah] = ref.split(":");
    const file = resolve(PRIVATE, `${surah}.json`);
    if (!existsSync(file)) return null;
    return JSON.parse(readFileSync(file, "utf8")).verses[ref]?.translation ?? "";
  };
  const here = existsSync(resolve(PRIVATE, "1.json"));

  it.skipIf(!here).each(notes)("$from to $to shares no run of five words with the held translation", ({ from, to, note }) => {
    const longest = Math.max(...[from, to].map((ref) => longestSharedRun(note, held(ref) ?? "")));
    expect(longest, "longest run of words shared with the held translation").toBeLessThan(5);
  });
});
