import { afterEach, expect, it } from "vitest";
import { LOOKALIKE_PLACE_KEY, deskHolds, placeCard, rememberLookalikePlace, savedLookalikePlace } from "./lookalike-place";

afterEach(() => localStorage.removeItem(LOOKALIKE_PLACE_KEY));

it("keeps the place this device chose, and the buttons for anything else", () => {
  expect(savedLookalikePlace()).toBe("buttons");
  rememberLookalikePlace("card");
  expect(savedLookalikePlace()).toBe("card");
  localStorage.setItem(LOOKALIKE_PLACE_KEY, "nonsense");
  expect(savedLookalikePlace()).toBe("buttons");
});

const card = { width: 300, height: 260 };
const view = { width: 1600, top: 100, bottom: 800 };
const page = { left: 800, right: 1150, top: 110, bottom: 790 };
const verse = { left: 820, right: 1130, top: 300, bottom: 360 };

it("asks the desk to hold the whole card", () => {
  expect(deskHolds(page, "right", 320, 1600)).toBe(true);
  expect(deskHolds(page, "right", 320, 1489)).toBe(false);
  expect(deskHolds(page, "left", 320, 1600)).toBe(true);
  expect(deskHolds({ ...page, left: 339 }, "left", 320, 1600)).toBe(false);
});

it("stands on the desk level with the verse", () => {
  expect(placeCard("desk", verse, page, "right", card, view)).toEqual({ left: 1162, top: 300 });
  expect(placeCard("desk", verse, page, "left", card, view)).toEqual({ left: 488, top: 300 });
});

it("stays whole in the window for a verse at the page's foot", () => {
  expect(placeCard("desk", { ...verse, top: 740, bottom: 780 }, page, "right", card, view)?.top).toBe(532);
});

it("on the page it stands under the verse, then over it, never on it", () => {
  expect(placeCard("page", verse, page, "right", card, view)).toEqual({ left: 838, top: 372 });
  expect(placeCard("page", { ...verse, top: 700, bottom: 760 }, page, "right", card, view)?.top).toBe(428);
  expect(placeCard("page", { ...verse, top: 150, bottom: 700 }, page, "right", card, view)).toBeNull();
});

it("does not count a place off the window as room, for a verse scrolled out of it", () => {
  const above = { ...verse, top: -300, bottom: -240 };
  const below = { ...verse, top: 1100, bottom: 1160 };
  expect(placeCard("page", above, page, "right", card, view)).toBeNull();
  expect(placeCard("page", below, page, "right", card, view)).toBeNull();
});
