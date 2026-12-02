/**
 * Where psql is, for the scripts that read or fill the store.
 *
 * Homebrew's libpq installs psql in its own folder and does not put it on the path ("keg-only"),
 * so a bare `psql` fails on a Mac that has it. This looks on the path first, then in
 * Homebrew's libpq folder (Apple-chip, then Intel). With none found it returns the bare name,
 * so the error still names psql as the missing piece.
 */
import { existsSync } from "node:fs";
import { delimiter, join } from "node:path";

const HOMEBREW_LIBPQ = ["/opt/homebrew/opt/libpq/bin", "/usr/local/opt/libpq/bin"];

export function findPsql(env = process.env, exists = existsSync) {
  const dirs = [...(env.PATH || "").split(delimiter).filter(Boolean), ...HOMEBREW_LIBPQ];
  for (const dir of dirs) {
    const p = join(dir, "psql");
    if (exists(p)) return p;
  }
  return "psql";
}

/**
 * psql's own settings from a postgres:// address, so the password goes to psql in its
 * environment and never on a command line, which every other program on the laptop can read.
 * Null for anything that is not a postgres:// address. A copy on this laptop needs no
 * encryption; anything else requires it.
 */
export function pgEnvFrom(address) {
  let u;
  try {
    u = new URL(address);
  } catch {
    return null;
  }
  if (u.protocol !== "postgresql:" && u.protocol !== "postgres:") return null;
  const local = u.hostname === "127.0.0.1" || u.hostname === "localhost";
  return {
    PGHOST: u.hostname,
    PGPORT: u.port || "5432",
    PGUSER: decodeURIComponent(u.username),
    PGPASSWORD: decodeURIComponent(u.password),
    PGDATABASE: u.pathname.replace(/^\//, "") || "postgres",
    PGSSLMODE: local ? "disable" : "require",
  };
}

/**
 * The environment to run psql in for one address: psql's own settings from it, and the
 * owner's saved address blanked, so a tool signed in as a narrow login never hands the
 * owner's address on to psql. Throws on an address that is not postgres://.
 */
export function psqlEnv(address, env = process.env) {
  const pg = pgEnvFrom(address);
  if (!pg) throw new Error("the database address is not a postgres:// address");
  return { ...env, ...pg, ["SUPABASE_DB_" + "URL"]: "" };
}
