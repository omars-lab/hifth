import { test } from "node:test";
import assert from "node:assert/strict";
import { siteSetup, SENDABLE, DMARC_NAME, DMARC_RECORD } from "./site-setup.mjs";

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

test("uses the saved account when none is typed, so the owner never has to type it", async () => {
  const out = said();
  const cf = cloudflare();
  const env = { ...base, TURNSTILE_SECRET: "made-up-secret" };
  assert.equal(await siteSetup({ env, fetch: cf.fetch, say: out.say, send: ["TURNSTILE_SECRET"] }), true);
  assert.ok(cf.calls.length > 0);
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

test("the Resend sending key is one the site may be sent, since the form mails through it", () => {
  assert.ok(SENDABLE.includes("RESEND_API_KEY"));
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
    if (url.includes("/dns_records/") && method === "PATCH") {
      const rec = recs.find((r) => r.id === url.split("/").pop());
      Object.assign(rec, body);
      return reply(200, { success: true, result: rec });
    }
    if (url.includes("/dns_records") && method === "POST") {
      // Cloudflare refuses a CNAME beside address records on the same name; other types may sit together.
      const clash = body.type === "CNAME" && recs.some((r) => r.name === body.name && ["A", "AAAA"].includes(r.type));
      if (clash) return reply(400, { success: false, errors: [{ code: 81053, message: "An A, AAAA, or CNAME record with that host already exists." }] });
      recs.push({ id: `new${recs.length}`, ...body });
      return reply(200, { success: true, result: recs.at(-1) });
    }
    if (url.includes("/dns_records")) {
      // Answer the way Cloudflare does: only the records matching the name and type asked for.
      const q = new URL(url).searchParams;
      const hits = recs.filter((r) => (!q.get("name") || r.name === q.get("name")) && (!q.get("type") || r.type === q.get("type")));
      return reply(200, { success: true, result: hits });
    }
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

// --dmarc adds the watch-only mail record: receivers send reports to hello@hifth.app and act on
// nothing. Two DMARC records make receivers ignore both, so it never adds a second one.
const mailRecords = () => [
  { type: "CNAME", content: "hifth-app.pages.dev" },
  { type: "MX", content: "mx01.mail.example" },
  { type: "TXT", content: "v=spf1 include:example ~all" },
];

test("--dmarc adds the watch-only record at _dmarc.hifth.app and leaves mail and the address alone", async () => {
  const out = said();
  const cf = zoneWith(mailRecords());
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, dmarc: true, account: ACCOUNT }), true);
  const added = cf.recs.filter((r) => r.name === DMARC_NAME);
  assert.equal(added.length, 1);
  assert.equal(added[0].type, "TXT");
  assert.equal(added[0].content, DMARC_RECORD);
  assert.match(DMARC_RECORD, /^v=DMARC1; p=none; rua=mailto:hello@hifth\.app$/);
  assert.deepEqual(cf.recs.filter((r) => r.name === "hifth.app").map((r) => `${r.type} ${r.content}`), mailRecords().map((r) => `${r.type} ${r.content}`));
  assert.equal(cf.calls.filter((c) => c.method === "DELETE").length, 0);
  assert.match(out.text(), /added/);
});

test("--dmarc does nothing when the same record is already there, quoted the way Cloudflare may show it", async () => {
  const out = said();
  const cf = zoneWith([...mailRecords(), { type: "TXT", name: DMARC_NAME, content: `"${DMARC_RECORD}"` }]);
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, dmarc: true, account: ACCOUNT }), true);
  assert.equal(cf.calls.filter((c) => c.method !== "GET").length, 0);
  assert.match(out.text(), /already there/);
});

test("--dmarc refuses to add a second record when a different one is there, and shows it", async () => {
  const out = said();
  const cf = zoneWith([...mailRecords(), { type: "TXT", name: DMARC_NAME, content: "v=DMARC1; p=reject" }]);
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, dmarc: true, account: ACCOUNT }), false);
  assert.equal(cf.calls.filter((c) => c.method !== "GET").length, 0);
  assert.match(out.text(), /v=DMARC1; p=reject/);
  assert.match(out.text(), /Nothing was changed/);
});

test("does not touch mail records without --dmarc", async () => {
  const out = said();
  const cf = zoneWith(mailRecords());
  await siteSetup({ env: base, fetch: cf.fetch, say: out.say, account: ACCOUNT });
  assert.equal(cf.calls.filter((c) => c.url.includes("/zones")).length, 0);
});

// --spf-tidy takes the old registrar's forwarding out of hifth.app's sender list (SPF). hifth.app's
// mail moved to iCloud, so that forwarder sends nothing for us; listing it only widens who may send
// as hifth.app. It edits the one record in place, keeps every other part, and never adds a second.
const OLD_SPF = "v=spf1 include:spf.efwd.registrar-servers.com include:icloud.com ~all";

test("--spf-tidy drops the registrar's forwarding from the sender list and keeps the rest", async () => {
  const out = said();
  const cf = zoneWith([{ type: "MX", content: "mx01.mail.example" }, { type: "TXT", content: `"${OLD_SPF}"` }, { type: "TXT", content: "apple-domain=example" }]);
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, spfTidy: true, account: ACCOUNT }), true);
  const spf = cf.recs.filter((r) => r.type === "TXT" && /v=spf1/.test(r.content));
  assert.equal(spf.length, 1);
  assert.equal(spf[0].content.replace(/^"|"$/g, ""), "v=spf1 include:icloud.com ~all");
  assert.equal(cf.calls.filter((c) => c.method === "DELETE" || c.method === "POST").length, 0);
  assert.ok(cf.recs.some((r) => r.content === "apple-domain=example"));
  assert.match(out.text(), /was: v=spf1 include:spf\.efwd/);
  assert.match(out.text(), /now: v=spf1 include:icloud\.com ~all/);
});

test("--spf-tidy changes nothing when the forwarding is already gone", async () => {
  const out = said();
  const cf = zoneWith([{ type: "TXT", content: "v=spf1 include:icloud.com ~all" }]);
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, spfTidy: true, account: ACCOUNT }), true);
  assert.equal(cf.calls.filter((c) => c.method !== "GET").length, 0);
  assert.match(out.text(), /already/);
});

test("--spf-tidy refuses when there is no sender list, or two, and changes nothing", async () => {
  for (const recs of [[], [{ type: "TXT", content: OLD_SPF }, { type: "TXT", content: "v=spf1 -all" }]]) {
    const out = said();
    const cf = zoneWith(recs);
    assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, spfTidy: true, account: ACCOUNT }), false);
    assert.equal(cf.calls.filter((c) => c.method !== "GET").length, 0);
    assert.match(out.text(), /Nothing was changed/);
  }
});

// --google-verify adds the line Google Postmaster Tools hands out (google-site-verification=…) to
// hifth.app's text records, so Google can see we own the domain and show the sender's standing.
// It adds a record and never edits or removes one; the token is made up here.
const GOOGLE_TOKEN = "Abc123_made-up-token-XYZ987abcdefghij";

test("--google-verify adds Google's line to hifth.app and leaves the sender list alone", async () => {
  const out = said();
  const cf = zoneWith([{ type: "TXT", content: "v=spf1 include:icloud.com ~all" }]);
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, googleVerify: `google-site-verification=${GOOGLE_TOKEN}`, account: ACCOUNT }), true);
  const added = cf.recs.filter((r) => r.type === "TXT" && /google-site-verification/.test(r.content));
  assert.equal(added.length, 1);
  assert.equal(added[0].name, "hifth.app");
  assert.equal(added[0].content, `google-site-verification=${GOOGLE_TOKEN}`);
  assert.ok(cf.recs.some((r) => r.content === "v=spf1 include:icloud.com ~all"));
  assert.equal(cf.calls.filter((c) => c.method === "DELETE" || c.method === "PATCH").length, 0);
  assert.match(out.text(), /added/);
});

test("--google-verify takes the bare token too, and does nothing when the line is already there", async () => {
  const out = said();
  const cf = zoneWith([{ type: "TXT", content: `"google-site-verification=${GOOGLE_TOKEN}"` }]);
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, googleVerify: GOOGLE_TOKEN, account: ACCOUNT }), true);
  assert.equal(cf.calls.filter((c) => c.method !== "GET").length, 0);
  assert.match(out.text(), /already there/);
});

test("--google-verify refuses a line that is not Google's shape, before any call to the zone", async () => {
  for (const bad of ["", "v=spf1 -all", "google-site-verification=has spaces", "google-site-verification=a\"b"]) {
    const out = said();
    const cf = zoneWith([]);
    assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, googleVerify: bad, account: ACCOUNT }), false);
    assert.equal(cf.calls.filter((c) => c.url.includes("/zones")).length, 0);
    assert.match(out.text(), /Nothing was changed/);
  }
});

/** A stand-in for Cloudflare's visitor counting (Web Analytics): its list of sites, and updates. */
function counting(sites) {
  const cf = cloudflare({ domains: [{ name: "hifth.app", status: "active" }] });
  const inner = cf.fetch;
  cf.fetch = async (url, init = {}) => {
    const method = init.method ?? "GET";
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json });
    if (url.includes("/rum/site_info/list")) {
      cf.calls.push({ url, method, body: null });
      return reply(200, { success: true, result: sites });
    }
    if (url.endsWith("/rum/site_info") && method === "POST") {
      const body = JSON.parse(init.body);
      cf.calls.push({ url, method, body });
      sites.push({ site_tag: "tag-new", host: body.host, auto_install: body.auto_install, ruleset: { zone_tag: body.zone_tag } });
      return reply(200, { success: true, result: sites.at(-1) });
    }
    if (url.includes("/zones?name=hifth.app")) {
      cf.calls.push({ url, method, body: null });
      return reply(200, { success: true, result: [{ id: "zone-mine", name: "hifth.app" }] });
    }
    if (url.includes("/rum/site_info/") && method === "PUT") {
      const body = JSON.parse(init.body);
      cf.calls.push({ url, method, body });
      const site = sites.find((s) => url.endsWith(`/rum/site_info/${s.site_tag}`));
      Object.assign(site, { auto_install: body.auto_install });
      return reply(200, { success: true, result: site });
    }
    return inner(url, init);
  };
  return cf;
}

test("--no-counting stops Cloudflare adding its counting script to hifth.app, and leaves other sites alone", async () => {
  const sites = [
    { site_tag: "tag-mine", host: "hifth.app", auto_install: true, ruleset: { zone_tag: "zone-mine" } },
    { site_tag: "tag-other", host: "other.example", auto_install: true, ruleset: { zone_tag: "zone-other" } },
  ];
  const cf = counting(sites);
  const out = said();
  assert.equal(await siteSetup({ env: base, account: ACCOUNT, fetch: cf.fetch, say: out.say, noCounting: true }), true);
  const puts = cf.calls.filter((c) => c.method === "PUT");
  assert.equal(puts.length, 1);
  assert.ok(puts[0].url.endsWith("/rum/site_info/tag-mine"));
  assert.deepEqual(puts[0].body, { auto_install: false, host: "hifth.app", zone_tag: "zone-mine" });
  assert.equal(sites[1].auto_install, true);
  assert.match(out.text(), /counting script.*off/);
});

test("--no-counting does nothing when it is already off", async () => {
  const cf = counting([{ site_tag: "t", host: "hifth.app", auto_install: false, ruleset: { zone_tag: "z" } }]);
  const out = said();
  assert.equal(await siteSetup({ env: base, account: ACCOUNT, fetch: cf.fetch, say: out.say, noCounting: true }), true);
  assert.equal(cf.calls.filter((c) => c.method === "PUT" || c.method === "POST").length, 0);
  assert.match(out.text(), /already off/);
});

test("--no-counting opts out when Cloudflare counts by default and lists nothing: adds hifth.app with the install off", async () => {
  // Cloudflare switches counting on for a domain without listing it; its documented opt-out is to
  // add the domain to the list with the automatic install off, which collects nothing.
  const sites = [];
  const cf = counting(sites);
  const out = said();
  assert.equal(await siteSetup({ env: base, account: ACCOUNT, fetch: cf.fetch, say: out.say, noCounting: true }), true);
  const posts = cf.calls.filter((c) => c.method === "POST" && c.url.endsWith("/rum/site_info"));
  assert.equal(posts.length, 1);
  assert.deepEqual(posts[0].body, { auto_install: false, host: "hifth.app", zone_tag: "zone-mine" });
  assert.match(out.text(), /counting script is now off/);
});

/** A stand-in for the domain's cache settings at Cloudflare. Records every call. */
function zoneCache({ ttl = 14400, rules = null, pageRules = [], refuse = false } = {}) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    const method = init.method ?? "GET";
    calls.push({ url, method });
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json });
    if (url.includes("/zones?name=")) return reply(200, { success: true, result: [{ id: "z1" }] });
    if (url.endsWith("/settings/browser_cache_ttl")) {
      if (refuse) return reply(403, { success: false, errors: [{ code: 10000, message: "Authentication error" }] });
      return reply(200, { success: true, result: { id: "browser_cache_ttl", value: ttl } });
    }
    if (url.endsWith("/rulesets/phases/http_request_cache_settings/entrypoint")) {
      if (rules === null) return reply(404, { success: false, errors: [{ code: 10003, message: "could not find entrypoint ruleset" }] });
      return reply(200, { success: true, result: { rules } });
    }
    if (url.includes("/pagerules")) return reply(200, { success: true, result: pageRules });
    if (url.endsWith("/domains")) return reply(200, { success: true, result: [{ name: "hifth.app", status: "active" }] });
    return reply(200, { success: true, result: { deployment_configs: { production: { env_vars: {} } } } });
  };
  return { fetch, calls };
}

test("--cache says how long Cloudflare tells browsers to keep a file, and only reads", async () => {
  const cf = zoneCache({ ttl: 14400 });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, cache: true }), true);
  assert.match(out.text(), /at least 4 hours/);
  assert.match(out.text(), /no cache rule/);
  assert.match(out.text(), /no page rule/);
  assert.deepEqual([...new Set(cf.calls.map((c) => c.method))], ["GET"]);
  assert.doesNotMatch(out.text(), new RegExp(ACCOUNT));
});

test("--cache says when Cloudflare leaves the site's own headers alone", async () => {
  const cf = zoneCache({ ttl: 0 });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, cache: true }), true);
  assert.match(out.text(), /the site's own headers/);
  assert.doesNotMatch(out.text(), /at least/);
});

test("--cache counts the rules that can hold a file past an upload", async () => {
  const cf = zoneCache({ rules: [{ id: "a" }, { id: "b" }], pageRules: [{ id: "p" }] });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, cache: true }), true);
  assert.match(out.text(), /2 cache rules/);
  assert.match(out.text(), /1 page rule\b/);
});

test("--cache says it could not read the setting when the saved key is refused, and fails", async () => {
  const cf = zoneCache({ refuse: true });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, cache: true }), false);
  assert.match(out.text(), /not read/);
  assert.match(out.text(), /10000/);
});

test("the domain's cache settings are not asked for without --cache", async () => {
  const cf = zoneCache();
  await siteSetup({ env: base, fetch: cf.fetch, say: said().say });
  assert.equal(cf.calls.some((c) => c.url.includes("browser_cache_ttl")), false);
});

/** A stand-in for the domain's limit rules at Cloudflare. Records every call. */
function zoneLimits({ rules = null, refuse = false } = {}) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    calls.push({ url, method: init.method ?? "GET" });
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json });
    if (url.includes("/zones?name=")) return reply(200, { success: true, result: [{ id: "z1" }] });
    if (url.endsWith("/rulesets/phases/http_ratelimit/entrypoint")) {
      if (refuse) return reply(403, { success: false, errors: [{ code: 10000, message: "Authentication error" }] });
      if (rules === null) return reply(404, { success: false, errors: [{ code: 10003, message: "could not find entrypoint ruleset" }] });
      return reply(200, { success: true, result: { rules } });
    }
    if (url.endsWith("/domains")) return reply(200, { success: true, result: [{ name: "hifth.app", status: "active" }] });
    return reply(200, { success: true, result: { deployment_configs: { production: { env_vars: {} } } } });
  };
  return { fetch, calls };
}
/** The one rule the deploy steps ask the owner to add, as Cloudflare hands it back. */
const signInRule = (over = {}) => ({
  id: "rule-id-not-to-print",
  enabled: true,
  action: "block",
  expression: '(http.request.uri.path eq "/api/sign-in/word")',
  ratelimit: { characteristics: ["ip.src", "cf.colo.id"], period: 10, requests_per_period: 2, mitigation_timeout: 10 },
  ...over,
});

// Nothing in the repo could say whether the one free limit rule on the address that starts a
// sign-in was switched on (2026-12-23: a research note named a command that cannot answer it).
test("--limits says the domain has no limit rule, and only reads", async () => {
  const cf = zoneLimits();
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, limits: true }), true);
  assert.match(out.text(), /no limit rule/);
  assert.match(out.text(), /\/api\/sign-in\/word is not covered/);
  assert.deepEqual([...new Set(cf.calls.map((c) => c.method))], ["GET"]);
  assert.doesNotMatch(out.text(), new RegExp(ACCOUNT));
});

test("--limits names the address the rule covers and its numbers, never its id", async () => {
  const cf = zoneLimits({ rules: [signInRule()] });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, limits: true }), true);
  assert.match(out.text(), /1 limit rule\b/);
  assert.match(out.text(), /on: \/api\/sign-in\/word, 2 requests in 10 seconds, then block for 10 seconds/);
  assert.match(out.text(), /\/api\/sign-in\/word is covered as the deploy steps ask/);
  assert.doesNotMatch(out.text(), /rule-id-not-to-print/);
});

test("--limits says when the rule is there and switched off", async () => {
  const cf = zoneLimits({ rules: [signInRule({ enabled: false })] });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, limits: true }), true);
  assert.match(out.text(), /off: \/api\/sign-in\/word/);
  assert.match(out.text(), /\/api\/sign-in\/word is not covered/);
});

test("--limits says when the rule's numbers are not the ones the deploy steps ask for", async () => {
  const cf = zoneLimits({ rules: [signInRule({ ratelimit: { period: 60, requests_per_period: 100, mitigation_timeout: 60 } })] });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, limits: true }), true);
  assert.match(out.text(), /100 requests in 60 seconds/);
  assert.match(out.text(), /covered, but not with the numbers the deploy steps ask for/);
});

test("--limits does not guess at a rule it cannot read as one address", async () => {
  const cf = zoneLimits({ rules: [signInRule({ expression: '(starts_with(http.request.uri.path, "/api/"))' })] });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, limits: true }), true);
  assert.match(out.text(), /on: a rule this look cannot read as one address/);
  assert.match(out.text(), /\/api\/sign-in\/word: not known/);
});

test("--limits says it could not read the rules when the saved key is refused, and fails", async () => {
  const cf = zoneLimits({ refuse: true });
  const out = said();
  assert.equal(await siteSetup({ env: base, fetch: cf.fetch, say: out.say, limits: true }), false);
  assert.match(out.text(), /not read/);
  assert.match(out.text(), /10000/);
});

test("the domain's limit rules are not asked for without --limits", async () => {
  const cf = zoneLimits();
  await siteSetup({ env: base, fetch: cf.fetch, say: said().say });
  assert.equal(cf.calls.some((c) => c.url.includes("http_ratelimit")), false);
});
