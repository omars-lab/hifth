import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cachedPagePath } from "./candidate-pages.mjs";
import { busiestRowIn, cutPage, dividers, dotIsAbove, dotsBySpelling, encodeLines, evenAtRidge, evenSides, flatKaf, hangingNeck, holeColumns, hookAbove, kafReach, lettersLeftBare, lineOf, needsTextLine, ownRidge, ridgesOf } from "./letter-cuts.mjs";

/** A body of ink on a grid, from horizontal runs `[row, firstColumn, lastColumn]`. Made-up shapes, no print. */
function bodyOf(cols, runs) {
  const px = [];
  for (const [row, a, b] of runs) for (let i = a; i <= b; i += 1) px.push(row * cols + i);
  return { px };
}

describe("lineOf", () => {
  const RES = 12, cols = 200, rows = 160;

  it("keeps the text's line for a body with a long flat tail below it", () => {
    // 40 pixels along the text's line (row 50), and a 90-pixel tail on row 110.
    const body = bodyOf(cols, [[50, 120, 159], [110, 10, 99]]);
    expect(lineOf(body, cols, rows, 50, RES)).toBe(50);
  });

  it("takes the busiest row within a little of the text's line", () => {
    const body = bodyOf(cols, [[50, 120, 152], [54, 100, 159], [110, 10, 99]]);
    expect(lineOf(body, cols, rows, 50, RES)).toBe(54);
  });

  it("gives a body that sits off the text's line its own busiest row", () => {
    // Nothing near row 50; its letters join on row 110.
    const body = bodyOf(cols, [[110, 40, 99], [130, 60, 80]]);
    expect(lineOf(body, cols, rows, 50, RES)).toBe(110);
  });

  it("keeps the text's line for a lone upright with no run along any row", () => {
    const body = bodyOf(cols, Array.from({ length: 100 }, (_, j) => [20 + j, 90, 95]));
    expect(lineOf(body, cols, rows, 50, RES)).toBe(50);
  });

  it("holds a text line given from outside the grid to the grid's edge", () => {
    const body = bodyOf(cols, Array.from({ length: 100 }, (_, j) => [20 + j, 90, 95]));
    expect(lineOf(body, cols, rows, -30, RES)).toBe(0);
    expect(lineOf(body, cols, rows, 900, RES)).toBe(rows - 1);
  });
});

describe("busiestRowIn", () => {
  // Made-up rows of ink: a line of text at row 300, a tail at row 370, the next line at 730.
  const rowsInk = new Map([[300, 900], [301, 880], [370, 400], [730, 950]]);

  it("finds the text's line inside a word's box, not the next line's", () => {
    expect(busiestRowIn(rowsInk, 150, 420)).toBe(300);
  });

  it("takes the first of two equal rows", () => {
    expect(busiestRowIn(new Map([[10, 5], [12, 5]]), 0, 20)).toBe(10);
  });

  it("says null when the span holds no ink", () => {
    expect(busiestRowIn(rowsInk, 400, 700)).toBeNull();
  });
});

// Made-up words: a letter is its code in the cutter's alphabet and the columns
// its body ink spans; a dot piece is its middle column, its side of the
// writing line, and its size in square page units (one dot is about 3, a pair
// about 6). Letters run right to left, so a later letter has smaller columns.
describe("dotsBySpelling", () => {
  const letter = (code, i0, i1) => ({ code, i0, i1 });
  const dot = (cx, above, units = 3) => ({ cx, above, units });

  it("gives a pair that sits over the join to the letter that carries dots, not the nearer one", () => {
    // A meem then a yeh; the yeh's pair sits under the meem's left edge.
    const letters = [letter("m", 205, 264), letter("y", 148, 212)];
    expect(dotsBySpelling([dot(225, false, 6)], letters)).toEqual([1]);
  });

  it("shares dots between two dotted neighbours by how many each takes", () => {
    const letters = [letter("t", 250, 300), letter("n", 180, 249)];
    // The teh's pair has drifted left over the noon; the noon's one dot sits further left still.
    expect(dotsBySpelling([dot(240, true, 6), dot(200, true, 3)], letters)).toEqual([0, 1]);
    // The same teh drawn as two separate dots.
    expect(dotsBySpelling([dot(270, true), dot(240, true), dot(200, true)], letters)).toEqual([0, 0, 1]);
  });

  it("gives a three-dot letter its pair and its single", () => {
    const letters = [letter("$", 200, 320), letter("n", 120, 199)];
    expect(dotsBySpelling([dot(250, true, 6), dot(245, true, 3), dot(150, true, 3)], letters)).toEqual([0, 0, 1]);
  });

  it("passes over a yeh written without dots", () => {
    // A beh then a final yeh, which this print leaves bare; the one dot sits nearer the yeh.
    const letters = [letter("b", 200, 240), letter("y", 100, 199)];
    expect(dotsBySpelling([dot(190, false, 3)], letters)).toEqual([0]);
  });

  it("gives one pair to the nearer of two yehs", () => {
    const letters = [letter("y", 200, 260), letter("l", 150, 199), letter("y", 60, 149)];
    expect(dotsBySpelling([dot(120, false, 6)], letters)).toEqual([2]);
    expect(dotsBySpelling([dot(215, false, 6)], letters)).toEqual([0]);
  });

  it("matches the dots above and the dots below apart from each other", () => {
    const letters = [letter("j", 200, 300), letter("n", 100, 199)];
    // The noon's dot has drifted right over the jeem, the jeem's left under the noon.
    expect(dotsBySpelling([dot(210, true), dot(190, false)], letters)).toEqual([1, 0]);
  });

  it("leaves a side alone when its dots do not fit the spelling", () => {
    // A dot above, and no letter here carries one above; the dot below still finds its beh.
    const letters = [letter("b", 200, 260), letter("l", 150, 199)];
    expect(dotsBySpelling([dot(170, true), dot(230, false)], letters)).toEqual([-1, 0]);
    // Two singles below and only one beh to take one.
    expect(dotsBySpelling([dot(230, false), dot(180, false)], letters)).toEqual([-1, -1]);
  });

  it("leaves a speck alone, and does not let it spoil the fit", () => {
    const letters = [letter("b", 200, 260), letter("l", 150, 199)];
    expect(dotsBySpelling([dot(170, false, 0.4), dot(230, false)], letters)).toEqual([-1, 0]);
  });

  it("answers in the order the dots were given", () => {
    const letters = [letter("t", 250, 300), letter("n", 180, 249)];
    expect(dotsBySpelling([dot(200, true, 3), dot(240, true, 6)], letters)).toEqual([1, 0]);
  });
});

describe("lettersLeftBare", () => {
  it("names the letters of a run that hold too little of its ink", () => {
    // Six pixels of one body; the run is the word's letters 2, 3 and 4.
    const letterOf = Int32Array.from([2, 2, 2, 4, 4, 4, -1, 0]);
    expect(lettersLeftBare(letterOf, [0, 1, 2, 3, 4, 5], 2, 3, 2)).toEqual([1]);
    expect(lettersLeftBare(letterOf, [0, 1, 2, 3, 4, 5], 2, 3, 4)).toEqual([0, 1, 2]);
  });

  it("names none when every letter keeps enough", () => {
    const letterOf = Int32Array.from([0, 0, 1, 1]);
    expect(lettersLeftBare(letterOf, [0, 1, 2, 3], 0, 2, 2)).toEqual([]);
  });

  it("does not count another run's ink", () => {
    // Pixel 3 belongs to letter 0, outside this run (letters 1 and 2).
    const letterOf = Int32Array.from([1, 1, 2, 0]);
    expect(lettersLeftBare(letterOf, [0, 1, 2, 3], 1, 2, 2)).toEqual([1]);
  });
});

describe("needsTextLine", () => {
  it("is not needed by the rules that ship", () => {
    expect(needsTextLine("busiest", "nearest")).toBe(false);
  });

  it("is needed by the line rule on trial", () => {
    expect(needsTextLine("busiest", "nearest", "neck-ridge")).toBe(true);
    expect(needsTextLine("text", "nearest")).toBe(true);
  });

  // A dot rule was once left out of this condition, and every dot's side was
  // judged with no line of text. Nothing failed; a count that did not fit
  // showed it.
  it("is needed by the dot rule on trial", () => {
    expect(needsTextLine("busiest", "spelling")).toBe(true);
  });
});

// A made-up word grid, 10 columns by 12 rows, with a dot in columns 4 and 5,
// rows 5 and 6.
describe("dotIsAbove", () => {
  const cols = 10, rows = 12;
  const dot = { i0: 4, i1: 5, j0: 5, j1: 6, cy: 5.5 };
  const inkAt = (...at) => {
    const ink = new Uint8Array(cols * rows);
    for (const [row, col] of at) ink[row * cols + col] = 1;
    return ink;
  };

  it("is above when the letter's ink is under it", () => {
    // The line says "below" (row 2): the ink wins.
    expect(dotIsAbove(inkAt([9, 4]), cols, rows, dot, 2)).toBe(true);
  });

  it("is below when the letter's ink is over it", () => {
    expect(dotIsAbove(inkAt([1, 5]), cols, rows, dot, 10)).toBe(false);
  });

  it("goes by the line of text with ink on both sides", () => {
    const ink = inkAt([1, 4], [9, 4]);
    expect(dotIsAbove(ink, cols, rows, dot, 8)).toBe(true);
    expect(dotIsAbove(ink, cols, rows, dot, 3)).toBe(false);
  });

  it("goes by the line of text with ink on neither side", () => {
    expect(dotIsAbove(inkAt(), cols, rows, dot, 8)).toBe(true);
    expect(dotIsAbove(inkAt(), cols, rows, dot, 3)).toBe(false);
  });

  it("looks only at the dot's own columns", () => {
    // Ink under the dot's row, but three columns away: not this dot's letter.
    expect(dotIsAbove(inkAt([9, 1], [1, 4]), cols, rows, dot, 10)).toBe(false);
  });
});

// A last letter can hang from the foot of the letter before it, under that
// letter's own stroke, so no line from top to bottom parts the two. Drawn
// here as boxes and slanted strokes; no letters.
describe("hangingNeck", () => {
  const COLS = 300, ROWS = 300, RES = 12;
  const at = (i, j) => j * COLS + i;
  /** Pixels of the boxes [i0, i1, j0, j1] and of the slanted strokes [i0, j0, i1, j1, thick]. */
  const draw = ({ boxes = [], strokes = [] }) => {
    const on = new Set();
    for (const [i0, i1, j0, j1] of boxes) for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) on.add(at(i, j));
    for (const [i0, j0, i1, j1, thick] of strokes) {
      const steps = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0));
      for (let s = 0; s <= steps; s += 1) {
        const i = Math.round(i0 + ((i1 - i0) * s) / steps), j = Math.round(j0 + ((j1 - j0) * s) / steps);
        for (let d = 0; d < thick; d += 1) on.add(at(i, j - d));
      }
    }
    return [...on];
  };
  // A tail that runs down and left from a head: every shape starts with these.
  const TAIL = [40, 280, 95, 225, 18];
  const HEAD = [90, 150, 180, 230];

  it("finds the thin neck between the hanging part and a wide part above it, and names the ink before it", () => {
    const neck = hangingNeck(draw({ strokes: [TAIL], boxes: [HEAD, [140, 148, 162, 179], [100, 260, 90, 161]] }), COLS, ROWS, RES);
    expect(neck).not.toBeNull();
    const before = new Set(neck.before);
    expect(before.has(at(120, 200))).toBe(true); // the head
    expect(before.has(at(60, 255))).toBe(true); // the tail
    expect(before.has(at(200, 120))).toBe(false); // the part above
    expect(neck.row).toBeGreaterThanOrEqual(160);
    expect(neck.row).toBeLessThanOrEqual(185);
  });

  it("finds none where the last letter joins by an ordinary stroke along the line", () => {
    expect(hangingNeck(draw({ strokes: [TAIL], boxes: [HEAD, [150, 290, 195, 215]] }), COLS, ROWS, RES)).toBeNull();
  });

  it("finds none where the thin place leads to ink beside the head, which a line from top to bottom can part", () => {
    expect(hangingNeck(draw({ strokes: [TAIL], boxes: [HEAD, [151, 168, 200, 207], [169, 280, 150, 260]] }), COLS, ROWS, RES)).toBeNull();
  });

  it("finds none where a thin stroke after the head never widens again", () => {
    expect(hangingNeck(draw({ strokes: [TAIL], boxes: [HEAD, [140, 148, 60, 179]] }), COLS, ROWS, RES)).toBeNull();
  });

  it("finds none where the thin place is far along the ink from the head", () => {
    // The same neck, but at the far end of a long stroke along the line: that
    // is some other letter's thin place, not where the hanging letter joins.
    const px = draw({ strokes: [TAIL], boxes: [HEAD, [150, 290, 196, 213], [282, 290, 178, 195], [200, 295, 90, 177]] });
    expect(hangingNeck(px, COLS, ROWS, RES)).toBeNull();
  });

  it("finds none in one blob of ink", () => {
    expect(hangingNeck(draw({ boxes: [[100, 200, 100, 200]] }), COLS, ROWS, RES)).toBeNull();
  });
});

// A first letter can be drawn as a hook above the next letter's long low head, so
// the two share their columns. Made-up strokes; no letters.
describe("hookAbove", () => {
  const COLS = 300, ROWS = 300, RES = 12;
  const at = (i, j) => j * COLS + i;
  const draw = (strokes) => {
    const on = new Set();
    for (const [i0, j0, i1, j1, thick = 14] of strokes) {
      const steps = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0));
      for (let s = 0; s <= steps; s += 1) for (let d = 0; d < thick; d += 1) on.add(at(Math.round(i0 + ((i1 - i0) * s) / steps), Math.round(j0 + ((j1 - j0) * s) / steps) + d));
    }
    return [...on];
  };
  // The hook from top right down to the corner, the head back to the right, and the line of writing under it.
  const HOOK = [220, 80, 90, 150], HEAD = [90, 152, 260, 180], LINE = [260, 182, 40, 230];

  it("takes the hook off where it meets the head, and leaves the head and the line whole", () => {
    const px = draw([HOOK, HEAD, LINE]);
    const found = hookAbove(px, COLS, ROWS, RES);
    const hook = new Set(found.hook);
    expect(hook.has(at(210, 90))).toBe(true);
    expect(hook.has(at(150, 125))).toBe(true);
    expect(hook.has(at(240, 185))).toBe(false); // the head
    expect(hook.has(at(60, 232))).toBe(false); // the line
    expect(found.hook.every((q) => px.includes(q))).toBe(true);
  });

  it("is not misled by the wedge between the head and the line, which opens on the left", () => {
    // The head and the line reach further right than the hook does.
    expect(hookAbove(draw([HEAD, LINE]), COLS, ROWS, RES)).toBeNull();
  });

  it("takes no small piece for a hook: it is the end of the next letter's head (21:90 word 6)", () => {
    // Half the ink of the smallest real hook seen.
    expect(hookAbove(draw([[160, 118, 90, 150], HEAD, LINE]), COLS, ROWS, RES)).toBeNull();
  });

  it("takes no round letter further along for a hook: the hook stands over the part's start (2:162 word 4)", () => {
    expect(hookAbove(draw([[100, 80, 30, 150, 18], [30, 152, 150, 180], [295, 182, 20, 182]]), COLS, ROWS, RES)).toBeNull();
  });

  it("takes no run of letters for a hook (4:13 word 15)", () => {
    expect(hookAbove(draw([[220, 80, 90, 110, 44], HEAD, [260, 182, 40, 230, 30]]), COLS, ROWS, RES)).toBeNull();
  });

  it("finds none where the letters sit side by side on the line", () => {
    expect(hookAbove(draw([[280, 200, 20, 200], [230, 150, 230, 200], [120, 150, 120, 200]]), COLS, ROWS, RES)).toBeNull();
  });

  it("finds none in a closed loop, where the wedge has no open side", () => {
    expect(hookAbove(draw([[80, 100, 220, 100], [80, 100, 80, 200, 14], [220, 100, 220, 200, 14], [80, 200, 220, 200]]), COLS, ROWS, RES)).toBeNull();
  });
});

describe("cutPage", () => {
  it("refuses a dot rule it does not know", () => {
    expect(() => cutPage(7, { dots: "pinned" })).toThrow(/no dot rule/);
  });

  it("refuses a rule for a hanging last letter that it does not know", () => {
    expect(() => cutPage(7, { hung: "split" })).toThrow(/no rule "split" for a hanging last letter/);
  });
});

// One real page, when the print's pages are in the local cache (they are on
// the laptop the checks run on). Names words by verse and word number only.
describe.skipIf(!existsSync(cachedPagePath(7)))("the line rule on trial, on page 7", () => {
  it("still cuts the three words whose stacked letter joins above the line", () => {
    // Looking for every join on the line of text left these three with a
    // letter of no ink, and so left them whole. Such a run now goes back to
    // its own busiest row.
    const status = new Map(cutPage(7, { spelling: "print", line: "text" }).results.map((r) => [r.tag, r.status]));
    expect(["2:40#9", "2:43#10", "2:47#11"].map((tag) => status.get(tag))).toEqual(["cut", "cut", "cut"]);
  }, 120_000);
});

// The ending kaf then meem, on the same page. With the kaf's arm rising, the
// meem hangs from the kaf's foot; a cut by lines alone gives the meem's
// region the kaf too. Judged by eye first: five words wrong, one (the long flat kaf) right.
describe.skipIf(!existsSync(cachedPagePath(7)))("a meem hanging from a kaf, on page 7", () => {
  const RES = 12;
  /** Square page units of the word's letter ink that each letter holds. */
  const inkOf = (r) => {
    const ink = new Array(r.n).fill(0);
    for (const p of r.pieces) if (p.kind === "body") for (const q of p.px) ink[r.letterOf[q]] += 1;
    return ink.map((c) => c / RES / RES);
  };

  it("gives the last letter only the hanging ink, and leaves the flat form as it is", () => {
    const today = new Map(cutPage(7, { spelling: "print" }).results.map((r) => [r.tag, r]));
    const mended = new Map(cutPage(7, { spelling: "print", hung: "neck" }).results.map((r) => [r.tag, r]));
    for (const tag of ["2:40#7", "2:41#7", "2:44#7", "2:47#7", "2:47#10"]) {
      const r = mended.get(tag);
      expect(r.status, tag).toBe("cut");
      // A final meem with its tail is 20 to 30 square units here; with the kaf it was over 50.
      expect(inkOf(today.get(tag)).at(-1), tag).toBeGreaterThan(50);
      expect(inkOf(r).at(-1), tag).toBeGreaterThan(12);
      expect(inkOf(r).at(-1), tag).toBeLessThan(45);
      expect(r.hung, tag).toBe(1);
    }
    const flat = "2:38#7";
    expect(mended.get(flat).hung, flat).toBe(0);
    expect([...mended.get(flat).letterOf]).toEqual([...today.get(flat).letterOf]);

    // The letter file that ships is cut this way (owner, 2027-01-01).
    const assets = new URL("../../../../apps/web/public/assets/", import.meta.url);
    const shard = (kind) => JSON.parse(readFileSync(new URL(`${kind}/hafs-kfqc/7.json`, assets), "utf8")).words;
    const [words, shipped] = [shard("words"), shard("letters")];
    for (const tag of ["2:40#7", "2:41#7", "2:44#7", "2:47#7", "2:47#10"]) {
      const r = mended.get(tag);
      const box = words[r.key].boxes[r.print - words[r.key].from];
      expect(shipped[r.key][r.print], tag).toEqual(encodeLines(dividers(r, RES).lines, box));
    }
  }, 240_000);
});

describe.skipIf(!existsSync(cachedPagePath(8)))("a neck that is not a hanging meem, on page 8", () => {
  it("counts the neck it found and leaves the word's cut as it is", () => {
    const today = new Map(cutPage(8, { spelling: "print" }).results.map((r) => [r.tag, r]));
    const mended = new Map(cutPage(8, { spelling: "print", hung: "neck" }).results.map((r) => [r.tag, r]));
    // This word has a thin place high above the line; the ink before it is not a meem.
    const tag = "2:54#10";
    expect(mended.get(tag).hung, tag).toBe(0);
    expect(mended.get(tag).hungLeft, tag).toBe(1);
    expect([...mended.get(tag).letterOf]).toEqual([...today.get(tag).letterOf]);
  }, 240_000);
});

// A kaf carries no dots, so a dot past the neck belongs to a letter before it.
describe("kafReach", () => {
  const ink = { i0: 0, i1: 200 }, RES = 12;
  const dot = (cx) => ({ cx });

  it("stops the kaf at the leftmost dot past the neck", () => {
    expect(kafReach([dot(150), dot(110)], ["n", "k"], 40, ink, RES)).toBe(110);
  });

  it("does not count a dot of the line above, which stands over the kaf's arm and not past the neck", () => {
    expect(kafReach([dot(20), dot(110)], ["n", "k"], 40, ink, RES)).toBe(110);
    expect(kafReach([dot(20)], ["n", "k"], 40, ink, RES)).toBe(Infinity);
  });

  it("sets no limit where no letter before the kaf carries a dot, or the dot is another body's", () => {
    expect(kafReach([dot(110)], ["E", "l", "k"], 40, ink, RES)).toBe(Infinity);
    expect(kafReach([dot(230)], ["n", "k"], 40, ink, RES)).toBe(Infinity);
  });

  it("sets no limit that would leave the kaf no room", () => {
    expect(kafReach([dot(44)], ["n", "k"], 40, ink, RES)).toBe(Infinity);
  });
});

describe.skipIf(!existsSync(cachedPagePath(7)))("a dot on the kaf, on page 7", () => {
  it("goes back to its letter, and no other word moves", () => {
    const cut = (hung) => new Map(cutPage(7, { spelling: "print", hung }).results.map((r) => [r.tag, r]));
    const [today, dotted] = [cut("neck"), cut("neck-dots")];
    const onKaf = (r) => r.pieces.filter((p) => p.kind === "dot" && r.letterOf[p.px[0]] === r.n - 2).length;
    expect(onKaf(today.get("2:47#10"))).toBe(1);
    expect(onKaf(dotted.get("2:47#10"))).toBe(0);
    const moved = [...today].filter(([tag, r]) => r.status === "cut" && Buffer.compare(Buffer.from(r.letterOf.buffer), Buffer.from(dotted.get(tag).letterOf.buffer)) !== 0).map(([tag]) => tag);
    expect(moved).toEqual(["2:47#10"]);
  }, 120_000);
});

describe("ridgesOf", () => {
  const RES = 12, rows = 120;
  /** A stroke ten pixels thick whose top edge stands `h(i)` above the line, as pixels of a 200-wide grid. */
  const stroke = (h, cols = 200) => {
    const px = [];
    for (let i = 0; i < cols; i += 1) for (let j = 0; j < 10 + Math.round(h(i)); j += 1) px.push((100 - j) * cols + i);
    return px;
  };
  const bump = (at, tall, half = 12) => (i) => Math.max(0, tall * (1 - Math.abs(i - at) / half));

  it("finds the column of each small ridge, left to right", () => {
    const two = (i) => bump(60, 20)(i) + bump(140, 20)(i);
    expect(ridgesOf(stroke(two), 200, rows, RES)).toEqual([60, 140]);
  });

  it("finds none in a flat stroke, in a ripple, or in an edge that only rises", () => {
    expect(ridgesOf(stroke(() => 0), 200, rows, RES)).toEqual([]);
    expect(ridgesOf(stroke(bump(100, 4)), 200, rows, RES)).toEqual([]);
    expect(ridgesOf(stroke((i) => i / 4), 200, rows, RES)).toEqual([]);
  });
});

describe("evenAtRidge", () => {
  // Cuts run right to left; the last parts the kaf from the letter before it.
  it("reaches as far on one side of the ridge as on the other, by the shorter side", () => {
    expect(evenAtRidge([150, 80], [100], ["E", "n", "k"], 12)).toEqual([120, 80]);
    expect(evenAtRidge([125, 60], [100], ["E", "n", "k"], 12)).toEqual([125, 75]);
  });

  it("stops halfway to the next ridge, which is the next letter's", () => {
    expect(evenAtRidge([180, 50], [100, 140], ["E", "n", "k"], 12)).toEqual([120, 80]);
  });

  it("brings the ridge back to its letter when the cut left it to the one before", () => {
    expect(evenAtRidge([90, 70], [100], ["E", "n", "k"], 12)).toEqual([130, 70]);
  });

  it("gives the ridge room on both sides when the cut stood on its tip", () => {
    expect(evenAtRidge([150, 98], [100], ["E", "n", "k"], 12)).toEqual([118, 82]);
    // Not past halfway to the next ridge.
    expect(evenAtRidge([150, 98], [100, 130], ["E", "n", "k"], 12)).toEqual([115, 85]);
  });

  it("moves no other cut, and nothing past one", () => {
    expect(evenAtRidge([200, 150, 80], [100], ["E", "l", "n", "k"], 12)).toEqual([200, 120, 80]);
    expect(evenAtRidge([110, 90, 70], [100], ["E", "l", "n", "k"], 12)).toEqual([110, 90, 70]);
  });

  it("leaves a letter that is no ridge, one with no ridge, and the first of its run", () => {
    expect(evenAtRidge([150, 80], [100], ["E", "l", "k"], 12)).toEqual([150, 80]);
    expect(evenAtRidge([150, 80], [], ["E", "n", "k"], 12)).toEqual([150, 80]);
    expect(evenAtRidge([80], [100], ["n", "k"], 12)).toEqual([80]);
  });
});

// The noon of 27:18 word 12 hangs between two kafs: its ridge was coloured with the first one.
describe.skipIf(!existsSync(cachedPagePath(378)))("a small ridge between two kafs, on page 378", () => {
  it("is its own letter's, with its dot, and the kaf before it keeps its arm whole", () => {
    const r = cutPage(378, { spelling: "print", hung: "neck-ridge" }).results.find((w) => w.tag === "27:18#12");
    const NOON = 3, FIRST_KAF = 2, LAST_KAF = 4;
    const columns = new Map();
    const dotted = new Set(r.pieces.filter((p) => p.kind === "dot").flatMap((p) => [...p.px]));
    r.letterOf.forEach((l, q) => {
      if (l < 0 || dotted.has(q)) return;
      const at = columns.get(l) ?? [Infinity, -1, 0], i = q % r.cols;
      columns.set(l, [Math.min(at[0], i), Math.max(at[1], i), Math.max(at[2], r.rows - Math.floor(q / r.cols))]);
    });
    // The noon is a low, narrow piece; the kaf's arm stands far over it.
    expect(columns.get(NOON)[2]).toBeLessThan(columns.get(FIRST_KAF)[2] / 2);
    expect(columns.get(NOON)[1] - columns.get(NOON)[0]).toBeLessThan(6 * 12);
    const dots = r.pieces.filter((p) => p.kind === "dot").map((p) => r.letterOf[p.px[0]]);
    expect(dots).toContain(NOON);
    expect(dots).not.toContain(LAST_KAF);
  }, 120_000);
});

// Page 556's 64:9 word 2: no line gives its first letter any ink, so it ships whole.
// With its dots dealt by the spelling, those dots alone once passed for a letter.
describe.skipIf(!existsSync(cachedPagePath(556)))("a letter that holds only its dots, on page 556", () => {
  it("still leaves the word whole when a ridge rule deals the dots", () => {
    const status = (hung) => cutPage(556, { spelling: "print", hung }).results.find((w) => w.tag === "64:9#2").status;
    expect(status("neck")).toBe("thin");
    expect(status("neck-ridge")).toBe("thin");
  }, 120_000);
});

describe("holeColumns", () => {
  it("names the columns with white shut in by ink, and not those of an open bowl", () => {
    const ring = bodyOf(20, [[2, 3, 7], [3, 3, 3], [3, 7, 7], [4, 3, 7]]);
    const bowl = bodyOf(20, [[3, 12, 12], [3, 16, 16], [4, 12, 16]]);
    const hole = holeColumns([...ring.px, ...bowl.px], 20, 8);
    expect([...hole].flatMap((v, i) => (v ? [i] : []))).toEqual([4, 5, 6]);
  });
});

// Cuts run right to left, as columns; the ink here reaches from 0 to 300.
describe("ownRidge", () => {
  const own = (cuts, ridges, letters, hole) => ownRidge(cuts, ridges, letters, 12, 0, 300, hole);

  it("moves the line past a ridge the letter before holds and does not need", () => {
    expect(own([150, 80], [160], ["l", "n", "A"])).toEqual([178, 80]);
  });
  it("moves the line past a ridge the letter after holds and does not need", () => {
    expect(own([150, 80], [70], ["l", "n", "A"])).toEqual([150, 52]);
  });
  it("leaves a letter that has its ridge, and one whose nearest ridge is far off", () => {
    expect(own([150, 80], [100, 160], ["l", "n", "A"])).toEqual([150, 80]);
    expect(own([150, 80], [200], ["l", "n", "A"])).toEqual([150, 80]);
  });
  it("takes no ridge a neighbour needs for itself", () => {
    expect(own([150, 80], [160], ["b", "n", "A"])).toEqual([150, 80]);
    expect(own([150, 80], [70], ["l", "n", "m"])).toEqual([150, 80]);
    expect(own([150, 80], [160, 200], ["b", "n", "A"])).toEqual([178, 80]);
    expect(own([150, 80], [70], ["A", "y", "l"])).toEqual([150, 80]);
  });
  it("takes no ridge that stands over a closed hole", () => {
    const hole = new Uint8Array(301); hole[162] = 1;
    expect(own([150, 80], [160], ["l", "n", "A"], hole)).toEqual([150, 80]);
  });
  it("leaves the first and the last letter of a run alone", () => {
    expect(own([150], [160], ["l", "n"])).toEqual([150]);
    expect(own([150], [140], ["n", "A"])).toEqual([150]);
  });
});

/** How many small ridges each letter of a cut word holds. */
function ridgesHeld(r) {
  const dotted = new Set(r.pieces.filter((p) => p.kind === "dot").flatMap((p) => [...p.px]));
  const body = []; r.letterOf.forEach((l, q) => { if (l >= 0 && !dotted.has(q)) body.push(q); });
  const held = Array(r.n).fill(0), ridges = new Set(ridgesOf(body, r.cols, r.rows, 12));
  for (const c of ridges) { let low = -1; for (const q of body) if (q % r.cols === c && q > low) low = q; held[r.letterOf[low]] += 1; }
  return held;
}

// 3:102 word 13: its third letter was a flat stroke, its ridge and both dots the meem's.
describe("evenSides", () => {
  // Cuts run right to left over ink from column 0 to 200, ten pixels a unit.
  const even = (cuts, ridges, letters, by = 1) => evenSides(cuts, ridges, [...letters], 10, 0, 200, by);
  it("brings a middle letter's longer side in to match its shorter one", () => {
    expect(even([140, 60], [80], "mnm")).toEqual([100, 60]);
  });
  it("gives a letter cut close to its ridge its least side", () => {
    expect(even([140, 75], [80], "mnm")).toEqual([95, 65]);
  });
  it("goes halfway between two ridge letters, and part of the way when asked", () => {
    expect(even([160, 90, 40], [120, 60], "mnbm")[1]).toBe(90);
    expect(even([160, 110, 40], [120, 60], "mnbm")[1]).toBe(90);
    expect(even([140, 60], [80], "mnm", 0.5)).toEqual([120, 60]);
  });
  it("leaves the first, the last, other letters, and letters with no ridge or two", () => {
    for (const [r, l] of [[[80], "mmm"], [[], "mnm"], [[80, 100], "mnm"]]) expect(even([140, 60], r, l)).toEqual([140, 60]);
    expect(even([100], [150], "nm")).toEqual([100]);
    expect(even([140, 60], [80], "mnm", 0)).toEqual([140, 60]);
  });
});

describe.skipIf(!existsSync(cachedPagePath(63)))("a middle letter's own ridge, on page 63", () => {
  const at = (hung) => cutPage(63, { spelling: "print", hung }).results.find((w) => w.tag === "3:102#13");
  it("goes to the letter, with its dots, under the rule for every ridge", () => {
    const today = at("neck"), mended = at("ridges");
    expect(ridgesHeld(today)[2]).toBe(0);
    expect(ridgesHeld(mended)[2]).toBe(1);
    const dots = mended.pieces.filter((p) => p.kind === "dot").map((p) => mended.letterOf[p.px[0]]);
    // Its two dots touch, so they are one piece of ink.
    expect(dots.filter((l) => l === 2)).toHaveLength(1);
  }, 120_000);
});

// 88:12 word 1: its first letter's one dot sits near the line that moves, its second's two dots below.
describe.skipIf(!existsSync(cachedPagePath(592)))("the dots of a word whose line moved, on page 592", () => {
  it("stay with the letters that are spelled with them", () => {
    const r = cutPage(592, { spelling: "print", hung: "ridges" }).results.find((w) => w.tag === "88:12#1");
    const dots = r.pieces.filter((p) => p.kind === "dot").map((p) => r.letterOf[p.px[0]]).sort();
    expect([...new Set(dots)]).toEqual([0, 1]);
  }, 120_000);
});

// 2:50 word 6, the word the owner sent: its third letter is a hook above the fourth's head.
describe.skipIf(!existsSync(cachedPagePath(8)))("a letter drawn above the next one, on page 8", () => {
  it("holds its own ink and dot with the rule on, and each letter after it its own; the shipped rule stays as it was", () => {
    const keep = {}, only = new Set(["2:50#6"]);
    const [today] = cutPage(8, { spelling: "print", hung: "neck", keep, only }).results;
    const [r] = cutPage(8, { spelling: "print", hung: "ridges", tune: { kaf: 1 }, hooks: true, keep, only }).results;
    expect(today.hooked).toBeUndefined();
    expect([r.status, r.hooked]).toEqual(["cut", 1]);
    const dots = (w) => w.pieces.filter((p) => p.kind === "dot").sort((a, b) => b.cx - a.cx).map((p) => w.letterOf[p.px[0]]);
    expect(dots(r)).toEqual([0, 2, 3, 4, 5]);
    // The hook lies above the next letter's head, over the same columns.
    const rows = (l) => r.pieces.filter((p) => p.kind === "body").flatMap((p) => [...p.px]).filter((q) => r.letterOf[q] === l).map((q) => Math.floor(q / r.cols));
    const mid = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    expect(mid(rows(2))).toBeLessThan(mid(rows(3)) - 24);
    expect(dividers(r, 12).lines).toHaveLength(7);
    expect(dividers(r, 12).overlap).toBeLessThan(12);
  }, 120_000);

  it("leaves the next letter its whole head, also where the line after it would rather sit in its foot (2:49 word 3)", () => {
    for (const hung of ["neck", "ridges"]) {
      const [r] = cutPage(8, { spelling: "print", hung, hooks: true, only: new Set(["2:49#3"]) }).results;
      expect([r.status, r.hooked]).toEqual(["cut", 1]);
      const body = r.pieces.filter((p) => p.kind === "body").flatMap((p) => [...p.px]);
      const leftEnd = (l) => Math.min(...body.filter((q) => r.letterOf[q] === l).map((q) => q % r.cols));
      // The hook's left end is the corner; the head it stands on goes past it.
      expect(leftEnd(1), hung).toBeLessThanOrEqual(leftEnd(0) + 2);
    }
  }, 120_000);

  it.skipIf(!existsSync(cachedPagePath(343)))("leaves the letter after it no sliver of that head (23:19 word 6)", () => {
    const [r] = cutPage(343, { spelling: "print", hung: "neck", hooks: true, only: new Set(["23:19#6"]) }).results;
    const body = r.pieces.filter((p) => p.kind === "body").flatMap((p) => [...p.px]);
    const leftEnd = (l) => Math.min(...body.filter((q) => r.letterOf[q] === l).map((q) => q % r.cols));
    expect(leftEnd(0) - leftEnd(1)).toBeGreaterThan(1.5 * 12);
  }, 120_000);
});

describe("flatKaf", () => {
  const RES = 12, cols = 400, rows = 120;
  /** Two strokes, 20 rows of white apart, over columns `a` to `b`. */
  const strokes = (a, b) => [30, 31, 32, 53, 54, 55].map((row) => [row, a, b]);

  it("finds the two long strokes, and the middle row of the lower one at each end", () => {
    const { px } = bodyOf(cols, [...strokes(100, 250), [54, 20, 99], [40, 251, 260]]);
    expect(flatKaf(px, cols, rows, RES)).toEqual({ from: 100, to: 250, low: [54, 54] });
  });

  it("follows them under the arm where it folds back, a third stroke, and a fourth at its slanted end", () => {
    const { px } = bodyOf(cols, [...strokes(100, 250), [10, 90, 140], [14, 138, 142]]);
    expect(flatKaf(px, cols, rows, RES)).toMatchObject({ from: 100, to: 250 });
  });

  it("finds none where two strokes run together for less than eight units", () => {
    expect(flatKaf(bodyOf(cols, strokes(100, 190)).px, cols, rows, RES)).toBeNull();
  });
});

// Found 2027-01-02: on every tenth page, a line ran through about one flat kaf in three.
const kafPages = [54, 124, 134, 184, 227, 244, 248, 470, 484];
describe.skipIf(!kafPages.every((p) => existsSync(cachedPagePath(p))))("a flat kaf kept whole", () => {
  const RES = 12;
  const cut = (page, tag, o = {}) => cutPage(page, { spelling: "print", hung: "neck", only: new Set([tag]), ...o }).results[0];
  /** How the ink of the part that holds the kaf is shared out over its two long strokes: letter to share. */
  const shares = (r) => {
    const kaf = r.letters.indexOf("k"), own = new Map();
    const body = r.pieces.find((p) => p.kind === "body" && [...p.px].some((q) => r.letterOf[q] === kaf));
    const flat = flatKaf(body.px, r.cols, r.rows, RES);
    const px = [...body.px].filter((q) => q % r.cols >= flat.from && q % r.cols <= flat.to);
    for (const q of px) own.set(r.letterOf[q], (own.get(r.letterOf[q]) ?? 0) + 1 / px.length);
    return { kaf: own.get(kaf) ?? 0, kafAt: kaf };
  };
  const inkOf = (r, l) => r.pieces.filter((p) => p.kind === "body").flatMap((p) => [...p.px]).filter((q) => r.letterOf[q] === l).length / RES / RES;

  it.each([
    ["the first letter, before two small ones (12:78 word 8)", 244, "12:78#8"],
    ["between a lam and a meem (3:31 word 11)", 54, "3:31#11"],
    ["after an upright, where the arm folds back (6:54 word 19)", 134, "6:54#19"],
  ])("gives both strokes to the kaf: %s", (_, page, tag) => {
    expect(shares(cut(page, tag)).kaf).toBeLessThan(0.8);
    expect(shares(cut(page, tag, { kafs: true })).kaf).toBeGreaterThan(0.97);
  }, 120_000);

  it("does so under the wider ridge rule too (3:31 word 11)", () => {
    expect(shares(cut(54, "3:31#11", { hung: "ridges", kafs: true })).kaf).toBeGreaterThan(0.97);
  }, 120_000);

  // The line stood right until the step that gives each small letter its ridge moved it into the kaf.
  it("is not cut again by the ridge rule's own moves (8:60 word 36)", () => {
    const o = { hung: "ridges", tune: { kaf: 1 }, hooks: true };
    expect(shares(cut(184, "8:60#36", { ...o, kafs: true })).kaf).toBeGreaterThan(0.97);
  }, 120_000);

  it("leaves the small letter after the kaf its ridge (12:78 word 8)", () => {
    const r = cut(244, "12:78#8", { kafs: true });
    for (const l of [1, 2]) expect(inkOf(r, l)).toBeGreaterThan(3);
  }, 120_000);

  it("does not hand the kaf the lam before it (5:100 word 17)", () => {
    const r = cut(124, "5:100#17", { kafs: true }), lam = r.letters.lastIndexOf("l");
    expect(r.letters[lam + 1]).toBe("k");
    expect(inkOf(r, lam)).toBeGreaterThan(20);
  }, 120_000);

  // The kaf's foot slopes below the writing line, where the cut did not reach: the line stood right and parted nothing.
  it.each([["a ra (12:104 word 11)", 248, "12:104#11", 2], ["a last yeh (11:53 word 9)", 227, "11:53#9", 5]])("parts the kaf from %s below the writing line", (_, page, tag, next) => {
    const r = cut(page, tag, { kafs: true });
    expect(r.status).toBe("cut");
    expect(r.letters[next - 1]).toBe("k");
    expect(inkOf(r, next)).toBeGreaterThan(8);
  }, 120_000);

  it("gives the kaf the top of its bend, not the lam before it (40:29 word 2)", () => {
    expect(shares(cut(470, "40:29#2", { kafs: true })).kaf).toBeGreaterThan(0.9);
  }, 120_000);

  it("leaves a word with no line through its kaf exactly as it was (42:15 word 21)", () => {
    expect([...cut(484, "42:15#21", { kafs: true }).letterOf]).toEqual([...cut(484, "42:15#21").letterOf]);
  }, 120_000);
});
