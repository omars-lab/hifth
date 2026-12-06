import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { rotate, sql, makeKey, queryArgs, supabaseSaid } from "./list-key-rotate.mjs";

// A new email-list key goes to three places (the list's hash, the keys file, the site) and is never
// printed or sent to the database. Everything here is made up; no step reaches a real service.
const ACCOUNT = "0123456789abcdef0123456789abcdef";
const env = { CLOUDFLARE_ACCOUNT_ID: ACCOUNT, CLOUDFLARE_API_TOKEN: "made-up-token" };

function stand({ refuse = {} } = {}) {
  const done = { queries: [], saved: null, sent: null, lines: [] };
  const steps = {
    query: (s) => (done.queries.push(s), !refuse.query),
    save: (k) => ((done.saved = k), !refuse.save),
    send: async (e) => ((done.sent = e.LIST_KEY), !refuse.send),
  };
  return { done, steps, say: (l) => done.lines.push(l) };
}

test("the hash is SHA-256 of the key's text, as the list's key_ok checks it", () => {
  const { key, hash } = makeKey();
  assert.match(key, /^[0-9a-f]{64}$/);
  assert.equal(hash, createHash("sha256").update(key, "utf8").digest("hex"));
});

test("adds the hash to the list, then saves, then sends the same key; never prints it or sends it to the database", async () => {
  const s = stand();
  assert.equal(await rotate({ account: ACCOUNT, env, say: s.say, steps: s.steps }), true);
  const key = s.done.saved;
  assert.equal(s.done.sent, key);
  const hash = createHash("sha256").update(key, "utf8").digest("hex");
  assert.equal(s.done.queries.length, 1);
  assert.match(s.done.queries[0], new RegExp(`decode\\('${hash}', 'hex'\\)`));
  assert.ok(!s.done.queries[0].includes(key), "the key itself never goes to the database");
  assert.ok(!s.done.lines.join("\n").includes(key), "the key is never printed");
});

test("saves nothing when the list refuses the hash, so the site never holds a key the list does not know", async () => {
  const s = stand({ refuse: { query: true } });
  assert.equal(await rotate({ account: ACCOUNT, env, say: s.say, steps: s.steps }), false);
  assert.equal(s.done.saved, null);
  assert.equal(s.done.sent, null);
});

test("works with no account typed, using the saved one", async () => {
  const s = stand();
  assert.equal(await rotate({ env, say: s.say, steps: s.steps }), true);
});

test("refuses another account before making anything", async () => {
  const s = stand();
  assert.equal(await rotate({ account: "f".repeat(32), env, say: s.say, steps: s.steps }), false);
  assert.equal(s.done.queries.length, 0);
});

test("--retire keeps only the saved key's hash, and makes no new key", async () => {
  const s = stand();
  const saved = "made-up-list-key";
  assert.equal(await rotate({ account: ACCOUNT, retire: true, env: { ...env, LIST_KEY: saved }, say: s.say, steps: s.steps }), true);
  const hash = createHash("sha256").update(saved, "utf8").digest("hex");
  assert.deepEqual(s.done.queries, [sql.retire(hash)]);
  assert.match(sql.retire(hash), /note like 'hifth\.app%' and hash <> /);
  assert.equal(s.done.saved, null);
  assert.ok(!s.done.lines.join("\n").includes(saved));
});

test("--retire with no saved key removes nothing", async () => {
  const s = stand();
  assert.equal(await rotate({ account: ACCOUNT, retire: true, env, say: s.say, steps: s.steps }), false);
  assert.equal(s.done.queries.length, 0);
});

test("the live query says yes up front, since the database tool will not ask a helper and refuses instead", () => {
  const args = queryArgs("select 1");
  assert.ok(args.includes("--yes"), "without --yes the tool refuses every write to the live list");
  assert.ok(args.includes("--remote"));
  assert.equal(args.at(-1), "select 1");
});

test("the live query asks for JSON outright, so a refusal's code reads the same in the owner's terminal as in an agent", () => {
  const args = queryArgs("select 1");
  assert.equal(args[args.indexOf("--output-format") + 1], "json", "outside an agent the tool prints text unless asked");
});

test("a refusal prints the tool's own reason, not its 'Target:' line", () => {
  const out = 'Target: project made-up · production\n{"_tag":"Error","error":{"code":"SomeError","message":"Confirmation required. Nothing was changed."}}';
  assert.equal(supabaseSaid(out), "SomeError: Confirmation required. Nothing was changed.");
  assert.equal(supabaseSaid("Target: x\nplain failure line"), "plain failure line");
});
