#!/usr/bin/env node
/**
 * Remake the whole-book measured rows the mark places are built from, and say
 * whether they are the pinned ones. Run it as `make mark-rows`.
 *
 * Why: the rows (78 MB) are not committed, only their fingerprint is, so a
 * fresh copy of the repository needs one command that remakes them. It measures
 * the book in up to six parts side by side, at low priority. It reads the print's cached pages, and never the licensed
 * word data (`make mark-rows` runs it with that data locked).
 *
 * What it changes: it writes the rows in packages/etl/out/ (git-ignored) and
 * nothing committed. The new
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
import { spawn } from "node:child_process";
import { availableParallelism, setPriority } from "node:os";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ROWS_FILE, bookParts, joinRows, judgeRows, probeArgs } from "./lib/mark-rows.mjs";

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
// there took half an hour to make, and a run that fails must not cost it.
const FRESH = `${ROWS}.new`;
mkdirSync(dirname(ROWS), { recursive: true });
// A file left by an earlier failed run must not be mistaken for this run's.
rmSync(FRESH, { force: true });

const PARTS = bookParts(Math.max(1, Math.min(6, Math.floor(availableParallelism() / 2))));
log("mark_rows_start", { pages: "1-604", parts: PARTS.length, pinned, msg: "measuring every mark in the book, in parts side by side" });
const started = Date.now();
const since = () => Math.round((Date.now() - started) / 60000);
const partFile = (i) => `${FRESH}.part${i + 1}`;
const exits = await Promise.all(
  PARTS.map(
    (pages, i) =>
      new Promise((done) => {
        rmSync(partFile(i), { force: true });
        // Low priority: it gives way to whatever the person is doing.
        const child = spawn(process.execPath, [PROBE, ...probeArgs(pages, partFile(i))], { cwd: join(HERE, ".."), stdio: "inherit" });
        child.on("spawn", () => setPriority(child.pid, 10));
        const stop = setTimeout(() => {
          log("mark_rows_timeout", { pages, minutes: since(), msg: "this part was stopped after four hours" });
          child.kill("SIGKILL");
        }, LIMIT_MS);
        child.on("exit", (code) => {
          clearTimeout(stop);
          log("mark_rows_part", { pages, exit: code ?? "none", minutes: since() });
          done(code);
        });
      }),
  ),
);
const minutes = since();
const texts = PARTS.map((_, i) => (existsSync(partFile(i)) ? readFileSync(partFile(i), "utf8") : null));
const rowsText = joinRows(texts);
if (rowsText !== null) writeFileSync(FRESH, rowsText);
PARTS.forEach((_, i) => rmSync(partFile(i), { force: true }));
const probeExit = exits.find((e) => e !== 0 && e !== 1);
log("mark_rows_measured", { exit: probeExit === undefined ? 0 : (probeExit ?? "none"), minutes });

const verdict = judgeRows({ probeExit: probeExit === undefined ? 0 : probeExit, rowsText, pinned });
if (!verdict.ok) {
  const kept = existsSync(FRESH) ? ` What this run wrote is kept at ${FRESH} to look at; the rows that were there before are untouched.` : "";
  log("mark_rows_failed", { msg: verdict.why });
  console.error(`\nFAIL mark-rows: ${verdict.why}${kept}\n`);
  process.exit(1);
}
renameSync(FRESH, ROWS);
log("mark_rows_done", { fingerprint: verdict.fingerprint, minutes });
console.log(`\n  ✓ the measured rows are the pinned ones (${verdict.fingerprint}). The measuring step's own "threshold breached" line, if it printed one, is its report on the boxes before they are corrected, not a failure.\n    Next: pnpm --filter @hifth/etl build:mark-placements`);
