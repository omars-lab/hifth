import { afterEach, describe, expect, it } from "vitest";
import { PAGE_COUNTS, PAGE_COUNT_KEY, rememberPageCount, savedPageCount, showsPageCount } from "./page-count";

describe("the page count under the slider", () => {
  afterEach(() => localStorage.clear());

  // The owner picked "only when pages are missing" on 2026-12-29 (waiting-list
  // row D34): on a whole book the line says the same thing every day.
  it("shows only when pages are missing when nobody chose, and remembers a choice", () => {
    expect(savedPageCount()).toBe("missing");
    expect(PAGE_COUNTS[0]).toBe("missing");
    rememberPageCount("always");
    expect(localStorage.getItem(PAGE_COUNT_KEY)).toBe("always");
    expect(savedPageCount()).toBe("always");
    localStorage.setItem(PAGE_COUNT_KEY, "nonsense");
    expect(savedPageCount()).toBe("missing");
  });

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
