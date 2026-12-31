// The shrink settings the page copy uses, on a made-up outline: a chain of thousands of
// slightly bowed curves in one path, the way one path holds a whole page's letters.
import { readFileSync } from "node:fs";
import { optimize } from "svgo";
import { describe, expect, it } from "vitest";
import { starts } from "./outline-moves.mjs";
import { svgoConfig } from "./page-svgo.mjs";

const pin = JSON.parse(readFileSync(new URL("../../data/pages/quran-svg.pin.json", import.meta.url), "utf8"));

/** 300 shapes, each of twelve long, slightly bowed curves, as a letter's sides are. */
function outline() {
  let d = "";
  for (let k = 0; k < 300; k++) {
    d += k ? `m${(3.137 + (k % 7) * 0.013).toFixed(3)} ${(0.141 * (k % 2 ? 1 : -1)).toFixed(3)}` : "m10 200";
    for (let s = 0; s < 12; s++) {
      const t = ((s + 0.31) / 12) * 2 * Math.PI;
      const [dx, dy] = [4.443 * Math.cos(t), 4.443 * Math.sin(t)];
      const bow = 0.012;
      d += `c${[dx / 3 - bow * dy, dy / 3 + bow * dx, (2 * dx) / 3 - bow * dy, (2 * dy) / 3 + bow * dx, dx, dy].map((v) => v.toFixed(3)).join(" ")}`;
    }
  }
  return d;
}

describe("svgoConfig", () => {
  it("keeps every letter of a long outline where it was drawn", () => {
    const d = outline();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 400"><path d="${d}"/></svg>`;
    const shrunk = optimize(svg, svgoConfig(pin)).data.match(/ d="([^"]*)"/)[1];
    const was = starts(d);
    const is = starts(shrunk);
    expect(is).toHaveLength(was.length);
    const drift = Math.max(...was.map(([x, y], i) => Math.hypot(is[i][0] - x, is[i][1] - y)));
    // One decimal place leaves a point at most about 0.07 off; a little more for the way there.
    expect(drift).toBeLessThan(0.15);
  });

  it("passes the pin's path settings to the path rewriter, and none when the pin has none", () => {
    const svgo = { disabled: ["cleanupIds"], multipass: true, floatPrecision: 1 };
    expect(svgoConfig({ svgo }).plugins[0].params.overrides).toEqual({ cleanupIds: false });
    expect(svgoConfig({ svgo: { ...svgo, paths: { makeArcs: false } } }).plugins[0].params.overrides).toEqual({
      cleanupIds: false,
      convertPathData: { floatPrecision: 1, makeArcs: false },
    });
  });
});
