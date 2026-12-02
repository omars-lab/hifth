// The laptop tools' own database logins: the helper, the migration that makes them, and the
// saved-address shapes all name the same four, and a tool with no address stops and says how
// to save one. Design: docs/design/database-row-security.md (option B, step 3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { LOGINS, loginAddress } from "./lib/db-logins.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(REPO, p), "utf8");

test("the helper's logins are the ones the migration makes", () => {
  const sql = read("supabase/migrations/20261201000002_tool_logins.sql");
  const made = [...sql.matchAll(/\('([a-z_]+)', (?:true|false)\)/g)].map((m) => m[1]).sort();
  assert.deepEqual(Object.values(LOGINS).map((l) => l.login).sort(), made);
});

test("every login's address has a saved shape under its own user name", () => {
  const local = read("scripts/env/lib/formats_local.py");
  const block = local.match(/SUPABASE_LOGINS\s*=\s*\{([^}]*)\}/);
  assert.ok(block, "formats_local.py has no SUPABASE_LOGINS list");
  const shapes = Object.fromEntries([...block[1].matchAll(/'([A-Z_]+)':\s*'([a-z_]+)'/g)].map((m) => [m[1], m[2]]));
  assert.deepEqual(shapes, Object.fromEntries(Object.values(LOGINS).map((l) => [l.name, l.login])));
});

test("a tool with no address is refused, told which login it is and how to save it", () => {
  const r = loginAddress("reader", {});
  assert.equal(r.address, undefined);
  assert.match(r.error, new RegExp(`${LOGINS.reader.name} is not loaded`));
  assert.match(r.error, /qul_reader/);
  assert.match(r.error, new RegExp(`make env-set NAME=${LOGINS.reader.name}`));
});

test("a tool is never handed the owner's address in place of its own", () => {
  const owner = { ["SUPABASE_DB_" + "URL"]: "postgresql://postgres.x:y@h:5432/postgres" };
  assert.ok(loginAddress("counter", owner).error);
  assert.equal(loginAddress("counter", { [LOGINS.counter.name]: "postgresql://a" }).address, "postgresql://a");
});

// A command line is readable by every other program on the laptop (ps), and an address carries
// its password; so psql gets the address in its environment, never as an argument.
test("no tool puts a database address on psql's command line", () => {
  const tools = [
    "packages/etl/scripts/ingest-qul-supabase.mjs",
    "packages/etl/scripts/qul-page-fixture.mjs",
    "packages/etl/scripts/qul-page-fixtures-all.mjs",
    ".claude/skills/secrets/scripts/db-connects.mjs",
    ".claude/skills/deploy-site/scripts/list-count.mjs",
    ".claude/skills/deploy-site/scripts/backup-reader-data.mjs",
  ];
  for (const t of tools) {
    const src = read(t);
    assert.doesNotMatch(src, /(?:findPsql\(\)|psql), \[\s*(?:DB\.address|DB_URL|url|address)\b/, `${t} passes the address as psql's first argument`);
  }
});

test("an unknown job is a mistake in the code, not a missing setting", () => {
  assert.throws(() => loginAddress("nobody", {}), /no login for/);
});
