import assert from "node:assert/strict";
import { test } from "node:test";
import { CHECKS, alertText, classify, logLine, plist, runCheck } from "./live-check.mjs";

test("the store check: CLOSED is clean, PROBLEM lines are found, anything else could not run", () => {
  assert.deepEqual(classify("store", "  rows 3\nCLOSED   nothing is open that should not be\n", false), { outcome: "clean", why: "" });
  const found = classify("store", "  rows 3\nPROBLEM  anon can read notify.people\nPROBLEM  sign-ups are on\n", false);
  assert.equal(found.outcome, "found");
  assert.equal(found.why, "anon can read notify.people; sign-ups are on");
  assert.equal(classify("store", "qul-store — the query answered 502\nmake: *** Error 2\n", false).outcome, "could_not_run");
  assert.equal(classify("store", "", false).why, "it printed nothing");
  // The reason is the check's own last word, not make's "Error 2" line after it.
  assert.equal(classify("store", "qul-store — the query answered 502\nmake: *** [qul-store-check] Error 2\n\n", false).why, "qul-store — the query answered 502");
  // Colour codes from the tools are dropped from the reason.
  const esc = String.fromCharCode(27);
  assert.equal(classify("store", `${esc}[31mno login${esc}[0m\n`, false).why, "no login");
});

test("the door test: problems=0 is clean, a counted problem is found, no closing line could not run", () => {
  assert.equal(classify("door", "ev=door check=a result=ok\nev=door_done where=live tables=3 problems=0\n", false).outcome, "clean");
  const found = classify("door", 'ev=door where=live check=read:notify.people result=problem msg="it answered 200"\nev=door_done where=live tables=3 problems=1\n', false);
  assert.deepEqual(found, { outcome: "found", why: "read:notify.people: it answered 200" });
  // The door unreachable exits 1 just like a problem, but prints no closing line: we know nothing.
  const blind = classify("door", 'ev=door where=live check=reach result=problem msg="could not be reached"\n☠ Command failed with exit code 1: node scripts/db-front-door.mjs --live\nmake: *** Error 1\n', false);
  assert.equal(blind.outcome, "could_not_run");
  // Its reason is the door's own message, not the wrapper's "Command failed" line.
  assert.equal(blind.why, "reach: could not be reached");
});

test("each check runs once: the store half alone, then the door test", () => {
  assert.deepEqual(CHECKS.map((c) => c.target), ["qul-store-posture", "db-front-door-live"]);
});

// Found 2026-12-03: a plain time limit stopped make but not a program under it that ignored the
// stop, and the run waited out that program instead; launchd would never start the next day's.
test("the time limit stops everything the check started, even a program that ignores the stop", async () => {
  const t = Date.now();
  const r = await runCheck("sh", ["-c", "trap '' TERM INT; sh -c 'trap \"\" TERM INT; sleep 30'"], { timeoutMs: 300 });
  assert.equal(r.timedOut, true);
  assert.ok(Date.now() - t < 5000, `it waited ${Date.now() - t} ms`);
});

test("a program left behind after the check ends does not hold the run open", async () => {
  const t = Date.now();
  const r = await runCheck("sh", ["-c", "(trap '' TERM INT; sleep 30) & echo done"], { timeoutMs: 20000 });
  // The shell may also report the left-behind program as killed, depending on timing; only the first line is the check's.
  assert.deepEqual([r.timedOut, r.status, r.out.split("\n")[0]], [false, 0, "done"]);
  assert.ok(Date.now() - t < 5000, `it waited ${Date.now() - t} ms`);
});

test("a timeout could not run, whatever was printed before it", () => {
  assert.equal(classify("store", "CLOSED   nothing is open", true).outcome, "could_not_run");
});

test("found and could-not-run alerts never read alike; all clean raises none", () => {
  const found = alertText([{ name: "store", outcome: "found" }, { name: "door", outcome: "could_not_run" }]);
  const blind = alertText([{ name: "store", outcome: "clean" }, { name: "door", outcome: "could_not_run" }]);
  assert.match(found, /^PROBLEM: .*found something open \(store\)/);
  // A clean check beside one that could not run is named as clean, not swept into "nothing checked".
  assert.match(blind, /could not run \(door\), so that part was not checked today; clean: store/);
  assert.doesNotMatch(blind, /PROBLEM|nothing was checked/);
  const none = alertText([{ name: "store", outcome: "could_not_run" }, { name: "door", outcome: "could_not_run" }]);
  assert.match(none, /could not run \(store, door\), so nothing was checked today/);
  assert.equal(alertText([{ name: "store", outcome: "clean" }, { name: "door", outcome: "clean" }]), "");
});

test("log lines are in the ev= shape and never carry the project's id or a key", () => {
  const line = logLine("2026-12-03T09:00:00Z", 42, "check_after", { check: "door", outcome: "found", msg: 'host abcdefghijabcdefghij key sb_secret_Ab9 said "no"' });
  assert.equal(line, "2026-12-03T09:00:00Z pid=42 ev=check_after check=door outcome=found msg=\"host <ref> key <key> said 'no'\"");
});

test("the background task starts the named launcher, never a bare interpreter, once a day", () => {
  const xml = plist({ launcher: "/r/.claude/skills/manage-database/scripts/hifth-live-check", repo: "/r", path: "/n/bin:/usr/bin", log: "/l.log" });
  assert.match(xml, /<key>ProgramArguments<\/key><array><string>[^<]*\/hifth-live-check<\/string><\/array>/);
  assert.match(xml, /<key>Hour<\/key><integer>9<\/integer>/);
  assert.match(xml, /<key>PATH<\/key><string>\/n\/bin:\/usr\/bin<\/string>/);
  assert.doesNotMatch(xml, /SUPABASE_ACCESS_TOKEN|KeepAlive/);
});
