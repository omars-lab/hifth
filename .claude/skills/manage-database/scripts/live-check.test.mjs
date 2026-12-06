import assert from "node:assert/strict";
import { test } from "node:test";
import { CHECKS, alertText, classify, logLine, pickNode, plist, runCheck, sessionStart } from "./live-check.mjs";

// A session start reads the check's log. Times are made up; the log lines are in the shape run() writes.
const H = 3600 * 1000;
const NOW = Date.parse("2026-12-06T12:00:00Z");
const ago = (h) => new Date(NOW - h * H).toISOString();
const aRun = (h, result, after = []) => [
  `${ago(h)} pid=7 ev=live_check_start repo=/r`,
  ...after.map((a) => `${ago(h)} pid=7 ev=check_after ${a}`),
  `${ago(h)} pid=7 ev=live_check_done result=${result}`,
];

test("a session start says nothing when the last check is clean and under a day old", () => {
  assert.deepEqual(sessionStart(aRun(3, "clean").join("\n"), NOW), { run: false, say: null });
});

test("a session start begins a fresh check when none ran in the last day, or ever", () => {
  assert.deepEqual(sessionStart(aRun(21, "clean").join("\n"), NOW), { run: true, say: null });
  assert.deepEqual(sessionStart("", NOW), { run: true, say: null });
});

test("a session start never begins a second check while one is still going", () => {
  const going = [...aRun(30, "clean"), `${ago(0.1)} pid=8 ev=live_check_start repo=/r`].join("\n");
  assert.equal(sessionStart(going, NOW).run, false);
  // A start with no end for over 15 minutes died; it does not hold the next check back for ever.
  const died = [...aRun(30, "clean"), `${ago(1)} pid=8 ev=live_check_start repo=/r`].join("\n");
  assert.equal(sessionStart(died, NOW).run, true);
});

test("a found problem is put to the owner at session start, with the reason, and never reads like could-not-run", () => {
  const log = aRun(2, "found", ["check=store outcome=clean exit=0", 'check=door outcome=found exit=2 msg="read:notify.people: it answered 200"']).join("\n");
  const { run, say } = sessionStart(log, NOW);
  assert.equal(run, false);
  assert.match(say, /PROBLEM: the live database check on 2026-12-06 10:00 UTC found something open/);
  assert.match(say, /door: read:notify\.people: it answered 200/);
  assert.doesNotMatch(say, /store/);
  assert.match(say, /AskUserQuestion/);
});

test("a check that could not run is put to the owner too, in its own words, and a stale one starts again", () => {
  const log = aRun(25, "could_not_run", ['check=door outcome=could_not_run exit=2 msg="reach: could not be reached"']).join("\n");
  const { run, say } = sessionStart(log, NOW);
  assert.equal(run, true);
  assert.match(say, /could not run, so the live database was not checked \(door: reach: could not be reached\)/);
  assert.doesNotMatch(say, /PROBLEM/);
  assert.match(say, /AskUserQuestion/);
});

test("the background check runs on the Node the repo asks for, not whatever is first on the PATH", () => {
  assert.equal(pickNode("22", "v22.1.0", "/n/node", []), "/n/node");
  assert.equal(pickNode("22", "v18.19.0", "/n/node", ["v18.19.0", "v22.2.0", "v22.22.3", "v20.20.2"]), "v22.22.3");
  assert.equal(pickNode("22", "v18.19.0", "/n/node", ["v18.19.0", "v20.20.2"]), null);
});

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
