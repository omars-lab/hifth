import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { missing, mask, SECRETS, ensureSubdomain, SUBDOMAIN } from "./tidy-live.mjs";

const keys = { CLOUDFLARE_ACCOUNT_ID: "acct", CLOUDFLARE_API_TOKEN: "tok" };
const answer = (body) => ({ json: async () => body });

test("leaves an existing workers.dev name alone", async () => {
  const methods = [];
  const f = async (url, init = {}) => { methods.push(init.method ?? "GET"); return answer({ success: true, result: { subdomain: "already" } }); };
  assert.deepEqual(await ensureSubdomain(keys, f), { made: false, name: "already" });
  assert.deepEqual(methods, ["GET"]);
});

test("gives the account its workers.dev name when it has none", async () => {
  const sent = [];
  const f = async (url, init = {}) => {
    sent.push(init);
    return init.method === "PUT"
      ? answer({ success: true, result: { subdomain: SUBDOMAIN } })
      : answer({ success: false, errors: [{ code: 10007 }] });
  };
  assert.deepEqual(await ensureSubdomain(keys, f), { made: true, name: SUBDOMAIN });
  assert.equal(JSON.parse(sent[1].body).subdomain, SUBDOMAIN);
});

test("fails loud, naming Cloudflare's codes, on any other answer", async () => {
  await assert.rejects(ensureSubdomain(keys, async () => answer({ success: false, errors: [{ code: 10000 }] })), /codes: 10000/);
});

test("names every setting that is not loaded, the account's first", () => {
  assert.deepEqual(missing({}), ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", ...SECRETS]);
  const all = Object.fromEntries(["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", ...SECRETS].map((n) => [n, "x"]));
  assert.deepEqual(missing(all), []);
  assert.deepEqual(missing({ ...all, LIST_KEY: "" }), ["LIST_KEY"]);
});

test("masks anything shaped like a Cloudflare id in wrangler's output", () => {
  const id = "0123456789abcdef0123456789ABCDEF";
  assert.equal(mask(`account ${id} done`), "account <id> done");
  assert.equal(mask("Uploaded hifth-app-list-tidy"), "Uploaded hifth-app-list-tidy");
});

test("refuses, without calling wrangler, when the account's keys are not loaded", () => {
  const env = { PATH: "/nonexistent" };
  const r = spawnSync(process.execPath, [fileURLToPath(new URL("./tidy-live.mjs", import.meta.url))], { env, encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /ev=tidy_live_refused reason=keys_not_loaded/);
});
