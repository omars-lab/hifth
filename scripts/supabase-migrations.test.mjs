/**
 * Every table, function and view our Supabase migrations make must be closed to
 * the website's keys and to the secret key, unless supabase/web-callable.json
 * names it with a reason.
 *
 * Supabase hands each new table in `public` to the `anon` and `authenticated`
 * roles (the publishable key) and to `service_role` (the secret key) with full
 * read and write, and Postgres lets everyone run a new function. The publishable
 * key is meant to be shareable, and the secret key skips every row rule, so a
 * table or function left as created can be read, changed or run by anyone
 * holding either.
 *
 * Found 2026-11-12 while auditing the store before moving it to a new project:
 * the live tables had no row rules and full grants to both public roles. Widened
 * 2026-12-01 (docs/design/database-row-security.md): the first version looked
 * only at tables in `public`, never at the secret key, functions or views, and a
 * local copy showed the secret key still held every right on the three library
 * tables.
 *
 * This check reads the migration files only (no database), so it runs offline.
 * supabase/tests/catalogue.test.sql asks the database itself the same questions.
 * Run with the other script tests: node --test scripts/
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SUPABASE = join(dirname(fileURLToPath(import.meta.url)), "..", "supabase");
const MIGRATIONS = join(SUPABASE, "migrations");

/** Our schemas. Supabase's own (auth, storage, graphql…) are left out on purpose. */
export const OUR_SCHEMAS = ["public", "notify", "notify_api"];
/** The logins that come with every Supabase project's keys. */
export const KEY_ROLES = ["anon", "authenticated", "service_role"];

/** All migration SQL, in the order Supabase applies it, comments stripped, lower-cased. */
export function readMigrations(dir = MIGRATIONS) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => readFileSync(join(dir, f), "utf8"))
    .join("\n")
    .replace(/--[^\n]*/g, "")
    .toLowerCase();
}

/** The functions the website's logins may run: { anon: [signature…], authenticated: [...] }. */
export function readWebCallable(file = join(SUPABASE, "web-callable.json")) {
  const j = JSON.parse(readFileSync(file, "utf8"));
  return { anon: Object.keys(j.anon ?? {}), authenticated: Object.keys(j.authenticated ?? {}) };
}

const SCHEMA = `"?(${OUR_SCHEMAS.join("|")})"?`;
const NAME = `"?([a-z_][a-z0-9_]*)"?`;
const unquote = (s) => s.trim().replace(/"/g, "");
/** Split "a.f(text, int), b.g()" on the commas between targets, not inside brackets. */
const splitTargets = (s) => s.split(/,(?![^(]*\))/).map((t) => t.trim());
const FN_TARGET = /^"?([a-z_]+)"?\."?([a-z0-9_]+)"?\s*\(([^)]*)\)/;

/**
 * "p_key text, p_n int default 3" → "text,int"; "text, text" → "text,text". Output columns
 * ("out confirmed bigint") are not part of a function's identity, so they are left out, as
 * Postgres does.
 */
export function argTypes(args) {
  return args
    .split(",")
    .map((a) => a.trim())
    .filter((a) => a && !/^out\s/.test(a))
    .map((a) => a.replace(/^(in|inout)\s+/, ""))
    .map((a) => {
      const words = a.replace(/\s+default\s+.*$/, "").replace(/\s*=.*$/, "").split(/\s+/);
      return words.length > 1 ? words.slice(1).join(" ") : words[0];
    })
    .join(",");
}

/** Tables created in our schemas, as "schema.name". */
export function tables(sql) {
  const re = new RegExp(`create\\s+table\\s+(?:if\\s+not\\s+exists\\s+)?${SCHEMA}\\.${NAME}`, "g");
  return [...sql.matchAll(re)].map((m) => `${m[1]}.${m[2]}`);
}

/** Views created in our schemas: { name: "schema.view", invoker: boolean }. */
export function views(sql) {
  const re = new RegExp(
    `create\\s+(?:or\\s+replace\\s+)?(?:materialized\\s+)?view\\s+${SCHEMA}\\.${NAME}([^;]*?)\\s+as\\s`,
    "g",
  );
  return [...sql.matchAll(re)].map((m) => ({
    name: `${m[1]}.${m[2]}`,
    invoker: /security_invoker\s*=\s*(true|on)/.test(m[3]),
  }));
}

/**
 * Functions created in our schemas, as "schema.name(type,type)" with argument names dropped. A
 * later `alter function … set schema …` renames one, as Postgres does.
 */
export function functions(sql) {
  const re = new RegExp(`create\\s+(?:or\\s+replace\\s+)?function\\s+${SCHEMA}\\.${NAME}\\s*\\(([^)]*)\\)`, "g");
  const rename = moves(sql);
  return [...new Set([...sql.matchAll(re)].map((m) => rename(`${m[1]}.${m[2]}(${argTypes(m[3])})`)))];
}

/** Each `alter function … set schema …` as old name → new name; returns a lookup that follows them. */
function moves(sql) {
  const re = new RegExp(`alter\\s+function\\s+${SCHEMA}\\.${NAME}\\s*\\(([^)]*)\\)\\s+set\\s+schema\\s+${SCHEMA}\\s*;`, "g");
  const map = new Map();
  for (const m of sql.matchAll(re)) map.set(`${m[1]}.${m[2]}(${argTypes(m[3])})`, `${m[4]}.${m[2]}(${argTypes(m[3])})`);
  return (fn) => {
    for (let hops = 0; map.has(fn) && hops < 10; hops++) fn = map.get(fn);
    return fn;
  };
}

/** Does the SQL turn on (word = "enable") or force (word = "force") row rules for this table? */
export function rowRules(sql, table, word = "enable") {
  const [schema, name] = table.split(".");
  const re = new RegExp(
    `alter\\s+table\\s+(?:if\\s+exists\\s+)?(?:only\\s+)?"?${schema}"?\\."?${name}"?\\s+${word}\\s+row\\s+level\\s+security`,
  );
  return re.test(sql);
}

/** Every role a `revoke all on …` takes this table away from, named one by one or by schema. */
export function revokedFrom(sql, table) {
  const [schema] = table.split(".");
  const out = new Set();
  for (const m of sql.matchAll(/revoke\s+all\s+(?:privileges\s+)?on\s+([^;]*?)\s+from\s+([^;]*);/g)) {
    const target = m[1].trim();
    const roles = m[2].split(",").map(unquote);
    let hits = false;
    const inSchemas = target.match(/^all\s+tables\s+in\s+schema\s+(.*)$/);
    if (inSchemas) hits = inSchemas[1].split(",").map(unquote).includes(schema);
    else if (!/^(functions?|sequences?|schema|routines?|procedures?|all\s+\w+)\b/.test(target)) {
      hits = target.replace(/^table\s+/, "").split(",").map(unquote).includes(table);
    }
    if (hits) roles.forEach((r) => out.add(r));
  }
  return out;
}

/**
 * The function targets and roles of every `<verb> … on function … <to|from> …;`. A function
 * moved later is named by where it ended up, since its rights go with it.
 */
function functionStatements(sql, verb, prep) {
  const out = [];
  const rename = moves(sql);
  const re = new RegExp(`${verb}\\s+(?:all|execute)\\s+on\\s+function\\s+([^;]*?)\\s+${prep}\\s+([^;]*);`, "g");
  for (const m of sql.matchAll(re)) {
    const roles = m[2].split(",").map(unquote);
    for (const t of splitTargets(m[1])) {
      const tm = t.match(FN_TARGET);
      if (tm) out.push({ fn: rename(`${tm[1]}.${tm[2]}(${argTypes(tm[3])})`), roles });
    }
  }
  return out;
}

/** Does a `revoke … on function <fn> from …` take it away from PUBLIC? */
export function revokesFromPublic(sql, fn) {
  return functionStatements(sql, "revoke", "from").some((s) => s.fn === fn && s.roles.includes("public"));
}

/** The roles each `grant … on function` hands a function to: [{ fn, role }]. */
export function functionGrants(sql) {
  return functionStatements(sql, "grant", "to").flatMap((s) => s.roles.map((role) => ({ fn: s.fn, role })));
}

/** Does `alter default privileges for role postgres [in schema public] revoke <what> on <kind> from <roles>` appear? */
export function defaultRevoke(sql, { schema, what = "all", kind, roles }) {
  const where = schema ? `in\\s+schema\\s+${schema}\\s+` : "";
  const re = new RegExp(
    `alter\\s+default\\s+privileges\\s+for\\s+role\\s+postgres\\s+${where}revoke\\s+${what}\\s+on\\s+${kind}\\s+from\\s+([^;]*);`,
    "g",
  );
  const named = new Set();
  for (const m of sql.matchAll(re)) m[1].split(",").map(unquote).forEach((r) => named.add(r));
  return roles.every((r) => named.has(r));
}

test("the rules spot a table left open, and one that was closed", () => {
  const open = "create table if not exists notify.notes (id int);";
  assert.deepEqual(tables(open), ["notify.notes"]);
  assert.equal(rowRules(open, "notify.notes"), false);
  assert.deepEqual([...revokedFrom(open, "notify.notes")], []);

  const closed =
    open +
    "\nalter table notify.notes enable row level security;" +
    "\nalter table notify.notes force row level security;" +
    "\nrevoke all on table notify.notes, public.other from anon, authenticated;" +
    "\nrevoke all on all tables in schema public, notify from service_role;";
  assert.equal(rowRules(closed, "notify.notes"), true);
  assert.equal(rowRules(closed, "notify.notes", "force"), true);
  assert.deepEqual([...revokedFrom(closed, "notify.notes")].sort(), ["anon", "authenticated", "service_role"]);
  // a revoke on a function, or on a table in another schema, is not a revoke on this table
  assert.deepEqual([...revokedFrom(open + "\nrevoke all on function notify.notes() from anon;", "notify.notes")], []);
  assert.deepEqual([...revokedFrom(open + "\nrevoke all on all tables in schema public from anon;", "notify.notes")], []);
});

test("the rules read function signatures, their revokes and their grants", () => {
  const sql =
    "create function public.f(p_key text, p_n int default 3) returns void language sql as $$ select 1 $$;" +
    "\ncreate or replace function notify.g(out a bigint, out b bigint) language sql as $$ select 1, 2 $$;" +
    "\nrevoke all on function public.f(text, int) from public, anon;" +
    "\ngrant execute on function public.f(text, int), notify.g() to anon;";
  assert.deepEqual(functions(sql), ["public.f(text,int)", "notify.g()"]);
  assert.equal(revokesFromPublic(sql, "public.f(text,int)"), true);
  assert.equal(revokesFromPublic(sql, "notify.g()"), false);
  assert.deepEqual(functionGrants(sql), [
    { fn: "public.f(text,int)", role: "anon" },
    { fn: "notify.g()", role: "anon" },
  ]);
});

// A later migration can move a function to another schema (the list's four went from public to
// notify_api on 2026-12-02). Postgres knows it by its new name from then on, so the rules must too,
// or they would ask web-callable.json for a name the database no longer has.
test("a function moved with set schema is known by its new name", () => {
  const sql =
    "create function public.f(p_key text) returns void language sql as $$ select 1 $$;" +
    "\ncreate function public.h() returns int language sql as $$ select 1 $$;" +
    "\nalter function public.f(text) set schema notify_api;";
  assert.deepEqual(functions(sql).sort(), ["notify_api.f(text)", "public.h()"]);
  // a right given under the old name goes with the function
  const granted = sql.replace("alter function", "grant execute on function public.f(text) to anon;\nalter function");
  assert.deepEqual(functionGrants(granted), [{ fn: "notify_api.f(text)", role: "anon" }]);
});

test("the rules spot a view that runs with its maker's rights", () => {
  const sql =
    "create view public.a as select 1;" + "\ncreate or replace view notify.b with (security_invoker = true) as select 1;";
  assert.deepEqual(views(sql), [
    { name: "public.a", invoker: false },
    { name: "notify.b", invoker: true },
  ]);
});

test("the rules read the lines that close things made later", () => {
  const sql =
    "alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;" +
    "\nalter default privileges for role postgres revoke execute on functions from public;";
  assert.equal(defaultRevoke(sql, { schema: "public", kind: "tables", roles: ["anon", "authenticated"] }), true);
  assert.equal(defaultRevoke(sql, { schema: "public", kind: "tables", roles: ["service_role"] }), false);
  assert.equal(defaultRevoke(sql, { what: "execute", kind: "functions", roles: ["public"] }), true);
});

test("every table the migrations create has row rules on, forced, and no key can reach it", () => {
  const sql = readMigrations();
  const found = tables(sql);
  assert.ok(found.length >= 5, `found ${found.length} tables — has the migrations folder moved?`);
  for (const t of found) {
    assert.ok(rowRules(sql, t), `${t} never has row level security turned on`);
    assert.ok(
      rowRules(sql, t, "force"),
      `${t} never has row level security forced, so a login that owns it would skip the rules`,
    );
    const gone = revokedFrom(sql, t);
    for (const role of KEY_ROLES) {
      assert.ok(gone.has(role), `${t} is never taken away from ${role}; add it to a "revoke all"`);
    }
  }
});

test("every function the migrations create is taken away from everyone, then granted by name", () => {
  const sql = readMigrations();
  const found = functions(sql);
  assert.ok(found.length >= 5, `found ${found.length} functions — has the migrations folder moved?`);
  for (const fn of found) {
    assert.ok(revokesFromPublic(sql, fn), `${fn} is never revoked from public, so every login could run it`);
  }
});

test("the website's logins get only the functions web-callable.json names, and the secret key none", () => {
  const sql = readMigrations();
  const allowed = readWebCallable();
  const made = new Set(functions(sql));
  for (const role of ["anon", "authenticated"]) {
    for (const fn of allowed[role]) assert.ok(made.has(fn), `web-callable.json names ${fn} for ${role}, but no migration makes it`);
  }
  for (const { fn, role } of functionGrants(sql)) {
    if (role === "anon" || role === "authenticated") {
      assert.ok(allowed[role].includes(fn), `${fn} is granted to ${role}, but web-callable.json does not name it`);
    }
    assert.notEqual(role, "public", `${fn} is granted to every login`);
  }
  // Supabase grants service_role every function by default, so a missing grant line is not
  // enough: each function must be revoked from it.
  const fromSecret = new Set(
    functionStatements(sql, "revoke", "from").filter((s) => s.roles.includes("service_role")).map((s) => s.fn),
  );
  const schemaWide = /revoke\s+(?:all|execute)\s+on\s+all\s+functions\s+in\s+schema\s+([^;]*?)\s+from\s+([^;]*);/g;
  for (const m of sql.matchAll(schemaWide)) {
    if (!m[2].split(",").map(unquote).includes("service_role")) continue;
    for (const s of m[1].split(",").map(unquote)) for (const fn of made) if (fn.startsWith(`${s}.`)) fromSecret.add(fn);
  }
  for (const fn of made) assert.ok(fromSecret.has(fn), `${fn} is never taken away from the secret key (service_role)`);
});

test("the database test's list of web-callable functions is the same as web-callable.json", () => {
  const sql = readFileSync(join(SUPABASE, "tests", "catalogue.test.sql"), "utf8");
  const inSql = [...sql.matchAll(/^\s*\('(anon|authenticated)',\s*'([^']+)'\)/gm)].map((m) => `${m[1]} ${m[2]}`).sort();
  const allowed = readWebCallable();
  const inJson = [...allowed.anon.map((f) => `anon ${f}`), ...allowed.authenticated.map((f) => `authenticated ${f}`)].sort();
  assert.deepEqual(inSql, inJson, "supabase/tests/catalogue.test.sql and supabase/web-callable.json list different functions");
});

test("every view the migrations create runs with the reader's rights", () => {
  for (const v of views(readMigrations())) {
    assert.ok(v.invoker, `${v.name} has no security_invoker = true, so it reads with its maker's rights and skips row rules`);
  }
});

test("tables, sequences and functions added later start closed too", () => {
  const sql = readMigrations();
  for (const kind of ["tables", "sequences", "functions"]) {
    assert.ok(
      defaultRevoke(sql, { schema: "public", kind, roles: ["anon", "authenticated"] }),
      `new ${kind} in public would still be handed to the website's logins`,
    );
    assert.ok(
      defaultRevoke(sql, { schema: "public", kind, roles: ["service_role"] }),
      `new ${kind} in public would still be handed to the secret key`,
    );
  }
  assert.ok(
    defaultRevoke(sql, { what: "execute", kind: "functions", roles: ["public"] }),
    "new functions anywhere would still start runnable by every login (add Supabase's hardening line)",
  );
});
