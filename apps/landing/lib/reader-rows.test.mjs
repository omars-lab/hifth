// Cloudflare's database has no row rules, so the rule that a reader reaches only their own rows
// lives in the code: every statement that touches a reader's table must name the reader. This
// reads every statement in the server code and refuses one that does not, unless it is on the
// short list below with its reason. Design: docs/design/database-row-security.md, step 5.
//
// "Names the reader" means: a SELECT, UPDATE or DELETE picks its rows by the reader's Apple user
// id, account id or session hash in its WHERE; an INSERT writes one of those columns.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const LANDING = fileURLToPath(new URL("..", import.meta.url));

/** The tables that hold one reader's rows. The sign-in word tables belong to no one reader. */
export const READER_TABLES = ["accounts", "sessions", "apple_tickets", "marks_copies"];
const NOT_PER_READER = ["sign_in_words", "sign_in_counts"];

/** The columns that say whose row it is. `id` counts only on the accounts table itself. */
const READER_COLUMNS = { accounts: ["apple_user", "id"], default: ["account_id", "token_hash"] };

/** Statements that are meant to reach every reader's rows, each with its reason. */
export const EVERYONE_ON_PURPOSE = {
  "DELETE FROM sessions WHERE expires_at < ?":
    "the sweep of sign-ins that have run out, anyone's, at each new sign-in; it only removes rows nobody can use",
};

/** Every non-test .js/.mjs file under the server code folders. */
export function serverFiles(root = LANDING) {
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.m?js$/.test(entry.name) && !/\.test\.m?js$/.test(entry.name) && entry.name !== "test-d1.mjs") out.push(path);
    }
  };
  for (const dir of ["functions", "lib"]) walk(join(root, dir));
  return out;
}

/** The SQL text of every prepare("…") call in a source file, single- or multi-line. */
export function statements(source) {
  return [...source.matchAll(/\.prepare\(\s*(["'`])([\s\S]*?)\1\s*,?\s*\)/g)].map((m) => m[2].replace(/\s+/g, " ").trim());
}

/** The reader tables a statement touches. */
export function readerTablesIn(sql) {
  return READER_TABLES.filter((t) => new RegExp(`\\b(?:FROM|INTO|UPDATE|JOIN)\\s+${t}\\b`, "i").test(sql));
}

/** Why a statement fails the rule, or null when it names the reader (or is on the list). */
export function problem(sql) {
  if (EVERYONE_ON_PURPOSE[sql]) return null;
  for (const table of readerTablesIn(sql)) {
    const cols = READER_COLUMNS[table] ?? READER_COLUMNS.default;
    if (/^\s*INSERT/i.test(sql)) {
      const list = sql.match(/INSERT\s+INTO\s+\w+\s*\(([^)]*)\)/i)?.[1] ?? "";
      if (!cols.some((c) => new RegExp(`\\b${c}\\b`).test(list))) return `inserts into ${table} without ${cols.join(" or ")}`;
      continue;
    }
    const where = sql.match(/\bWHERE\b([\s\S]*)$/i)?.[1] ?? "";
    if (!cols.some((c) => new RegExp(`\\b${c}\\s*=\\s*\\?`).test(where))) {
      return `reaches ${table} without picking the reader's rows by ${cols.join(" or ")}`;
    }
  }
  return null;
}

test("every statement on a reader's table names the reader, or is on the list with its reason", () => {
  const found = serverFiles().flatMap((file) =>
    statements(readFileSync(file, "utf8")).map((sql) => ({ file: file.slice(LANDING.length), sql })),
  );
  const onReaderTables = found.filter((s) => readerTablesIn(s.sql).length);
  assert.ok(onReaderTables.length >= 19, `found ${onReaderTables.length} statements on reader tables; has the code moved?`);
  const bad = onReaderTables.map((s) => ({ ...s, why: problem(s.sql) })).filter((s) => s.why);
  assert.deepEqual(bad, [], "each statement here reaches readers it does not name");
});

test("every statement on the list of meant-for-everyone is still in the code", () => {
  const all = new Set(serverFiles().flatMap((file) => statements(readFileSync(file, "utf8"))));
  for (const sql of Object.keys(EVERYONE_ON_PURPOSE)) assert.ok(all.has(sql), `no longer in the code: ${sql}`);
});

test("the check refuses a statement that reaches every reader", () => {
  assert.match(problem("SELECT marks FROM marks_copies"), /marks_copies/);
  assert.match(problem("UPDATE sessions SET expires_at = ? WHERE expires_at > ?"), /sessions/);
  assert.match(problem("DELETE FROM apple_tickets WHERE created_at <= ?"), /apple_tickets/);
  assert.match(problem("INSERT INTO accounts (created_at) VALUES (?)"), /accounts/);
  assert.match(problem("SELECT a.id FROM sign_in_words w JOIN sessions s ON 1 = 1"), /sessions/);
});

test("the check lets through a statement that names the reader, and the sign-in word tables", () => {
  assert.equal(problem("SELECT marks FROM marks_copies WHERE account_id = ?"), null);
  assert.equal(problem("DELETE FROM accounts WHERE apple_user = ? AND created_at <= ?"), null);
  assert.equal(problem("INSERT INTO sessions (token_hash, account_id) VALUES (?, ?)"), null);
  assert.equal(problem("DELETE FROM sign_in_words WHERE expires_at < ?"), null);
  assert.deepEqual(NOT_PER_READER.flatMap((t) => readerTablesIn(`SELECT * FROM ${t}`)), []);
});

test("multi-line statements are read whole", () => {
  const src = 'db\n  .prepare(\n    "INSERT INTO apple_tickets (account_id, sealed) VALUES (?, ?)",\n  )\n  .bind(a, b);';
  assert.deepEqual(statements(src), ["INSERT INTO apple_tickets (account_id, sealed) VALUES (?, ?)"]);
});
