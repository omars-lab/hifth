#!/usr/bin/env node
/**
 * Remake the whole-book measured rows the mark places are built from, and say
 * whether they are the pinned ones. Run it as `make mark-rows`.
 *
 * Why: the rows (78 MB) are not committed, only their fingerprint is, so a
 * fresh copy of the repository needs one command that remakes them. It takes
 * about 80 minutes. It reads the print's cached pages, and never the licensed
 * word data (`make mark-rows` runs it with that data locked).
 *
 * What it changes: it writes packages/etl/out/ (git-ignored): the rows, the
 * measuring step's report page and its shift table. Nothing committed.
 *
 * Exit 0: the rows are the pinned ones. Exit 1: they are not, or the measuring
 * step did not finish; the message says which and what to do.
 *
 * Flags, for the test only: `--probe <file>` (a stand-in for the measuring
 * step), `--rows <file>`, `--pin <file>`.
 *
 * It logs `ev=` lines with UTC time to stderr, one before and one after the
 * long step. The rule for "is it the pinned one" is in lib/mark-rows.mjs,
 * tested by lib/mark-rows.test.mjs.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ROWS_FILE, judgeRows, probeArgs } from "./lib/mark-rows.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..", "..");
// The three flags are for the test, which puts a stand-in in place of the
// 80-minute measuring step. `make mark-rows` passes none of them.
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback;
};
const PROBE = flag("--probe", join(HERE, "probe-mark-ink.mjs"));
const ROWS = flag("--rows", join(REPO, ROWS_FILE));
const PIN = flag("--pin", join(HERE, "..", "data", "pages", "mark-boxes.pin.json"));
// A whole-book run took 81 minutes on a busy laptop. Four hours means it hung.
const LIMIT_MS = 4 * 60 * 60 * 1000;

const log = (ev, fields = {}) => {
  const rest = Object.entries(fields).map(([k, v]) => (/\s/.test(String(v)) ? `${k}="${String(v).replace(/"/g, "'")}"` : `${k}=${v}`));
  console.error([new Date().toISOString(), `pid=${process.pid}`, `ev=${ev}`, ...rest].join(" "));
};

const pinned = JSON.parse(readFileSync(PIN, "utf8")).rows.fingerprint;
mkdirSync(dirname(ROWS), { recursive: true });
// An old rows file must not be mistaken for this run's.
rmSync(ROWS, { force: true });

log("mark_rows_start", { pages: "1-604", pinned, msg: "measuring every mark in the book; about 80 minutes" });
const started = Date.now();
const run = spawnSync(process.execPath, [PROBE, ...probeArgs(ROWS)], {
  cwd: join(HERE, ".."),
  stdio: "inherit",
  timeout: LIMIT_MS,
});
const minutes = Math.round((Date.now() - started) / 60000);
if (run.error?.code === "ETIMEDOUT") log("mark_rows_timeout", { minutes, msg: "the measuring step was stopped after four hours" });
log("mark_rows_measured", { exit: run.status ?? "none", minutes });

const verdict = judgeRows({
  probeExit: run.status,
  rowsText: existsSync(ROWS) ? readFileSync(ROWS, "utf8") : null,
  pinned,
});
if (!verdict.ok) {
  log("mark_rows_failed", { msg: verdict.why });
  console.error(`\nFAIL mark-rows: ${verdict.why}\n`);
  process.exit(1);
}
log("mark_rows_done", { fingerprint: verdict.fingerprint, minutes });
console.log(`\n  ✓ the measured rows are the pinned ones (${verdict.fingerprint}). The measuring step's own "threshold breached" line, if it printed one, is its report on the boxes before they are corrected, not a failure.\n    Next: pnpm --filter @hifth/etl build:mark-placements`);
