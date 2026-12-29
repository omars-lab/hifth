import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { projectOf, putTogether, readSites, setUpSite } from "./hifth-site.mjs";

// Everything here is made up; nothing reaches Cloudflare.
const env = { CLOUDFLARE_API_TOKEN: "made-up-token", CLOUDFLARE_ACCOUNT_ID: "0123456789abcdef0123456789abcdef" };
const SITE = { name: "sample", host: "sample.hifth.app", database: "hifth-sample", signIn: "access", roles: { admin: ["see-own"] } };

function cloudflare({ databases = [], joined, project = false, rules = [], vars = {} } = {}) {
  const state = { databases, joined, project, domains: [], records: [], rules, vars };
  const changes = [];
  const fetch = async (url, init = {}) => {
    const method = init.method ?? "GET";
    const body = init.body ? JSON.parse(init.body) : null;
    if (method !== "GET") changes.push(`${method} ${url.replace(/^.*\/(accounts\/[^/]+|client\/v4)\//, "")}`);
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json });
    const ok = (result) => reply(200, { success: true, result });
    if (url.includes("/zones?name=")) return ok([{ id: "zone1" }]);
    if (url.includes("/dns_records")) return method === "POST" ? (state.records.push(body), ok(body)) : ok(state.records);
    if (url.includes("/access/apps")) return ok(state.rules);
    if (url.includes("/d1/database")) {
      if (method === "POST") state.databases.push({ name: body.name, uuid: "db-new" });
      return ok(method === "POST" ? state.databases.at(-1) : state.databases);
    }
    if (url.endsWith("/pages/projects")) return (state.project = true), ok({});
    if (url.endsWith("/domains")) return method === "POST" ? (state.domains.push(body), ok({ status: "pending" })) : ok(state.domains);
    if (!state.project) return reply(404, { success: false, errors: [] });
    if (method === "PATCH") state.joined = body.deployment_configs.production.d1_databases.DB.id;
    return ok({ deployment_configs: { production: { d1_databases: state.joined ? { DB: { id: state.joined } } : {}, env_vars: state.vars } } });
  };
  return { fetch, state, changes };
}
const run = async (cf, site = SITE, more = {}) => {
  const lines = [];
  const ok = await setUpSite(site, { env, fetch: cf.fetch, say: (l) => lines.push(l), ...more });
  return { ok, text: lines.join("\n") };
};

test("without --make it says what is missing and changes nothing", async () => {
  const cf = cloudflare();
  const { ok, text } = await run(cf);
  assert.equal(ok, false);
  assert.deepEqual(cf.changes, []);
  assert.match(text, /no project yet/);
  assert.match(text, /"hifth-sample": not made yet/);
});

test("with --make the site gets its own project, address and database, and a second run changes nothing", async () => {
  const cf = cloudflare({ databases: [{ name: "hifth-sample-old", uuid: "db-old" }] });
  await run(cf, SITE, { make: true });
  assert.equal(cf.state.joined, "db-new", "joined to a database whose name only begins the same");
  assert.equal(cf.state.records[0].name, SITE.host);
  assert.equal(cf.state.records[0].content, `${projectOf(SITE)}.pages.dev`);
  const before = cf.changes.length;
  await run(cf, SITE, { make: true });
  assert.equal(cf.changes.length, before);
});

test("a site joined to another database is left alone", async () => {
  const cf = cloudflare({ project: true, joined: "db-other", databases: [{ name: SITE.database, uuid: "db-mine" }] });
  const { ok, text } = await run(cf, SITE, { make: true });
  assert.equal(ok, false);
  assert.equal(cf.state.joined, "db-other");
  assert.match(text, /joined to another database/);
});

test("who may sign in is only ever said, never added, and a site is not ready without it", async () => {
  const cf = cloudflare();
  const first = await run(cf, SITE, { make: true });
  assert.equal(first.ok, false);
  assert.match(first.text, /the owner makes it/);
  assert.equal(cf.changes.some((c) => c.includes("access")), false);
  Object.assign(cf.state, { rules: [{ domain: SITE.host }], vars: { ACCESS_TEAM: {}, ACCESS_AUD: {} } });
  assert.equal((await run(cf)).ok, true);
  const own = await run(cf, { ...SITE, signIn: "own" });
  assert.equal(own.ok, false);
  assert.match(own.text, /no way to sign in online yet/);
});

test("no value is printed, and without the saved keys nothing is asked", async () => {
  const cf = cloudflare();
  const { text } = await run(cf, SITE, { make: true });
  assert.doesNotMatch(text, /made-up-token|0123456789abcdef|db-new/);
  let asked = 0;
  assert.equal(await setUpSite(SITE, { env: {}, fetch: async () => (asked += 1), say: () => {} }), false);
  assert.equal(asked, 0);
});

test("the real sites' settings are right, and no two share an address or a database", () => {
  const { sites, problems } = readSites();
  assert.deepEqual(problems, []);
  assert.ok(sites.length >= 2);
});

test("the upload holds the shared page parts, and a page that asks for a missing file is named", () => {
  const repo = mkdtempSync(join(tmpdir(), "hifth-site-test-"));
  for (const d of ["apps/sample/public", "packages/site-kit/browser"]) mkdirSync(join(repo, d), { recursive: true });
  writeFileSync(join(repo, "packages/site-kit/browser/kit.js"), "");
  writeFileSync(join(repo, "apps/sample/public/_headers"), "/*\n");
  writeFileSync(join(repo, "apps/sample/public/index.html"), '<script src="/kit.js"></script><script src="/gone.js"></script>');
  writeFileSync(join(repo, "apps/sample/public/site.js"), 'import { h } from "/kit.js";\nimport { read } from "./rows.js";\n');
  const missing = putTogether(SITE, join(repo, "out"), repo);
  assert.equal(missing.length, 2);
  assert.match(missing[0], /gone\.js/);
  assert.match(missing[1], /site\.js brings in \/rows\.js/);
});
