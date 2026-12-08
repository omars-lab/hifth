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
