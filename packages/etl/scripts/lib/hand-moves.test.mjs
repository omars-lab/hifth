import { describe, expect, it } from "vitest";
import { handMoveKey, handRect } from "./hand-moves.mjs";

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
