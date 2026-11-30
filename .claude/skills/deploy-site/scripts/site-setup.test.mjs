import { test } from "node:test";
import assert from "node:assert/strict";
import { siteSetup, SENDABLE } from "./site-setup.mjs";

// Before hifth.app's first upload, the site's project needs hifth.app attached and the email
// form's settings set. This script does both with the saved Cloudflare keys, and prints names,
// "set" or "not set", and Cloudflare's own reasons, never a value. Everything here is made up.
const ACCOUNT = "0123456789abcdef0123456789abcdef";
const base = { CLOUDFLARE_API_TOKEN: "made-up-token", CLOUDFLARE_ACCOUNT_ID: ACCOUNT };

/** A stand-in for Cloudflare: one project, its settings and its domains. Records every call. */
function cloudflare({ vars = {}, domains = [], refuse = {} } = {}) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    const method = init.method ?? "GET";
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ url, method, body });
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json });
    if (refuse[method]) return reply(403, { success: false, errors: [{ code: 10000, message: "Authentication error" }] });
    if (url.endsWith("/domains") && method === "POST") {
      domains.push({ name: body.name, status: "pending" });
      return reply(200, { success: true, result: domains.at(-1) });
    }
    if (url.endsWith("/domains")) return reply(200, { success: true, result: domains });
    if (method === "PATCH") Object.assign(vars, body.deployment_configs.production.env_vars);
    return reply(200, { success: true, result: { deployment_configs: { production: { env_vars: vars } } } });
  };
  return { fetch, calls, vars, domains };
}

const said = () => {
  const lines = [];
  return { say: (l) => lines.push(l), text: () => lines.join("\n") };
};

test("refuses to run without the saved keys loaded", async () => {
  const out = said();
  const cf = cloudflare();
  assert.equal(await siteSetup({ env: {}, fetch: cf.fetch, say: out.say, attach: true }), false);
  assert.equal(cf.calls.length, 0);
  assert.match(out.text(), /not loaded/);
});

test("refuses an account other than the one the owner named, before any call", async () => {
  const out = said();
  const cf = cloudflare();
  const ok = await siteSetup({ env: base, fetch: cf.fetch, say: out.say, attach: true, account: "ffffffffffffffffffffffffffffffff" });
  assert.equal(ok, false);
  assert.equal(cf.calls.length, 0);
  assert.match(out.text(), /not the account/);
  assert.doesNotMatch(out.text(), new RegExp(ACCOUNT));
});

test("attaches hifth.app when it is not attached, and says it is pending", async () => {
  const out = said();
  const cf = cloudflare();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, attach: true, account: ACCOUNT }), true);
  const posts = cf.calls.filter((c) => c.method === "POST");
  assert.equal(posts.length, 1);
  assert.deepEqual(posts[0].body, { name: "hifth.app" });
  assert.match(out.text(), /hifth\.app: attached, pending/);
});

test("does not attach twice", async () => {
  const out = said();
  const cf = cloudflare({ domains: [{ name: "hifth.app", status: "active" }] });
  await siteSetup({ env: base, fetch: cf.fetch, say: out.say, attach: true, account: ACCOUNT });
  assert.equal(cf.calls.filter((c) => c.method === "POST").length, 0);
  assert.match(out.text(), /already attached, active/);
});

test("sends a saved setting as a secret and never prints its value", async () => {
  const out = said();
  const cf = cloudflare();
  const env = { ...base, TURNSTILE_SECRET: "made-up-secret-value" };
  assert.equal(await siteSetup({ env, fetch: cf.fetch, say: out.say, send: ["TURNSTILE_SECRET"], account: ACCOUNT }), true);
  assert.deepEqual(cf.vars.TURNSTILE_SECRET, { type: "secret_text", value: "made-up-secret-value" });
  assert.match(out.text(), /TURNSTILE_SECRET: set/);
  assert.doesNotMatch(out.text(), /made-up-secret-value|made-up-token/);
});

test("refuses a name outside the list, and a name that is not saved, sending nothing", async () => {
  for (const [send, why] of [[["CLOUDFLARE_API_TOKEN"], /not one the site takes/], [["LIST_KEY"], /not saved/]]) {
    const out = said();
    const cf = cloudflare();
    assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, send, account: ACCOUNT }), false);
    assert.equal(cf.calls.filter((c) => c.method === "PATCH").length, 0);
    assert.match(out.text(), why);
  }
  assert.ok(!SENDABLE.includes("CLOUDFLARE_API_TOKEN"));
});

test("says Cloudflare's reason when it refuses, without the token", async () => {
  const out = said();
  const cf = cloudflare({ refuse: { POST: true } });
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, attach: true, account: ACCOUNT }), false);
  assert.match(out.text(), /10000: Authentication error/);
  assert.doesNotMatch(out.text(), /made-up-token/);
});

test("says why the domain is still pending, in Cloudflare's own words", async () => {
  const out = said();
  const cf = cloudflare({ domains: [{ name: "hifth.app", status: "pending",
    verification_data: { status: "pending", error_message: "CNAME record not set" },
    validation_data: { status: "pending", method: "http" } }] });
  await siteSetup({ env: base, fetch: cf.fetch, say: out.say, account: ACCOUNT });
  assert.match(out.text(), /already attached, pending/);
  assert.match(out.text(), /check of the domain: pending, CNAME record not set/);
  assert.match(out.text(), /certificate: pending \(http\)/);
});

/** A stand-in for Cloudflare's DNS on hifth.app's zone, with the old proxied address records and mail. */
function zoneWith(records) {
  const calls = [];
  const recs = records.map((r, i) => ({ id: `r${i}`, name: "hifth.app", proxied: true, ...r }));
  const fetch = async (url, init = {}) => {
    const method = init.method ?? "GET";
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ url, method, body });
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json });
    if (url.includes("/zones?name=")) return reply(200, { success: true, result: [{ id: "z1" }] });
    if (url.includes("/dns_records") && method === "DELETE") {
      const id = url.split("/").pop();
      recs.splice(recs.findIndex((r) => r.id === id), 1);
      return reply(200, { success: true, result: { id } });
    }
    if (url.includes("/dns_records") && method === "POST") {
      if (recs.some((r) => ["A", "AAAA"].includes(r.type))) return reply(400, { success: false, errors: [{ code: 81053, message: "An A, AAAA, or CNAME record with that host already exists." }] });
      recs.push({ id: "new", ...body });
      return reply(200, { success: true, result: recs.at(-1) });
    }
    if (url.includes("/dns_records")) return reply(200, { success: true, result: recs });
    if (url.endsWith("/domains")) return reply(200, { success: true, result: [] });
    return reply(200, { success: true, result: { deployment_configs: { production: { env_vars: {} } } } });
  };
  return { fetch, calls, recs };
}

test("points hifth.app at the project, keeps mail, and prints the old records first", async () => {
  const out = said();
  const cf = zoneWith([
    { type: "A", content: "192.0.2.10" },
    { type: "A", content: "192.0.2.11" },
    { type: "MX", content: "mx01.mail.example" },
    { type: "TXT", content: "v=spf1 include:example ~all" },
  ]);
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, point: true, account: ACCOUNT }), true);
  assert.deepEqual(cf.recs.map((r) => r.type).sort(), ["CNAME", "MX", "TXT"]);
  const cname = cf.recs.find((r) => r.type === "CNAME");
  assert.equal(cname.content, "hifth-app.pages.dev");
  assert.equal(cname.proxied, true);
  assert.match(out.text(), /old record, removing: A hifth\.app → 192\.0\.2\.10/);
  assert.match(out.text(), /now points at hifth-app\.pages\.dev/);
});

test("does nothing when hifth.app already points at the project", async () => {
  const out = said();
  const cf = zoneWith([{ type: "CNAME", content: "hifth-app.pages.dev" }, { type: "MX", content: "mx01.mail.example" }]);
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, point: true, account: ACCOUNT }), true);
  assert.equal(cf.calls.filter((c) => c.method !== "GET").length, 0);
  assert.match(out.text(), /already points at/);
});

test("does not point without --point", async () => {
  const out = said();
  const cf = zoneWith([{ type: "A", content: "192.0.2.10" }]);
  await siteSetup({ env: base, fetch: cf.fetch, say: out.say, account: ACCOUNT });
  assert.equal(cf.calls.filter((c) => c.url.includes("/zones")).length, 0);
});
