#!/usr/bin/env node
/**
 * Copies what readers have given hifth.app off the hosts that hold it, onto this laptop, and
 * proves a copy can be put back. Counts only ever reach the screen or the log: no address, no
 * account, no row.
 *
 *   make hifth-app-backup                              copy the real stores (the owner says yes first)
 *   make hifth-app-backup-drill                        the whole round trip on made-up rows, here
 *     ARGS="--accounts-migrations <folder>"            practise accounts from the sign-in branch
 *   make hifth-app-backup-status                       when the last copy and the last drill were
 *
 * Two stores, each a row in STORES:
 *   list      the "tell me when the Mac app is out" list, in Supabase (schema notify). Only
 *             notify.people is copied; notify.server_keys holds the site's own key and stays out.
 *   accounts  the sign-in database on Cloudflare (D1). Only accounts and apple_tickets are copied:
 *             sign-in sessions and one-time words are secrets a restore does not need, because a
 *             reader can sign in again. Switched on only when the site's wrangler.toml names the
 *             database, which it does once sign-in is merged.
 *
 * A copy is checked before it counts: it must not be empty, a Postgres copy must end with its
 * "dump complete" line, and the rows in each copy must match a count asked of the store itself.
 * Copies go to a folder outside any git checkout, owner-only, one folder per run, with a
 * manifest of the counts. Item ㉘ of docs/design/app-store-launch.md says why, and what still
 * waits on the owner (where copies live, how long, whether they are locked, the schedule).
 */
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, cpSync } from "node:fs";
import { createHash } from "node:crypto";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pgEnvFrom } from "./list-count.mjs";
import { loginAddress } from "../../../../scripts/lib/db-logins.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const LANDING = join(REPO, "apps/landing");
/** Where copies and the drill stamp live: outside every repo, owner-only. Tests point it elsewhere. */
export const BACKUP_HOME = process.env.HIFTH_BACKUP_HOME || join(homedir(), "Library/Application Support/hifth-backups");
const COPIES = join(BACKUP_HOME, "copies");
/** The lock half of the key: the daily job can lock copies with it, never open them. */
export const LOCK = join(BACKUP_HOME, "lock.pem");
/** The unlock half, owner-only on this laptop (never in iCloud); its other copy is in LastPass. */
export const UNLOCK = join(BACKUP_HOME, "unlock-key.pem");
/** The second place copies go: the owner's private iCloud folder (owner, 2026-12-08). */
export const MIRROR = process.env.HIFTH_BACKUP_MIRROR || join(homedir(), "Library/Mobile Documents/com~apple~CloudDocs/Private/hifth/backups");
/** How long copies are kept, in both places (owner, 2026-12-08: a reader who leaves is gone from every copy within a month). */
export const KEEP_DAYS = 30;

/**
 * What each store holds: the tables copied, and every other table, named with why it stays out.
 * A table the store has that is in neither list stops the copy (see unlistedTables), so a new
 * table, such as one holding readers' marks, cannot be left out of the copies without anyone
 * deciding it.
 */
export const STORES = {
  list: {
    kind: "postgres",
    tables: ["notify.people"],
    leftOut: {
      "notify.server_keys": "the site's own key; a restore makes a new one, and a copy of it is a leak",
    },
  },
  accounts: {
    kind: "d1",
    tables: ["accounts", "apple_tickets", "marks_copies"],
    leftOut: {
      sessions: "sign-ins; after a restore each reader signs in again, and a copy would let anyone holding it sign in as them",
      sign_in_words: "one-time words that run out in minutes; nothing to put back",
      sign_in_counts: "how many words went out in each ten minutes, by everyone together; rebuilt as sign-ins happen",
      d1_migrations: "Cloudflare's note of which migrations ran; the restore runs them itself",
    },
  },
};

/** The store's own bookkeeping tables, never ours to copy or name. */
const INTERNAL = /^(sqlite_|_cf_)/;

/** Tables `store` has that are neither copied nor named as left out. Empty means all is decided. */
export function unlistedTables(store, names) {
  const s = STORES[store];
  return names.filter((n) => !INTERNAL.test(n) && !s.tables.includes(n) && !(n in s.leftOut));
}

/** Which listed tables a store has to copy now, and which listed ones it does not have yet. A
 *  table comes to the real store only when its change is applied there, so a copy taken before
 *  then names it and still runs, rather than failing on a table that is not there. */
export function tablesToCopy(store, names) {
  const have = new Set(names);
  const listed = STORES[store].tables;
  return { copy: listed.filter((t) => have.has(t)), notYet: listed.filter((t) => !have.has(t)) };
}

/** Why a Postgres address cannot be copied from, or null. pg_dump cannot work through Supabase's
 *  transaction pooler (port 6543); the direct or session address (port 5432) works. */
/** Which tables the list has. pg_class, not information_schema.tables: the latter shows only
 *  tables the asking login has a right on, and the backup's login reads notify.people alone,
 *  so a new table would be hidden from it and never copied or named as left out. */
export const LIST_TABLES_QUERY =
  "select coalesce(string_agg(n.nspname || '.' || c.relname, ','), '') from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'notify' and c.relkind in ('r', 'p')";

export function poolerProblem(pg) {
  return pg.PGPORT === "6543" ? "the list's address goes through the pooler on port 6543, which pg_dump cannot use; save the session address (port 5432) instead" : null;
}

// ---------------------------------------------------------------------------------------------
// Checks on a copy. Each answers with counts or an error; an error never quotes the copy.

/** Rows per table in a data-only Postgres dump, or an error when it is empty or cut short. */
export function pgDumpCounts(text) {
  const s = String(text);
  if (!s.trim()) return { error: "the copy is empty" };
  if (!/^-- PostgreSQL database dump complete$/m.test(s)) return { error: "the copy is cut short (no end line)" };
  const counts = {};
  const lines = s.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = /^COPY ([a-z_][a-z0-9_]*\.[a-z_][a-z0-9_]*) \(.*\) FROM stdin;$/.exec(lines[i]);
    if (!m) continue;
    let n = 0;
    for (i++; i < lines.length && lines[i] !== "\\."; i++) n++;
    if (i >= lines.length) return { error: "the copy is cut short (a table never ends)" };
    counts[m[1]] = n;
  }
  return { counts };
}

/** Rows per table in a data-only D1 export, or an error when it is empty or cut short. */
export function d1ExportCounts(text) {
  const lines = String(text).split("\n").filter((l) => l.trim());
  if (!lines.length) return { error: "the copy is empty" };
  if (lines[0] !== "PRAGMA defer_foreign_keys=TRUE;") return { error: "the copy does not start the way an export does" };
  const counts = {};
  for (const line of lines.slice(1)) {
    const m = /^INSERT INTO "([a-z_][a-z0-9_]*)" \(.*\);$/.exec(line);
    if (!m) return { error: "the copy holds a line that is not a whole row (cut short?)" };
    counts[m[1]] = (counts[m[1]] ?? 0) + 1;
  }
  return { counts };
}

/**
 * Whether a copy holds exactly the rows the store said it has, table by table. A table the
 * store counted as empty may be missing from the copy; any other difference is an error.
 */
export function matchCounts(fromCopy, fromStore) {
  const tables = new Set([...Object.keys(fromCopy), ...Object.keys(fromStore)]);
  const off = [...tables].filter((t) => (fromCopy[t] ?? 0) !== (fromStore[t] ?? 0)).sort();
  if (!off.length) return { ok: true };
  return { error: `rows differ from the store's own count for ${off.join(", ")} (did it change while copying? run again)` };
}

/** A count answer: an object of whole numbers only, or null. */
export function wholeCounts(answer, tables) {
  if (!answer || typeof answer !== "object") return null;
  const out = {};
  for (const t of tables) {
    const n = answer[t];
    if (!Number.isInteger(n) || n < 0) return null;
    out[t] = n;
  }
  return Object.keys(answer).length === tables.length ? out : null;
}

// ---------------------------------------------------------------------------------------------
// Where copies go.

const gitFreeEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));

/** True when `dir` (or the nearest folder above it that exists) is inside any git checkout. */
export function insideGitCheckout(dir) {
  let at = resolve(dir);
  while (!existsSync(at)) at = dirname(at);
  const r = spawnSync("git", ["-C", at, "rev-parse", "--is-inside-work-tree"], { env: gitFreeEnv(), encoding: "utf8" });
  return r.status === 0 && r.stdout.trim() === "true";
}

/** The folder name for a run at `date`: sortable, and the only shape pruning will ever touch. */
export const runName = (date) => date.toISOString().replace(/\.\d+Z$/, "Z").replace(/:/g, "-");
const RUN = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}Z$/;

/** The run folder's time, from its name. */
const runTime = (run) => Date.parse(run.replace(/T(\d\d)-(\d\d)-(\d\d)Z$/, "T$1:$2:$3Z"));

/** Runs ({ run, ok }) older than `days`, except the newest complete one, which stays however old,
 *  so a month of failed runs never leaves nothing to restore from. Nothing that is not a run folder. */
export function runsOlderThan(runs, days, now = Date.now()) {
  const named = runs.filter((r) => RUN.test(r.run));
  const newestOk = named.filter((r) => r.ok).map((r) => r.run).sort().pop();
  return named
    .filter((r) => r.run !== newestOk && now - runTime(r.run) > days * 86400000)
    .map((r) => r.run)
    .sort();
}

/** Each run folder under `out`, with whether its manifest says it completed. */
function runsIn(out) {
  if (!existsSync(out)) return [];
  return readdirSync(out)
    .filter((n) => RUN.test(n))
    .map((run) => {
      try {
        return { run, ok: JSON.parse(readFileSync(join(out, run, "manifest.json"), "utf8")).ok === true };
      } catch {
        return { run, ok: false }; // no manifest: a run that stopped part way
      }
    });
}

/** Delete the runs under `out` older than `days`, keeping the newest complete one. */
export function pruneOld(out, days = KEEP_DAYS, now = Date.now()) {
  for (const old of runsOlderThan(runsIn(out), days, now)) {
    rmSync(join(out, old), { recursive: true, force: true });
    say("pruned", { run: old });
  }
}

// ---------------------------------------------------------------------------------------------
// Locking: the openssl that Homebrew installs, encrypting to a certificate (CMS), so the daily
// job holds only the half that locks. Pinned by path: a background job's PATH finds macOS's own.

const OPENSSL = ["/opt/homebrew/bin/openssl", "/usr/local/bin/openssl"].find((p) => existsSync(p));

function openssl(args, opts = {}) {
  if (!OPENSSL) return { error: "openssl is not installed (brew install openssl)" };
  const r = spawnSync(OPENSSL, args, { encoding: "utf8", ...opts });
  if (r.status !== 0) return { error: `openssl ${args[0]} failed: ${(r.stderr || "").split("\n").find((l) => l.trim()) || "no message"}` };
  return {};
}

/** Make a key pair in `dir`: lock.pem (shareable) and unlock-key.pem (owner-only). No
 *  passphrase (owner, 2026-12-09: "isn't key enough"): the laptop already holds the database
 *  passwords, so a passphrase there adds little; the lock guards the copies that leave it. */
export function makeKeys(dir) {
  const lock = join(dir, "lock.pem");
  const unlock = join(dir, "unlock-key.pem");
  const args = ["req", "-x509", "-newkey", "rsa:4096", "-keyout", unlock, "-out", lock, "-days", "36500", "-subj", "/CN=hifth-backups"];
  args.push("-noenc");
  const had = [lock, unlock].filter((f) => existsSync(f));
  const r = openssl(args, { stdio: "pipe" });
  if (r.error) {
    // openssl writes the unlock half before the lock half, so a stop part way (2026-12-09: an
    // empty passphrase, back when there was one) leaves a half pair that blocks the next try.
    // Nothing can be locked to a half pair, so what this call made goes.
    for (const f of [lock, unlock]) if (!had.includes(f) && existsSync(f) && statSync(f).isFile()) rmSync(f);
    return r;
  }
  chmodSync(unlock, 0o600);
  return { lock, unlock };
}

/** Lock `file` to `lock`, write file.cms, and remove the plain copy. */
export function lockFile(file, lock) {
  const r = openssl(["cms", "-encrypt", "-binary", "-aes256", "-outform", "DER", "-in", file, "-out", `${file}.cms`, lock]);
  if (r.error) return r;
  if (!existsSync(`${file}.cms`) || statSync(`${file}.cms`).size === 0) return { error: "the locked copy is empty" };
  chmodSync(`${file}.cms`, 0o600);
  rmSync(file);
  return {};
}

/** Unlock `cms` with `unlock` into `out`. */
export function unlockFile(cms, unlock, out) {
  return openssl(["cms", "-decrypt", "-binary", "-inform", "DER", "-in", cms, "-inkey", unlock, "-out", out]);
}

/** Lock every plain copy in a run folder; the manifest holds counts only and stays readable. */
export function lockRun(dir, lock) {
  for (const n of readdirSync(dir).filter((f) => f.endsWith(".sql"))) {
    const r = lockFile(join(dir, n), lock);
    if (r.error) return r;
  }
  return {};
}

/** Unlock each locked copy in run folder `dir` into `into`, and check each against the sha256 the
 *  manifest recorded before it was locked. Answers the stores that matched, or an error. */
export function openRun(dir, unlock, into) {
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  const opened = [];
  for (const [store, m] of Object.entries(manifest.stores)) {
    const file = join(into, `${store}.sql`);
    const r = unlockFile(join(dir, `${store}.sql.cms`), unlock, file);
    if (r.error) return r;
    const sha = createHash("sha256").update(readFileSync(file)).digest("hex");
    if (sha !== m.sha256) return { error: `the unlocked ${store} copy differs from the one that was checked` };
    opened.push(store);
  }
  return { opened };
}

/** Copy a run's locked copies and manifest to the second place, never a plain copy. */
export function mirrorRun(dir, mirror) {
  if (insideGitCheckout(mirror)) return { error: "the second place is inside a git checkout" };
  const to = join(mirror, basename(dir));
  mkdirSync(to, { recursive: true, mode: 0o700 });
  for (const n of readdirSync(dir).filter((f) => f.endsWith(".cms") || f === "manifest.json")) cpSync(join(dir, n), join(to, n));
  return {};
}

/** The newest run folder's manifest, or null. */
export function lastManifest(out) {
  if (!existsSync(out)) return null;
  const runs = readdirSync(out).filter((n) => RUN.test(n)).sort().reverse();
  for (const r of runs) {
    const p = join(out, r, "manifest.json");
    if (existsSync(p)) {
      try {
        return { run: r, ...JSON.parse(readFileSync(p, "utf8")) };
      } catch {
        return null;
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// The log: ev= lines with counts and plain words only.

const SAFE = /^[A-Za-z0-9_.:/@+-]*$/;
/** One log line. A value with anything but plain token characters goes in a quoted msg only if it is a fixed message. */
export function logLine(ev, fields = {}, now = new Date()) {
  const parts = [now.toISOString(), `pid=${process.pid}`, `ev=${ev}`];
  for (const [k, v] of Object.entries(fields)) {
    if (k === "msg") continue;
    const s = String(v);
    parts.push(`${k}=${SAFE.test(s) ? s : "?"}`);
  }
  if (fields.msg) parts.push(`msg="${String(fields.msg).replace(/"/g, "'")}"`);
  return parts.join(" ");
}

function say(ev, fields) {
  console.log(logLine(ev, fields));
}

// ---------------------------------------------------------------------------------------------
// The site's Cloudflare settings: which accounts database, if any.

/** The accounts database's name from wrangler.toml text, or null when it names none. */
export function d1DatabaseName(toml) {
  const block = /\[\[d1_databases\]\]([\s\S]*?)(?=\n\[|$)/.exec(String(toml));
  if (!block) return null;
  if (!/^\s*binding\s*=\s*"ACCOUNTS"\s*$/m.test(block[1])) return null;
  const name = /^\s*database_name\s*=\s*"([a-z0-9-]+)"\s*$/m.exec(block[1]);
  return name ? name[1] : null;
}

// ---------------------------------------------------------------------------------------------
// Talking to the stores. Each returns { text } / { counts } or { error }; never a store's own words.

/** Whether `tool` can be started at all, so a missing tool is named, not mistaken for a failure. */
function hasTool(tool) {
  return !spawnSync(tool, ["--version"], { encoding: "utf8" }).error;
}

function libpq(tool) {
  const brew = `/opt/homebrew/opt/libpq/bin/${tool}`;
  if (existsSync(brew)) return brew;
  const r = spawnSync("which", [tool], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}

function pgCopy(address, file) {
  const pg = pgEnvFrom(address);
  if (!pg) return { error: "the list's address is not a postgres:// address" };
  const pooler = poolerProblem(pg);
  if (pooler) return { error: pooler };
  const dump = libpq("pg_dump");
  const psql = libpq("psql");
  if (!dump || !psql) return { error: "pg_dump or psql is not installed (brew install libpq)" };
  const env = { ...process.env, ...pg, SUPABASE_DB_URL: "" };
  const t = spawnSync(psql, ["-X", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c", LIST_TABLES_QUERY], { env, encoding: "utf8" });
  if (t.status !== 0) return { error: "the list did not say which tables it has" };
  const unlisted = unlistedTables("list", t.stdout.trim().split(",").filter(Boolean));
  if (unlisted.length) return { error: `the list has tables nobody decided to copy or leave out: ${unlisted.join(",")}; add each to STORES` };
  const d = spawnSync(dump, ["--data-only", "--no-owner", "--no-privileges", ...STORES.list.tables.map((t) => `--table=${t}`), "-f", file], { env, encoding: "utf8" });
  if (d.status !== 0) return { error: "pg_dump did not finish" };
  chmodSync(file, 0o600);
  const q = `select json_build_object(${STORES.list.tables.map((t) => `'${t}', (select count(*) from ${t})`).join(", ")})`;
  const c = spawnSync(psql, ["-X", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c", q], { env, encoding: "utf8" });
  if (c.status !== 0) return { error: "the list did not answer its count" };
  let answer;
  try {
    answer = JSON.parse(c.stdout.trim());
  } catch {
    return { error: "the list's count was not readable" };
  }
  const counts = wholeCounts(answer, STORES.list.tables);
  return counts ? { counts } : { error: "the list's count held something other than counts" };
}

/** The last line of a tool's own complaint, with anything shaped like an id or address blanked. */
export function whyFailed(t) {
  let said = null;
  try {
    const j = JSON.parse(t.stdout || "");
    said = j?.error?.text || j?.error?.notes?.[0]?.text || null;
  } catch {
    said = null; // not JSON: fall back to the last line the tool printed
  }
  const line = said || `${t.stderr || ""}\n${t.stdout || ""}`.split("\n").map((l) => l.trim()).filter(Boolean).pop() || `exit ${t.status}`;
  return line.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, "<id>").replace(/\b[0-9a-f]{32}\b/gi, "<account>").replace(/\S+@\S+/g, "<address>").slice(0, 200);
}

/**
 * wrangler prefers a Cloudflare key in the environment over its own sign-in. The saved keys cannot
 * read D1 (2026-12-08, "Authentication error [code: 10000]"); the hifth sign-in, tied to the site's
 * folder, can. So the copy runs with no saved key in sight and wrangler uses the sign-in.
 */
export function d1Env(env) {
  const rest = { ...env, CI: "1" };
  delete rest.CLOUDFLARE_API_TOKEN;
  delete rest.CLOUDFLARE_READ_TOKEN;
  return rest;
}

function d1Copy({ name, where, config, file }) {
  const base = ["d1"];
  const at = where === "local" ? ["--local"] : ["--remote"];
  const cfg = config ? ["--config", config] : [];
  const opts = { cwd: config ? dirname(config) : LANDING, encoding: "utf8", env: d1Env(process.env) };
  if (!hasTool("wrangler")) return { error: "wrangler is not on the PATH (use the repo's Node, from .nvmrc)" };
  const t = spawnSync("wrangler", [...base, "execute", name, ...at, ...cfg, "--json", "--command", "select name from sqlite_master where type = 'table'"], opts);
  if (t.status !== 0) return { error: `the accounts database did not say which tables it has: ${whyFailed(t)}` };
  let names;
  try {
    names = JSON.parse(t.stdout)[0].results.map((r) => r.name);
  } catch {
    return { error: "the accounts table list was not readable" };
  }
  const unlisted = unlistedTables("accounts", names);
  if (unlisted.length) return { error: `the accounts database has tables nobody decided to copy or leave out: ${unlisted.join(",")}; add each to STORES` };
  const { copy, notYet } = tablesToCopy("accounts", names);
  if (notYet.length) say("table_not_yet", { store: "accounts", tables: notYet.join(","), msg: "listed but not in this database yet; nothing to copy from it" });
  const tables = copy.flatMap((t) => ["--table", t]);
  const e = spawnSync("wrangler", [...base, "export", name, ...at, ...cfg, ...tables, "--no-schema", "--output", file], opts);
  if (e.status !== 0) return { error: "the accounts export did not finish" };
  chmodSync(file, 0o600);
  const q = `select ${copy.map((t) => `(select count(*) from ${t}) as ${t}`).join(", ")}`;
  const c = spawnSync("wrangler", [...base, "execute", name, ...at, ...cfg, "--json", "--command", q], opts);
  if (c.status !== 0) return { error: "the accounts database did not answer its count" };
  let answer;
  try {
    answer = JSON.parse(c.stdout)[0].results[0];
  } catch {
    return { error: "the accounts count was not readable" };
  }
  const counts = wholeCounts(answer, copy);
  return counts ? { counts } : { error: "the accounts count held something other than counts" };
}

/** Copy one store into `dir`, check the copy, and answer with its counts or an error. A reader
 *  signing up between the copy and the count makes the two differ, so a mismatch is tried once
 *  more before it counts as a failure. */
function copyStore(store, dir, target, tries = 2) {
  const file = join(dir, `${store}.sql`);
  const got = store === "list" ? pgCopy(target.address, file) : d1Copy({ ...target, file });
  if (got.error) return got;
  const text = readFileSync(file, "utf8");
  const read = store === "list" ? pgDumpCounts(text) : d1ExportCounts(text);
  if (read.error) return read;
  const match = matchCounts(read.counts, got.counts);
  if (match.error) {
    if (tries > 1) {
      say("copy_retry", { store, msg: "the copy and the store's count differed; trying once more" });
      return copyStore(store, dir, target, tries - 1);
    }
    return match;
  }
  const sha256 = createHash("sha256").update(text).digest("hex");
  return { counts: got.counts, bytes: Buffer.byteLength(text), sha256 };
}

/** Make an owner-only run folder under `out`, refusing any place inside a git checkout. */
export function makeRunFolder(out, date = new Date()) {
  if (insideGitCheckout(out)) return { error: "the backup folder is inside a git checkout; copies of readers' data never go in a repo" };
  mkdirSync(out, { recursive: true, mode: 0o700 });
  chmodSync(out, 0o700);
  const dir = join(out, runName(date));
  mkdirSync(dir, { mode: 0o700 });
  return { dir };
}

/** One backup run over `targets` ({ store: target }). Answers true when every store copied.
 *  With `lock`, each copy is locked once its rows are checked, and the plain file removed; with
 *  `mirror`, a complete run's locked copies also go there. Both places keep `days` of copies. */
export function backup({ out, targets, lock = null, mirror = null, days = KEEP_DAYS, date = new Date() }) {
  const made = makeRunFolder(out, date);
  if (made.error) {
    say("backup_refused", { msg: made.error });
    return false;
  }
  const manifest = { at: date.toISOString(), stores: {} };
  let ok = true;
  for (const [store, target] of Object.entries(targets)) {
    say("store_start", { store });
    const r = copyStore(store, made.dir, target);
    if (r.error) {
      ok = false;
      rmSync(join(made.dir, `${store}.sql`), { force: true });
      say("store_failed", { store, msg: r.error });
      continue;
    }
    if (lock) {
      const l = lockFile(join(made.dir, `${store}.sql`), lock);
      if (l.error) {
        ok = false;
        rmSync(join(made.dir, `${store}.sql`), { force: true });
        say("store_failed", { store, msg: l.error });
        continue;
      }
      r.locked = true;
    }
    manifest.stores[store] = r;
    say("store_ok", { store, bytes: r.bytes, ...Object.fromEntries(Object.entries(r.counts).map(([t, n]) => [`rows.${t}`, n])) });
  }
  manifest.ok = ok;
  writeFileSync(join(made.dir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", { mode: 0o600 });
  if (lock) {
    // Copies made before locking began are locked too, so no plain copy outlives this run.
    for (const { run } of runsIn(out)) {
      const l = lockRun(join(out, run), lock);
      if (l.error) say("lock_old_failed", { run, msg: l.error });
    }
  }
  if (ok) pruneOld(out, days, date.getTime());
  if (ok && mirror) {
    const m = mirrorRun(made.dir, mirror);
    if (m.error) {
      ok = false;
      say("mirror_failed", { msg: m.error });
    } else {
      pruneOld(mirror, days, date.getTime());
      say("mirror_ok", { run: runName(date) });
    }
  }
  say(ok ? "backup_ok" : "backup_failed", { run: runName(date) });
  return ok;
}

// ---------------------------------------------------------------------------------------------
// The drill: the same copy and checks, on made-up rows, then a restore into empty stores.

const MADE_UP_PEOPLE = `insert into notify.people (email, lang, confirm_code, confirmed_at) values
  ('drill-one@example.test', 'en', repeat('a', 48), now()),
  ('drill-two@example.test', 'ar', repeat('b', 48), null),
  ('drill-three@example.test', 'en', repeat('c', 48), now());
insert into notify.server_keys (hash, note) values (sha256('made-up-key'), 'made up');`;
const MADE_UP_ACCOUNTS = `INSERT INTO accounts VALUES ('drill-1','000000.drill.0001',1700000000),('drill-2','000000.drill.0002',1700000001);
INSERT INTO apple_tickets VALUES ('drill-1','made-up-sealed','app.example.drill',1700000000);
INSERT INTO marks_copies VALUES ('drill-2','{"made":"up"}',3,1700000002);
INSERT INTO sessions VALUES ('drill-hash','drill-1',1700000000,1800000000);`;

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  return r.status === 0;
}

function listMigration() {
  const dir = join(REPO, "supabase/migrations");
  const f = readdirSync(dir).find((n) => /_notify_list\.sql$/.test(n));
  return f ? join(dir, f) : null;
}

function drillList(work) {
  const migration = listMigration();
  if (!migration) return { error: "no list migration in supabase/migrations" };
  const name = `hifth-backup-drill-${process.pid}`;
  const port = String(55000 + (process.pid % 900));
  const info = spawnSync("docker", ["info"], { encoding: "utf8" });
  if (info.error) return { error: "docker is not on the PATH (Docker Desktop puts it in /usr/local/bin)" };
  if (info.status !== 0) return { error: "docker is not running (open Docker Desktop)" };
  if (!run("docker", ["run", "-d", "--rm", "--name", name, "-e", "POSTGRES_PASSWORD=drill", "-p", `127.0.0.1:${port}:5432`, "postgres:17"])) return { error: "docker could not start postgres:17" };
  try {
    const psql = libpq("psql");
    if (!psql) return { error: "psql is not installed (brew install libpq)" };
    const env = { ...process.env, PGHOST: "127.0.0.1", PGPORT: port, PGUSER: "postgres", PGPASSWORD: "drill", PGSSLMODE: "disable" };
    const ready = libpq("pg_isready");
    if (!ready) return { error: "pg_isready is not installed (brew install libpq)" };
    let up = false;
    for (let i = 0; i < 60 && !up; i++) {
      up = run(ready, ["-q"], { env }) && run(psql, ["-X", "-q", "-c", "select 1"], { env });
      if (!up) spawnSync("sleep", ["1"]);
    }
    if (!up) return { error: "postgres:17 did not come up" };
    const sql = (db, ...args) => run(psql, ["-X", "-q", "-v", "ON_ERROR_STOP=1", "-d", db, ...args], { env });
    if (!sql("postgres", "-c", "create role anon nologin", "-c", "create role authenticated nologin", "-c", "create database drill_source", "-c", "create database drill_restore")) return { error: "could not make the drill databases" };
    for (const db of ["drill_source", "drill_restore"]) if (!sql(db, "-f", migration)) return { error: "the list migration did not apply" };
    if (!sql("drill_source", "-c", MADE_UP_PEOPLE)) return { error: "could not add the made-up rows" };
    const address = `postgresql://postgres:drill@127.0.0.1:${port}/drill_source`;
    const out = join(work, "copies");
    const keys = makeKeys(work);
    if (keys.error) return keys;
    if (!backup({ out, targets: { list: { address } }, lock: keys.lock })) return { error: "the copy failed" };
    const runDir = join(out, readdirSync(out).filter((n) => RUN.test(n)).sort().pop());
    if (existsSync(join(runDir, "list.sql"))) return { error: "a plain copy was left beside the locked one" };
    const opened = openRun(runDir, keys.unlock, work);
    if (opened.error) return opened;
    if (!sql("drill_restore", "-f", join(work, "list.sql"))) return { error: "the copy did not load into the empty database" };
    const c = spawnSync(psql, ["-X", "-A", "-t", "-d", "drill_restore", "-c", "select json_build_object('notify.people', (select count(*) from notify.people), 'notify.server_keys', (select count(*) from notify.server_keys))"], { env, encoding: "utf8" });
    const restored = JSON.parse(c.stdout.trim());
    const copied = JSON.parse(readFileSync(join(runDir, "manifest.json"), "utf8")).stores.list.counts;
    if (restored["notify.people"] !== copied["notify.people"] || restored["notify.people"] !== 3) return { error: "the restored list holds a different number of rows" };
    if (restored["notify.server_keys"] !== 0) return { error: "the site's key reached the copy" };
    return { counts: { "notify.people": restored["notify.people"] } };
  } finally {
    spawnSync("docker", ["stop", name], { encoding: "utf8" });
  }
}

/** The accounts migrations folder (this repo's, or `given`), or null before sign-in is merged. */
function accountsMigrations(given) {
  const dir = given ? resolve(given) : join(LANDING, "migrations");
  return existsSync(dir) && readdirSync(dir).some((n) => n.endsWith(".sql")) ? dir : null;
}

function drillAccounts(work, given) {
  const migrations = accountsMigrations(given);
  if (!migrations) {
    if (given) return { error: "no .sql files in the accounts migrations folder given" };
    return { skipped: "no accounts database on this branch yet (it comes with sign-in); --accounts-migrations <folder> practises it from another branch" };
  }
  for (const tool of ["wrangler", "sqlite3"]) if (!hasTool(tool)) return { error: `${tool} is not on the PATH (wrangler comes with the repo's Node from .nvmrc; sqlite3 is in /usr/bin)` };
  const here = join(work, "d1");
  mkdirSync(here);
  cpSync(migrations, join(here, "migrations"), { recursive: true });
  const config = join(here, "wrangler.toml");
  writeFileSync(config, 'name = "backup-drill"\ncompatibility_date = "2026-09-01"\n\n[[d1_databases]]\nbinding = "ACCOUNTS"\ndatabase_name = "drill-accounts"\ndatabase_id = "00000000-0000-4000-8000-000000000000"\n');
  const opts = { cwd: here, env: { ...process.env, CI: "1" } };
  if (!run("wrangler", ["d1", "migrations", "apply", "drill-accounts", "--local", "--config", config], opts)) return { error: "the accounts migrations did not apply" };
  if (!run("wrangler", ["d1", "execute", "drill-accounts", "--local", "--config", config, "--command", MADE_UP_ACCOUNTS], opts)) return { error: "could not add the made-up rows" };
  const out = join(work, "copies-accounts");
  const keys = makeKeys(here);
  if (keys.error) return keys;
  if (!backup({ out, targets: { accounts: { name: "drill-accounts", where: "local", config } }, lock: keys.lock })) return { error: "the copy failed" };
  const runDir = join(out, readdirSync(out).filter((n) => RUN.test(n)).sort().pop());
  const opened = openRun(runDir, keys.unlock, here);
  if (opened.error) return opened;
  const db = join(work, "restored.db");
  const files = readdirSync(migrations).filter((n) => n.endsWith(".sql")).sort();
  const reads = [...files.map((f) => `.read ${join(migrations, f)}`), `.read ${join(here, "accounts.sql")}`];
  if (!run("sqlite3", ["-bail", db, ...reads])) return { error: "the copy did not load into the empty database" };
  const c = spawnSync("sqlite3", [db, "select json_object('accounts', (select count(*) from accounts), 'apple_tickets', (select count(*) from apple_tickets), 'marks_copies', (select count(*) from marks_copies), 'copy_number', (select number from marks_copies where account_id = 'drill-2'), 'sessions', (select count(*) from sessions))"], { encoding: "utf8" });
  const restored = JSON.parse(c.stdout.trim());
  if (restored.accounts !== 2 || restored.apple_tickets !== 1) return { error: "the restored accounts hold a different number of rows" };
  if (restored.marks_copies !== 1 || restored.copy_number !== 3) return { error: "the reader's copy of their marks did not come back as it was" };
  if (restored.sessions !== 0) return { error: "sign-in sessions reached the copy" };
  return { counts: { accounts: restored.accounts, apple_tickets: restored.apple_tickets, marks_copies: restored.marks_copies } };
}

export function drill({ accountsMigrations: given } = {}) {
  const work = mkdtempSync(join(tmpdir(), "hifth-backup-drill-"));
  let ok = true;
  const practised = [];
  try {
    for (const [store, fn] of [["list", drillList], ["accounts", (w) => drillAccounts(w, given)]]) {
      say("drill_start", { store });
      const r = fn(work);
      if (r.skipped) say("drill_skipped", { store, msg: r.skipped });
      else if (r.error) {
        ok = false;
        say("drill_failed", { store, msg: r.error });
      } else {
        practised.push(store);
        say("drill_ok", { store, ...Object.fromEntries(Object.entries(r.counts).map(([t, n]) => [`restored.${t}`, n])) });
      }
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  if (ok) {
    mkdirSync(BACKUP_HOME, { recursive: true, mode: 0o700 });
    writeFileSync(join(BACKUP_HOME, "last-drill.json"), JSON.stringify({ at: new Date().toISOString(), madeUp: true, stores: practised }) + "\n", { mode: 0o600 });
  }
  say(ok ? "drill_done" : "drill_failed_overall", {});
  return ok;
}

// ---------------------------------------------------------------------------------------------
// Status: how old the last copy and the last drill are.

const daysSince = (iso, now) => Math.floor((now - Date.parse(iso)) / 86400000);

/** Plain lines about the last copy and drill, and whether either is older than `maxDays`. */
export function statusLines({ manifest, drillAt, drillStores, unlockAt = null, now = Date.now(), maxDays = 2 }) {
  const lines = [];
  let stale = false;
  if (!manifest) {
    lines.push("No backup of readers' data has been made on this laptop yet.");
    stale = true;
  } else {
    const d = daysSince(manifest.at, now);
    lines.push(`Last backup: ${manifest.run}, ${d} day${d === 1 ? "" : "s"} ago, ${manifest.ok ? "complete" : "with a store that failed"}.`);
    if (d > maxDays || !manifest.ok) stale = true;
  }
  if (!drillAt) lines.push("No restore has been practised on this laptop yet.");
  else {
    const d = daysSince(drillAt, now);
    const which = drillStores && drillStores.length ? `, for ${drillStores.join(" and ")}` : "";
    lines.push(`Last practised restore (made-up rows${which}): ${d} day${d === 1 ? "" : "s"} ago.`);
  }
  if (!unlockAt) lines.push("A real copy has never been unlocked with the real key (make hifth-app-backup-open).");
  else {
    const d = daysSince(unlockAt, now);
    lines.push(`Last real copy unlocked and checked: ${d} day${d === 1 ? "" : "s"} ago.`);
  }
  return { lines, stale };
}

/** What a SessionStart hook prints: nothing when the copies are fresh, else the status and a
 *  request to ask the owner, since the daily job runs unseen and only this says it stopped. */
export function sessionNote({ stale, lines }) {
  if (!stale) return "";
  return [
    "hifth backups need a look:",
    ...lines.map((l) => `  - ${l}`),
    "Ask the owner with AskUserQuestion at the start of this session: look into it now (read the ev= lines in",
    "~/Library/Application Support/hifth-backups/daily.log, then make hifth-app-backup-daily), or later,",
    "in which case readers' data has no copy newer than the one above.",
  ].join("\n");
}

function status(argv) {
  const out = valueOf(argv, "--out") || COPIES;
  const maxDays = Number(valueOf(argv, "--max-days") || 2);
  const drillFile = join(BACKUP_HOME, "last-drill.json");
  let drillAt = null;
  let drillStores = null;
  try {
    ({ at: drillAt, stores: drillStores } = JSON.parse(readFileSync(drillFile, "utf8")));
  } catch {
    drillAt = null; // no practice yet, or the file is unreadable: the status says "never"
  }
  let unlockAt = null;
  try {
    ({ at: unlockAt } = JSON.parse(readFileSync(join(BACKUP_HOME, "last-unlock.json"), "utf8")));
  } catch {
    unlockAt = null; // never unlocked: the status says so
  }
  const { lines, stale } = statusLines({ manifest: lastManifest(out), drillAt, drillStores, unlockAt, maxDays });
  if (argv.includes("--session-start")) {
    // Only on the laptop that keeps the copies; elsewhere there is nothing to be stale.
    if (existsSync(BACKUP_HOME)) {
      const note = sessionNote({ stale, lines });
      if (note) console.log(note);
    }
    return true;
  }
  for (const l of lines) console.log(l);
  return !stale;
}

// ---------------------------------------------------------------------------------------------

function valueOf(argv, flag) {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : null;
}

function realTargets() {
  const targets = {};
  const list = loginAddress("backup");
  if (list.address) targets.list = { address: list.address };
  else say("store_missing", { store: "list", msg: list.error });
  const toml = existsSync(join(LANDING, "wrangler.toml")) ? readFileSync(join(LANDING, "wrangler.toml"), "utf8") : "";
  const name = d1DatabaseName(toml);
  if (name) targets.accounts = { name, where: "remote" };
  else say("store_skipped", { store: "accounts", msg: "the site names no accounts database yet" });
  return targets;
}

/** Just the stores named by --only (comma-separated), so a push copies the store it is about to change. */
export function pickTargets(targets, only) {
  if (!only) return targets;
  const picked = {};
  for (const name of only.split(",")) {
    if (!(name in targets)) throw new Error(`no store named ${name}; the stores are ${Object.keys(targets).join(", ")}`);
    picked[name] = targets[name];
  }
  return picked;
}

/** The owner's one-time step: make the key pair and put the unlock
 *  half in LastPass. Never overwrites a pair that exists: copies locked to it would be lost. */
function key() {
  if (existsSync(LOCK) || existsSync(UNLOCK)) {
    say("key_exists", { msg: "a key pair is already there; copies locked to it need it, so it is never replaced here" });
    return false;
  }
  mkdirSync(BACKUP_HOME, { recursive: true, mode: 0o700 });
  const keys = makeKeys(BACKUP_HOME);
  if (keys.error) {
    say("key_failed", { msg: keys.error });
    return false;
  }
  const lp = spawnSync("lpass", ["add", "--non-interactive", "--notes", "hifth backup unlock key"], { input: readFileSync(UNLOCK, "utf8"), encoding: "utf8" });
  if (lp.status !== 0) say("key_lastpass_failed", { msg: "sign in with lpass login, then put unlock-key.pem in LastPass as 'hifth backup unlock key' by hand" });
  else say("key_ok", { msg: "lock and unlock halves made; the unlock half is in LastPass as 'hifth backup unlock key'" });
  return true;
}

/** The owner's check that a real copy opens: unlock the newest complete run into a folder that is
 *  deleted straight after, compare each copy with what was checked, and stamp the date. */
function openNewest(argv) {
  const out = valueOf(argv, "--out") || COPIES;
  const unlock = valueOf(argv, "--key") || UNLOCK;
  const newest = runsIn(out).filter((r) => r.ok).map((r) => r.run).sort().pop();
  if (!newest) {
    say("open_failed", { msg: "no complete copy to open" });
    return false;
  }
  const into = mkdtempSync(join(tmpdir(), "hifth-backup-open-"));
  try {
    const r = openRun(join(out, newest), unlock, into);
    if (r.error) {
      say("open_failed", { run: newest, msg: r.error });
      return false;
    }
    writeFileSync(join(BACKUP_HOME, "last-unlock.json"), JSON.stringify({ at: new Date().toISOString(), run: newest }) + "\n", { mode: 0o600 });
    say("open_ok", { run: newest, stores: r.opened.join("+") });
    return true;
  } finally {
    rmSync(into, { recursive: true, force: true });
  }
}

function main(argv) {
  const cmd = argv[0];
  if (cmd === "key") return key();
  if (cmd === "open") return openNewest(argv);
  if (cmd === "drill") return drill({ accountsMigrations: valueOf(argv, "--accounts-migrations") });
  if (cmd === "status") return status(argv);
  if (cmd === "run") {
    const out = valueOf(argv, "--out") || COPIES;
    const targets = pickTargets(realTargets(), valueOf(argv, "--only"));
    if (!Object.keys(targets).length) return false;
    if (!existsSync(LOCK)) {
      say("backup_refused", { msg: "no lock key yet; copies are kept locked (owner, 2026-12-08). Make the key once with make hifth-app-backup-key" });
      return false;
    }
    const mirror = argv.includes("--mirror") ? MIRROR : null;
    return backup({ out: resolve(out), targets, lock: LOCK, mirror });
  }
  console.log("usage: backup-reader-data.mjs run [--out <folder>] [--only list,accounts] [--mirror] | key | open [--key <file>] | drill [--accounts-migrations <folder>] | status [--out <folder>] [--max-days 2]");
  return false;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)) ? 0 : 1);
}
