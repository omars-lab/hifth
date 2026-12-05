// The start-of-session check that everything the sign-up list needs is still in place.
import { test } from "node:test";
import assert from "node:assert/strict";
import { savedNames, judge, CHECKS } from "./list-ready.mjs";

test("saved names are read from the encrypted copy without decrypting anything", () => {
  const text = 'DOTENV_PUBLIC_KEY_ENCRYPTED="abc"\n# a comment\nLIST_KEY="encrypted:xyz"\nRESEND_API_KEY=encrypted:q\n';
  assert.deepEqual([...savedNames(text)].sort(), ["DOTENV_PUBLIC_KEY_ENCRYPTED", "LIST_KEY", "RESEND_API_KEY"]);
});

test("all in place: the session-start report says nothing", () => {
  const results = Object.fromEntries(CHECKS.map((c) => [c.id, { state: "ok" }]));
  const out = judge(results, { sessionStart: true });
  assert.equal(out.ok, true);
  assert.deepEqual(out.lines, []);
});

test("a missing piece names itself, the step that fixes it, and asks the owner once", () => {
  const results = Object.fromEntries(CHECKS.map((c) => [c.id, { state: "ok" }]));
  results["resend-key"] = { state: "missing" };
  const out = judge(results, { sessionStart: true });
  assert.equal(out.ok, false);
  const text = out.lines.join("\n");
  assert.match(text, /RESEND_API_KEY/);
  assert.match(text, /make env-set NAME=RESEND_API_KEY/);
  assert.match(text, /Opening the list, in order/);
  assert.match(text, /AskUserQuestion/);
});

test("a check that could not run says so, and never reads as a pass", () => {
  const results = Object.fromEntries(CHECKS.map((c) => [c.id, { state: "ok" }]));
  results.door = { state: "unknown", why: "no network" };
  const out = judge(results, { sessionStart: true });
  assert.equal(out.ok, false);
  assert.match(out.lines.join("\n"), /could not check.*no network/);
});

test("outside session start, every check prints a line, ok or not", () => {
  const results = Object.fromEntries(CHECKS.map((c) => [c.id, { state: "ok" }]));
  const out = judge(results, { sessionStart: false });
  assert.equal(out.lines.length, CHECKS.length);
  assert.ok(out.lines.every((l) => /^ev=list_ready check=\S+ result=ok/.test(l)));
});
