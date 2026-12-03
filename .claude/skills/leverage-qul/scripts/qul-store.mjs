#!/usr/bin/env node
/**
 * qul-store — move, prove and check the outside-library store, through the Supabase command
 * line's own login. No database password is needed for any of it: every query goes through
 * `supabase db query --remote`, which uses the profile's login, not a connection string.
 *
 *   node .claude/skills/leverage-qul/scripts/qul-store.mjs fingerprint [--profile hifth] [--workdir .]
 *       Row count and a content fingerprint per table (an md5 over every row, in key order).
 *       Prints numbers and hashes only, never a row.
 *
 *   node .claude/skills/leverage-qul/scripts/qul-store.mjs load --backup <file.sql> [--profile hifth] [--workdir .]
 *       Loads a data-only backup into an EMPTY store, in one transaction, then fingerprints it.
 *       Refuses if any table already has rows, so it can never double a load.
 *
 *   node .claude/skills/leverage-qul/scripts/qul-store.mjs compare --from-profile bytesofpurpose --from-workdir ~/.supabase/workdirs/hifth-old-store
 *       [--profile hifth] [--workdir .]
 *       Fingerprints both stores and fails unless every table matches row for row.
 *
 *   node .claude/skills/leverage-qul/scripts/qul-store.mjs posture [--profile hifth] [--workdir .] [--local]
 *       Fails if the database has drifted open. It asks what supabase/tests/catalogue.test.sql
 *       asks the local copy, of our three schemas: a table without row rules or not holding its
 *       owner to them, any right a key (the website's two or the secret one) holds on a table,
 *       a website function supabase/web-callable.json does not name, a function the secret key
 *       can run, rights for things made later, a sign-up. It also fails if the mailing list's
 *       schema (notify_api, the only one the Data API shows) holds a table or view, or a function
 *       beyond the list's four. Plus unencrypted connections allowed, or live settings that differ
 *       from supabase/config.toml (which keeps sign-ups off, and the Data API off or showing only
 *       notify_api). The network allow-list is reported, not enforced. --local asks a local copy
 *       started from --workdir (`supabase start`) the database questions only.
 *
 * --profile takes a profile name, read from ~/.supabase/profiles/<name>.yaml. --workdir is a
 * folder whose supabase/ is linked to the project to use (the link lives in its git-ignored
 * supabase/.temp). The project's id is never printed.
 *
 * Why it exists: 2026-11-13, moving the store to a new account. See docs/design/supabase-move.md.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** The tables the store holds, each with the key that orders its rows for the fingerprint. */
export const TABLES = [
  { name: "qul_page_lines", key: "page_number, line_number" },
  { name: "qul_words", key: "word_id" },
  { name: "qul_layout_info", key: "key" },
];

/** One query giving each table's row count and a fingerprint of its rows in key order. */
export function fingerprintSql(tables = TABLES) {
  return tables
    .map(
      ({ name, key }) =>
        `select '${name}' as t, count(*)::bigint as n, ` +
        `md5(coalesce(string_agg(md5(r::text), '' order by ${key}), '')) as h from public.${name} r`,
    )
    .join(" union all ");
}

/**
 * The JSON `supabase db query` prints, as rows. It wraps rows in an object with a random
 * boundary and a warning; older versions print a bare array.
 */
export function parseQueryOutput(stdout) {
  const start = stdout.search(/[[{]/);
  if (start < 0) throw new Error("no JSON in the command's output");
  const parsed = JSON.parse(stdout.slice(start));
  return Array.isArray(parsed) ? parsed : parsed.rows ?? [];
}

/** Table-by-table differences between two fingerprints; empty when they match. */
export function compareFingerprints(from, to) {
  const byName = (rows) => new Map(rows.map((r) => [r.t, r]));
  const a = byName(from);
  const b = byName(to);
  const out = [];
  for (const { name } of TABLES) {
    const x = a.get(name);
    const y = b.get(name);
    if (!x || !y) out.push(`${name}: missing on ${x ? "the new" : "the old"} store`);
    else if (Number(x.n) !== Number(y.n)) out.push(`${name}: ${x.n} rows on the old store, ${y.n} on the new`);
    else if (x.h !== y.h) out.push(`${name}: same row count (${x.n}) but the rows differ`);
  }
  return out;
}

/**
 * The mailing list's door: the one schema the Data API may show, and the only functions in it
 * (supabase/migrations/20261202000001_notify_api.sql). The list's own server code names the same
 * schema (apps/landing/lib/notify.mjs, LIST_SCHEMA); a test holds the two together.
 */
export const LIST_SCHEMA = "notify_api";
export const LIST_FUNCTIONS = ["notify_add", "notify_confirm", "notify_leave", "notify_tidy"];

/** Our schemas, as an SQL list. Supabase's own (auth, storage…) are left out on purpose. */
const OUR_SCHEMAS = `'public', 'notify', '${LIST_SCHEMA}'`;

/** The website's functions, from the one list the migrations and the database tests also read. */
const WEB_CALLABLE_FILE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "supabase", "web-callable.json");
export const readWebCallable = () => JSON.parse(readFileSync(WEB_CALLABLE_FILE, "utf8"));
const LOGIN_RIGHTS_FILE = join(dirname(WEB_CALLABLE_FILE), "login-rights.json");
/** What each laptop tool's own login may reach; supabase/tests/logins.test.sql says the same. */
export const readLoginRights = () => JSON.parse(readFileSync(LOGIN_RIGHTS_FILE, "utf8"));

const KEYS = "('anon'), ('authenticated'), ('service_role')";
const quote = (text) => `'${String(text).replace(/'/g, "''")}'`;

/**
 * The SQL behind the posture check: the questions supabase/tests/catalogue.test.sql asks the
 * local copy, asked of the live project. Our three schemas, all three keys, extension objects
 * left out. Every column is a number or a name, never a row's text; each row is a count of
 * things that should not be there, so 0 everywhere is closed.
 */
export function postureSql(callable = readWebCallable(), rights = readLoginRights()) {
  const allowed = ["anon", "authenticated"].flatMap((role) =>
    Object.keys(callable[role] ?? {}).map((name) => `(${quote(role)}, ${quote(name)})`),
  );
  const allowedRows = allowed.length ? `values ${allowed.join(", ")}` : "select null::text, null::text where false";
  const listOf = (lines) => (lines.length ? `values ${lines.map((l) => `(${quote(l)})`).join(", ")}` : "select null::text where false");
  return `
with ours as (
  select c.oid, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.reloptions, c.relowner
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in (${OUR_SCHEMAS}) and c.relkind in ('r', 'p', 'v', 'm', 'f', 'S')
    and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e')
), our_functions as (
  select p.oid, p.prosecdef, p.proconfig, p.proowner,
         n.nspname || '.' || p.proname || '(' || replace(oidvectortypes(p.proargtypes), ', ', ',') || ')' as name
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in (${OUR_SCHEMAS})
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
), web_callable(role, name) as (${allowedRows}),
keys(role) as (values ${KEYS}),
-- Every login other than the owner, the website's keys and Supabase's own, as the local test
-- picks them. cli_login_* is the command line's own short-lived login that asks these questions.
tool_logins as (
  select rolname from pg_roles
  where rolname !~ '^(pg_|supabase|cli_login_)' and rolname not in ('postgres', 'anon', 'authenticated', 'service_role')
), tool_rights_live(line) as (
  select r.rolname || ' ' || p.priv || ' ' || n.nspname || '.' || c.relname
  from tool_logins r
  cross join (values ('select'), ('insert'), ('update'), ('delete'), ('truncate'), ('references'), ('trigger')) p(priv)
  cross join pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in (${OUR_SCHEMAS}) and c.relkind in ('r', 'p', 'v', 'm')
    and has_table_privilege(r.rolname, c.oid, p.priv)
  union all
  select r.rolname || ' ' || n.nspname || '.' || p.proname
  from tool_logins r cross join pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in (${OUR_SCHEMAS}) and has_function_privilege(r.rolname, p.oid, 'execute')
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
), tool_rights_expected(line) as (${listOf([...rights.tables, ...rights.functions])}),
skip_expected(rolname) as (${listOf(rights.skipRowRules)})
select 'tables without row rules' as check_name, count(*)::bigint as found
  from ours where relkind in ('r', 'p') and not relrowsecurity
union all
select 'tables whose owner is not held to their row rules', count(*)::bigint
  from ours where relkind in ('r', 'p') and not relforcerowsecurity
union all
select 'rights a key holds on our tables, views or counters', count(*)::bigint
  from ours o cross join keys k
  where (o.relkind <> 'S' and has_table_privilege(k.role, o.oid, 'select,insert,update,delete,truncate,references,trigger'))
     or (o.relkind = 'S' and has_sequence_privilege(k.role, o.oid, 'usage,select,update'))
union all
select 'views that read with their maker''s rights', count(*)::bigint
  from ours where relkind = 'v' and not coalesce(reloptions && array['security_invoker=true', 'security_invoker=on'], false)
union all
select 'row rules that let the website''s keys in', count(*)::bigint
  from pg_policies
  where schemaname in (${OUR_SCHEMAS}) and roles && array['anon', 'authenticated', 'public']::name[]
union all
select 'functions the website can run that web-callable.json does not name', count(*)::bigint
  from our_functions f cross join (values ('anon'), ('authenticated')) k(role)
  where has_function_privilege(k.role, f.oid, 'execute')
    and not exists (select 1 from web_callable w where w.role = k.role and w.name = f.name)
union all
select 'functions the secret key can run', count(*)::bigint
  from our_functions where has_function_privilege('service_role', oid, 'execute')
union all
select 'functions with their maker''s rights and no fixed search path', count(*)::bigint
  from our_functions
  where prosecdef and not coalesce(proconfig @> array['search_path=""'] or proconfig @> array['search_path='], false)
union all
select 'rights later tables or functions would give a key or everyone', count(*)::bigint
  from pg_default_acl a
  where a.defaclrole = 'postgres'::regrole
    and (a.defaclnamespace = 0 or a.defaclnamespace in (select oid from pg_namespace where nspname in (${OUR_SCHEMAS})))
    and (a.defaclacl::text ~ '(anon|authenticated|service_role)=' or a.defaclacl::text ~ '[{,]=')
union all
select 'later functions everyone could run', (not exists (
  select 1 from pg_default_acl
  where defaclrole = 'postgres'::regrole and defaclnamespace = 0 and defaclobjtype = 'f'))::int::bigint
union all
select 'tables or functions owned by someone other than postgres', (
  (select count(*) from ours where relowner <> 'postgres'::regrole)
  + (select count(*) from our_functions where proowner <> 'postgres'::regrole))::bigint
union all
select 'library tables not found', (${TABLES.length} - (
  select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname in (${TABLES.map((t) => quote(t.name)).join(", ")})))::bigint
union all
select 'tables or views in the list''s schema', count(*)::bigint
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = '${LIST_SCHEMA}' and c.relkind in ('r', 'p', 'v', 'm', 'f')
union all
select 'functions in the list''s schema beyond its four', count(*)::bigint
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = '${LIST_SCHEMA}' and p.proname not in (${LIST_FUNCTIONS.map((f) => `'${f}'`).join(", ")})
union all
select 'tool logins'' rights beyond supabase/login-rights.json', count(*)::bigint
  from tool_rights_live where line not in (select line from tool_rights_expected)
union all
select 'rights supabase/login-rights.json gives that the live project lacks', count(*)::bigint
  from tool_rights_expected where line not in (select line from tool_rights_live)
union all
select 'logins that skip row rules beyond supabase/login-rights.json', count(*)::bigint
  from pg_roles
  where rolbypassrls and rolname !~ '^(pg_|supabase|cli_login_)' and rolname <> 'postgres'
    and rolname not in (select rolname from skip_expected)
union all
select 'sign-ups', count(*)::bigint from auth.users
union all
select 'stored files', count(*)::bigint from storage.objects`;
}

/** Posture findings from the SQL rows, the SSL line and the settings preview; empty is good. */
export function postureProblems({ rows, sslText, configText }) {
  const problems = rows
    .filter((r) => Number(r.found) > 0)
    .map((r) => `${r.check_name}: ${r.found}`);
  if (!sslEnforced(sslText)) problems.push("unencrypted connections are allowed");
  return [...problems, ...configDiffProblems(configText)];
}

/**
 * Whether the live project refuses unencrypted connections. Version 3.4 of the command line
 * answers an agent in JSON (`currentConfig.database`); a person's terminal gets the sentence.
 * Anything else counts as not enforced.
 */
export function sslEnforced(sslText) {
  if (/SSL is being enforced/.test(sslText)) return true;
  const line = String(sslText).split("\n").find((l) => l.trim().startsWith("{"));
  try {
    return JSON.parse(line ?? "").currentConfig?.database === true;
  } catch {
    return false;
  }
}

/**
 * The live settings that differ from what supabase/config.toml says, from the read-only preview
 * (`supabase config diff --output-format json`, version 3.4). A live setting the file does not
 * name is not drift. Only yes/no and number values are printed; a text value can be an address.
 * A preview with no JSON in it is a problem, never a pass.
 */
export function configDiffProblems(configText) {
  const line = String(configText).split("\n").reverse().find((l) => l.trim().startsWith("{"));
  let diff;
  try {
    diff = JSON.parse(line ?? "");
  } catch {
    return ["the live settings could not be compared with supabase/config.toml (the preview printed no JSON)"];
  }
  const plain = (v) => typeof v === "boolean" || typeof v === "number";
  return (diff.changes ?? [])
    .filter((c) => c.declared)
    .map((c) => {
      const name = c.path.join(".");
      return plain(c.remote) && plain(c.local)
        ? `live setting ${name} is ${c.remote}, supabase/config.toml says ${c.local}`
        : `live setting ${name} differs from supabase/config.toml`;
    });
}

/** The settings supabase/config.toml must keep for the store (checked offline by the test). */
export function configProblems(toml) {
  const section = (name) => {
    const m = toml.match(new RegExp(`^\\[${name.replace(".", "\\.")}\\]\\n([\\s\\S]*?)(?=^\\[|$(?![\\s\\S]))`, "m"));
    return m ? m[1] : "";
  };
  const value = (name, key) => section(name).match(new RegExp(`^${key}\\s*=\\s*(.+)$`, "m"))?.[1].trim();
  // The Data API is the public key's way in. It may be off, or on showing only the list's
  // schema, which holds four functions and no table; never `public`, where the library lives.
  const door = `["${LIST_SCHEMA}"]`;
  const apiProblems =
    value("api", "enabled") === "false" || value("api", "schemas") === door
      ? []
      : [`[api] schemas should be ${door}: the Data API may show only the mailing list's functions, never the library's tables (or set [api] enabled = false)`];
  const want = [
    ["auth", "enable_signup", "false", "sign-ups must stay off: no app signs anyone in"],
    ["auth", "enable_anonymous_sign_ins", "false", "anonymous sign-ins must stay off"],
    // Version 3 of the command line renamed this one from enable_signup (2026-11-29).
    ["auth.email", "enabled", "false", "email sign-ups must stay off"],
    ["auth.email", "enable_confirmations", "true", "an email must be confirmed before it can sign in"],
  ];
  return [
    ...apiProblems,
    ...want.filter(([s, k, v]) => value(s, k) !== v).map(([s, k, v, why]) => `[${s}] ${k} should be ${v}: ${why}`),
  ];
}

// --- running the command line -------------------------------------------------------------

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { profile: "hifth", workdir: "." };
  for (let i = 0; i < rest.length; i += 2) {
    if (rest[i] === "--local") {
      opts.local = true;
      i -= 1;
      continue;
    }
    const k = rest[i]?.replace(/^--/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (!k || rest[i + 1] === undefined) die(`expected --name value pairs, got ${rest[i]}`);
    opts[k] = rest[i + 1];
  }
  return { command, opts };
}

function die(msg) {
  console.error(`qul-store — ${msg}`);
  process.exit(2);
}

/** A folder path, with a leading ~ meaning the home folder (make passes it quoted, unexpanded). */
export const folder = (dir) => resolve(dir.replace(/^~(?=$|\/)/, homedir()));

const profilePath = (name) => join(homedir(), ".supabase", "profiles", `${name}.yaml`);

/** Run the supabase command line with a profile and workdir; stdout only, never echoed. */
function supabase(args, { profile, workdir, input } = {}) {
  const env = { ...process.env };
  delete env.SUPABASE_ACCESS_TOKEN; // it would beat the profile's login
  return execFileSync(
    "supabase",
    ["--profile", profilePath(profile), "--workdir", folder(workdir), ...args],
    { encoding: "utf8", env, input, stdio: ["pipe", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 },
  );
}

/** The same, for commands that report on stderr: both streams joined, and the exit status. */
function supabaseAll(args, { profile, workdir, input } = {}) {
  const env = { ...process.env };
  delete env.SUPABASE_ACCESS_TOKEN;
  const r = spawnSync("supabase", ["--profile", profilePath(profile), "--workdir", folder(workdir), ...args], {
    encoding: "utf8",
    env,
    input,
  });
  if (r.status !== 0) die(`supabase ${args.slice(0, 2).join(" ")} failed (exit ${r.status})`);
  return `${r.stdout}\n${r.stderr}`;
}

/**
 * The arguments for a question to the live project. Read-only, so it runs in a read-only
 * transaction: version 3.4 of the command line refuses any other statement from an agent
 * without a confirmation, and a question that only reads should never need one.
 */
// JSON is asked for outright: the command line picks it by itself only when an agent runs it.
export const readQueryArgs = (sql) => ["db", "query", "--remote", "--read-only", "--output-format", "json", sql];

/**
 * One line saying why a question failed and what to do. The command line's own reply names the
 * project's reference, which never goes into a chat or a log, so only its error code is kept.
 */
export function queryFailure(e) {
  let code = "";
  try {
    code = JSON.parse(String(e.stdout ?? "").trim().split("\n").pop() || "{}")?.error?.code ?? "";
  } catch {
    code = "";
  }
  const why = code ? `the command line said ${code}` : `exit ${e.status ?? "unknown"}`;
  return `a question to the live store failed (${why}); check \`supabase --version\` and that the question is sent --read-only, then run again`;
}

function query(sql, where) {
  try {
    return parseQueryOutput(supabase(readQueryArgs(sql), where));
  } catch (e) {
    die(queryFailure(e));
  }
}

function fingerprint(where) {
  return query(fingerprintSql(), where).map((r) => ({ t: r.t, n: Number(r.n), h: r.h }));
}

function show(label, rows) {
  console.log(label);
  for (const r of rows) console.log(`  ${r.t.padEnd(16)} ${String(r.n).padStart(7)} rows  ${r.h}`);
}

function main() {
  const { command, opts } = parseArgs(process.argv.slice(2));
  const here = { profile: opts.profile, workdir: opts.workdir };

  if (command === "fingerprint") {
    show(`store (profile ${opts.profile})`, fingerprint(here));
    return;
  }

  if (command === "load") {
    if (!opts.backup) die("load needs --backup <file.sql>");
    const before = fingerprint(here);
    const full = before.filter((r) => r.n > 0);
    if (full.length) die(`refusing to load: ${full.map((r) => `${r.t} has ${r.n} rows`).join(", ")}`);
    const dir = mkdtempSync(join(tmpdir(), "qul-store-"));
    try {
      const file = join(dir, "load.sql");
      // One transaction: a failure part-way leaves the store empty, not half-loaded.
      writeFileSync(file, `begin;\n${readFileSync(opts.backup, "utf8")}\ncommit;\n`, { mode: 0o600 });
      try {
        supabase(["db", "query", "--remote", "-f", file], here);
      } catch (e) {
        // The command's own message can quote a failing row; print only its first line's error.
        const first = String(e.stderr || e.message).split("\n").find((l) => /error|status/i.test(l)) ?? "";
        die(`the load failed and was rolled back: ${first.slice(0, 200)}`);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    show("loaded", fingerprint(here));
    return;
  }

  if (command === "compare") {
    if (!opts.fromProfile || !opts.fromWorkdir) die("compare needs --from-profile and --from-workdir");
    const from = fingerprint({ profile: opts.fromProfile, workdir: opts.fromWorkdir });
    const to = fingerprint(here);
    show(`old store (profile ${opts.fromProfile})`, from);
    show(`new store (profile ${opts.profile})`, to);
    const diffs = compareFingerprints(from, to);
    if (diffs.length) {
      for (const d of diffs) console.log(`DIFFERS  ${d}`);
      process.exit(1);
    }
    console.log("MATCH    every table has the same rows on both stores");
    return;
  }

  if (command === "posture" && opts.local) {
    // The local copy: no profile, no network settings; only the database's own answers.
    const rows = parseQueryOutput(
      execFileSync("supabase", ["--workdir", folder(opts.workdir), "db", "query", postureSql()], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        maxBuffer: 16 * 1024 * 1024,
      }),
    );
    const problems = rows.filter((r) => Number(r.found) > 0).map((r) => `${r.check_name}: ${r.found}`);
    for (const r of rows) console.log(`  ${r.check_name.padEnd(68)} ${r.found}`);
    if (problems.length) {
      for (const p of problems) console.log(`PROBLEM  ${p}`);
      process.exit(1);
    }
    console.log("CLOSED   nothing is open that should not be (local copy; the network settings were not asked)");
    return;
  }

  if (command === "posture") {
    const rows = query(postureSql(), here);
    const sslText = supabaseAll(["ssl-enforcement", "get", "--experimental"], here);
    // The read-only preview. Version 3.4's push no longer reads a piped "no", so the old way of
    // previewing (start a push, answer no) now fails; the preview never writes.
    const configText = supabaseAll(["config", "diff", "--output-format", "json"], here);
    const netText = supabaseAll(["network-restrictions", "get", "--experimental"], here);
    const tomlProblems = configProblems(readFileSync(join(folder(opts.workdir), "supabase", "config.toml"), "utf8"));
    const problems = [...tomlProblems, ...postureProblems({ rows, sslText, configText })];
    for (const r of rows) console.log(`  ${r.check_name.padEnd(68)} ${r.found}`);
    console.log(`  ${"unencrypted connections refused".padEnd(68)} ${sslEnforced(sslText) ? "yes" : "NO"}`);
    const openToAll = /0\.0\.0\.0\/0/.test(netText);
    console.log(`  ${"network allow-list".padEnd(68)} ${openToAll ? "open to every address (reported, not enforced)" : "restricted"}`);
    if (problems.length) {
      for (const p of problems) console.log(`PROBLEM  ${p}`);
      process.exit(1);
    }
    console.log("CLOSED   nothing is open that should not be");
    return;
  }

  die("usage: qul-store.mjs fingerprint | load --backup <file> | compare --from-profile <name> --from-workdir <dir> | posture [--local]");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
