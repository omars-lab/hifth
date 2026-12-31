import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isListing, letterByHand, letterUnread, readUprightFaults, surahsToPrepare } from "./lettering.mjs";

// Made-up notes: the shape of the commentary, none of its words.
const verses = () => ({
  "9:1": { translation: "The rain came.", commentary: ['1 The well "of the townl ran dry, at 4:2-3.'] },
  "9:2": { translation: "It passed.", commentary: ["2 The traveller rested."] },
});

/** Both halves, as the build runs them for one surah with nothing learned from the others. */
function letterSurah(surah, v, { pictureWords, lean, ...hand }) {
  const used = letterByHand(surah, v, hand);
  letterUnread(v, { read: used.read, pictureWords, lean });
  return used;
}

describe("letterByHand, then letterUnread", () => {
  it("sets the book's quotes before the misreads, so a misread row is written as a reader sees the text", () => {
    const v = verses();
    const used = letterSurah(9, v, { misreads: [{ verse: "9:1", was: "“of the townl", is: "“of the town”" }], italics: [] });
    expect(v["9:1"].commentary[0]).toBe("1 The well “of the town” ran dry, at 4:2–3.");
    expect(used.misreads).toEqual(new Set([0]));
  });

  it("lays the slant on last, over the mended and curled text", () => {
    const v = verses();
    const used = letterSurah(9, v, {
      misreads: [{ verse: "9:1", was: "“of the townl", is: "“of the town”" }],
      italics: [{ verse: "9:1", at: "“of the _town_”" }],
    });
    expect(v["9:1"].commentary[0]).toBe("1 The well “of the town” ran dry, at 4:2–3.");
    expect(used.italics).toEqual(new Set([0]));
  });

  it("slants the marked terms of a note nobody read by hand, and only there", () => {
    const v = verses();
    v["9:1"].commentary = ["1 The fūzan of the town ran dry."];
    v["9:2"].commentary = ["2 The fūzan rested."];
    letterSurah(9, v, { misreads: [], italics: [{ verse: "9:1", at: "the _town_ ran" }] });
    expect(v["9:1"].commentary[0]).toBe("1 The fūzan of the \uE000town\uE001 ran dry.");
    expect(v["9:2"].commentary[0]).toBe("2 The \uE000fūzan\uE001 rested.");
  });

  it("slants from the pictures, then the marked terms the pictures did not reach, in the notes nobody read", () => {
    const v = verses();
    v["9:1"].commentary = ["1 The well of the town ran dry."];
    v["9:2"].commentary = ["2 The traveller saw the old stone well, then a zārib."];
    // The words of the picture, the second note's "stone well" leaning; its last word unread.
    const pictureWords = "1 the well of the town ran dry 2 the traveller saw the old stone well then a"
      .split(" ")
      .map((text, i) => ({ text, slant: i === 14 || i === 15 ? 10 : 0, line: 1, pic: "chapter-9_p01.png" }));
    letterSurah(9, v, { misreads: [], italics: [{ verse: "9:1", at: "the _town_ ran" }], pictureWords });
    expect(v["9:1"].commentary[0]).toBe("1 The well of the \uE000town\uE001 ran dry.");
    expect(v["9:2"].commentary[0]).toBe("2 The traveller saw the old \uE000stone well\uE001, then a \uE000zārib\uE001.");
  });

  it("leaves a note upright when a reader read it and found nothing slanted", () => {
    const pictureWords = "1 the well of the town ran dry 2 the traveller saw the old stone well then a"
      .split(" ")
      .map((text, i) => ({ text, slant: i === 14 || i === 15 ? 10 : 0, line: 1, pic: "chapter-9_p01.png" }));
    const notes = () => {
      const v = verses();
      v["9:1"].commentary = ["1 The well of the town ran dry."];
      v["9:2"].commentary = ["2 The traveller saw the old stone well, then a zārib."];
      return v;
    };
    // Nobody read 9:2: the pictures and the marked term slant it.
    const unread = notes();
    letterSurah(9, unread, { misreads: [], italics: [], pictureWords });
    expect(unread["9:2"].commentary[0]).toContain("\uE000");
    // A reader read 9:2 and found nothing slanted: it has no row, and it stays upright.
    const read = notes();
    const used = letterSurah(9, read, { misreads: [], italics: [], readUpright: ["9:2", "9:77", "4:1"], pictureWords });
    expect(read["9:2"].commentary[0]).toBe("2 The traveller saw the old stone well, then a zārib.");
    // Which entries of the list named a verse of this surah that has a note: 9:77 does not exist, 4:1 is another surah.
    expect(used.readUpright).toEqual(new Set([0]));
  });
});

describe("readUprightFaults", () => {
  // The list of verses read with nothing slanted, checked after every surah is built.
  it("names a listed verse that has no note, in a surah that was built", () => {
    const faults = readUprightFaults(["9:2", "9:77", "4:1"], { used: new Set([0]), built: [9], italics: [] });
    expect(faults.stale).toEqual(["9:77"]);
    expect(faults.slanted).toEqual([]);
  });

  it("names a verse listed as nothing slanted that also has slanted rows", () => {
    const faults = readUprightFaults(["9:2"], { used: new Set([0]), built: [9], italics: [{ verse: "9:2" }, { verse: "9:3" }] });
    expect(faults.stale).toEqual([]);
    expect(faults.slanted).toEqual(["9:2"]);
  });

  it("finds nothing wrong in a list whose verses all have notes and no rows", () => {
    expect(readUprightFaults(["9:2"], { used: new Set([0]), built: [9], italics: [{ verse: "9:3" }] })).toEqual({ stale: [], slanted: [] });
  });
});

describe("isListing", () => {
  it("is true for every flag that lists, so none of them also writes the notes", () => {
    for (const flag of ["--seams", "--splits", "--ends", "--orphans", "--suspects", "--indents", "--refiles"])
      expect(isListing(["23", flag]), flag).toBe(true);
  });

  it("is false for a plain build, and for --all on its own", () => {
    expect(isListing(["23"])).toBe(false);
    expect(isListing(["--all"])).toBe(false);
  });

  it("is what stops every write in the build, not a list of its own", () => {
    const build = readFileSync(new URL("./extract.mjs", import.meta.url), "utf8");
    expect(build).toMatch(/if \(LISTING\) return \{ surah, listed: true \};\s+const outPath/);
    expect(build).toMatch(/surahsToPrepare\(surahs, LISTING\)/);
  });
});

describe("surahsToPrepare", () => {
  it("prepares every surah for a build of one, since every surah's hand-read notes teach the slant", () => {
    expect(surahsToPrepare([112], false)).toHaveLength(114);
  });

  it("prepares only the surahs asked for when it lists faults, so no other surah's are printed", () => {
    expect(surahsToPrepare([112, 9], true)).toEqual([112, 9]);
  });
});
