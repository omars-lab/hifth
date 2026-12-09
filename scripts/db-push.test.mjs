/**
 * The live database is pushed only by `make db-push` / `make db-config-push`, and each takes a fresh,
 * checked copy of readers' data first. The owner allowed pushes on that condition (2026-12-08:
 * "fine if we push to small dbs if our script auto backs up / we can easily restore"), so the
 * order is the promise: copy, prove the copy and the practised restore are recent, preview, push.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const plan = (target) =>
  execFileSync("make", ["-n", target], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
const at = (lines, re) => lines.findIndex((l) => re.test(l));

for (const [target, push] of [["db-push", /db push --remote --yes/], ["db-config-push", /config push --yes/]]) {
  test(`${target}: copies readers' data, checks it, previews, then pushes`, () => {
    const lines = plan(target);
    const copy = at(lines, /backup-reader-data\.mjs run --only list\b/);
    const fresh = at(lines, /backup-reader-data\.mjs status --max-days/);
    const preview = at(lines, target === "db-push" ? /db push --remote --dry-run/ : /echo n \| .*config push/);
    const live = at(lines, push);
    assert.ok(copy >= 0 && fresh > copy && preview > fresh && live > preview, lines.join("\n"));
    assert.match(lines[copy], /\.nvm\/versions\/node\/v\d+[^:]*\/bin:/,
      "the copy runs on the repo's Node: wrangler refuses the laptop's default v18");
    assert.ok(lines.every((l) => !/supabase /.test(l) || /--profile ~\/\.supabase\/profiles\/hifth\.yaml/.test(l)),
      "every hosted supabase command names hifth's own sign-in");
  });
}

test("the shared settings allow the backed-up pushes, never a raw live push", () => {
  const allow = JSON.parse(readFileSync(join(ROOT, ".claude/settings.json"), "utf8")).permissions.allow;
  assert.ok(allow.includes("Bash(make db-push)") && allow.includes("Bash(make db-config-push)"));
  assert.deepEqual(allow.filter((r) => /push .*--yes/.test(r)), []);
});
