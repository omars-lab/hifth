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
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { fingerprint } from "./answered.mjs";
import { REBUILD_COMMAND, ROWS_FILE, judgeRows, probeArgs } from "./mark-rows.mjs";

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("the command that remakes the measured rows", () => {
  it("measures every page of the book, not the default sample", () => {
    const args = probeArgs("/made/up/rows.json");
    expect(args.join(" ")).toContain("--pages 1-604");
    expect(args.join(" ")).toContain("--rows-out /made/up/rows.json");
    expect(args).not.toContain("--sample");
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

  function run({ writes, exit, pinned }) {
    const dir = mkdtempSync(join(tmpdir(), "hifth-mark-rows-"));
    const probe = join(dir, "stand-in-probe.mjs");
    writeFileSync(
      probe,
      `import { writeFileSync } from "node:fs";
const out = process.argv[process.argv.indexOf("--rows-out") + 1];
if (!process.argv.join(" ").includes("--pages 1-604")) process.exit(9);
${writes === null ? "" : `writeFileSync(out, ${JSON.stringify(writes)});`}
process.exit(${exit});
`,
    );
    const pin = join(dir, "pin.json");
    writeFileSync(pin, JSON.stringify({ rows: { fingerprint: pinned } }));
    const rows = join(dir, "out", "rows.json");
    const r = spawnSync(process.execPath, [SCRIPT, "--probe", probe, "--rows", rows, "--pin", pin], { encoding: "utf8" });
    return { status: r.status, out: `${r.stdout}${r.stderr}` };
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
});
