/**
 * The database's own access tests (supabase/tests/) run before a push that
 * changes anything under supabase/. Until 2026-12-02 they ran only by hand, and
 * that day's first run failed: the local copy had never been given the two
 * newest database changes, so the logins the tests check did not exist there.
 * Nothing had noticed, because nothing ran them.
 *
 * Run with the other script tests: node --test scripts/
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { blankRef, databaseFiles, decide } from "./db-tests-before-push.mjs";

const makefile = readFileSync(new URL("../Makefile", import.meta.url), "utf8");

test("a branch that changes nothing in the database folder skips the tests, and says so", () => {
  const d = decide({ changed: [], running: false });
  assert.equal(d.action, "skip");
  assert.match(d.say, /skipped/);
});

test("a branch that changes the database folder runs the tests when the local copy is up", () => {
  assert.equal(decide({ changed: ["supabase/migrations/x.sql"], running: true }).action, "run");
});

test("a branch that changes the database folder is refused when the local copy is down, naming the fix", () => {
  const d = decide({ changed: ["supabase/tests/x.test.sql"], running: false });
  assert.equal(d.action, "refuse");
  assert.match(d.say, /supabase start/);
  assert.match(d.say, /^ev=db_tests_refused /);
});

test("a branch whose changes cannot be read is not waved through", () => {
  assert.equal(decide({ changed: null, running: false }).action, "refuse");
  assert.equal(decide({ changed: null, running: true }).action, "run");
});

test("only files under supabase/ count", () => {
  assert.deepEqual(databaseFiles("supabase/config.toml\napps/web/x.ts\n\nsupabase/tests/a.sql\n"), [
    "supabase/config.toml",
    "supabase/tests/a.sql",
  ]);
});

test("the project's id, which the database tool prints, is blanked before anything is shown", () => {
  assert.equal(blankRef("pass --remote for hifth.app (abcdefghijklmnopqrst)"), "pass --remote for hifth.app (<ref>)");
  assert.equal(blankRef("catalogue.test.sql .... ok"), "catalogue.test.sql .... ok");
});

test("the push runs this check", () => {
  const start = makefile.indexOf("\npre-push-checks:");
  const body = makefile.slice(start, makefile.indexOf("\n.PHONY", start + 1));
  assert.match(body, /db-tests-before-push/);
});
