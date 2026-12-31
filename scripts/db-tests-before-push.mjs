#!/usr/bin/env node
/**
 * Before a commit or a push: run the database's own access tests
 * (supabase/tests/) when the change touches anything under supabase/, then try
 * the public door from outside (scripts/db-front-door.mjs). Together they prove,
 * on a test copy of the database, that each key and each tool login reaches
 * only what its job needs (docs/design/database-row-security.md).
 *
 *   - Nothing changed there: say it was skipped, and pass.
 *   - Changed: send the database folder to the Mac Studio, which makes a new
 *     database from it, runs the tests there and removes it
 *     (scripts/db-tests-on-studio.sh). The commit does not exist yet, or is not
 *     pushed yet, so the Studio can't fetch it. If the Studio can't be reached,
 *     refuse: never run here instead without being asked.
 *   - Asked to run here (HIFTH_DB_TESTS=here, or SUPABASE_WORKDIR names a
 *     copy), and the local copy is up: give it any database change it has
 *     not had yet (a copy that missed one fails for the wrong reason), then
 *     run the tests.
 *   - Asked to run here, and the local copy is down: refuse, naming the command
 *     that starts it.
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
import { existsSync } from "node:fs";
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
 * for by hand), where the tests run ("studio" or "here"), whether the copy here is up, and what
 * asked: "push" (a branch), "commit" (what is staged) or "always" (by hand).
 */
export function decide({ changed, running, mode = "push", where = "here" }) {
  const scope = mode === "commit" ? "commit" : "branch";
  if (mode !== "always" && changed && changed.length === 0) {
    return { action: "skip", say: `  database access tests skipped: this ${scope} changes nothing under supabase/` };
  }
  if (where === "studio") return { action: "run", say: "  database access tests: running on the Mac Studio, in a new database (about a minute)" };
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

/** Where the tests run: on the Studio, unless asked to run here or pointed at a copy here. */
export function whereToRun(env) {
  return env.HIFTH_DB_TESTS === "here" || ![undefined, "", "."].includes(env.SUPABASE_WORKDIR) ? "here" : "studio";
}

/** The files the Studio needs, as a tar: what is staged, the branch's last commit, or the files as they are now. */
function bundle(mode) {
  const files = ["supabase", "scripts/db-tests-before-push.mjs", "scripts/db-tests-on-studio.sh", DOOR_TEST];
  const git = (...args) => spawnSync("git", args, { maxBuffer: 1 << 28 });
  if (mode !== "always") {
    const tree = mode === "commit" ? git("write-tree").stdout.toString().trim() : "HEAD";
    return git("archive", "--format=tar", tree, "--", ...files);
  }
  // A file deleted here but not staged is still listed; tar would stop at it.
  const listed = git("ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ...files).stdout;
  const names = String(listed ?? "").split("\0").filter((n) => n && existsSync(n)).join("\0");
  return spawnSync("tar", ["--null", "-cf", "-", "-T", "-"], { input: names, maxBuffer: 1 << 28 });
}

/** What to type to run the tests on this Mac instead: the same commit or push again, since no pass is kept between them. */
export const hereInstead = (mode) =>
  `supabase start, then HIFTH_DB_TESTS=here ${{ commit: "git commit, as before", push: "git push", always: "make notify-db-test" }[mode]}`;

function onStudio(mode) {
  const tar = bundle(mode);
  if (tar.status !== 0 || !tar.stdout?.length) {
    console.error(`ev=db_tests_refused msg="could not gather the database files to send: ${String(tar.stderr ?? "").trim()}"`);
    return 1;
  }
  const host = process.env.REMOTE_RUN_HOST || "studio";
  const start =
    'mkdir -p "$HOME/remote-runs/work" && d=$(mktemp -d "$HOME/remote-runs/work/hifth-db-XXXXXX") && tar -xf - -C "$d" && exec bash "$d/scripts/db-tests-on-studio.sh" "$d"';
  const r = spawnSync("ssh", ["-T", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10", "-o", "ServerAliveInterval=30", host, start], {
    input: tar.stdout,
    maxBuffer: 1 << 28,
  });
  process.stdout.write(blankRef(String(r.stdout ?? "")));
  process.stderr.write(blankRef(String(r.stderr ?? "")));
  if (r.status === 0) return 0;
  if (r.status === 255 || r.status === null) {
    console.error(
      `ev=db_tests_refused msg="the Mac Studio (${host}) could not be reached, or the connection dropped. Is it awake? To run them on this Mac instead: ${hereInstead(mode)}"`,
    );
  }
  return 1;
}

function main() {
  const where = whereToRun(process.env);
  const mode = process.argv.includes("--always") ? "always" : process.argv.includes("--staged") ? "commit" : "push";
  const changed = mode === "always" ? null : changedFiles(mode);
  // Ask whether the copy is running only when the answer matters: a commit that
  // touches nothing under supabase/ should not wait on Docker.
  const skip = mode !== "always" && changed && changed.length === 0;
  const d = decide({ changed, running: skip || where === "studio" ? false : supabase("status").ok, mode, where });
  if (d.action === "refuse") {
    console.error(d.say);
    return 1;
  }
  console.log(d.say);
  if (d.action === "skip") return 0;
  if (where === "studio") return onStudio(mode);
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
