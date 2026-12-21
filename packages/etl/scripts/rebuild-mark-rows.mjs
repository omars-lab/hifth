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
 * measuring step's report page and its shift table. Nothing committed. The new
 * rows are written beside the old ones and take their place only when they are
 * the pinned ones; on a failure the old rows stay and the new file is kept
 * beside them (`.new`) to look at.
 *
 * Exit 0: the rows are the pinned ones. Exit 1: they are not, or the measuring
 * step did not finish; the message says which and what to do.
 *
 * It refuses a flag it does not know (exit 2). Flags, for the test only: `--probe <file>` (a stand-in for the measuring
 * step), `--rows <file>`, `--pin <file>`.
 *
 * It logs `ev=` lines with UTC time to stderr, one before and one after the
 * long step. The rule for "is it the pinned one" is in lib/mark-rows.mjs,
 * tested by lib/mark-rows.test.mjs.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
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
const KNOWN = new Set(["--probe", "--rows", "--pin"]);
const unknown = process.argv.slice(2).filter((a, i, all) => a.startsWith("--") ? !KNOWN.has(a) : !KNOWN.has(all[i - 1]));
if (unknown.length) {
  console.error(`\nFAIL mark-rows: it does not know the flag ${unknown[0]}. It takes no flags from a person; the whole book is always measured. Run: make mark-rows\n`);
  process.exit(2);
}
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
// The measuring step writes beside the rows, never over them: a copy already
// there took 80 minutes to make, and a run that fails must not cost it.
const FRESH = `${ROWS}.new`;
mkdirSync(dirname(ROWS), { recursive: true });
// A file left by an earlier failed run must not be mistaken for this run's.
rmSync(FRESH, { force: true });

log("mark_rows_start", { pages: "1-604", pinned, msg: "measuring every mark in the book; about 80 minutes" });
const started = Date.now();
const run = spawnSync(process.execPath, [PROBE, ...probeArgs(FRESH)], {
  cwd: join(HERE, ".."),
  stdio: "inherit",
  timeout: LIMIT_MS,
});
const minutes = Math.round((Date.now() - started) / 60000);
if (run.error?.code === "ETIMEDOUT") log("mark_rows_timeout", { minutes, msg: "the measuring step was stopped after four hours" });
log("mark_rows_measured", { exit: run.status ?? "none", minutes });

const verdict = judgeRows({
  probeExit: run.status,
  rowsText: existsSync(FRESH) ? readFileSync(FRESH, "utf8") : null,
  pinned,
});
if (!verdict.ok) {
  const kept = existsSync(FRESH) ? ` What this run wrote is kept at ${FRESH} to look at; the rows that were there before are untouched.` : "";
  log("mark_rows_failed", { msg: verdict.why });
  console.error(`\nFAIL mark-rows: ${verdict.why}${kept}\n`);
  process.exit(1);
}
renameSync(FRESH, ROWS);
log("mark_rows_done", { fingerprint: verdict.fingerprint, minutes });
console.log(`\n  ✓ the measured rows are the pinned ones (${verdict.fingerprint}). The measuring step's own "threshold breached" line, if it printed one, is its report on the boxes before they are corrected, not a failure.\n    Next: pnpm --filter @hifth/etl build:mark-placements`);
