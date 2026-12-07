import { test } from "node:test";
import assert from "node:assert/strict";
import { pickPublishable, saveListSettings } from "./list-settings-save.mjs";

// The list's address and its browser key come from Supabase and go to the keys file and the site,
// never shown. Every key and id here is made up; no step reaches a real service.
const ACCOUNT = "0123456789abcdef0123456789abcdef";
const env = { CLOUDFLARE_ACCOUNT_ID: ACCOUNT };
const KEYS = [
  { name: "anon", type: "legacy", api_key: "made-up-legacy-anon" },
  { name: "service_role", type: "legacy", api_key: "made-up-legacy-service" },
  { name: "default", type: "publishable", api_key: "sb_publishable_madeup" },
  { name: "default", type: "secret", api_key: "sb_secret_madeup" },
];

function stand({ keys = KEYS, ref = "madeupref", refuse = {} } = {}) {
  const done = { saved: {}, sent: null, lines: [] };
  const steps = {
    ref: () => ref,
    keys: () => keys,
    save: (name, value) => ((done.saved[name] = value), !refuse.save),
    send: async (e, names) => ((done.sent = Object.fromEntries(names.map((n) => [n, e[n]]))), !refuse.send),
  };
  return { done, steps, say: (l) => done.lines.push(l) };
}

test("takes only the publishable key, never a secret or a legacy one", () => {
  assert.equal(pickPublishable(KEYS), "sb_publishable_madeup");
  assert.equal(pickPublishable(KEYS.filter((k) => k.type !== "publishable")), null);
  assert.equal(pickPublishable([{ type: "publishable", api_key: "sb_secret_wrong" }]), null, "a key that looks secret is refused even if marked publishable");
});

test("saves the address and the publishable key, sends both, and prints neither", async () => {
  const s = stand();
  assert.equal(await saveListSettings({ account: ACCOUNT, env, say: s.say, steps: s.steps }), true);
  assert.deepEqual(s.done.saved, { SUPABASE_URL: "https://madeupref.supabase.co", SUPABASE_PUBLISHABLE_KEY: "sb_publishable_madeup" });
  assert.deepEqual(s.done.sent, s.done.saved);
  const said = s.done.lines.join("\n");
  assert.ok(!said.includes("sb_publishable_madeup") && !said.includes("madeupref"), "no value is printed");
});

test("refuses another account, and a project with no publishable key, before saving anything", async () => {
  const other = stand();
  assert.equal(await saveListSettings({ account: "f".repeat(32), env, say: other.say, steps: other.steps }), false);
  assert.deepEqual(other.done.saved, {});
  const none = stand({ keys: KEYS.filter((k) => k.type !== "publishable") });
  assert.equal(await saveListSettings({ account: ACCOUNT, env, say: none.say, steps: none.steps }), false);
  assert.deepEqual(none.done.saved, {});
});

test("works with no account typed, using the saved one", async () => {
  const s = stand();
  assert.equal(await saveListSettings({ env, say: s.say, steps: s.steps }), true);
});

test("refuses when no project is linked here", async () => {
  const s = stand({ ref: null });
  assert.equal(await saveListSettings({ account: ACCOUNT, env, say: s.say, steps: s.steps }), false);
  assert.deepEqual(s.done.saved, {});
});
