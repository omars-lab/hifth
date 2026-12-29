import { test } from "node:test";
import assert from "node:assert/strict";
import { SETTINGS, circles, linked, lookAgain, mayCheck, mayEndRole, mayMakeTrusted, mayVouch, reviewDue, separateReports, shownNames } from "./trust.mjs";

/* The rules in docs/design/contributor-trust.md, each tried with made-up people. */
const NOW = 1_800_000_000;
const DAY = 86_400;
const none = { vouches: [], ties: [] };
const report = (by, reference, over = {}) => ({ by, reference, reason: "The pages are about another verse.", at: NOW - DAY, from: "contributor", found: null, ...over });
const due = (reports, facts = none, errors = []) => reviewDue({ person: "sam", reports, errors, now: NOW }, facts);

test("people are linked by a vouch, a shared voucher or a declared tie, and not by a shared admin", () => {
  const facts = { vouches: [{ by: "v", for: "a" }, { by: "v", for: "b" }], ties: [{ a: "c", b: "d" }] };
  for (const [x, y] of [["v", "a"], ["a", "v"], ["a", "b"], ["d", "c"], ["a", "a"]]) assert.ok(linked(x, y, facts), `${x}-${y}`);
  assert.ok(!linked("a", "c", facts));
  assert.equal(circles(["a", "b", "c", "e"], facts).length, 3);
});

test("three separate, explained reports on different references open a review; two do not", () => {
  assert.deepEqual(due([report("a", "r1"), report("b", "r2")]), []);
  assert.equal(due([report("a", "r1"), report("b", "r2"), report("c", "r3")]).length, 1);
});

test("a circle of friends counts once, however many they are", () => {
  const people = ["a", "b", "c", "d", "e"];
  const facts = { vouches: people.map((p) => ({ by: "v", for: p })), ties: [] };
  assert.deepEqual(due(people.map((p, i) => report(p, `r${i}`)), facts), []);
  // Friends of friends are one circle too.
  assert.deepEqual(due([report("a", "r1"), report("b", "r2"), report("c", "r3")], { vouches: [], ties: [{ a: "a", b: "b" }, { a: "b", b: "c" }] }), []);
});

test("one person's many reports, and many reports on one reference, count once", () => {
  assert.equal(separateReports([report("a", "r1"), report("a", "r2"), report("a", "r3")], none), 1);
  assert.equal(separateReports([report("a", "r1"), report("b", "r1"), report("c", "r1")], none), 1);
  assert.equal(separateReports([report("a", "r1"), report("a", "r2"), report("b", "r1")], none), 2);
});

test("a report with no reason, found wrong, too old, from a reader or from the person is not counted", () => {
  const two = [report("a", "r1"), report("b", "r2")];
  for (const over of [{ reason: " " }, { found: "wrong" }, { at: NOW - SETTINGS.countedFor - DAY }, { from: "reader" }]) assert.deepEqual(due([...two, report("c", "r3", over)]), [], JSON.stringify(over));
  assert.deepEqual(due([...two, report("sam", "r3")]), []);
});

test("one report that says how to prove an invention is enough, and so are three confirmed serious errors", () => {
  assert.equal(due([report("a", "r1", { proof: "invention" })]).length, 1);
  const error = (reference, serious = true) => ({ reference, serious, at: NOW - DAY });
  assert.equal(due([], none, ["r1", "r2", "r3"].map((r) => error(r))).length, 1);
  assert.deepEqual(due([], none, [error("r1"), error("r1"), error("r1")]), []);
  assert.deepEqual(due([], none, [error("r1"), error("r2"), error("r3", false)]), []);
});

test("nobody checks their own reference or a linked person's, and a new contributor checks none", () => {
  const facts = { vouches: [{ by: "ali", for: "sam" }], ties: [] };
  const ask = (id, standing) => mayCheck({ checker: { id, standing }, giver: "sam" }, facts).ok;
  assert.deepEqual([ask("sam", "admin"), ask("ali", "trusted"), ask("noor", "new"), ask("noor", "trusted"), ask("noor", "admin")], [false, false, false, true, true]);
  assert.ok(!mayCheck({ checker: { id: "admin-1", standing: "admin" }, giver: "sam", invitedBy: "admin-1" }, facts).ok);
});

test("nobody vouches for themselves, and an invited person can't vouch until trusted", () => {
  const ask = (voucher) => mayVouch({ voucher, person: "sam" }).ok;
  assert.deepEqual([ask({ id: "sam", standing: "trusted" }), ask({ id: "ali", standing: "new" }), ask({ id: "ali", standing: "trusted", vouchingPaused: true }), ask({ id: "ali", standing: "trusted" })], [false, false, false, true]);
});

test("the second yes needs the work, no open question, and another admin than the one who let them in", () => {
  const ask = (over, facts = none) => mayMakeTrusted({ admin: { id: "admin-2", standing: "admin" }, person: "sam", checked: 10, openQuestions: 0, invitedBy: "admin-1", ...over }, facts).ok;
  assert.ok(ask({}));
  for (const over of [{ checked: 9 }, { openQuestions: 1 }, { invitedBy: "admin-2" }, { person: "admin-2" }, { admin: { id: "ali", standing: "trusted" } }]) assert.ok(!ask(over), JSON.stringify(over));
  assert.ok(!ask({}, { vouches: [{ by: "admin-2", for: "sam" }], ties: [] }));
});

test("a role ends only with two unlinked yeses, after the person was told and could answer", () => {
  const yeses = [{ id: "admin-1", standing: "admin" }, { id: "out", standing: "adviser" }];
  const ask = (over, facts = none) => mayEndRole({ person: "sam", yeses, invitedBy: "admin-9", toldAt: NOW - 15 * DAY, answered: false, now: NOW, ...over }, facts).ok;
  assert.ok(ask({}));
  assert.ok(ask({ toldAt: NOW - DAY, answered: true }));
  for (const over of [{ toldAt: null }, { toldAt: NOW - DAY }, { yeses: yeses.slice(1) }, { yeses: [yeses[0], yeses[0]] }, { invitedBy: "admin-1" }, { yeses: [yeses[0], { id: "x", standing: "trusted" }] }]) assert.ok(!ask(over), JSON.stringify(over));
  assert.ok(!ask({}, { vouches: [], ties: [{ a: "out", b: "sam" }] }));
});

test("what is looked at again depends on what went wrong", () => {
  const references = [{ id: "r1", givenOn: 5, howObtained: "opened-this-edition" }, { id: "r2", givenOn: 20, howObtained: "saw-a-scan" }, { id: "r3", howObtained: "opened-this-edition" }];
  assert.deepEqual(lookAgain({ cause: "invention", references }), ["r1", "r2", "r3"]);
  assert.deepEqual(lookAgain({ cause: "decline", since: 10, references }), ["r2", "r3"]);
  assert.deepEqual(lookAgain({ cause: "hid-how-obtained", references }), ["r1", "r3"]);
  assert.throws(() => lookAgain({ cause: "rumour", references }));
});

test("readers see a name only where the person agreed, and none while a reference is checked again", () => {
  const giver = { name: "Made-up Scholar", showName: true };
  const checker = { name: "Quiet Person", showName: false };
  assert.deepEqual(shownNames({ state: "checked", giver, checker }), { giver: "Made-up Scholar", checker: "a contributor known to Hifth" });
  assert.equal(shownNames({ state: "rechecking", giver, checker }), null);
});
