import { test } from "node:test";
import assert from "node:assert/strict";
import { setupDesignSite, verifyDesignSite, designSiteBehind, stampText, DESIGN_HOST, DESIGN_PROJECT } from "./design-site.mjs";

// The design pages get a Cloudflare site of their own on hifth's account (owner, 2026-12-09).
// Setting it up makes the project, attaches its address and points the address at it, each only
// if missing. Everything here is made up; nothing prints a value.
const ACCOUNT = "0123456789abcdef0123456789abcdef";
const base = { CLOUDFLARE_API_TOKEN: "made-up-token", CLOUDFLARE_ACCOUNT_ID: ACCOUNT };

function cloudflare({ project = false, domains = [], records = [] } = {}) {
  const calls = [];
  const state = { project, domains, records };
  const fetch = async (url, init = {}) => {
    const method = init.method ?? "GET";
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ url, method, body });
    const reply = (status, json) => ({ ok: status < 300, status, json: async () => json });
    const ok = (result) => reply(200, { success: true, result });
    if (url.includes("/zones?name=")) return ok([{ id: "zone1", name: "hifth.app" }]);
    if (url.includes("/dns_records")) {
      if (method === "POST") {
        state.records.push(body);
        return ok(body);
      }
      return ok(state.records);
    }
    if (url.endsWith(`/pages/projects`) && method === "POST") {
      state.project = true;
      return ok({ name: body.name });
    }
    if (url.endsWith(`/pages/projects/${DESIGN_PROJECT}/domains`)) {
      if (method === "POST") {
        state.domains.push({ name: body.name, status: "pending" });
        return ok(state.domains.at(-1));
      }
      return ok(state.domains);
    }
    if (url.endsWith(`/pages/projects/${DESIGN_PROJECT}`))
      return state.project ? ok({ name: DESIGN_PROJECT }) : reply(404, { success: false, errors: [{ code: 8000007, message: "Project not found" }] });
    return reply(500, { success: false, errors: [{ code: 1, message: `unexpected ${method} ${url}` }] });
  };
  return { fetch, calls, state };
}

const said = () => {
  const lines = [];
  return { say: (l) => lines.push(l), text: () => lines.join("\n") };
};

test("refuses to run without the saved keys loaded, before any call", async () => {
  const out = said();
  const cf = cloudflare();
  assert.equal(await setupDesignSite({ env: {}, fetch: cf.fetch, say: out.say, make: true }), false);
  assert.equal(cf.calls.length, 0);
  assert.match(out.text(), /not loaded/);
});

test("without --make it only says what is missing and changes nothing", async () => {
  const out = said();
  const cf = cloudflare();
  assert.equal(await setupDesignSite({ env: base, fetch: cf.fetch, say: out.say }), false);
  assert.deepEqual(cf.calls.filter((c) => c.method !== "GET"), []);
  assert.match(out.text(), /no project/);
});

test("with --make it makes the project, attaches the address and points it, then says so", async () => {
  const out = said();
  const cf = cloudflare();
  assert.equal(await setupDesignSite({ env: base, fetch: cf.fetch, say: out.say, make: true }), true);
  assert.equal(cf.state.project, true);
  assert.deepEqual(cf.state.domains.map((d) => d.name), [DESIGN_HOST]);
  assert.deepEqual(cf.state.records.map((r) => [r.type, r.name, r.content, r.proxied]), [["CNAME", DESIGN_HOST, `${DESIGN_PROJECT}.pages.dev`, true]]);
  assert.doesNotMatch(out.text(), new RegExp(ACCOUNT));
  assert.doesNotMatch(out.text(), /made-up-token/);
});

test("a second run changes nothing", async () => {
  const out = said();
  const cf = cloudflare({
    project: true,
    domains: [{ name: DESIGN_HOST, status: "active" }],
    records: [{ type: "CNAME", name: DESIGN_HOST, content: `${DESIGN_PROJECT}.pages.dev`, proxied: true }],
  });
  assert.equal(await setupDesignSite({ env: base, fetch: cf.fetch, say: out.say, make: true }), true);
  assert.deepEqual(cf.calls.filter((c) => c.method !== "GET"), []);
});

test("never replaces another record already on the address", async () => {
  const out = said();
  const cf = cloudflare({ project: true, domains: [{ name: DESIGN_HOST, status: "pending" }], records: [{ type: "A", name: DESIGN_HOST, content: "192.0.2.1" }] });
  assert.equal(await setupDesignSite({ env: base, fetch: cf.fetch, say: out.say, make: true }), false);
  assert.deepEqual(cf.calls.filter((c) => c.method !== "GET"), []);
  assert.match(out.text(), /already has/);
});

test("the live check passes only when every page answers", async () => {
  const pages = ["docs/", "docs/design/a.html", "docs/design/b.html"];
  const fetchAll = async () => ({ ok: true, status: 200, text: async () => "<title>x</title>" });
  const out = said();
  assert.equal(await verifyDesignSite({ pages, fetch: fetchAll, say: out.say }), true);

  const fetchSome = async (url) => (url.endsWith("b.html") ? { ok: false, status: 404, text: async () => "" } : fetchAll(url));
  const out2 = said();
  assert.equal(await verifyDesignSite({ pages, fetch: fetchSome, say: out2.say }), false);
  assert.match(out2.text(), /b\.html.*404/);
});

test("the live check fails a page Cloudflare rewrote to add its counting script", async () => {
  const fetchBeacon = async () => ({ ok: true, status: 200, text: async () => '<script src="https://static.cloudflareinsights.com/beacon.min.js"></script>' });
  const out = said();
  assert.equal(await verifyDesignSite({ pages: ["docs/"], fetch: fetchBeacon, say: out.say }), false);
  assert.match(out.text(), /counting script/);
});

// A merge that changes a design page is only on design.hifth.app once someone runs the upload.
// Each upload leaves the commit it was built from at docs/published.txt; the behind check reads it
// and counts the changes to the site's inputs on main since, so a forgotten upload is said out loud.
const SENT = "a".repeat(40);
const page = (status, text = "") => async () => ({ ok: status < 300, status, text: async () => text });
const gitStub = (counts) => (args) => {
  if (args[0] === "cat-file") return counts.known === false ? null : "commit";
  if (args[0] === "rev-list") return String(counts.behind);
  if (args[0] === "rev-parse") return "b".repeat(40);
  return "";
};

test("the behind check is quiet when the live site was built from main's latest page change", async () => {
  const said = [];
  const r = await designSiteBehind({ fetch: page(200, `${SENT}\n`), git: gitStub({ behind: 0 }), say: (l) => said.push(l) });
  assert.equal(r.behind, 0);
  assert.deepEqual(said, []);
});

test("the behind check names the count and the command when pages changed since the last upload", async () => {
  const said = [];
  const r = await designSiteBehind({ fetch: page(200, SENT), git: gitStub({ behind: 3 }), say: (l) => said.push(l) });
  assert.equal(r.behind, 3);
  assert.match(said.join("\n"), /3 change/);
  assert.match(said.join("\n"), /make design-site-publish/);
});

test("the behind check says so when the live site carries no commit yet", async () => {
  const said = [];
  const r = await designSiteBehind({ fetch: page(404), git: gitStub({ behind: 0 }), say: (l) => said.push(l) });
  assert.equal(r.behind, null);
  assert.match(said.join("\n"), /make design-site-publish/);
});

test("the behind check says it could not tell, rather than guess, when the commit is unknown here", async () => {
  const said = [];
  const r = await designSiteBehind({ fetch: page(200, SENT), git: gitStub({ known: false }), say: (l) => said.push(l) });
  assert.equal(r.behind, null);
  assert.match(said.join("\n"), /git fetch/);
});

test("the behind check refuses a stamp that is not a commit id", async () => {
  const said = [];
  const r = await designSiteBehind({ fetch: page(200, "<html>not found</html>"), git: gitStub({ behind: 0 }), say: (l) => said.push(l) });
  assert.equal(r.behind, null);
  assert.match(said.join("\n"), /make design-site-publish/);
});

test("the upload stamp is the full commit id on one line", () => {
  assert.equal(stampText(SENT), `${SENT}\n`);
  assert.throws(() => stampText("abc"), /commit/);
});

test("the behind check watches every file the staging script reads", async () => {
  const { readFileSync } = await import("node:fs");
  const { SITE_INPUTS } = await import("./design-site.mjs");
  const src = readFileSync(new URL("../../../../scripts/stage-docs.mjs", import.meta.url), "utf8");
  const local = [...src.matchAll(/from "\.\/([^"]+)"/g)].map((m) => `scripts/${m[1]}`);
  assert.ok(local.length >= 4, "found the staging script's own imports");
  for (const f of local) assert.ok(SITE_INPUTS.includes(f), `${f} is read by the staging script but not watched`);
  // The pages link app pictures, which the staging script copies from here.
  assert.ok(SITE_INPUTS.includes("apps/web/public/assets"), "the app pictures the pages link to are watched");
});
