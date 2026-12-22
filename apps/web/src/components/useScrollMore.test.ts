import { describe, expect, it } from "vitest";
import { moreSide } from "./useScrollMore";

describe("which side of a scrolling row has more to show", () => {
  it("says nothing for a row that fits, give or take a pixel of rounding", () => {
    expect(moreSide({ scrollWidth: 600, clientWidth: 600, scrollLeft: 0, rtl: true })).toBeNull();
    expect(moreSide({ scrollWidth: 601, clientWidth: 600, scrollLeft: 0, rtl: false })).toBeNull();
  });

  it("a left-to-right row at rest hides its right end, and its left end once scrolled all the way", () => {
    expect(moreSide({ scrollWidth: 943, clientWidth: 616, scrollLeft: 0, rtl: false })).toBe("right");
    expect(moreSide({ scrollWidth: 943, clientWidth: 616, scrollLeft: 160, rtl: false })).toBe("both");
    expect(moreSide({ scrollWidth: 943, clientWidth: 616, scrollLeft: 327, rtl: false })).toBe("left");
  });

  it("a right-to-left row is the mirror: it counts down from zero", () => {
    expect(moreSide({ scrollWidth: 695, clientWidth: 616, scrollLeft: 0, rtl: true })).toBe("left");
    expect(moreSide({ scrollWidth: 695, clientWidth: 616, scrollLeft: -40, rtl: true })).toBe("both");
    expect(moreSide({ scrollWidth: 695, clientWidth: 616, scrollLeft: -79, rtl: true })).toBe("right");
  });
});
