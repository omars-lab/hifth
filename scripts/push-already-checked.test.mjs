/**
 * A push whose commits already passed every push check on this laptop skips
 * the suite. GitHub drops a push's connection when the hook keeps it waiting
 * too long (twice on 2026-12-01, after 42 and 56 minutes of passing checks),
 * and before this, every retry ran the whole suite again. Each test builds a
 * made-up repository, records a pass the way `make pre-push` does, and feeds
 * the real script what git hands the hook.
 *
 * Run with the other script tests: pnpm test:scripts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { fixtureEnv } from "./gate-fixture.mjs";

const SCRIPT = fileURLToPath(new URL("push-already-checked.mjs", import.meta.url));
const ZERO = "0".repeat(40);
const env = fixtureEnv();

function repo() {
  const dir = mkdtempSync(join(tmpdir(), "hifth-push-checked-"));
  const git = (...args) => execFileSync("git", args, { cwd: dir, env, encoding: "utf8" }).trim();
  git("init", "-q");
  git("config", "user.email", "made-up@example.invalid");
  git("config", "user.name", "Made Up");
  writeFileSync(join(dir, "a.txt"), "one\n");
  git("add", "a.txt");
  git("commit", "-q", "-m", "one");
  return { dir, git };
}

const run = (dir, args, input = "") => {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, env, input, encoding: "utf8" });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};
const pushOf = (sha) => `refs/heads/x ${sha} refs/heads/x ${ZERO}\n`;
const passOnce = (dir) => {
  assert.equal(run(dir, ["--begin"]).status, 0);
  return run(dir, ["--mark"]);
};

test("a commit that has not passed the checks here runs them", () => {
  const { dir, git } = repo();
  assert.equal(run(dir, [], pushOf(git("rev-parse", "HEAD"))).status, 1);
});

test("a commit that passed on a clean tree skips them, and says which pass it used", () => {
  const { dir, git } = repo();
  const head = git("rev-parse", "HEAD");
  const marked = passOnce(dir);
  assert.equal(marked.status, 0);
  assert.match(marked.out, /recorded/);
  const r = run(dir, [], pushOf(head));
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, new RegExp(`${head.slice(0, 8)}.*already passed every push check`));
});

test("a pass is not recorded when the tree had changes, so the next push still runs them", () => {
  const { dir, git } = repo();
  writeFileSync(join(dir, "a.txt"), "edited\n");
  const marked = passOnce(dir);
  assert.equal(marked.status, 0, "a pass that cannot be recorded never fails the push");
  assert.match(marked.out, /not recorded/);
  assert.equal(run(dir, [], pushOf(git("rev-parse", "HEAD"))).status, 1);
});

test("an untracked file counts as a change", () => {
  const { dir, git } = repo();
  writeFileSync(join(dir, "new.txt"), "new\n");
  assert.match(passOnce(dir).out, /not recorded/);
  assert.equal(run(dir, [], pushOf(git("rev-parse", "HEAD"))).status, 1);
});

// The comment server adds a line to a thread's file each time a page is opened
// (where the comment sits now). In a worktree that serves pages those files are
// always changed, so no pass was ever recorded there: on 2026-12-21 a push
// passed every check in 24 minutes and did not reach GitHub (the cause was not
// found: the log held no line from git at all), and the retry had to run them
// all again. No push check reads those files.
test("a comment thread's file the comment server added to does not stop a pass being recorded", () => {
  const { dir, git } = repo();
  mkdirSync(join(dir, ".page-comments", "threads"), { recursive: true });
  writeFileSync(join(dir, ".page-comments", "threads", "t_made_up.jsonl"), '{"ev":"open"}\n');
  git("add", ".page-comments/threads/t_made_up.jsonl");
  git("commit", "-q", "-m", "a thread");
  const head = git("rev-parse", "HEAD");
  writeFileSync(join(dir, ".page-comments", "threads", "t_made_up.jsonl"), '{"ev":"open"}\n{"ev":"anchor"}\n');
  writeFileSync(join(dir, ".page-comments", "threads", "t_new.jsonl"), '{"ev":"open"}\n');
  assert.match(passOnce(dir).out, /recorded for/);
  assert.equal(run(dir, [], pushOf(head)).status, 0);
});

test("any other file beside the comment threads still counts as a change", () => {
  const { dir, git } = repo();
  mkdirSync(join(dir, ".page-comments"), { recursive: true });
  writeFileSync(join(dir, ".page-comments", "settings.json"), "{}\n");
  assert.match(passOnce(dir).out, /not recorded/);
  assert.equal(run(dir, [], pushOf(git("rev-parse", "HEAD"))).status, 1);
});

test("a pass is not recorded when the commit moved while the checks ran", () => {
  const { dir, git } = repo();
  assert.equal(run(dir, ["--begin"]).status, 0);
  writeFileSync(join(dir, "a.txt"), "two\n");
  git("commit", "-q", "-am", "two");
  assert.match(run(dir, ["--mark"]).out, /not recorded/);
  assert.equal(run(dir, [], pushOf(git("rev-parse", "HEAD"))).status, 1);
});

test("a later commit is not covered by an earlier pass", () => {
  const { dir, git } = repo();
  passOnce(dir);
  writeFileSync(join(dir, "a.txt"), "two\n");
  git("commit", "-q", "-am", "two");
  assert.equal(run(dir, [], pushOf(git("rev-parse", "HEAD"))).status, 1);
});

test("a commit reworded after its pass is checked again, since two checks read the commit itself", () => {
  // Same files, new commit: the label check and the secret scan of history
  // read the commit and its message, so a pass over the old one proves
  // nothing about the new one.
  const { dir, git } = repo();
  passOnce(dir);
  git("commit", "-q", "--amend", "-m", "reworded");
  assert.equal(run(dir, [], pushOf(git("rev-parse", "HEAD"))).status, 1);
});

test("a push of two refs skips only when both passed", () => {
  const { dir, git } = repo();
  const first = git("rev-parse", "HEAD");
  passOnce(dir);
  writeFileSync(join(dir, "a.txt"), "two\n");
  git("commit", "-q", "-am", "two");
  const second = git("rev-parse", "HEAD");
  assert.equal(run(dir, [], pushOf(first) + pushOf(second)).status, 1);
  passOnce(dir);
  assert.equal(run(dir, [], pushOf(first) + pushOf(second)).status, 0);
});

test("a delete-only push still skips, and no input or a line it cannot read runs the checks", () => {
  const { dir, git } = repo();
  passOnce(dir);
  assert.equal(run(dir, [], `(delete) ${ZERO} refs/heads/old ${git("rev-parse", "HEAD")}\n`).status, 0);
  assert.equal(run(dir, [], "").status, 1);
  assert.equal(run(dir, [], `${git("rev-parse", "HEAD")}\n`).status, 1);
});

test("--mark without --begin records nothing", () => {
  const { dir, git } = repo();
  assert.match(run(dir, ["--mark"]).out, /not recorded/);
  assert.equal(run(dir, [], pushOf(git("rev-parse", "HEAD"))).status, 1);
});

test("the push check asks the script first, and records a pass only after every check", () => {
  const ROOT = fileURLToPath(new URL("..", import.meta.url));
  const plan = spawnSync("make", ["-n", "-C", ROOT, "pre-push"], { input: "", encoding: "utf8", env }).stdout;
  const asks = plan.indexOf("push-already-checked.mjs ||");
  const begin = plan.indexOf("push-already-checked.mjs --begin");
  const checks = plan.search(/make -s pre-push-checks/);
  const mark = plan.indexOf("push-already-checked.mjs --mark");
  assert.ok(asks >= 0 && begin > asks && checks > begin && mark > checks, plan);
});

test("a dry run of the push check never records a pass", () => {
  // make runs any line that calls $(MAKE) even under `make -n`, so a record
  // step sharing a line with the checks' $(MAKE) call would mark the commit
  // as passed with no check run. Each step must sit on a line of its own.
  const ROOT = fileURLToPath(new URL("..", import.meta.url));
  const lines = readFileSync(join(ROOT, "Makefile"), "utf8").split("\n");
  const steps = lines.filter((l) => /push-already-checked\.mjs --(begin|mark)/.test(l));
  assert.equal(steps.length, 2, steps.join("\n"));
  for (const l of steps) assert.doesNotMatch(l, /\$\(MAKE\)/, l);
});
