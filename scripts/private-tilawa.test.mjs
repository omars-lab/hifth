import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { privateTilawa } from "./lib/private-tilawa.mjs";

test("a second working copy keeps its recordings in the main one", () => {
  const top = realpathSync(mkdtempSync(join(tmpdir(), "private-tilawa-")));
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));
  const git = (...args) => execFileSync("git", ["-c", "user.name=made-up", "-c", "user.email=made-up@example.test", "-c", "core.hooksPath=/dev/null", ...args], { env, stdio: "ignore" });
  try {
    git("init", join(top, "main"));
    git("-C", join(top, "main"), "commit", "--allow-empty", "-m", "made up");
    git("-C", join(top, "main"), "worktree", "add", join(top, "second"));
    assert.equal(privateTilawa(join(top, "main")), join(top, "main", "private", "tilawa"));
    assert.equal(privateTilawa(join(top, "second")), join(top, "main", "private", "tilawa"));
  } finally {
    rmSync(top, { recursive: true });
  }
});
