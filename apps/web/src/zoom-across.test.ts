import { afterEach, describe, expect, it } from "vitest";
import { ZOOM_ACROSS_KEY, bookShift, growFromX, rememberZoomAcross, savedZoomAcross } from "./zoom-across";

describe("where across the page the zoom buttons grow it from", () => {
  afterEach(() => localStorage.clear());

  it("keeps the line starts in sight when nobody chose, and keeps the choice made", () => {
    expect(savedZoomAcross()).toBe("starts");
    rememberZoomAcross("fold");
    expect(localStorage.getItem(ZOOM_ACROSS_KEY)).toBe("fold");
    expect(savedZoomAcross()).toBe("fold");
  });

  it("a value it does not know falls back to the line starts", () => {
    localStorage.setItem(ZOOM_ACROSS_KEY, "nonsense");
    expect(savedZoomAcross()).toBe("starts");
  });

  it("a page on its own grows from its right edge, or set to the fold, its middle", () => {
    const box = { left: 100, right: 400 };
    expect(growFromX("starts", box)).toBe(400);
    expect(growFromX("fold", box)).toBe(250);
  });

  it("the open book slides only as far as the right-hand page runs past the screen", () => {
    expect(bookShift("starts", 1239, 1194)).toBe(45);
    // Still on the screen: no slide.
    expect(bookShift("starts", 918, 1194)).toBe(0);
    // Set to grow from the fold: the page runs past, as it always did.
    expect(bookShift("fold", 1239, 1194)).toBe(0);
  });

  it("with a card over the left-hand page, the book slides no further than the lines have room for", () => {
    // Slid by 45 the lines would end 25 under the card; slid by 20 they clear
    // it, and still start on the screen.
    const beside = { card: 680, lines: { left: 700, right: 1210 }, screen: 1200 };
    expect(bookShift("starts", 1239, 1194, beside)).toBe(20);
    // Lines too long for the room: the line starts stay on the screen.
    expect(bookShift("starts", 1239, 1194, { ...beside, lines: { left: 660, right: 1230 } })).toBe(45);
    // A card that is nowhere near changes nothing.
    expect(bookShift("starts", 1239, 1194, { ...beside, card: 300 })).toBe(45);
    expect(bookShift("fold", 1239, 1194, beside)).toBe(0);
  });
});
