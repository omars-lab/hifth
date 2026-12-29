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
import { appFiles, decide, onlyStuck, readPressed, readResult, RUNS, runAll } from "./app-tests-before-push.mjs";

const makefile = readFileSync(new URL("../Makefile", import.meta.url), "utf8");

test("the app's own folder counts, and so does the one file outside it that its tests read", () => {
  const names = ["native/Hifth/Web/Route.swift", "native/project.yml", "docs/design/app-url-scheme.openapi.json", "apps/web/README.md", "docs/design/the-apps.md", ""].join("\n");
  assert.deepEqual(appFiles(names), ["native/Hifth/Web/Route.swift", "native/project.yml", "docs/design/app-url-scheme.openapi.json"]);
});

test("the reading screen's own code counts too, since the iPad app ships it and its touch tests drive it", () => {
  // 2026-12-28: a fix to the bookmark corner (web code only) started no app test,
  // so the iPad app's own corner tests could never have caught it coming back.
  const names = ["apps/web/src/components/EdgeGrabRails.tsx", "apps/web/src/bookmark-hand.ts", "apps/web/e2e/edge-peel.spec.ts", "apps/landing/index.html", ""].join("\n");
  assert.deepEqual(appFiles(names), ["apps/web/src/components/EdgeGrabRails.tsx", "apps/web/src/bookmark-hand.ts"]);
});

test("a branch that changes nothing in the app skips its tests, and says so", () => {
  const d = decide({ changed: [], tools: { xcodebuild: true, xcodegen: true } });
  assert.equal(d.action, "skip");
  assert.match(d.say, /skipped: this branch changes nothing under native\/ or the reading screen's code/);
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

// Seen 2026-12-23: the build tool's own timing lines cut a group's "passed" line in
// two in one run of five, and this script once read 33 where 34 groups had passed.
// A cut with another quoted line inside it is the shape the reader could not join.
test("a group whose passed line the build tool cut in two is still counted", () => {
  const torn = [
    'Suite "A made-up group" started',
    'Suite "A made-up group" passed after 0.013 seconds',
    'Suite "A made-up group about buttons" started',
    'Suite "A made-up group about 2026-12-23 05:48:40.677 xcodebuild[1:2] [MT] IDETestOperationsObserverDebug: 3.2 elapsed',
    '    ✔ "a made-up case that finished in between" (0.001 seconds)',
    "buttons\" passed after 0.001 seconds",
  ].join("\n");
  const r = readResult(torn, 0);
  assert.equal(r.ok, true);
  assert.equal(r.groups, 2);
});

// A guard, green when written: a failed group already failed the run before the count changed.
test("a group that started and failed is not counted as passed", () => {
  const r = readResult('Suite "A made-up group" started\nSuite "A made-up group" passed after 0.01 seconds\nSuite "A made-up group that broke" started\nSuite "A made-up group that broke" failed after 0.003 seconds with 1 issue(s)', 0);
  assert.equal(r.ok, false);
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
// Since 2026-12-23 a third run presses Share and Save in the iPad app and finds
// Apple's own windows: the unit tests cannot reach those (the-apps.md, item 12).
test("the tests run three times: built for the Mac, inside the iPad app, then pressing Share and Save there", () => {
  assert.deepEqual(RUNS.map((r) => r.target), ["app-unit-test", "app-unit-test-ipad", "app-press-test"]);
  assert.match(decide({ changed: ["native/a"], tools: { xcodebuild: true, xcodegen: true } }).say, /the Mac.*the iPad simulator.*Share and Save/);
});

// Since 2026-12-28 the same iPad run also moves the page's bookmark corners with a
// finger (GestureTests.swift): a corner carried across that dropped a bookmark
// instead of turning was found on the laptop, and nothing in the app checked it.
test("the iPad run that presses buttons also moves the page's corners, and says so", () => {
  const native = readFileSync(new URL("../native/Makefile.native", import.meta.url), "utf8");
  const line = native.split("\n").find((l) => l.startsWith("PRESS_TESTS :="));
  assert.ok(line, "Makefile.native has no PRESS_TESTS line");
  assert.match(line, /\bGestureTests\b/);
  assert.match(RUNS.find((r) => r.target === "app-press-test").where, /corners/);
});

const PRESSED = "    ✓ testMadeUpPressOne (12.001 seconds)\n    ✓ testMadeUpPressTwo (14.002 seconds)\nExecuted 2 tests, with 0 failures (0 unexpected) in 26.003 (26.005) seconds";

test("every run passing is a pass, and the line says how many groups and click-through tests ran", () => {
  const started = [];
  const r = runAll(RUNS, (run) => {
    started.push([run.target, ...(run.args ?? [])].join(" "));
    if (run.target === "app-web") return { out: "", status: 0 };
    if (run.target === "app-press-test") return { out: PRESSED, status: 0 };
    return { out: run.target === "app-unit-test" ? PASSED : `${PASSED}\nSuite "An iPad-only made-up group" passed after 0.002 seconds`, status: 0 };
  });
  assert.equal(r.ok, true);
  // The pressing run presses the page's own buttons, so it first puts this branch's public
  // web build in the app: an older copy, or the pitch build, would press something else.
  assert.deepEqual(started, ["app-unit-test", "app-unit-test-ipad", "app-web FLAVOUR=public NO_TAJWEED=1", "app-press-test"]);
  assert.match(r.say, /2 groups passed on the Mac, 3 in the iPad simulator, 2 click-through tests passed/);
});

test("a public web build that cannot be made fails the push before anything is pressed", () => {
  const started = [];
  const r = runAll(RUNS, (run) => {
    started.push(run.target);
    if (run.target === "app-web") return { out: "a made-up build error", status: 2 };
    if (run.target === "app-press-test") return { out: PRESSED, status: 0 };
    return { out: PASSED, status: 0 };
  });
  assert.equal(r.ok, false);
  assert.match(r.say, /public web build/);
  assert.match(r.say, /status 2/);
  assert.equal(started.includes("app-press-test"), false);
  assert.equal(r.out, "a made-up build error");
});

test("a click-through run that passed is read as passed, with its count of tests", () => {
  const r = readPressed(PRESSED, 0);
  assert.equal(r.ok, true);
  assert.equal(r.tests, 2);
});

test("a click-through test that failed is a failure even when the tool ends well, and the test is named", () => {
  const out = "    ✖ testMadeUpPressTwo, XCTAssertTrue failed - a made-up window never opened\nExecuted 2 tests, with 1 failure (0 unexpected) in 40.1 (40.2) seconds";
  const r = readPressed(out, 0);
  assert.equal(r.ok, false);
  assert.match(r.say, /^ev=app_tests_failed /);
  assert.match(r.say, /testMadeUpPressTwo/);
});

test("a click-through run that ran no test is a failure: nothing was pressed", () => {
  for (const out of ["Executed 0 tests, with 0 failures (0 unexpected) in 0.000 (0.000) seconds", "** TEST SUCCEEDED **"]) {
    const r = readPressed(out, 0);
    assert.equal(r.ok, false);
    assert.match(r.say, /ran no test/);
  }
});

test("a click-through run whose tool ends badly is a failure whatever its lines say", () => {
  assert.equal(readPressed(PRESSED, 2).ok, false);
});

test("the last count is the one read: the tool prints one per group it closes", () => {
  const out = "Executed 1 test, with 0 failures (0 unexpected) in 12.0 (12.0) seconds\nExecuted 2 tests, with 0 failures (0 unexpected) in 26.0 (26.0) seconds";
  assert.equal(readPressed(out, 0).tests, 2);
});

test("a failure while pressing is a failure, and says it was the pressing run", () => {
  const r = runAll(RUNS, (run) =>
    run.target === "app-press-test"
      ? { out: "    ✖ testMadeUpPressOne, XCTAssertTrue failed - a made-up window never opened\nExecuted 2 tests, with 1 failure (0 unexpected) in 40.1 (40.2) seconds", status: 2 }
      : { out: PASSED, status: 0 },
  );
  assert.equal(r.ok, false);
  assert.match(r.say, /^ev=app_tests_failed where="the iPad simulator, pressing Share and Save and moving the page's corners" /);
  assert.match(r.say, /testMadeUpPressOne/);
});

test("the pressing run names tests that exist, and refuses to run with no copy of the web app or with the pitch build", () => {
  const native = readFileSync(new URL("../native/Makefile.native", import.meta.url), "utf8");
  const start = native.indexOf("\napp-press-test:");
  assert.ok(start > 0, "native/Makefile.native has an app-press-test target");
  const body = native.slice(start, native.indexOf("\n\n", start + 1));
  assert.match(body, /WEB_BUNDLE\)\/index\.html/, "it looks for the app's copy of the web app first");
  // The pitch build has no Share where the store build shows it; the run says so, not "never opened".
  assert.match(body, /\.hifth-web-flavour[^\n]*= public/, "it refuses a copy that is not the public build");
  const names = [...native.matchAll(/SmokeTests\/(test[A-Za-z]+)/g)].map((m) => m[1]);
  const listed = native.match(/^PRESS_TESTS\s*:?=\s*(.+)$/m)?.[1].split(/\s+/) ?? [];
  // Two single click-through tests, then whole groups of their own file (GestureTests).
  const singles = listed.filter((each) => each.includes("/"));
  assert.equal(singles.length, 2, "two click-through tests are listed");
  for (const group of listed.filter((each) => !each.includes("/"))) {
    const file = readFileSync(new URL(`../native/HifthUITests/${group}.swift`, import.meta.url), "utf8");
    assert.match(file, new RegExp(`final class ${group}: XCTestCase`), `${group} is a group of the app's click-through tests`);
    assert.ok((file.match(/func test[A-Za-z]+\(/g) ?? []).length > 0, `${group} holds at least one test`);
  }
  const swift = readFileSync(new URL("../native/HifthUITests/SmokeTests.swift", import.meta.url), "utf8");
  for (const each of singles) {
    assert.ok(names.includes(each.replace("SmokeTests/", "")), `${each} is written as SmokeTests/testName`);
    assert.ok(swift.includes(`func ${each.replace("SmokeTests/", "")}(`), `${each} exists in the app's click-through tests`);
  }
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

// A push that changes the app's code leaves the public web build in the app's folder
// (the run above builds it). The install on a plugged-in iPad takes whatever is there,
// so it says which build that is: a pitch walk must not start on the public one unseen.
test("the install on a plugged-in iPad says which web build it is putting on it", () => {
  const native = readFileSync(new URL("../native/Makefile.native", import.meta.url), "utf8");
  const start = native.indexOf("\napp-device-install:");
  assert.ok(start > 0, "native/Makefile.native has an app-device-install target");
  const body = native.slice(start, native.indexOf("\n\n", start + 1));
  const says = body.indexOf(".hifth-web-flavour");
  assert.ok(says > 0, "it reads which web build is in the app's folder");
  assert.ok(says < body.indexOf("devicectl device install"), "and says so before the install, not after");
  assert.match(body, /make app-web FLAVOUR=pitch/, "it names the command that puts the pitch build there");
});

const STUCK = `    ✖ testMadeUpSideways, XCTAssertEqual failed: ("false") is not equal to ("true") - asked for sideways, the page was 10.0 x 20.0; a stuck simulator does this, restart it
Executed 2 tests, with 1 failure (0 unexpected) in 26.003 (26.005) seconds`;

test("a simulator stuck upright is started again once, said, and the tests run once more", () => {
  const started = [], said = [];
  const answer = (presses) => (run) => {
    started.push(run.target);
    if (run.target === "app-press-test") return presses.shift();
    return { out: PASSED, status: 0 };
  };
  const ok = runAll(RUNS, answer([{ out: STUCK, status: 65 }, { out: PRESSED, status: 0 }]), (l) => said.push(l));
  assert.equal(ok.ok, true);
  assert.deepEqual(started.slice(-3), ["app-press-test", "app-restart-ipad", "app-press-test"]);
  assert.match(said.join(), /ev=simulator_restarted/);

  started.length = 0;
  const still = runAll(RUNS, answer([{ out: STUCK, status: 65 }, { out: STUCK, status: 65 }]), () => {});
  assert.equal(still.ok, false, "stuck twice refuses the push");
  assert.equal(started.filter((t) => t === "app-restart-ipad").length, 1);
});

test("a real failure beside a stuck one restarts nothing and refuses the push", () => {
  const mixed = `${STUCK}\n    ✖ testMadeUpPressOne, the made-up window never came`;
  assert.equal(onlyStuck(mixed), false);
  assert.equal(onlyStuck(PRESSED), false);
  const started = [];
  const r = runAll(RUNS, (run) => {
    started.push(run.target);
    return run.target === "app-press-test" ? { out: mixed, status: 65 } : { out: PASSED, status: 0 };
  }, () => {});
  assert.equal(r.ok, false);
  assert.equal(started.includes("app-restart-ipad"), false);
});
