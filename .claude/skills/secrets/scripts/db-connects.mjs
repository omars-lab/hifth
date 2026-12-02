#!/usr/bin/env node
// Does the saved database address still let us in? Prints one word and nothing else.
//
// After a password reset, the leak is closed only when the new address connects and the old
// one is refused. psql's own error names the database user, which carries the project's id,
// so this never shows psql's output: it prints "connects" or "refused", and exits 0 or 1.
//
//   npx dotenvx run -q -f .env -- node .claude/skills/secrets/scripts/db-connects.mjs
//   npx dotenvx run -q -f <old>/.env.encrypted -fk .env.keys -- node .claude/skills/secrets/scripts/db-connects.mjs
//
// It reads SUPABASE_DB_URL (or the entry named by --name) from the environment.
//
// --logins checks each laptop tool's own login instead (scripts/lib/db-logins.mjs), one line
// each: connects, refused, or missing with the command that saves it. It exits 0 when all
// connect, 1 when any is refused, 2 when none is refused but some are missing. It never uses
// the owner's address in a tool's place.
import { spawnSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { findPsql, pgEnvFrom } from "../../../../packages/etl/scripts/lib/psql.mjs";
import { LOGINS } from "../../../../scripts/lib/db-logins.mjs";

/** Whether one address lets us in. psql gets the address in its environment, never its command line. */
function connects(url) {
  const pg = pgEnvFrom(url);
  if (!pg) return { ok: false, why: " (not a postgres:// address)" };
  const r = spawnSync(findPsql(), ["-t", "-A", "-X", "-q", "-c", "select 1"], {
    env: { ...process.env, ...pg, PGCONNECT_TIMEOUT: "10" },
    stdio: "ignore", // never show psql's message: it names the database user
    timeout: 20000,
  });
  return { ok: r.status === 0, why: r.error ? " (psql did not run)" : "" };
}

if (process.argv.includes("--logins")) {
  let refused = 0;
  let missing = 0;
  for (const l of Object.values(LOGINS)) {
    const url = process.env[l.name];
    if (!url) {
      missing++;
      console.log(`missing: ${l.name} is not set (the ${l.login} login; save it with make env-set NAME=${l.name})`);
      continue;
    }
    const c = connects(url);
    if (!c.ok) refused++;
    console.log(`${c.ok ? "connects" : "refused"}: ${l.name}${c.ok ? "" : c.why}`);
  }
  process.exit(refused ? 1 : missing ? 2 : 0);
}

const i = process.argv.indexOf("--name");
const name = i > 0 ? process.argv[i + 1] : "SUPABASE_DB_URL";
const url = process.env[name];
if (!url) {
  console.log(`missing: ${name} is not set`);
  process.exit(2);
}

const r = connects(url);

// --salt-file <path>: also print 8 characters of a keyed hash of the address, so two saved
// copies can be told apart (same address, same 8 characters) without showing either. The
// key is random bytes kept in that file, made on first use; pass the same file to both runs,
// then delete it. The key never reaches the screen, so the 8 characters cannot be used to
// test guesses at the password.
const s = process.argv.indexOf("--salt-file");
let salt = "";
if (s > 0) {
  const path = process.argv[s + 1];
  if (!existsSync(path)) writeFileSync(path, randomBytes(32).toString("hex"), { mode: 0o600 });
  salt = readFileSync(path, "utf8");
}
const fp = salt ? ` (fingerprint ${createHmac("sha256", salt).update(url).digest("hex").slice(0, 8)})` : "";

if (r.ok) {
  console.log(`connects: ${name}${fp}`);
  process.exit(0);
}
console.log(`refused: ${name}${r.why}${fp}`);
process.exit(1);
