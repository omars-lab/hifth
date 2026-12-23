// The secret scan before each commit must refuse an Apple signing key (.p8),
// and git must not even offer to stage one. The key is made fresh at run time,
// so this file holds no key of its own for the scan to trip on.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const repo = resolve(import.meta.dirname, "..");

import { fixtureEnv } from "./gate-fixture.mjs";

// Run from a git hook, this test inherits GIT_DIR, GIT_INDEX_FILE and the
// like, which point at the real repository: written first without the shared
// fixtureEnv(), its `git init` turned the real repo bare and its `git add`
// staged the made-up key into the commit being made (2026-11-09). Every git
// call below runs without them.
const env = fixtureEnv();
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { env, encoding: "utf8", ...opts });

function freshRepo() {
  const dir = mkdtempSync(join(tmpdir(), "hifth-secrets-"));
  execFileSync("git", ["init", "-q", dir], { env });
  copyFileSync(join(repo, ".gitleaks.toml"), join(dir, ".gitleaks.toml"));
  copyFileSync(join(repo, ".gitignore"), join(dir, ".gitignore"));
  return dir;
}

function appleStyleKey() {
  // An App Store Connect key is an EC P-256 private key in PKCS#8 form.
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  return privateKey.export({ type: "pkcs8", format: "pem" });
}

test("git ignores a .p8 signing key, so it is never offered for a commit", () => {
  const dir = freshRepo();
  try {
    writeFileSync(join(dir, "AuthKey_TEST.p8"), appleStyleKey());
    const r = run("git", ["-C", dir, "check-ignore", "-q", "AuthKey_TEST.p8"]);
    assert.equal(r.status, 0, ".gitignore does not cover *.p8");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the pre-commit secret scan refuses a staged signing key", () => {
  const dir = freshRepo();
  try {
    writeFileSync(join(dir, "key.txt"), appleStyleKey());
    execFileSync("git", ["-C", dir, "add", "key.txt"], { env });
    const r = run(
      "gitleaks",
      ["git", "--staged", "--redact", "--no-banner", "--config", ".gitleaks.toml"],
      { cwd: dir },
    );
    assert.notEqual(r.error?.code, "ENOENT", "gitleaks is not installed");
    assert.equal(r.status, 1, `the scan let a private key through:\n${r.stdout}${r.stderr}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// A Supabase project's address names the project, and project IDs stay out of this public
// repo (the security review of 2026-11-14 found one in a memory note). The made-up ID is
// built at run time, so this file has none for the scan to trip on.
function scanStaged(name, text) {
  const dir = freshRepo();
  try {
    writeFileSync(join(dir, name), text);
    execFileSync("git", ["-C", dir, "add", name], { env });
    const r = run("gitleaks", ["git", "--staged", "--redact", "--no-banner", "--config", ".gitleaks.toml"], { cwd: dir });
    assert.notEqual(r.error?.code, "ENOENT", "gitleaks is not installed");
    return r;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const madeUpRef = Array.from({ length: 20 }, (_, i) => String.fromCharCode(97 + ((i * 7) % 26))).join("");

test("the pre-commit secret scan refuses a Supabase project's address", () => {
  const r = scanStaged("note.md", `The list lives at https://${madeUpRef}.supabase.co today.\n`);
  assert.equal(r.status, 1, `the scan let a project address through:\n${r.stdout}${r.stderr}`);
});

test("the pre-commit secret scan refuses a Supabase project ID given to the CLI", () => {
  const r = scanStaged("steps.md", `supabase link --project-ref ${madeUpRef}\n`);
  assert.equal(r.status, 1, `the scan let a project ID through:\n${r.stdout}${r.stderr}`);
});

test("the shared connection host names no project, so the scan lets it through", () => {
  const r = scanStaged("steps.md", "Connect through aws-0-us-east-1.pooler.supabase.com on port 6543.\n");
  assert.equal(r.status, 0, `the scan refused a host that names no project:\n${r.stdout}${r.stderr}`);
});

// The guard for the comment above: run this file the way a commit hook in a
// worktree does (this repo is worked in worktrees), with GIT_DIR and
// GIT_INDEX_FILE pointing at a stand-in worktree's git folder, and check the
// stand-in is left as it was: not turned bare, nothing staged.
test("run from a commit hook, it leaves the hook's own repository alone", { skip: process.env.HIFTH_SECRETS_INNER }, () => {
  const top = mkdtempSync(join(tmpdir(), "hifth-decoy-"));
  const main = join(top, "main");
  const wt = join(top, "wt");
  try {
    execFileSync("git", ["init", "-q", main], { env });
    execFileSync("git", ["-C", main, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "start"], { env });
    execFileSync("git", ["-C", main, "worktree", "add", "-q", "-b", "wt", wt], { env });
    const gitDir = join(main, ".git", "worktrees", "wt");
    const r = spawnSync(process.execPath, ["--test", import.meta.filename], {
      cwd: wt,
      encoding: "utf8",
      env: { ...env, NODE_TEST_CONTEXT: undefined, HIFTH_SECRETS_INNER: "1", GIT_DIR: gitDir, GIT_INDEX_FILE: join(gitDir, "index") },
    });
    assert.equal(r.status, 0, `the inner run failed:\n${r.stdout}${r.stderr}`);
    const bare = run("git", ["-C", main, "config", "--get", "core.bare"]).stdout.trim();
    assert.equal(bare, "false", "the test turned the hook's repository bare");
    const staged = run("git", ["-C", wt, "diff", "--cached", "--name-only"]).stdout.trim();
    assert.equal(staged, "", `the test staged files into the hook's repository: ${staged}`);
  } finally {
    rmSync(top, { recursive: true, force: true });
  }
});

// A real mail address stays out of this public repo: a recipient's, a reader's, the owner's
// (the owner, 2026-12-22: "make sure sensitive email content is not checked in"). Ours and
// made-up ones pass. Every address below is put together at run time, so this file holds
// none for the scan to trip on.
const at = (who, where) => [who, where].join("@");

test("the scan refuses a staged file that holds a real-looking mail address", () => {
  const r = scanStaged("recipients.md", `Send it to ${at("dana.rivers", "mailbox-co.net")} by Friday.\n`);
  assert.equal(r.status, 1, `the scan let a mail address through:\n${r.stdout}${r.stderr}`);
  // The same sentence with one of our own addresses passes, so it is the address that is refused.
  const ours = scanStaged("recipients.md", `Send it to ${at("hello", "hifth.app")} by Friday.\n`);
  assert.equal(ours.status, 0, `the scan refused our own address:\n${ours.stdout}${ours.stderr}`);
});

test("the scan refuses one inside a JSON job file too", () => {
  const r = scanStaged("job.json", JSON.stringify({ mails: [{ to: at("k.adams", "uni-example-dept.ac.uk") }] }));
  assert.equal(r.status, 1, `the scan let a mail address through:\n${r.stdout}${r.stderr}`);
});

for (const [what, text] of [
  ["our own addresses", `Write to ${at("hello", "hifth.app")} or ${at("list", "news.hifth.app")}.`],
  ["a made-up address on a domain kept for examples", `${at("reader", "example.com")} ${at("a", "db.example.test")} ${at("x", "privaterelay.example")} ${at("Mixed", "Example.ORG")}`],
  ["a picture's file name", `<img src="shots/${at("hero", "2x.png")}">`],
  ["a git address", `git clone ${at("git", "github.com")}:someone/repo.git`],
  ["a tool's no-reply address", `Co-Authored-By: A Tool <${at("noreply", "tool-maker.com")}>`],
  ["a database host", `postgres://${at("user", "aws-0-us-east-1.pooler.supabase.com")}:6543/postgres`],
  ["a package and its version", `${at("vite", "7.1.1")} ${at("@types/node", "22.0.0")}`],
]) {
  test(`the scan lets ${what} through`, () => {
    const r = scanStaged("notes.md", `${text}\n`);
    assert.equal(r.status, 0, `the scan refused ${what}:\n${r.stdout}${r.stderr}`);
  });
}
