import { test } from "node:test";
import assert from "node:assert/strict";
import { tidyRuns, sayRuns, WORKER } from "./tidy-runs.mjs";

const keys = { CLOUDFLARE_ACCOUNT_ID: "acct", CLOUDFLARE_API_TOKEN: "tok" };
const rows = (list) => async () => ({
  json: async () => ({ data: { viewer: { accounts: [{ workersInvocationsAdaptive: list }] } }, errors: null }),
});
const row = (date, status, requests) => ({ dimensions: { date, status }, sum: { requests } });

test("asks Cloudflare for the tidy Worker's runs only, by day and by result", async () => {
  const sent = [];
  const f = async (url, init) => { sent.push({ url, init }); return rows([])(); };
  await tidyRuns(keys, { days: 7, now: new Date("2026-12-07T12:00:00Z"), fetch: f });
  assert.equal(sent[0].url, "https://api.cloudflare.com/client/v4/graphql");
  const body = JSON.parse(sent[0].init.body);
  assert.equal(body.variables.account, "acct");
  assert.equal(body.variables.script, WORKER);
  assert.equal(body.variables.since, "2026-11-30T12:00:00.000Z");
  assert.match(body.query, /workersInvocationsAdaptive/);
});

test("a day whose run succeeded reads as a clean tidy; one that threw reads as failed", async () => {
  const runs = await tidyRuns(keys, { fetch: rows([row("2026-12-06", "success", 1), row("2026-12-07", "scriptThrewException", 1)]) });
  assert.deepEqual(runs, [
    { date: "2026-12-06", ok: 1, failed: 0 },
    { date: "2026-12-07", ok: 0, failed: 1 },
  ]);
  const text = sayRuns(runs);
  assert.match(text, /2026-12-06: ran and finished/);
  assert.match(text, /2026-12-07: .*failed/);
});

test("no runs at all says so, instead of reading as a pass", async () => {
  const runs = await tidyRuns(keys, { fetch: rows([]) });
  assert.deepEqual(runs, []);
  assert.match(sayRuns(runs), /no run/i);
});

test("a refusal from Cloudflare fails loud, naming what the token may lack", async () => {
  const f = async () => ({ json: async () => ({ data: null, errors: [{ message: "not authorized for that account" }] }) });
  await assert.rejects(tidyRuns(keys, { fetch: f }), /Account Analytics/);
});

test("refuses to run without the saved account and token, naming them", async () => {
  await assert.rejects(tidyRuns({}, { fetch: rows([]) }), /CLOUDFLARE_API_TOKEN.*CLOUDFLARE_ACCOUNT_ID/);
});
