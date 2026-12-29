/**
 * The pitch's private notes are built on this laptop from the extractor and the hand-made fixes.
 * On 2026-12-08 the built file was older than an italics fix, and the push failed on a count the
 * reader would never have connected to "rebuild the notes". The check names it instead.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { staleBecause } from "./pitch-data-fresh.mjs";

function setup() {
  const d = mkdtempSync(join(tmpdir(), "pitch-fresh-"));
  mkdirSync(join(d, "tools"));
  for (const f of ["data.json", "fixes.json", "tools/italics.mjs"]) writeFileSync(join(d, f), "x");
  return d;
}
const age = (p, secondsAgo) => utimesSync(p, new Date(Date.now() - secondsAgo * 1000), new Date(Date.now() - secondsAgo * 1000));

test("notes built after every source are fresh", () => {
  const d = setup();
  age(join(d, "fixes.json"), 100); age(join(d, "tools/italics.mjs"), 100); age(join(d, "data.json"), 10);
  assert.deepEqual(staleBecause(join(d, "data.json"), [join(d, "fixes.json"), join(d, "tools")]), []);
});

test("a tool or a fix newer than the notes is named", () => {
  const d = setup();
  age(join(d, "data.json"), 100); age(join(d, "fixes.json"), 200); age(join(d, "tools/italics.mjs"), 10);
  assert.deepEqual(staleBecause(join(d, "data.json"), [join(d, "fixes.json"), join(d, "tools")]), [join(d, "tools/italics.mjs")]);
});

test("a test file under the tools does not count", () => {
  const d = setup();
  writeFileSync(join(d, "tools/italics.test.mjs"), "x");
  age(join(d, "data.json"), 100); age(join(d, "fixes.json"), 200); age(join(d, "tools/italics.mjs"), 200);
  assert.deepEqual(staleBecause(join(d, "data.json"), [join(d, "fixes.json"), join(d, "tools")]), []);
});

// 2026-12-29: the "Discussed in" sample has its own writer and its own output. A push failed on two
// pitch tests because the sample had never been written on this copy, and the check, seeing the
// sample's writer newer than the notes, named the notes' rebuild, which does not write the sample.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const SCRIPT = fileURLToPath(new URL("./pitch-data-fresh.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });

test("a built file that is not there at all is named, with the command that writes it", () => {
  const d = setup();
  const r = run(join(d, "never-written.json"), join(d, "tools"), "--rebuild", "node tools/sample.mjs");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /ev=pitch_data_missing/);
  assert.match(r.stderr, /node tools\/sample\.mjs/);
});

test("a stale file names the command given for it, not the notes' rebuild", () => {
  const d = setup();
  age(join(d, "data.json"), 100); age(join(d, "tools/italics.mjs"), 10);
  const r = run(join(d, "data.json"), join(d, "tools"), "--rebuild", "node tools/sample.mjs");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /node tools\/sample\.mjs/);
  assert.doesNotMatch(r.stderr, /extract\.mjs/);
});

test("a source left out with --except does not make the file stale", () => {
  const d = setup();
  writeFileSync(join(d, "tools/sample.mjs"), "x");
  age(join(d, "data.json"), 100); age(join(d, "fixes.json"), 200); age(join(d, "tools/italics.mjs"), 200);
  const r = run(join(d, "data.json"), join(d, "fixes.json"), join(d, "tools"), "--except", join(d, "tools/sample.mjs"));
  assert.equal(r.status, 0, r.stderr);
});
