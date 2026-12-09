import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  STORES,
  d1DatabaseName,
  d1ExportCounts,
  insideGitCheckout,
  lastManifest,
  logLine,
  makeRunFolder,
  matchCounts,
  pgDumpCounts,
  poolerProblem,
  LIST_TABLES_QUERY,
  runName,
  statusLines,
  tablesToCopy,
  unlistedTables,
  wholeCounts,
} from "./backup-reader-data.mjs";

// Made-up rows only, in the shapes pg_dump 18 and wrangler d1 export write them.
const PG = `--
-- PostgreSQL database dump
--

\\restrict madeuptoken

SET statement_timeout = 0;

COPY notify.people (email, lang, signed_up_at, confirmed_at, confirm_code, leave_code) FROM stdin;
one@example.test\ten\t2026-11-19 06:52:55+00\t\\N\taaaa\tbbbb
two@example.test\tar\t2026-11-19 06:52:55+00\t\\N\tcccc\tdddd
\\.


--
-- PostgreSQL database dump complete
--

\\unrestrict madeuptoken
`;
const D1 = `PRAGMA defer_foreign_keys=TRUE;
INSERT INTO "accounts" ("id","apple_user","created_at") VALUES('made-up-1','000000.madeup.0001',1700000000);
INSERT INTO "accounts" ("id","apple_user","created_at") VALUES('made-up-2','000000.madeup.0002',1700000001);
INSERT INTO "apple_tickets" ("account_id","sealed","app_id","created_at") VALUES('made-up-1','x','app.example',1700000000);
`;

// A git with no settings from whatever commit hook is running these tests (see the
// tests-running-git-use-fixture-env note): GIT_DIR would point git init at the real repo.
const cleanEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));

test("only the tables a restore needs are copied; the site's key and sign-in secrets stay out", () => {
  assert.deepEqual(STORES.list.tables, ["notify.people"]);
  assert.deepEqual(STORES.accounts.tables, ["accounts", "apple_tickets", "marks_copies"]);
  assert.deepEqual(Object.keys(STORES.list.leftOut), ["notify.server_keys"]);
  assert.deepEqual(Object.keys(STORES.accounts.leftOut).sort(), ["d1_migrations", "sessions", "sign_in_counts", "sign_in_words"]);
  for (const s of Object.values(STORES)) for (const why of Object.values(s.leftOut)) assert.ok(why.length > 20, "each left-out table says why");
});

test("a table the store has that is neither copied nor named as left out is caught", () => {
  assert.deepEqual(unlistedTables("accounts", ["accounts", "apple_tickets", "sessions", "sign_in_words", "sign_in_counts", "d1_migrations", "_cf_KV", "_cf_METADATA", "sqlite_sequence"]), []);
  assert.deepEqual(unlistedTables("accounts", ["accounts", "apple_tickets", "reader_marks"]), ["reader_marks"]);
  assert.deepEqual(unlistedTables("list", ["notify.people", "notify.server_keys", "notify.waitlist"]), ["notify.waitlist"]);
});

test("a listed table the store does not have yet is named, not copied, so the copy still runs", () => {
  // The real accounts database gets the copies table only on the owner's yes (sign-in ㉑).
  assert.deepEqual(tablesToCopy("accounts", ["accounts", "apple_tickets", "sessions"]), { copy: ["accounts", "apple_tickets"], notYet: ["marks_copies"] });
  assert.deepEqual(tablesToCopy("accounts", ["accounts", "apple_tickets", "marks_copies"]), { copy: ["accounts", "apple_tickets", "marks_copies"], notYet: [] });
  assert.deepEqual(tablesToCopy("list", ["notify.people"]), { copy: ["notify.people"], notYet: [] });
});

test("every table the accounts database's changes make is copied or named as left out", () => {
  // Caught here, at commit time, rather than by the first real copy refusing to run.
  const dir = join(import.meta.dirname, "../../../../apps/landing/migrations");
  if (!existsSync(dir)) return; // a branch without sign-in has no accounts database yet
  const made = readdirSync(dir)
    .filter((n) => n.endsWith(".sql"))
    .flatMap((n) => [...readFileSync(join(dir, n), "utf8").matchAll(/CREATE TABLE (?:IF NOT EXISTS )?(\w+)/gi)].map((m) => m[1]));
  assert.ok(made.length > 0, "the changes make at least one table");
  assert.deepEqual(unlistedTables("accounts", made), []);
});

test("the list's tables are asked of the catalogue, which shows tables the backup's login cannot read", () => {
  // information_schema.tables lists only tables the asking login has a right on. The backup's
  // narrow login reads notify.people alone, so a new table there would be invisible to it and
  // left out of the copies without anyone deciding it. pg_class lists every table.
  assert.doesNotMatch(LIST_TABLES_QUERY, /information_schema/);
  assert.match(LIST_TABLES_QUERY, /from pg_class c join pg_namespace n on n\.oid = c\.relnamespace/);
  assert.match(LIST_TABLES_QUERY, /n\.nspname = 'notify'/);
  assert.match(LIST_TABLES_QUERY, /c\.relkind in \('r', 'p'\)/);
});

test("the list's address is refused when it goes through the pooler that pg_dump cannot use", () => {
  assert.match(poolerProblem({ PGPORT: "6543", PGHOST: "aws-0-x.pooler.supabase.com" }), /6543/);
  assert.equal(poolerProblem({ PGPORT: "5432", PGHOST: "aws-0-x.pooler.supabase.com" }), null);
  assert.equal(poolerProblem({ PGPORT: "5432", PGHOST: "db.example.supabase.co" }), null);
});

test("a Postgres copy is counted table by table", () => {
  assert.deepEqual(pgDumpCounts(PG), { counts: { "notify.people": 2 } });
});

test("an empty or cut-short Postgres copy fails, and the error quotes nothing from it", () => {
  assert.equal(pgDumpCounts("").error, "the copy is empty");
  const noEnd = PG.slice(0, PG.indexOf("-- PostgreSQL database dump complete"));
  assert.match(pgDumpCounts(noEnd).error, /cut short/);
  const openTable = PG.replace("\\.\n", "").replace("\n\n\n--\n-- PostgreSQL database dump complete", "\n-- PostgreSQL database dump complete");
  assert.match(pgDumpCounts(openTable).error, /never ends/);
  for (const r of [pgDumpCounts(noEnd), pgDumpCounts(openTable)]) assert.ok(!JSON.stringify(r).includes("example.test"));
});

test("an accounts copy is counted table by table", () => {
  assert.deepEqual(d1ExportCounts(D1), { counts: { accounts: 2, apple_tickets: 1 } });
  assert.deepEqual(d1ExportCounts("PRAGMA defer_foreign_keys=TRUE;\n"), { counts: {} });
});

test("an empty or cut-short accounts copy fails, and the error quotes nothing from it", () => {
  assert.equal(d1ExportCounts("").error, "the copy is empty");
  const cut = D1.slice(0, D1.lastIndexOf("1700000000);") + 5);
  assert.match(d1ExportCounts(cut).error, /cut short/);
  assert.match(d1ExportCounts("hello\n").error, /does not start/);
  assert.ok(!JSON.stringify(d1ExportCounts(cut)).includes("madeup"));
});

test("a copy whose rows differ from the store's own count fails", () => {
  assert.deepEqual(matchCounts({ "notify.people": 2 }, { "notify.people": 2 }), { ok: true });
  assert.deepEqual(matchCounts({}, { apple_tickets: 0 }), { ok: true });
  assert.match(matchCounts({ "notify.people": 1 }, { "notify.people": 2 }).error, /notify\.people/);
  assert.match(matchCounts({ accounts: 2 }, { accounts: 2, apple_tickets: 1 }).error, /apple_tickets/);
});

test("a store's count answer is taken only when it is whole numbers for exactly the asked tables", () => {
  assert.deepEqual(wholeCounts({ accounts: 2, apple_tickets: 0 }, ["accounts", "apple_tickets"]), { accounts: 2, apple_tickets: 0 });
  assert.equal(wholeCounts({ accounts: "2", apple_tickets: 0 }, ["accounts", "apple_tickets"]), null);
  assert.equal(wholeCounts({ accounts: 2, apple_tickets: 0, email: 1 }, ["accounts", "apple_tickets"]), null);
  assert.equal(wholeCounts({ accounts: -1, apple_tickets: 0 }, ["accounts", "apple_tickets"]), null);
  assert.equal(wholeCounts(null, ["accounts"]), null);
});

test("copies are refused inside any git checkout, and made owner-only outside one", () => {
  const root = mkdtempSync(join(tmpdir(), "backup-test-"));
  try {
    const repo = join(root, "some-repo");
    mkdirSync(repo);
    assert.equal(spawnSync("git", ["init", "-q", repo], { env: cleanEnv() }).status, 0);
    assert.equal(insideGitCheckout(join(repo, "deep/not/made/yet")), true);
    assert.match(makeRunFolder(join(repo, "backups")).error, /inside a git checkout/);

    const out = join(root, "outside/copies");
    assert.equal(insideGitCheckout(out), false);
    const { dir } = makeRunFolder(out, new Date("2026-11-19T07:00:00.123Z"));
    assert.ok(dir.endsWith("2026-11-19T07-00-00Z"));
    assert.equal(statSync(out).mode & 0o777, 0o700);
    assert.equal(statSync(dir).mode & 0o777, 0o700);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a run folder is named by its time, to the second", () => {
  assert.equal(runName(new Date("2026-11-19T07:08:09.5Z")), "2026-11-19T07-08-09Z");
});

test("the last manifest is the newest run's", () => {
  const out = mkdtempSync(join(tmpdir(), "backup-test-"));
  try {
    for (const [run, ok] of [["2026-11-17T00-00-00Z", true], ["2026-11-18T00-00-00Z", false]]) {
      mkdirSync(join(out, run));
      writeFileSync(join(out, run, "manifest.json"), JSON.stringify({ at: run.replace(/T(\d\d)-(\d\d)-(\d\d)Z/, "T$1:$2:$3Z"), ok }));
    }
    assert.equal(lastManifest(out).run, "2026-11-18T00-00-00Z");
    assert.equal(lastManifest(join(out, "none")), null);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the status says when the last copy was made, and calls it stale past the limit or when it failed", () => {
  const now = Date.parse("2026-11-19T12:00:00Z");
  assert.equal(statusLines({ manifest: null, drillAt: null, now }).stale, true);
  const fresh = statusLines({ manifest: { run: "r", at: "2026-11-19T01:00:00Z", ok: true }, drillAt: "2026-11-18T00:00:00Z", now });
  assert.equal(fresh.stale, false);
  assert.match(fresh.lines.join("\n"), /0 days ago, complete/);
  assert.match(fresh.lines.join("\n"), /practised restore \(made-up rows\): 1 day ago/);
  assert.equal(statusLines({ manifest: { run: "r", at: "2026-11-15T00:00:00Z", ok: true }, drillAt: null, now }).stale, true);
  assert.equal(statusLines({ manifest: { run: "r", at: "2026-11-19T01:00:00Z", ok: false }, drillAt: null, now }).stale, true);
  const listOnly = statusLines({ manifest: null, drillAt: "2026-11-18T00:00:00Z", drillStores: ["list"], now });
  assert.match(listOnly.lines.join("\n"), /made-up rows, for list\): 1 day ago/);
});

test("log lines are ev= lines whose values hold no row content", () => {
  const line = logLine("store_ok", { store: "list", "rows.notify.people": 3, oops: "one@example.test leaked" }, new Date("2026-11-19T00:00:00Z"));
  assert.match(line, /^2026-11-19T00:00:00\.000Z pid=\d+ ev=store_ok store=list rows\.notify\.people=3 oops=\?$/);
  assert.match(logLine("store_failed", { store: "list", msg: 'the copy is "empty"' }), / msg="the copy is 'empty'"$/);
});

test("the accounts database is found only in a d1 block bound as ACCOUNTS", () => {
  const toml = 'name = "x"\n\n[[d1_databases]]\nbinding = "ACCOUNTS"\ndatabase_name = "made-up-accounts"\ndatabase_id = "0"\n';
  assert.equal(d1DatabaseName(toml), "made-up-accounts");
  assert.equal(d1DatabaseName('name = "x"\n'), null);
  assert.equal(d1DatabaseName(toml.replace("ACCOUNTS", "OTHER")), null);
});

test("--only copies just the named stores, and an unknown name stops the run", async () => {
  const { pickTargets } = await import("./backup-reader-data.mjs");
  const all = { list: { a: 1 }, accounts: { b: 2 } };
  assert.deepEqual(Object.keys(pickTargets(all, "list")), ["list"]);
  assert.deepEqual(Object.keys(pickTargets(all, null)), ["list", "accounts"]);
  assert.throws(() => pickTargets(all, "lsit"), /no store named lsit/);
});

test("a tool's complaint is shown without account ids or addresses", async () => {
  const { whyFailed } = await import("./backup-reader-data.mjs");
  const said = whyFailed({ status: 1, stdout: JSON.stringify({ error: { text: "A request to /accounts/03f7dcbba023620f64128db856645f1b/d1 failed for a@b.co" } }) });
  assert.doesNotMatch(said, /03f7dcbba023620f64128db856645f1b|a@b\.co/);
  assert.match(said, /request to/);
});

test("the accounts copy uses wrangler's own sign-in, not a saved Cloudflare key", async () => {
  const { d1Env } = await import("./backup-reader-data.mjs");
  const env = d1Env({ PATH: "/bin", HOME: "/h", CLOUDFLARE_API_TOKEN: "k1", CLOUDFLARE_READ_TOKEN: "k2", CLOUDFLARE_ACCOUNT_ID: "a" });
  assert.equal(env.CLOUDFLARE_API_TOKEN, undefined);
  assert.equal(env.CLOUDFLARE_READ_TOKEN, undefined);
  assert.equal(env.PATH, "/bin");
  assert.equal(env.CI, "1");
});

// ---------------------------------------------------------------------------------------------
// Locked copies, a second place, and keeping 30 days (owner, 2026-12-08).

/** A throwaway key pair, made the way make hifth-app-backup-key makes the real one. */
function throwawayKeys(dir) {
  const { makeKeys } = backupModule;
  return makeKeys(dir);
}
const backupModule = await import("./backup-reader-data.mjs");

test("a locked copy reads as nothing without the key, and comes back byte for byte with it", () => {
  const { lockFile, unlockFile } = backupModule;
  const root = mkdtempSync(join(tmpdir(), "backup-test-"));
  try {
    const keys = throwawayKeys(root);
    const file = join(root, "list.sql");
    writeFileSync(file, PG);
    assert.equal(lockFile(file, keys.lock).error, undefined);
    assert.equal(existsSync(file), false, "the plain copy is gone once locked");
    const locked = readFileSync(file + ".cms");
    assert.equal(locked.includes("one@example.test"), false);
    const back = join(root, "back.sql");
    assert.equal(unlockFile(file + ".cms", keys.unlock, back).error, undefined);
    assert.equal(readFileSync(back, "utf8"), PG);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a key run that stops part way leaves no half pair to block the next try", () => {
  const { makeKeys } = backupModule;
  const root = mkdtempSync(join(tmpdir(), "backup-test-"));
  try {
    // A folder where the lock half should go makes openssl stop after writing the unlock half.
    mkdirSync(join(root, "lock.pem"));
    assert.ok(makeKeys(root).error);
    assert.equal(existsSync(join(root, "unlock-key.pem")), false, "the half it made is gone");
    assert.ok(existsSync(join(root, "lock.pem")), "what was there before is left alone");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("locking a run folder locks every plain copy in it and leaves the manifest readable", () => {
  const { lockRun } = backupModule;
  const root = mkdtempSync(join(tmpdir(), "backup-test-"));
  try {
    const keys = throwawayKeys(root);
    const run = join(root, "2026-12-01T00-00-00Z");
    mkdirSync(run);
    writeFileSync(join(run, "list.sql"), PG);
    writeFileSync(join(run, "accounts.sql"), D1);
    writeFileSync(join(run, "manifest.json"), "{}");
    assert.equal(lockRun(run, keys.lock).error, undefined);
    assert.deepEqual(readdirSync(run).sort(), ["accounts.sql.cms", "list.sql.cms", "manifest.json"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("copies older than 30 days go, but the newest complete copy always stays", () => {
  const { runsOlderThan } = backupModule;
  const now = Date.parse("2026-12-31T12:00:00Z");
  const runs = [
    { run: "2026-11-01T00-00-00Z", ok: true },
    { run: "2026-11-20T00-00-00Z", ok: true },
    { run: "2026-12-30T00-00-00Z", ok: true },
  ];
  assert.deepEqual(runsOlderThan(runs, 30, now), ["2026-11-01T00-00-00Z", "2026-11-20T00-00-00Z"]);
  // A month of failed runs: the last complete one is kept, however old.
  const failing = [{ run: "2026-10-01T00-00-00Z", ok: true }, { run: "2026-12-30T00-00-00Z", ok: false }];
  assert.deepEqual(runsOlderThan(failing, 30, now), []);
  assert.deepEqual(runsOlderThan([{ run: "notes", ok: true }], 30, now), []);
});

test("the second place gets only locked copies and the manifest, and is pruned the same way", () => {
  const { mirrorRun } = backupModule;
  const root = mkdtempSync(join(tmpdir(), "backup-test-"));
  try {
    const run = join(root, "copies", "2026-12-01T00-00-00Z");
    mkdirSync(run, { recursive: true });
    writeFileSync(join(run, "list.sql.cms"), "locked");
    writeFileSync(join(run, "list.sql"), PG);
    writeFileSync(join(run, "manifest.json"), "{}");
    const mirror = join(root, "icloud");
    assert.equal(mirrorRun(run, mirror).error, undefined);
    assert.deepEqual(readdirSync(join(mirror, "2026-12-01T00-00-00Z")).sort(), ["list.sql.cms", "manifest.json"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the status names the last time a real copy was unlocked", () => {
  const now = Date.parse("2026-11-19T12:00:00Z");
  const s = statusLines({ manifest: { run: "r", at: "2026-11-19T01:00:00Z", ok: true }, drillAt: null, unlockAt: "2026-11-12T12:00:00Z", now });
  assert.match(s.lines.join("\n"), /unlocked and checked: 7 days ago/);
  assert.match(statusLines({ manifest: null, drillAt: null, now }).lines.join("\n"), /never been unlocked/);
});

test("at session start the age check is silent when copies are fresh, and asks the owner when not", () => {
  const { sessionNote } = backupModule;
  assert.equal(sessionNote({ stale: false, lines: ["Last backup: r, 0 days ago, complete."] }), "");
  const note = sessionNote({ stale: true, lines: ["Last backup: r, 4 days ago, complete."] });
  assert.match(note, /4 days ago/);
  assert.match(note, /AskUserQuestion/);
  assert.match(note, /daily\.log/);
});

test("the daily launcher shows a notice when the run fails, and stays quiet when it works", () => {
  const launcher = new URL("./hifth-daily-backup", import.meta.url).pathname;
  for (const [run, noticed] of [["false", true], ["true", false]]) {
    const home = mkdtempSync(join(tmpdir(), "backup-test-"));
    try {
      const flag = join(home, "noticed");
      const r = spawnSync("/bin/bash", [launcher], {
        env: { ...process.env, HIFTH_BACKUP_HOME: home, HIFTH_BACKUP_RUN: run, HIFTH_BACKUP_NOTIFY: `touch ${flag}` },
      });
      assert.equal(r.status === 0, !noticed, "the launcher passes the run's own exit on");
      assert.equal(existsSync(flag), noticed);
      assert.equal(readFileSync(join(home, "daily.log"), "utf8").includes("ev=backup_notice_sent"), noticed);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  }
});
