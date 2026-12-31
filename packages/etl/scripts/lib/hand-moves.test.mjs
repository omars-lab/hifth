import { describe, expect, it } from "vitest";
import { handMoveKey, handRect, moveAfterCopy } from "./hand-moves.mjs";

const table = { pagesSince: "2026-12-31", moves: { [handMoveKey("a.settled.json", "7:3")]: [0.5, -1] } };
const row = { id: "7:3", settled: [10, 20, 6, 3] };

describe("handRect", () => {
  it("moves the rectangle with its ink and keeps the size the person gave it", () => {
    expect(handRect(table, { from: "a.settled.json", settledAt: "2026-08-14T00:00:00Z" }, row)).toEqual([10.5, 19, 6, 3]);
  });

  it("leaves a placement made on today's pages where the person put it", () => {
    expect(handRect(table, { from: "b.settled.json", settledAt: "2027-01-02T00:00:00Z" }, row)).toEqual(row.settled);
  });

  it("stops on an older placement nobody measured, or one with no date, and says what to run", () => {
    for (const settledAt of ["2026-08-14T00:00:00Z", ""])
      expect(() => handRect(table, { from: "b.settled.json", settledAt }, row)).toThrow(/build-hand-mark-moves/);
  });
});

describe("moveAfterCopy", () => {
  // The pages are copied a second time. What the first copy moved must not be lost.
  const under = (rect) => (rect[0] === 10.5 ? [0.2, 0.3] : [9, 9]);
  it("adds the new move to the one the placement already had, measured where it stands now", () => {
    expect(moveAfterCopy(table, { from: "a.settled.json", settledAt: "2026-08-14T00:00:00Z" }, row, under)).toEqual([0.7, -0.7]);
  });

  it("starts a placement made between the two copies from where the person put it", () => {
    const at = (rect) => (rect[0] === 10 ? [0.2, 0.3] : [9, 9]);
    expect(moveAfterCopy(table, { from: "b.settled.json", settledAt: "2027-01-02T00:00:00Z" }, row, at)).toEqual([0.2, 0.3]);
  });
});
