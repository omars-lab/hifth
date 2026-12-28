// A stand-in for Cloudflare's D1 in the tests: Node's own SQLite behind the D1 calls the sites
// use. The tables come from the real migration files, the base's first and then the site's own.
// Like D1, a batch is one step: if any part fails, none of it is kept.

import { DatabaseSync } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const BASE_MIGRATIONS = fileURLToPath(new URL("../migrations/", import.meta.url));

export function localD1(...folders) {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const folder of [BASE_MIGRATIONS, ...folders]) {
    for (const file of readdirSync(folder).filter((f) => f.endsWith(".sql")).sort()) sqlite.exec(readFileSync(join(folder, file), "utf8"));
  }
  const plain = (row) => (row === undefined ? null : { ...row });
  const statement = (sql, args) => ({
    bind: (...values) => statement(sql, values),
    first: async (column) => {
      const row = plain(sqlite.prepare(sql).get(...args));
      return row && column ? row[column] : row;
    },
    all: async () => ({ success: true, results: sqlite.prepare(sql).all(...args).map(plain) }),
    run: async () => ({ success: true, meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } }),
  });
  const db = {
    prepare: (sql) => statement(sql, []),
    batch: async (statements) => {
      sqlite.exec("BEGIN");
      try {
        const out = [];
        for (const s of statements) out.push(await s.run());
        sqlite.exec("COMMIT");
        return out;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
  return { db, rows: (table) => sqlite.prepare(`SELECT * FROM ${table}`).all().map(plain) };
}
