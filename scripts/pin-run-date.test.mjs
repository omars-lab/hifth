// A builder's record of its own run carries the day it ran. Rebuilding and
// getting the same result must not change that record, or "rebuild and compare
// with what is committed" (make etl-check-slow) can never pass on a later day.
// So the day is kept when nothing else in the record changed.
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { runDate } from "../packages/etl/scripts/lib/run-date.mjs";

const dir = mkdtempSync(join(tmpdir(), "run-date-"));
const today = new Date().toISOString().slice(0, 10);
const saved = (name, record) => {
  const path = join(dir, name);
  writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`);
  return path;
};

test("the same result keeps the day it was first made", () => {
  const path = saved("same.json", { rule: "a", ranOn: "2026-01-05", pages: { 1: "x" } });
  assert.equal(runDate(path, { rule: "a", pages: { 1: "x" } }), "2026-01-05");
});

test("a changed result takes today's date", () => {
  const path = saved("changed.json", { rule: "a", ranOn: "2026-01-05", pages: { 1: "x" } });
  assert.equal(runDate(path, { rule: "a", pages: { 1: "y" } }), today);
});

test("a first run, or a record that cannot be read, takes today's date", () => {
  assert.equal(runDate(join(dir, "missing.json"), { rule: "a" }), today);
  const broken = join(dir, "broken.json");
  writeFileSync(broken, "{ not json");
  assert.equal(runDate(broken, { rule: "a" }), today);
});

test("the place of the date among the other fields does not matter", () => {
  const path = saved("order.json", { ranOn: "2026-01-05", rule: "a", pages: { 1: "x" } });
  assert.equal(runDate(path, { rule: "a", pages: { 1: "x" } }), "2026-01-05");
});
