/**
 * Which copy of the pages something was measured on.
 *
 * Mark places and letter lines are measured from the pages' ink. When the pages
 * are copied again and the ink moves, they are wrong until they are measured
 * again, and nothing used to say so: on 2026-12-31 every check passed with the
 * marks up to 3 page units off the new ink. So each records this mark of the
 * pages it was measured on, and gate:pages refuses one that names another copy.
 */
import { createHash } from "node:crypto";
import { HAND_MOVES_FILE } from "./hand-moves.mjs";

export const LETTERS_PIN_FILE = "packages/etl/data/pages/letters.pin.json";
export const MARKS_PIN_FILE = "packages/etl/data/pages/mark-boxes.pin.json";

/** A short mark of one copy of the pages, from the page pin's own hashes. */
export const pagesCopy = (pagePin) =>
  createHash("sha256").update(pagePin.pages.map((p) => `${p.page}:${p.vendored}`).join("\n")).digest("hex").slice(0, 12);

/** What was measured from the ink, and what to run when the pages have changed since. */
export const MEASURED = [
  { what: "the moves of the hand-placed marks", pin: HAND_MOVES_FILE, run: "node packages/etl/scripts/build-hand-mark-moves.mjs --old <commit of the older pages> (before the mark places)" },
  { what: "the mark places", pin: MARKS_PIN_FILE, run: "node packages/etl/scripts/build-hand-mark-moves.mjs --old <commit of the older pages>, then make mark-rows, then pnpm --filter @hifth/etl build:mark-placements" },
  { what: "the letter lines", pin: LETTERS_PIN_FILE, run: "node packages/etl/scripts/build-letters.mjs (after the mark places)" },
];
