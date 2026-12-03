// Can the site actually reach the list's database functions, under the settings we check in?
//
// The stand-in tests (notify.test.mjs, tidy.test.mjs) play Supabase, so they pass whatever the
// real settings say. This one reads the real settings file and the database changes, offline, and
// checks the path a real call takes: the web door is on, it shows the schema the function lives
// in, the function is there, and the public key's role may run it. On 2026-11-28 every one of the
// four calls would have failed: the door was off (it is kept off for the outside library's store)
// and the functions sat in the schema the store check keeps closed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { configProblems } from "../../../.claude/skills/leverage-qul/scripts/qul-store.mjs";
import { LIST_SCHEMA, rpc } from "./notify.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const read = (...p) => readFileSync(join(ROOT, ...p), "utf8");
const CONFIG = read("supabase", "config.toml");
const MIGRATIONS = readdirSync(join(ROOT, "supabase", "migrations"))
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => read("supabase", "migrations", f))
  .join("\n");

/** One setting from a section of the settings file, as written. */
function setting(section, key) {
  const body = CONFIG.match(new RegExp(`^\\[${section}\\]\\n([\\s\\S]*?)(?=^\\[|(?![\\s\\S]))`, "m"))?.[1] ?? "";
  return body.match(new RegExp(`^${key}\\s*=\\s*(.+)$`, "m"))?.[1].trim();
}

/** Every database function the site's code calls, by name. */
function calledNames() {
  const names = new Set();
  for (const file of ["notify.mjs", "tidy.mjs"]) {
    for (const m of read("apps", "landing", "lib", file).matchAll(/rpc\(env, fetch, "(\w+)"/g)) names.add(m[1]);
  }
  return [...names].sort();
}

/** Which schema a function lives in once every database change has run, or null. */
function schemaOf(name) {
  let schema = null;
  for (const m of MIGRATIONS.matchAll(/create (?:or replace )?function (\w+)\.(\w+)\(/g)) {
    if (m[2] === name) schema = m[1];
  }
  for (const m of MIGRATIONS.matchAll(/alter function (\w+)\.(\w+)\([^)]*\) set schema (\w+)/g)) {
    if (m[2] === name && m[1] === schema) schema = m[3];
  }
  return schema;
}

test("the site calls the four list functions, and nothing else", () => {
  assert.deepEqual(calledNames(), ["notify_add", "notify_confirm", "notify_leave", "notify_tidy"]);
});

test("the web door is on and shows the list's schema, and only that one", () => {
  assert.equal(setting("api", "enabled"), "true", "the site's calls go through the web door");
  assert.equal(setting("api", "schemas"), `["${LIST_SCHEMA}"]`);
});

test("every function the site calls lives in the schema the door shows, and the public key may run it", () => {
  for (const name of calledNames()) {
    const schema = schemaOf(name);
    assert.equal(schema, LIST_SCHEMA, `${name} lives in ${schema}`);
    const grants = [...MIGRATIONS.matchAll(new RegExp(`grant execute on function (\\w+)\\.${name}\\([^)]*\\) to anon`, "g"))];
    assert.ok(grants.some((g) => g[1] === schema) || /grant execute on all functions in schema (\w+) to anon/.test(MIGRATIONS),
      `the public key's role may run ${schema}.${name}`);
  }
});

test("the library store's settings check accepts the settings we check in", () => {
  assert.deepEqual(configProblems(CONFIG), []);
});

test("each call names the list's schema, so it can never land in another one", async () => {
  const seen = [];
  const fetch = async (url, init) => {
    seen.push({ url, headers: new Headers(init.headers) });
    return new Response("1", { status: 200 });
  };
  await rpc({ SUPABASE_URL: "https://list.example.test", SUPABASE_PUBLISHABLE_KEY: "k", LIST_KEY: "l" }, fetch, "notify_tidy", {});
  assert.equal(seen[0].url, "https://list.example.test/rest/v1/rpc/notify_tidy");
  assert.equal(seen[0].headers.get("content-profile"), LIST_SCHEMA);
});
