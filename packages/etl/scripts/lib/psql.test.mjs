/**
 * The store scripts find psql even when Homebrew has kept it off the path.
 *
 * Homebrew's libpq installs psql in its own folder and does not put it on the path, so a
 * script that ran a bare `psql` failed on this laptop with the tool installed (2026-11-13,
 * the first page check against the new store). Each case below stands in a made-up set of
 * folders for the real disk.
 */
import { describe, expect, it } from "vitest";
import { findPsql, pgEnvFrom, psqlEnv } from "./psql.mjs";

const on = (...paths) => (p) => paths.includes(p);

describe("finding psql", () => {
  it("uses the one on the path when there is one", () => {
    expect(findPsql({ PATH: "/usr/bin:/somewhere/bin" }, on("/somewhere/bin/psql", "/opt/homebrew/opt/libpq/bin/psql")))
      .toBe("/somewhere/bin/psql");
  });

  it("falls back to Homebrew's libpq folder on an Apple-chip Mac", () => {
    expect(findPsql({ PATH: "/usr/bin:/bin" }, on("/opt/homebrew/opt/libpq/bin/psql")))
      .toBe("/opt/homebrew/opt/libpq/bin/psql");
  });

  it("falls back to Homebrew's libpq folder on an Intel Mac", () => {
    expect(findPsql({ PATH: "/usr/bin" }, on("/usr/local/opt/libpq/bin/psql")))
      .toBe("/usr/local/opt/libpq/bin/psql");
  });

  it("with none anywhere, returns the bare name so the error says psql is missing", () => {
    expect(findPsql({ PATH: "" }, on())).toBe("psql");
  });
});

// An address carries its password, and a command line is readable by every other program on the
// laptop; so psql gets the address as its own settings in its environment (2026-12-01).
describe("handing psql an address", () => {
  const ADDRESS = "postgresql://made_up_login.madeupref:made%40up-pass@db.example.test:5432/postgres";

  it("splits the address into psql's own settings, asking for encryption", () => {
    expect(pgEnvFrom(ADDRESS)).toEqual({
      PGHOST: "db.example.test", PGPORT: "5432", PGUSER: "made_up_login.madeupref",
      PGPASSWORD: "made@up-pass", PGDATABASE: "postgres", PGSSLMODE: "require",
    });
    expect(pgEnvFrom("postgresql://postgres:postgres@127.0.0.1:54322/postgres").PGSSLMODE).toBe("disable");
  });

  it("blanks the owner's address, so a tool's psql never inherits it", () => {
    const owner = "SUPABASE_DB_" + "URL";
    const env = psqlEnv(ADDRESS, { PATH: "/bin", [owner]: "postgresql://postgres.x:y@h/postgres" });
    expect(env[owner]).toBe("");
    expect(env.PGUSER).toBe("made_up_login.madeupref");
    expect(env.PATH).toBe("/bin");
  });

  it("refuses anything that is not a postgres:// address", () => {
    expect(() => psqlEnv("https://example.test/", {})).toThrow(/postgres:\/\//);
  });
});
