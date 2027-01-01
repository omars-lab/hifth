/**
 * The whole-book measured rows the mark places are built from.
 *
 * The rows are 78 MB and are not committed; `mark-boxes.pin.json` holds their
 * fingerprint. This file is the one place that says how to remake them and how
 * to tell a remake is the pinned one. The builder's message, the pin and the
 * `make mark-rows` step all read it, so they cannot name different commands.
 *
 * Why it exists: until 2026-12-21 the builder's message named the measuring
 * step with no page range. That measures a sample (40 pages, 1,200 marks), so a
 * fresh copy of the repository could not rebuild the mark places it commits.
 * A whole-book run that day gave the pinned fingerprint (326,515 marks on 604
 * pages, 81 minutes on a busy laptop).
 */
import { fingerprint } from "./answered.mjs";

/** Where the rows live, from the repository's root. Git ignores it. */
export const ROWS_FILE = "packages/etl/out/mark-rows.line-tilt.json";

/** Beside the rows: which copy of the pages they were measured on, and their fingerprint. */
export const stampFile = (rowsFile) => `${rowsFile}.stamp.json`;

/** What a person runs to remake them. */
export const REBUILD_COMMAND = "make mark-rows";

/**
 * The book in parts that are measured side by side. A page's rows do not depend
 * on which other pages are in its run, so the parts put end to end are the rows
 * one run over the whole book writes (checked 2026-12-31).
 */
export function bookParts(n) {
  const at = (i) => Math.round((i * 604) / n);
  return Array.from({ length: n }, (_, i) => `${at(i) + 1}-${at(i + 1)}`);
}

/** The measuring step's arguments for one part of the book. */
export function probeArgs(pages, rowsOut) {
  return ["--pages", pages, "--rows-only", "--rows-out", rowsOut];
}

/** The parts' rows as the one file a single run writes; null when a part wrote none. */
export function joinRows(texts) {
  return texts.some((t) => t === null) ? null : `[${texts.map((t) => t.slice(1, -1)).filter(Boolean).join(",")}]`;
}

/**
 * Were these rows measured on today's pages? Either they are the pinned rows and
 * the pages are still the pinned copy, or their own stamp names both. Rows left
 * from an older copy of the pages are neither, and mark places built from them
 * sit off the ink while every check passes (found in review, 2026-12-31).
 */
export function rowsFitPages({ got, stamp, pin, copy }) {
  if (pin.pagesCopy === copy && pin.rows.fingerprint === got) return true;
  return stamp !== null && stamp.pagesCopy === copy && stamp.fingerprint === got;
}

/**
 * Is this remake the one to use?
 *
 * On the pages the pin was written for, it must be the pinned one. When the
 * pages were copied again since (`pagesChanged`), the ink has moved and other
 * rows are what is wanted, so any finished run is taken.
 *
 * The measuring step exits 1 when the boxes as shipped sit off their ink
 * ("threshold breached"). That is its report on the state the mark places then
 * correct, and its own source says it is not a gate. So exit 1 is not a failed
 * run: the fingerprint decides. Any other non-zero exit, or no rows, is.
 */
export function judgeRows({ probeExit, rowsText, pinned, pagesChanged = false }) {
  if (probeExit !== 0 && probeExit !== 1) {
    return { ok: false, why: `the measuring step did not finish (exit ${probeExit === null ? "none: it was stopped" : probeExit}). Read its output above, fix the cause, and run ${REBUILD_COMMAND} again.` };
  }
  if (rowsText === null || rowsText === undefined) {
    return { ok: false, why: `the measuring step wrote no rows at ${ROWS_FILE}. Run ${REBUILD_COMMAND} again and read its first error.` };
  }
  const got = fingerprint(rowsText);
  if (got !== pinned && !pagesChanged) {
    return {
      ok: false,
      fingerprint: got,
      why: `the rows' fingerprint is ${got}, and the pinned one is ${pinned}. The measure or one of its inputs (the print's cached pages, the page geometry) has changed since the pin was written. Find what changed before rebuilding the mark places from these rows.`,
    };
  }
  return { ok: true, fingerprint: got };
}
