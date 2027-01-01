/**
 * The whole-book measured rows the mark places are built from are not
 * committed (78 MB); only their fingerprint is. These tests hold the one
 * command that remakes them, and the rule that says whether a remake is the
 * pinned one. Found 2026-12-21: the builder's own message named a command that
 * measured a 1,200-mark sample, so a fresh copy could not rebuild the mark
 * places the repository commits.
 */
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { fingerprint } from "./answered.mjs";
import { REBUILD_COMMAND, ROWS_FILE, bookParts, joinRows, judgeRows, probeArgs, rowsFitPages, stampFile } from "./mark-rows.mjs";
import { pagesCopy } from "./pages-copy.mjs";

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("the command that remakes the measured rows", () => {
  it("measures every page of the book, not the default sample", () => {
    for (const n of [1, 4, 6, 7]) {
      const pages = bookParts(n).flatMap((part) => {
        const [from, to] = part.split("-").map(Number);
        return Array.from({ length: to - from + 1 }, (_, i) => from + i);
      });
      expect(pages, `in ${n} parts`).toEqual(Array.from({ length: 604 }, (_, i) => i + 1));
    }
    const args = probeArgs("1-101", "/made/up/rows.json");
    expect(args.join(" ")).toContain("--pages 1-101");
    expect(args.join(" ")).toContain("--rows-out /made/up/rows.json");
    expect(args).not.toContain("--sample");
  });

  it("puts the parts end to end as the file one run writes", () => {
    const rows = [{ page: 1 }, { page: 2 }, { page: 3 }];
    const text = (r) => JSON.stringify(r);
    expect(joinRows([text(rows.slice(0, 2)), text([]), text(rows.slice(2))])).toBe(text(rows));
    expect(joinRows([text(rows), null])).toBe(null);
  });

  it("is the command the builder's message and the pin both name", () => {
    const builder = read("../build-mark-placements.mjs");
    expect(builder).toContain("REBUILD_COMMAND");
    expect(builder).not.toMatch(/probe-mark-ink\.mjs --rows-out/);
    const pin = JSON.parse(read("../../data/pages/mark-boxes.pin.json"));
    expect(pin.rows.builtBy).toBe(REBUILD_COMMAND);
    expect(pin.rows.file).toBe(ROWS_FILE);
  });

  it("is a make step that exists", () => {
    const target = REBUILD_COMMAND.replace(/^make /, "");
    expect(read("../../../../Makefile")).toMatch(new RegExp(`^${target}:`, "m"));
  });
});

describe("judging a remake", () => {
  const rowsText = '[{"page":1,"made":"up"}]';
  const pinned = fingerprint(rowsText);

  it("accepts rows whose fingerprint is the pinned one", () => {
    expect(judgeRows({ probeExit: 0, rowsText, pinned })).toEqual({ ok: true, fingerprint: pinned });
  });

  it("accepts them when the measuring step ended on its own thresholds", () => {
    // The step exits 1 when the boxes as shipped sit off their ink. It says so
    // itself, and that is what the mark places then correct: not a failed run.
    expect(judgeRows({ probeExit: 1, rowsText, pinned }).ok).toBe(true);
  });

  it("refuses rows with another fingerprint, naming both", () => {
    const r = judgeRows({ probeExit: 0, rowsText: '[{"page":2}]', pinned });
    expect(r.ok).toBe(false);
    expect(r.why).toContain(pinned);
    expect(r.why).toContain(fingerprint('[{"page":2}]'));
  });

  it("refuses a run that crashed or wrote nothing", () => {
    expect(judgeRows({ probeExit: 2, rowsText, pinned }).ok).toBe(false);
    expect(judgeRows({ probeExit: null, rowsText, pinned }).ok).toBe(false);
    expect(judgeRows({ probeExit: 1, rowsText: null, pinned }).why).toMatch(/wrote no rows/);
  });
});

// The command itself, run with a stand-in for the 80-minute measuring step. The
// stand-in writes the rows it is told to and ends with the exit code it is told to.
describe("make mark-rows, with a stand-in measuring step", () => {
  const SCRIPT = fileURLToPath(new URL("../rebuild-mark-rows.mjs", import.meta.url));
  const rowsText = '[{"page":1,"made":"up"}]';

  const pagesPin = (vendored) => ({ pages: [{ page: 1, vendored }] });

  function run({ writes, exit, pinned, before = null, extra = [], pinnedOn = "same", pagesNow = "same" }) {
    const dir = mkdtempSync(join(tmpdir(), "hifth-mark-rows-"));
    const probe = join(dir, "stand-in-probe.mjs");
    writeFileSync(
      probe,
      `import { writeFileSync } from "node:fs";
const out = process.argv[process.argv.indexOf("--rows-out") + 1];
const first = /--pages 1-/.test(process.argv.join(" "));
${writes === null ? "" : `writeFileSync(out, first ? ${JSON.stringify(writes)} : "[]");`}
process.exit(${exit});
`,
    );
    const pin = join(dir, "pin.json");
    writeFileSync(pin, JSON.stringify({ pagesCopy: pagesCopy(pagesPin(pinnedOn)), rows: { fingerprint: pinned } }));
    const pages = join(dir, "pages.json");
    writeFileSync(pages, JSON.stringify(pagesPin(pagesNow)));
    const rows = join(dir, "out", "rows.json");
    if (before !== null) {
      mkdirSync(join(dir, "out"), { recursive: true });
      writeFileSync(rows, before);
    }
    const r = spawnSync(process.execPath, [SCRIPT, "--probe", probe, "--rows", rows, "--pin", pin, "--pages-pin", pages, ...extra], { encoding: "utf8" });
    const read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : null);
    return { status: r.status, out: `${r.stdout}${r.stderr}`, kept: read(rows), fresh: read(`${rows}.new`), stamp: read(stampFile(rows)) };
  }

  it("passes when the rows are the pinned ones, even when the step ended on its thresholds", () => {
    const r = run({ writes: rowsText, exit: 1, pinned: fingerprint(rowsText) });
    expect(r.out).toMatch(/ev=mark_rows_start/);
    expect(r.out).toMatch(/ev=mark_rows_done fingerprint=/);
    expect(r.status).toBe(0);
  });

  it("fails, naming both fingerprints, when the rows are not the pinned ones", () => {
    const r = run({ writes: rowsText, exit: 0, pinned: "00000000" });
    expect(r.status).toBe(1);
    expect(r.out).toContain("00000000");
    expect(r.out).toContain(fingerprint(rowsText));
    expect(r.out).toMatch(/ev=mark_rows_failed/);
  });

  it("fails when the measuring step crashed, and when it wrote nothing", () => {
    expect(run({ writes: rowsText, exit: 2, pinned: fingerprint(rowsText) }).status).toBe(1);
    const none = run({ writes: null, exit: 1, pinned: fingerprint(rowsText) });
    expect(none.status).toBe(1);
    expect(none.out).toMatch(/wrote no rows/);
  });

  // The rows take half an hour to make. A run that fails must not cost the copy already there
  // (it did once, 2026-12-21, when the command deleted the file before measuring).
  it("leaves the rows already there alone when the new ones are not the pinned ones, and keeps the new ones beside them", () => {
    const r = run({ writes: '[{"page":2}]', exit: 0, pinned: fingerprint(rowsText), before: rowsText });
    expect(r.status).toBe(1);
    expect(r.kept).toBe(rowsText);
    expect(r.fresh).toBe('[{"page":2}]');
    expect(r.out).toContain("rows.json.new");
  });

  it("leaves the rows already there alone when the measuring step crashed", () => {
    const r = run({ writes: null, exit: 2, pinned: fingerprint(rowsText), before: rowsText });
    expect(r.status).toBe(1);
    expect(r.kept).toBe(rowsText);
  });

  it("puts the new rows in place when they are the pinned ones", () => {
    const r = run({ writes: rowsText, exit: 1, pinned: fingerprint(rowsText), before: "an older file" });
    expect(r.status).toBe(0);
    expect(r.kept).toBe(rowsText);
    expect(r.fresh).toBe(null);
  });

  // After the pages are copied again the ink has moved, so new rows are what is wanted.
  it("takes rows with another fingerprint when the pages were copied again since the pin, and says which copy they are of", () => {
    const r = run({ writes: rowsText, exit: 0, pinned: "00000000", before: "rows of the older pages", pagesNow: "copied again" });
    expect(r.status).toBe(0);
    expect(r.kept).toBe(rowsText);
    expect(JSON.parse(r.stamp)).toEqual({ pagesCopy: pagesCopy(pagesPin("copied again")), fingerprint: fingerprint(rowsText) });
  });

  it("refuses a flag it does not know, before measuring anything", () => {
    const r = run({ writes: rowsText, exit: 0, pinned: fingerprint(rowsText), before: "an older file", extra: ["--page", "1-3"] });
    expect(r.status).toBe(2);
    expect(r.out).toMatch(/does not know the flag --page/);
    expect(r.out).not.toMatch(/ev=mark_rows_start/);
    expect(r.kept).toBe("an older file");
  });
});

describe("rowsFitPages", () => {
  const pin = { pagesCopy: "today", rows: { fingerprint: "aaaa" } };
  it("takes the pinned rows on the pinned pages, with or without a stamp", () => {
    expect(rowsFitPages({ got: "aaaa", stamp: null, pin, copy: "today" })).toBe(true);
  });
  it("refuses the older rows once the pages are copied again", () => {
    expect(rowsFitPages({ got: "aaaa", stamp: null, pin, copy: "copied again" })).toBe(false);
    expect(rowsFitPages({ got: "aaaa", stamp: { pagesCopy: "today", fingerprint: "aaaa" }, pin, copy: "copied again" })).toBe(false);
  });
  it("takes new rows whose stamp names these pages and these rows, and no others", () => {
    expect(rowsFitPages({ got: "bbbb", stamp: { pagesCopy: "copied again", fingerprint: "bbbb" }, pin, copy: "copied again" })).toBe(true);
    expect(rowsFitPages({ got: "cccc", stamp: { pagesCopy: "copied again", fingerprint: "bbbb" }, pin, copy: "copied again" })).toBe(false);
  });
});
