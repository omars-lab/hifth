import { afterEach, describe, expect, it } from "vitest";
import { act, render } from "@testing-library/preact";
import { RailGlyph } from "./RailGlyph";
import { LOOKALIKE_SIGNS, LOOKALIKE_SIGN_KEY, rememberLookalikeSign, savedLookalikeSign } from "../lookalike-sign";

// The owner's page comment of 2026-12-28 (lookalike-rows.md, question ⑳):
// "≈" then a small arrow is an odd pair; draw a sign made for it. Three drawn
// signs are offered beside today's, which stays the default until the owner picks.
describe("the look-alike button's sign, as the reader set it", () => {
  afterEach(() => localStorage.clear());

  it("keeps today's ≈ when nobody chose, and remembers a choice", () => {
    expect(savedLookalikeSign()).toBe("today");
    rememberLookalikeSign("lines");
    expect(localStorage.getItem(LOOKALIKE_SIGN_KEY)).toBe("lines");
    expect(savedLookalikeSign()).toBe("lines");
    localStorage.setItem(LOOKALIKE_SIGN_KEY, "nonsense");
    expect(savedLookalikeSign()).toBe("today");
  });

  it("offers today's sign and three drawn ones", () => {
    expect(LOOKALIKE_SIGNS).toEqual(["today", "lines", "rings", "pages"]);
  });

  it("draws ≈ as text by default, with the way kept after it", () => {
    const { container } = render(<RailGlyph glyph="≈↻" />);
    expect(container.querySelector("[data-sign]")?.textContent).toBe("≈");
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector("[data-mark]")?.textContent).toBe("↻");
  });

  it.each(["lines", "rings", "pages"] as const)("draws the %s sign in place of ≈ and keeps the way as the smaller part", (sign) => {
    rememberLookalikeSign(sign);
    const { container } = render(<RailGlyph glyph="≈←" />);
    const drawn = container.querySelector(`svg[data-sign="${sign}"]`);
    expect(drawn).not.toBeNull();
    expect(drawn?.getAttribute("aria-hidden")).toBe("true");
    expect(container.textContent).not.toContain("≈");
    // The book's way by default: an earlier surah's arrow points right.
    expect(container.querySelector("[data-mark]")?.textContent).toBe("→");
  });

  it("changes on screen as soon as the setting changes", () => {
    const { container } = render(<RailGlyph glyph="≈↻" />);
    act(() => rememberLookalikeSign("rings"));
    expect(container.querySelector('svg[data-sign="rings"]')).not.toBeNull();
  });

  it("leaves the roots' one-character sign alone whatever the setting", () => {
    rememberLookalikeSign("pages");
    const { container } = render(<RailGlyph glyph="⬡" />);
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector("[data-sign]")?.textContent).toBe("⬡");
  });
});
