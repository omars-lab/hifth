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
import { blankRef, databaseFiles, decide, hereInstead, whereToRun } from "./db-tests-before-push.mjs";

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

test("a refusal names the files it counted, so a change to the door test alone does not claim the database folder", () => {
  const d = decide({ changed: ["scripts/db-front-door.mjs"], running: false, mode: "commit" });
  assert.equal(d.action, "refuse");
  assert.doesNotMatch(d.say, /under supabase\//);
  assert.match(d.say, /scripts\/db-front-door\.mjs/);
  const many = decide({ changed: ["supabase/a.sql", "supabase/b.sql", "supabase/c.sql", "supabase/d.sql"], running: false });
  assert.match(many.say, /supabase\/a\.sql, supabase\/b\.sql, supabase\/c\.sql and 1 more/);
});

test("a branch whose changes cannot be read is not waved through", () => {
  assert.equal(decide({ changed: null, running: false }).action, "refuse");
  assert.equal(decide({ changed: null, running: true }).action, "run");
});

test("only files under supabase/, and the outside test itself, count", () => {
  assert.deepEqual(databaseFiles("supabase/config.toml\napps/web/x.ts\n\nsupabase/tests/a.sql\nscripts/db-front-door.mjs\n"), [
    "supabase/config.toml",
    "supabase/tests/a.sql",
    "scripts/db-front-door.mjs",
  ]);
});

test("a commit is judged by what it stages, and says commit, not branch", () => {
  const skip = decide({ changed: [], running: false, mode: "commit" });
  assert.equal(skip.action, "skip");
  assert.match(skip.say, /this commit changes nothing/);
  const refuse = decide({ changed: ["supabase/config.toml"], running: false, mode: "commit" });
  assert.match(refuse.say, /this commit changes supabase\/config\.toml/);
  assert.match(refuse.say, /then commit again/);
});

test("asked for by hand with the copy down, it says so plainly instead of guessing at changes", () => {
  const d = decide({ changed: null, running: false, mode: "always" });
  assert.equal(d.action, "refuse");
  assert.doesNotMatch(d.say, /could not tell/);
  assert.doesNotMatch(d.say, /push again/);
  assert.match(d.say, /supabase start, then run it again/);
});

test("the run tries the public door from outside after the database's own tests", () => {
  const src = readFileSync(new URL("./db-tests-before-push.mjs", import.meta.url), "utf8");
  assert.ok(src.indexOf('"test", "db"') < src.indexOf(`new URL("./db-front-door.mjs"`), "the outside test runs after the database tests");
});

test("the commit check runs this check on what is staged", () => {
  const start = makefile.indexOf("\npre-commit:");
  const body = makefile.slice(start, makefile.indexOf("\n.PHONY", start + 1));
  assert.match(body, /db-tests-before-push\.mjs --staged|db-tests-at-commit/);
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

test("what changed is worked out before asking whether the local copy is running", () => {
  const src = readFileSync(new URL("./db-tests-before-push.mjs", import.meta.url), "utf8");
  const main = src.slice(src.indexOf("function main()"));
  assert.ok(main.indexOf("changedFiles(mode)") < main.indexOf('supabase("status")'), "changedFiles runs first");
  assert.match(main, /skip \|\| where === "studio" \? false : supabase\("status"\)/);
});

test("the tests run on the Mac Studio unless asked to run here", () => {
  assert.equal(whereToRun({}), "studio");
  assert.equal(whereToRun({ SUPABASE_WORKDIR: "." }), "studio", "the Makefile always passes the default");
  assert.equal(whereToRun({ HIFTH_DB_TESTS: "here" }), "here");
  assert.equal(whereToRun({ SUPABASE_WORKDIR: "/tmp/copy" }), "here", "a named copy is a copy on this Mac");
  const d = decide({ changed: ["supabase/x.sql"], running: false, where: "studio" });
  assert.equal(d.action, "run");
  assert.match(d.say, /Mac Studio/);
  assert.equal(decide({ changed: [], running: false, where: "studio" }).action, "skip");
});

test("a Studio that can't be reached refuses, and never runs the tests here by itself", () => {
  const src = readFileSync(new URL("./db-tests-before-push.mjs", import.meta.url), "utf8");
  const studio = src.slice(src.indexOf("function onStudio"), src.indexOf("function main()"));
  assert.match(studio, /could not be reached/);
  assert.doesNotMatch(studio, /supabase\("/);
});

test("the way to run here instead repeats what was refused, since no pass is kept", () => {
  assert.match(hereInstead("commit"), /HIFTH_DB_TESTS=here git commit/);
  assert.match(hereInstead("push"), /HIFTH_DB_TESTS=here git push/);
  assert.match(hereInstead("always"), /HIFTH_DB_TESTS=here make notify-db-test/);
});
