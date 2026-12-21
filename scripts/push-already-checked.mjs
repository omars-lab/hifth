#!/usr/bin/env node
/**
 * Says whether a push can skip the checks, so `make pre-push` runs them only
 * when they have something new to look at. Two cases skip:
 *
 *   - every ref is a branch delete (scripts/push-deletes-only.mjs), or
 *   - every commit the push sends already passed every push check on this
 *     laptop, from a clean working tree.
 *
 * Why the second: git opens the connection to GitHub before it runs the hook,
 * and GitHub drops a connection kept waiting too long. On 2026-12-01 two pushes
 * passed every check (42 and 56 minutes on a busy laptop) and then died with
 * "Broken pipe", and each retry ran the whole suite again. Now the pass is
 * recorded, and the retry costs seconds. Running `make pre-push` by hand before
 * pushing records it too, with no connection held open.
 *
 * The record is per worktree, in its own git folder (never committed), one
 * line per pass: "<commit> <time>". A pass is recorded only when the working
 * tree was clean (untracked files included; the comment threads' files left
 * out, see cleanState) when the checks began and when they ended, at the same
 * commit, because most checks read the files on disk, not the commit. Keyed by the exact commit, not its files, because two checks
 * read the commit itself (its labels, and the secret scan of history): a
 * commit reworded or amended is a new commit and is checked again.
 *
 *   node scripts/push-already-checked.mjs           # the hook: reads git's refs on stdin
 *   node scripts/push-already-checked.mjs --begin   # before the checks
 *   node scripts/push-already-checked.mjs --mark    # after every check passed
 *
 * It fails closed: no input, a line it cannot read, or one commit with no pass
 * exits 1, and every check runs. A pass that cannot be recorded says so and
 * exits 0, so it never fails a push whose checks passed.
 *
 * Tested by scripts/push-already-checked.test.mjs.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deletesOnly } from "./push-deletes-only.mjs";

const ZERO = /^0{40}$|^0{64}$/;
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const gitDir = () => git("rev-parse", "--absolute-git-dir");
const RECORD = "hifth-checked-commits";
const BEGAN = "hifth-checks-began";

/** The commits a push sends, or null when a line cannot be read. Deletes send none. */
export function pushedCommits(input) {
  const lines = input.split("\n").filter((l) => l.trim() !== "");
  const out = [];
  for (const line of lines) {
    const fields = line.trim().split(/\s+/);
    if (fields.length !== 4 || !/^[0-9a-f]{40}([0-9a-f]{24})?$/.test(fields[1])) return null;
    if (!ZERO.test(fields[1])) out.push(fields[1]);
  }
  return out;
}

/** The commits that passed, with when. */
function passes() {
  const file = join(gitDir(), RECORD);
  if (!existsSync(file)) return new Map();
  return new Map(
    readFileSync(file, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((l) => l.split(" "))
      .map(([commit, at]) => [commit, at]),
  );
}

/**
 * The commit checked out, when the working tree is clean; else null.
 *
 * The comment threads' files are left out. The comment server adds a line to
 * one each time a page is opened, so in a worktree that serves pages they are
 * always changed, and no pass was ever recorded there (2026-12-21: 24 minutes
 * of passing checks, a push that did not reach GitHub for a cause not found,
 * and a retry that ran them all again). No push check reads them.
 */
function cleanState() {
  const changed = git("status", "--porcelain", "--untracked-files=all", "--", ":(top)", ":(top,exclude).page-comments/threads");
  if (changed !== "") return null;
  return git("rev-parse", "HEAD");
}

function begin() {
  const file = join(gitDir(), BEGAN);
  const state = cleanState();
  if (state) writeFileSync(file, `${state}\n`);
  else rmSync(file, { force: true });
}

function mark() {
  const file = join(gitDir(), BEGAN);
  const began = existsSync(file) ? readFileSync(file, "utf8").trim() : null;
  rmSync(file, { force: true });
  const now = cleanState();
  if (!began || !now || began !== now) {
    const why = !began
      ? "the working tree had changes when they began (or --begin never ran)"
      : !now
        ? "the working tree has changes now"
        : "the commit moved while they ran";
    console.log(`pre-push: every check passed, but the pass is not recorded: ${why}. The next push of this commit runs them again.`);
    return;
  }
  appendFileSync(join(gitDir(), RECORD), `${now} ${new Date().toISOString()}\n`);
  console.log(`pre-push: pass recorded for ${now.slice(0, 8)}; a push of this commit now skips the checks.`);
}

async function readStdin() {
  // A terminal means a person ran it, not git: never wait for input.
  if (process.stdin.isTTY) return "";
  let input = "";
  try {
    process.stdin.setEncoding("utf8");
    for await (const chunk of process.stdin) input += chunk;
  } catch {
    return "";
  }
  return input;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = process.argv[2];
  if (arg === "--begin") {
    begin();
    process.exit(0);
  }
  if (arg === "--mark") {
    try {
      mark();
    } catch (e) {
      console.log(`pre-push: every check passed, but the pass is not recorded: ${e.message.split("\n")[0]}`);
    }
    process.exit(0);
  }
  const input = await readStdin();
  if (deletesOnly(input)) {
    console.log("pre-push: every ref in this push is a branch delete, so no code leaves the machine; checks skipped.");
    process.exit(0);
  }
  const commits = pushedCommits(input);
  if (!commits || commits.length === 0) process.exit(1);
  const seen = passes();
  const found = commits.map((c) => seen.get(c));
  if (found.some((p) => !p)) process.exit(1);
  for (const [i, c] of commits.entries()) {
    console.log(`pre-push: ${c.slice(0, 8)} already passed every push check on this laptop (${found[i]}); checks skipped.`);
  }
  process.exit(0);
}
