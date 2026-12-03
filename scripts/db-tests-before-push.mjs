#!/usr/bin/env node
/**
 * Before a commit or a push: run the database's own access tests
 * (supabase/tests/) when the change touches anything under supabase/, then try
 * the public door from outside (scripts/db-front-door.mjs). Together they prove,
 * on the local copy of the database, that each key and each tool login reaches
 * only what its job needs (docs/design/database-row-security.md).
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
 *   node scripts/db-tests-before-push.mjs --staged   # the commit, judged by what is staged: `make pre-commit`
 *   node scripts/db-tests-before-push.mjs --always   # by hand, whatever changed: `make notify-db-test`
 *
 * Tested by scripts/db-tests-before-push.test.mjs.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** The outside test of the public door; a change to it is a change to the database's checks. */
const DOOR_TEST = "scripts/db-front-door.mjs";

/** The files that count in a list of changed paths, one per line: anything under supabase/, and the door test. */
export function databaseFiles(names) {
  return names.split("\n").map((n) => n.trim()).filter((n) => n.startsWith("supabase/") || n === DOOR_TEST);
}

/** Up to three of the counted files by name, then how many more. */
function named(files) {
  const shown = files.slice(0, 3).join(", ");
  return files.length > 3 ? `${shown} and ${files.length - 3} more` : shown;
}

/**
 * What to do, given the changed database files (null when they could not be read, or when asked
 * for by hand), whether the copy is up, and what asked: "push" (a branch), "commit" (what is
 * staged) or "always" (by hand).
 */
export function decide({ changed, running, mode = "push" }) {
  const scope = mode === "commit" ? "commit" : "branch";
  if (mode !== "always" && changed && changed.length === 0) {
    return { action: "skip", say: `  database access tests skipped: this ${scope} changes nothing under supabase/` };
  }
  if (running) return { action: "run", say: "  database access tests: running on the local copy" };
  const why =
    mode === "always"
      ? "you asked for the database access tests"
      : changed
        ? `this ${scope} changes ${named(changed)}, which the database access tests cover`
        : `could not tell what this ${scope} changes`;
  const again = { push: "push again", commit: "commit again", always: "run it again" }[mode];
  return {
    action: "refuse",
    say: `ev=db_tests_refused msg="${why}, and they need hifth's local copy, which is not running. Run: supabase start, then ${again}."`,
  };
}

/** Blank the live project's id (20 lowercase letters) in the tool's output. */
export const blankRef = (text) => text.replace(/\b[a-z]{20}\b/g, "<ref>");

function changedFiles(mode) {
  const range = mode === "commit" ? ["--cached"] : ["origin/main...HEAD"];
  const r = spawnSync("git", ["diff", "--name-only", ...range, "--", "supabase/", DOOR_TEST], { encoding: "utf8" });
  return r.status === 0 ? databaseFiles(r.stdout) : null;
}

function supabase(...args) {
  const r = spawnSync("supabase", ["--workdir", process.env.SUPABASE_WORKDIR ?? ".", ...args], { encoding: "utf8" });
  return { ok: r.status === 0, out: blankRef(`${r.stdout ?? ""}${r.stderr ?? ""}`) };
}

function main() {
  const mode = process.argv.includes("--always") ? "always" : process.argv.includes("--staged") ? "commit" : "push";
  const changed = mode === "always" ? null : changedFiles(mode);
  // Ask whether the copy is running only when the answer matters: a commit that
  // touches nothing under supabase/ should not wait on Docker.
  const skip = mode !== "always" && changed && changed.length === 0;
  const d = decide({ changed, running: skip ? false : supabase("status").ok, mode });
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
  if (!tests.ok) return 1;
  // Then from outside: the public key, through the web interface, reaches only the sign-up functions.
  const door = spawnSync(process.execPath, [fileURLToPath(new URL("./db-front-door.mjs", import.meta.url))], { encoding: "utf8" });
  process.stdout.write(door.stdout ?? "");
  process.stderr.write(door.stderr ?? "");
  return door.status === 0 ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main());
