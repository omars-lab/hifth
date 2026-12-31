import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_RING_TARGETS, RING_TARGETS_KEY, rememberRingTargets, ringsOf, savedRingTargets, steppedTarget } from "./day-rings";

describe("a day's three rings", () => {
  afterEach(() => localStorage.clear());

  it("fill toward each target, and stop at full", () => {
    const rings = ringsOf({ verses: 15, reviewed: [7, 8, 9], meaning: 1 }, { reading: 30, review: 2, meaning: 4 }, true);
    expect(rings.map((r) => [r.kind, r.done, r.fill])).toEqual([["reading", 15, 0.5], ["review", 3, 1], ["meaning", 1, 0.25]]);
  });

  it("are empty on a day with nothing on it", () => {
    expect(ringsOf(undefined, DEFAULT_RING_TARGETS, true).map((r) => r.fill)).toEqual([0, 0, 0]);
  });

  it("leave the meaning ring out where the build has no meaning to open", () => {
    expect(ringsOf(undefined, DEFAULT_RING_TARGETS, false).map((r) => r.kind)).toEqual(["reading", "review"]);
  });

  it("keep the targets the reader set, and take the usual one for anything unreadable", () => {
    expect(savedRingTargets()).toEqual(DEFAULT_RING_TARGETS);
    rememberRingTargets({ reading: 45, review: 5, meaning: 1 });
    expect(savedRingTargets()).toEqual({ reading: 45, review: 5, meaning: 1 });
    localStorage.setItem(RING_TARGETS_KEY, '{"reading":0,"review":"many","meaning":4}');
    expect(savedRingTargets()).toEqual({ ...DEFAULT_RING_TARGETS, meaning: 4 });
    localStorage.setItem(RING_TARGETS_KEY, "nonsense");
    expect(savedRingTargets()).toEqual(DEFAULT_RING_TARGETS);
  });

  it("a target steps up and down and never reaches nothing", () => {
    expect(steppedTarget("reading", 30, 1)).toBe(35);
    expect(steppedTarget("reading", 5, -1)).toBe(5);
    expect(steppedTarget("review", 1, -1)).toBe(1);
    expect(steppedTarget("meaning", 50, 1)).toBe(50);
  });
});
