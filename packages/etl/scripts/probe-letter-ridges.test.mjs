import { describe, expect, it } from "vitest";
import { parseTune, without } from "./probe-letter-ridges.mjs";

/** Three joined letters on a flat line, 180 columns, with one ridge at column 90; made up. */
function word(lines) {
  const cols = 180, rows = 60, letterOf = new Int32Array(cols * rows).fill(-1);
  for (let i = 0; i < cols; i += 1) {
    const up = Math.max(0, 20 - Math.abs(i - 90));
    for (let j = 40 - up; j < 50; j += 1) letterOf[j * cols + i] = lines.filter((c) => i < c).length;
  }
  return { tag: "1:1#1", cols, rows, letterOf, letters: ["m", "n", "m"], pieces: [] };
}

describe("without", () => {
  it("passes a middle letter that holds the ridge and names one that does not", () => {
    expect(without(word([120, 60]))).toEqual({ letters: 1, bad: [] });
    expect(without(word([80, 40]))).toEqual({ letters: 1, bad: ["1:1#1/2"] });
  });
});
describe("parseTune", () => {
  it("reads settings and refuses one the cutter does not have", () => {
    expect(parseTune("kaf=1,even=0.5")).toEqual({ kaf: 1, even: 0.5 });
    expect(() => parseTune("wide=1")).toThrow(/must be one of/);
  });
});
