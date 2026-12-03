#!/usr/bin/env node
/**
 * Before a push: run the database's own access tests (supabase/tests/) when the
 * branch changes anything under supabase/. They prove, on the local copy of
 * the database, that each key and each tool login reaches only what its job
 * needs (docs/design/database-row-security.md).
 *
 *   - Nothing changed there: say it was skipped, and pass.
 *   - Changed, and the local copy is up: give it any database change it has
 *     not had yet (a copy that missed one fails for the wrong reason), then
 *     run the tests.
 *   - Changed, and the local copy is down: refuse, naming the command that
 *     starts it. Most pushes change nothing there, so this asks for the copy
 *     only on the pushes that need it.
 *
 * The database tool prints the live project's id on every run; it is blanked
 * before anything is shown.
 *
 *   node scripts/db-tests-before-push.mjs            # the push: `make db-tests-before-push`
 *   node scripts/db-tests-before-push.mjs --always   # by hand, whatever changed: `make notify-db-test`
 *
 * Tested by scripts/db-tests-before-push.test.mjs.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** The files under supabase/ in a list of changed paths, one per line. */
export function databaseFiles(names) {
  return names.split("\n").map((n) => n.trim()).filter((n) => n.startsWith("supabase/"));
}

/** What to do, given the changed database files (null when they could not be read) and whether the copy is up. */
export function decide({ changed, running }) {
  if (changed && changed.length === 0) {
    return { action: "skip", say: "  database access tests skipped: this branch changes nothing under supabase/" };
  }
  if (running) return { action: "run", say: "  database access tests: running on the local copy" };
  const why = changed ? `this branch changes ${changed.length} file(s) under supabase/` : "could not tell what this branch changes";
  return {
    action: "refuse",
    say: `ev=db_tests_refused msg="${why}, and the database access tests need hifth's local copy, which is not running. Run: supabase start, then push again."`,
  };
}

/** Blank the live project's id (20 lowercase letters) in the tool's output. */
export const blankRef = (text) => text.replace(/\b[a-z]{20}\b/g, "<ref>");

function changedFiles() {
  const r = spawnSync("git", ["diff", "--name-only", "origin/main...HEAD", "--", "supabase/"], { encoding: "utf8" });
  return r.status === 0 ? databaseFiles(r.stdout) : null;
}

function supabase(...args) {
  const r = spawnSync("supabase", ["--workdir", process.env.SUPABASE_WORKDIR ?? ".", ...args], { encoding: "utf8" });
  return { ok: r.status === 0, out: blankRef(`${r.stdout ?? ""}${r.stderr ?? ""}`) };
}

function main() {
  const always = process.argv.includes("--always");
  const d = decide({ changed: always ? null : changedFiles(), running: supabase("status").ok });
  if (d.action === "refuse") {
    console.error(d.say);
    return 1;
  }
  console.log(d.say);
  if (d.action === "skip") return 0;
  const up = supabase("migration", "up");
  if (!up.ok) {
    console.error(up.out);
    console.error('ev=db_tests_refused msg="the local copy would not take the database changes; see above"');
    return 1;
  }
  const tests = supabase("test", "db");
  process.stdout.write(tests.out);
  return tests.ok ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main());
