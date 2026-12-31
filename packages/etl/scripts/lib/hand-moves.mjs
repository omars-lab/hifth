/**
 * Where a hand-placed mark belongs on today's pages.
 *
 * A person dragged each of these rectangles onto the ink of the page as it was
 * drawn that day. The pages were copied again on 2026-12-31 and the ink moved, by
 * up to a few page units, so each rectangle moves by what its own ink moved
 * (`build-hand-mark-moves.mjs` measures it, once, and commits the table). The
 * ruling keeps what the person did; only this table says where that is now.
 *
 * Pure: the table is handed in, so the builder and the gate read one rule.
 */
export const HAND_MOVES_FILE = "packages/etl/data/pages/hand-mark-moves.json";

export const handMoveKey = (from, id) => `${from}|${id}`;

/** The rectangle a ruling's row is drawn at today. */
export function handRect(table, { from, settledAt }, row) {
  const move = table.moves[handMoveKey(from, row.id)];
  if (move) return [row.settled[0] + move[0], row.settled[1] + move[1], row.settled[2], row.settled[3]];
  if (settledAt && settledAt >= table.pagesSince) return row.settled;
  throw new Error(
    `hand placement ${row.id} in ${from} was made on the older pages and has no move in ${HAND_MOVES_FILE}. ` +
      "Run: node packages/etl/scripts/build-hand-mark-moves.mjs --old <the commit the older pages are in>",
  );
}
