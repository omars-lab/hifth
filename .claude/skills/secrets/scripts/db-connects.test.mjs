// The database check prints one word and never the address or psql's message.
//
// Every address here is made up and points at a closed local port, so it is always refused.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "db-connects.mjs");
const MADE_UP = "postgresql://made_up_user.madeupref:made-up-password-123@127.0.0.1:1/postgres";

const run = (env) => spawnSync(process.execPath, [SCRIPT], { env: { PATH: process.env.PATH, ...env }, encoding: "utf8" });

test("a refused address prints only 'refused' and the entry's name", () => {
  const r = run({ SUPABASE_DB_URL: MADE_UP });
  assert.equal(r.status, 1);
  assert.equal(r.stdout.trim(), "refused: SUPABASE_DB_URL");
  for (const part of ["made_up_user", "madeupref", "made-up-password-123", "127.0.0.1"]) {
    assert.ok(!r.stdout.includes(part) && !r.stderr.includes(part), `printed ${part}`);
  }
});

test("with a key file, two copies of one address match and a different address does not", () => {
  const dir = mkdtempSync(join(tmpdir(), "db-connects-"));
  const k1 = join(dir, "k1");
  const k2 = join(dir, "k2");
  const fp = (url, key) => {
    const r = spawnSync(process.execPath, [SCRIPT, "--salt-file", key], { env: { PATH: process.env.PATH, SUPABASE_DB_URL: url }, encoding: "utf8" });
    assert.ok(!r.stdout.includes(readFileSync(key, "utf8")), "the key is never printed");
    return r.stdout.match(/fingerprint ([0-9a-f]{8})\)/)[1];
  };
  assert.equal(fp(MADE_UP, k1), fp(MADE_UP, k1));
  assert.notEqual(fp(MADE_UP, k1), fp(MADE_UP.replace("123", "456"), k1));
  assert.notEqual(fp(MADE_UP, k1), fp(MADE_UP, k2), "a new key gives a new fingerprint");
});

test("a missing entry says so and exits 2", () => {
  const r = run({});
  assert.equal(r.status, 2);
  assert.match(r.stdout, /missing: SUPABASE_DB_URL/);
});

// --logins: one line for each laptop tool's own login (scripts/lib/db-logins.mjs), so after the
// owner sets their passwords one command says which connect.
const { LOGINS } = await import("../../../../scripts/lib/db-logins.mjs");
const NAMES = Object.values(LOGINS).map((l) => l.name);
const runLogins = (env) => spawnSync(process.execPath, [SCRIPT, "--logins"], { env: { PATH: process.env.PATH, ...env }, encoding: "utf8" });

test("--logins checks every tool login by name and prints no part of an address", () => {
  const r = runLogins({ [LOGINS.counter.name]: MADE_UP });
  assert.equal(r.status, 1, "a refused login fails the check");
  const lines = r.stdout.trim().split("\n");
  assert.equal(lines.length, NAMES.length);
  assert.ok(lines.includes(`refused: ${LOGINS.counter.name}`), r.stdout);
  for (const n of NAMES.filter((n) => n !== LOGINS.counter.name)) assert.ok(lines.some((l) => l.startsWith(`missing: ${n}`)), `${n} not reported`);
  for (const part of ["made_up_user", "madeupref", "made-up-password-123", "127.0.0.1"]) {
    assert.ok(!r.stdout.includes(part) && !r.stderr.includes(part), `printed ${part}`);
  }
});

test("--logins with nothing saved says each is missing and how to save it, and exits 2", () => {
  const r = runLogins({});
  assert.equal(r.status, 2);
  for (const n of NAMES) assert.match(r.stdout, new RegExp(`missing: ${n}.*make env-set NAME=${n}`));
});

test("--logins never stands the owner's address in for a tool's", () => {
  const r = runLogins({ ["SUPABASE_DB_" + "URL"]: MADE_UP });
  assert.equal(r.status, 2);
  assert.doesNotMatch(r.stdout, /refused|connects/);
});
