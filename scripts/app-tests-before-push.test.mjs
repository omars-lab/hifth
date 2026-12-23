/**
 * The iPad, iPhone and Mac app's own tests (native/HifthTests/) run before a push
 * that changes the app's code. Until 2026-12-22 nothing ran them: a reminder at the
 * end of a session was all there was, though they take about twelve seconds
 * (docs/design/the-apps.md, question 4).
 *
 * Run with the other script tests: node --test scripts/
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appFiles, decide, readResult, RUNS, runAll } from "./app-tests-before-push.mjs";

const makefile = readFileSync(new URL("../Makefile", import.meta.url), "utf8");

test("the app's own folder counts, and so does the one file outside it that its tests read", () => {
  const names = ["native/Hifth/Web/Route.swift", "native/project.yml", "docs/design/app-url-scheme.openapi.json", "apps/web/src/App.tsx", "docs/design/the-apps.md", ""].join("\n");
  assert.deepEqual(appFiles(names), ["native/Hifth/Web/Route.swift", "native/project.yml", "docs/design/app-url-scheme.openapi.json"]);
});

test("a branch that changes nothing in the app skips its tests, and says so", () => {
  const d = decide({ changed: [], tools: { xcodebuild: true, xcodegen: true } });
  assert.equal(d.action, "skip");
  assert.match(d.say, /skipped: this branch changes nothing under native\//);
});

test("a branch that changes the app runs its tests", () => {
  assert.equal(decide({ changed: ["native/Hifth/Web/Route.swift"], tools: { xcodebuild: true, xcodegen: true } }).action, "run");
});

test("a branch that changes the app is refused when a tool is missing, naming the tool and the fix", () => {
  const d = decide({ changed: ["native/Hifth/Web/Route.swift", "native/a", "native/b", "native/c"], tools: { xcodebuild: true, xcodegen: false } });
  assert.equal(d.action, "refuse");
  assert.match(d.say, /^ev=app_tests_refused /);
  assert.match(d.say, /native\/Hifth\/Web\/Route\.swift, native\/a, native\/b and 1 more/);
  assert.match(d.say, /xcodegen/);
  assert.match(d.say, /brew install xcodegen/);
  assert.doesNotMatch(d.say, /Xcode from the App Store/);
});

test("when what changed cannot be read, the tests run: not knowing is no reason to skip", () => {
  assert.equal(decide({ changed: null, tools: { xcodebuild: true, xcodegen: true } }).action, "run");
});

test("asked for by hand, the tests run whatever changed", () => {
  assert.equal(decide({ changed: null, tools: { xcodebuild: true, xcodegen: true }, mode: "always" }).action, "run");
});

// The shape of a real run of 2026-12-22, with made-up names. Xcode's older test
// counter always says "Executed 0 tests" here, because the app's tests are
// written for the newer one; that line is beside the groups in a passing run.
const PASSED = [
  "Executed 0 tests, with 0 failures (0 unexpected) in 0.000 (0.000) seconds",
  '\u001b[32m✔\u001b[0m "a made-up case" (0.001 seconds)',
  'Suite "A made-up group" passed after 0.013 seconds',
  'Suite "Another made-up group" passed after 0.001 seconds',
  "\u001b[32;1mTest Succeeded\u001b[0m",
].join("\n");

test("a run that passed is read as passed, with its count of groups", () => {
  const r = readResult(PASSED, 0);
  assert.equal(r.ok, true);
  assert.match(r.say, /2 groups passed/);
});

test("a run that ended well but ran no group is a failure: nothing was tested", () => {
  const r = readResult("Executed 0 tests, with 0 failures (0 unexpected) in 0.000 (0.000) seconds\nTest Succeeded", 0);
  assert.equal(r.ok, false);
  assert.match(r.say, /^ev=app_tests_failed /);
  assert.match(r.say, /ran no group/);
});

test("a group that failed is a failure even when the tool ends well, and the group is named", () => {
  const r = readResult(`${PASSED}\nSuite "A made-up group that broke" failed after 0.003 seconds with 1 issue(s)`, 0);
  assert.equal(r.ok, false);
  assert.match(r.say, /A made-up group that broke/);
});

test("a tool that ends badly is a failure whatever its lines say", () => {
  assert.equal(readResult(PASSED, 65).ok, false);
});

test("the group lines are read the same without the pretty printer", () => {
  const raw = '✔ Suite "A made-up group" passed after 0.013 seconds.\n✔ Test run with 3 tests in 1 suites passed after 0.1 seconds.\n** TEST SUCCEEDED **';
  assert.match(readResult(raw, 0).say, /1 groups passed/);
});

test("the push runs this check", () => {
  const start = makefile.indexOf("\npre-push-checks:");
  const body = makefile.slice(start, makefile.indexOf("\n.PHONY", start + 1));
  assert.match(body, /app-tests-before-push/);
});

test("what changed is worked out before the tools are looked for or anything is built", () => {
  const src = readFileSync(new URL("./app-tests-before-push.mjs", import.meta.url), "utf8");
  const main = src.slice(src.indexOf("function main()"));
  assert.ok(main.indexOf("changedFiles()") < main.indexOf("toolsHere()"), "changedFiles runs first");
  assert.ok(main.indexOf("toolsHere()") < main.indexOf("runAll("), "the tools are looked for before the run");
  // And only when the answer matters: most pushes change nothing in the app.
  assert.match(main, /tools: skip \? \{\} : toolsHere\(\)/);
});

// Until 2026-12-23 the tests were built for the Mac only, so the code that only
// the iPad and iPhone have was compiled into no test run (the-apps.md, item 9).
test("the tests run twice: built for the Mac, then inside the iPad app in the simulator", () => {
  assert.deepEqual(RUNS.map((r) => r.target), ["app-unit-test", "app-unit-test-ipad"]);
  assert.match(decide({ changed: ["native/a"], tools: { xcodebuild: true, xcodegen: true } }).say, /the Mac.*the iPad simulator/);
});

test("both runs passing is a pass, and the line says how many groups ran in each", () => {
  const started = [];
  const r = runAll(RUNS, (run) => {
    started.push(run.target);
    return { out: run.target === "app-unit-test" ? PASSED : `${PASSED}\nSuite "An iPad-only made-up group" passed after 0.002 seconds`, status: 0 };
  });
  assert.equal(r.ok, true);
  assert.deepEqual(started, ["app-unit-test", "app-unit-test-ipad"]);
  assert.match(r.say, /2 groups passed on the Mac, 3 in the iPad simulator/);
});

test("a failure on the Mac stops there: the simulator is not started for a result already known", () => {
  const started = [];
  const r = runAll(RUNS, (run) => {
    started.push(run.target);
    return { out: `${PASSED}\nSuite "A made-up group that broke" failed after 0.003 seconds with 1 issue(s)`, status: 65 };
  });
  assert.equal(r.ok, false);
  assert.deepEqual(started, ["app-unit-test"]);
  assert.match(r.say, /^ev=app_tests_failed where="the Mac" /);
  assert.match(r.say, /A made-up group that broke/);
});

test("a failure in the simulator alone is a failure, and says it was the iPad run", () => {
  const r = runAll(RUNS, (run) => (run.target === "app-unit-test" ? { out: PASSED, status: 0 } : { out: "error: no simulator named \"A made-up iPad\"", status: 2 }));
  assert.equal(r.ok, false);
  assert.match(r.say, /^ev=app_tests_failed where="the iPad simulator" /);
  // The whole output handed back is the failed run's, for the file the last line names.
  assert.match(r.out, /no simulator named/);
});
