// The save step (scripts/env/env-sync.sh encrypt) finds the plain settings files by pattern, so
// a new .env.<name> is covered the day it is made. Found 2026-12-03: it also took a dated backup
// made before a risky change (.env.before-<date>) and wrote its encrypted copy beside the real
// one, where the ignore rules let it be committed. Backups are left alone, and never committable.
// Every file here is made up; `list` names files and reads no value.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SYNC = join(ROOT, "scripts", "env", "env-sync.sh");

test("the save step encrypts the settings files, never a backup copy beside them", () => {
  const dir = mkdtempSync(join(tmpdir(), "settings-save-"));
  for (const f of [".env", ".env.production", ".env.before-2026-12-03", ".env.backup", ".env.bak",
                   ".env.old", ".env~", ".env.keys", ".env.example", ".env.encrypted"]) {
    writeFileSync(join(dir, f), "MADE_UP='x'\n");
  }
  const r = spawnSync("bash", [SYNC, "list"], { cwd: dir, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.stdout.trim().split("\n").sort(), [".env", ".env.production"]);
});

test("an encrypted backup copy can never be committed by an ordinary add", () => {
  const ignored = (p) => spawnSync("git", ["check-ignore", "-q", "--no-index", p], { cwd: ROOT }).status === 0;
  assert.ok(ignored(".env.before-2026-12-03.encrypted"), "a dated backup's encrypted copy is ignored");
  assert.ok(ignored(".env.backup.encrypted"));
  assert.ok(!ignored(".env.encrypted"), "the real encrypted copy is still committed");
  assert.ok(!ignored(".env.production.encrypted"));
});
