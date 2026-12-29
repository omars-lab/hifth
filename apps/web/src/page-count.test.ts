import { describe, expect, it } from "vitest";
import { showsPageCount } from "./page-count";

describe("the page count under the slider", () => {
  it("is always shown under today's way", () => {
    expect(showsPageCount("always", 604, 604)).toBe(true);
    expect(showsPageCount("always", 3, 604)).toBe(true);
  });

  it("is shown only when pages are missing under the other way", () => {
    expect(showsPageCount("missing", 604, 604)).toBe(false);
    expect(showsPageCount("missing", 603, 604)).toBe(true);
    expect(showsPageCount("missing", 0, 604)).toBe(true);
  });
});
