#!/usr/bin/env node
/**
 * Before a push: run the iPad, iPhone and Mac app's own tests (native/HifthTests/)
 * when the branch changes the app's code. Until 2026-12-22 nothing ran them; a
 * reminder at the end of a session was all there was (docs/design/the-apps.md,
 * question 4).
 *
 * They run twice (RUNS below): built for the Mac (about twelve seconds once
 * built), then inside the iPad app in the simulator (about a minute). The Mac
 * build leaves out the code only the iPad and iPhone have, so until 2026-12-23
 * that code was in no test run (the-apps.md, item 9). A failure on the Mac
 * stops there: the simulator is not started for a result already known.
 *
 * A third run (since 2026-12-23) presses Share and Save in the iPad app in the
 * simulator and finds Apple's own share and save windows, about 40 seconds.
 * The unit tests cannot reach those: they need the running app and a press
 * (the-apps.md, item 12). The buttons it presses are the page's own, so
 * this script first puts this branch's public web build in the app (make
 * app-web FLAVOUR=public NO_TAJWEED=1, about eight seconds): an older copy
 * would press yesterday's page, and the pitch build shows no Share when a
 * verse opens. After a push that ran, native/WebBundle holds the public
 * build; make app-web puts the pitch build back. Run by hand, make
 * app-press-test builds nothing: with no copy, or the pitch build, it stops
 * and names the command.
 *
 *   - Nothing changed there: say it was skipped, and pass.
 *   - Changed, and Xcode's tools are here: run the tests, and read the result
 *     from the groups that ran, not only from how the tool ended. A run that
 *     ends well with no group run has tested nothing, and fails.
 *   - Changed, and a tool is missing: refuse, naming the tool and the fix.
 *   - What changed cannot be read: run them. Not knowing is no reason to skip.
 *
 * What counts as the app's code: anything under native/, the one file
 * outside it that the tests read (the app's link rules), and the reading
 * screen's own code (apps/web/src/), which the iPad app ships and its touch
 * tests drive. Until 2026-12-28 a change to the page's gestures alone started
 * no app test, so the app's own corner and edge tests could not catch it.
 *
 *   node scripts/app-tests-before-push.mjs            # the push: `make app-tests-before-push`
 *   node scripts/app-tests-before-push.mjs --always   # by hand, whatever changed
 *
 * The full output of a failed run is kept in a file the last line names.
 * Tested by scripts/app-tests-before-push.test.mjs.
 */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** The one file outside native/ that the app's tests read (XCallbackTests.swift, specURL). */
const LINK_RULES = "docs/design/app-url-scheme.openapi.json";

/** The reading screen's code, which the app ships inside it (make app-web builds it in). */
const READING_SCREEN = "apps/web/src/";

/** How to get each tool the run needs. */
const FIX = {
  xcodebuild: "install Xcode from the App Store, then run: sudo xcode-select -s /Applications/Xcode.app",
  xcodegen: "run: brew install xcodegen",
};

/** Each run of the tests: the make target that does it, and where it runs, in the words the lines use. */
export const RUNS = [
  { target: "app-unit-test", where: "the Mac" },
  { target: "app-unit-test-ipad", where: "the iPad simulator" },
  { target: "app-press-test", where: "the iPad simulator, pressing Share and Save and moving the page's corners", pressed: true, first: ["app-web", "FLAVOUR=public", "NO_TAJWEED=1"] },
];

/** The files that count in a list of changed paths, one per line. */
export function appFiles(names) {
  return names.split("\n").map((n) => n.trim()).filter((n) => n.startsWith("native/") || n.startsWith(READING_SCREEN) || n === LINK_RULES);
}

/** Up to three of the counted files by name, then how many more. */
function named(files) {
  const shown = files.slice(0, 3).join(", ");
  return files.length > 3 ? `${shown} and ${files.length - 3} more` : shown;
}

/**
 * What to do, given the changed app files (null when they could not be read, or when asked for
 * by hand), which tools are here, and what asked: "push" (a branch) or "always" (by hand).
 */
export function decide({ changed, tools, mode = "push" }) {
  if (mode !== "always" && changed && changed.length === 0) {
    return { action: "skip", say: "  app tests skipped: this branch changes nothing under native/ or the reading screen's code" };
  }
  const missing = Object.keys(FIX).filter((t) => !tools[t]);
  if (missing.length === 0) return { action: "run", say: "  app tests: running (built for the Mac, then inside the iPad app in the iPad simulator, then pressing Share and Save and moving the page's corners there)" };
  const why =
    mode === "always"
      ? "you asked for the app's tests"
      : changed
        ? `this branch changes ${named(changed)}, which the app's tests cover`
        : "could not tell what this branch changes";
  const fixes = missing.map((t) => `${t} is missing: ${FIX[t]}`).join("; ");
  return { action: "refuse", say: `ev=app_tests_refused msg="${why}, and ${fixes}. Then push again."` };
}

/**
 * Read a finished run: the tool's exit status and its output. Passed only when the tool ended
 * well, no group failed, and at least one group ran.
 *
 * A group counts as passed by its "passed" line, or by its "started" line when it did not
 * fail: the build tool's own timing lines sometimes cut a "passed" line in two (seen
 * 2026-12-23, one run in five), and the count then read one short for a group that had passed.
 */
export function readResult(text, status) {
  // eslint-disable-next-line no-control-regex
  const plain = text.replace(/\u001b\[[0-9;]*m/g, "");
  const failed = [...new Set([...plain.matchAll(/Suite "([^"]+)" failed after/g)].map((m) => m[1]))];
  const names = (pattern) => [...plain.matchAll(pattern)].map((m) => m[1]);
  const seen = new Set([...names(/Suite "([^"\n]+)" passed after/g), ...names(/Suite "([^"\n]+)" started/g)]);
  const passed = [...seen].filter((name) => !failed.includes(name));
  if (failed.length) {
    return { ok: false, say: `ev=app_tests_failed msg="${failed.length} group(s) of the app's tests failed: ${failed.join("; ")}"` };
  }
  if (status !== 0) {
    return { ok: false, say: `ev=app_tests_failed msg="the app's test run ended with status ${status} (a build error, or a test outside any group)"` };
  }
  if (passed.length === 0) {
    return { ok: false, say: 'ev=app_tests_failed msg="the app\'s test run ended well but ran no group, so nothing was tested"' };
  }
  return { ok: true, groups: passed.length, say: `  app tests: ${passed.length} groups passed` };
}

/**
 * Read a finished click-through run. These are the older kind of test, so the tool prints one
 * count line per group it closes ("Executed 2 tests, with 0 failures"); the last is the whole
 * run. Passed only when the tool ended well, no test failed, and at least one test ran.
 */
export function readPressed(text, status) {
  // eslint-disable-next-line no-control-regex
  const plain = text.replace(/\u001b\[[0-9;]*m/g, "");
  const failed = [...new Set([...plain.matchAll(/✖\s+(test\w+)/g)].map((m) => m[1]))];
  const counts = [...plain.matchAll(/Executed (\d+) tests?, with (\d+) failures?/g)];
  const last = counts.at(-1);
  const ran = last ? Number(last[1]) : 0;
  const failures = last ? Number(last[2]) : 0;
  if (failed.length || failures > 0) {
    const which = failed.length ? failed.join("; ") : `${failures} not named in the output`;
    return { ok: false, say: `ev=app_tests_failed msg="${failed.length || failures} click-through test(s) failed: ${which}"` };
  }
  if (status !== 0) {
    return { ok: false, say: `ev=app_tests_failed msg="the click-through run ended with status ${status} (a build error, no public copy of the web app in the app, or a test the tool could not start)"` };
  }
  if (ran === 0) {
    return { ok: false, say: 'ev=app_tests_failed msg="the click-through run ended well but ran no test, so nothing was pressed"' };
  }
  return { ok: true, tests: ran, say: `  app tests: ${ran} click-through tests passed` };
}

/**
 * Whether a click-through run failed only because the simulator reported sideways and stayed
 * upright (GestureTests' own guard, seen four times on 2026-12-28). Every failed test has to say
 * so: one real failure among them is still a failure.
 */
export function onlyStuck(text) {
  // eslint-disable-next-line no-control-regex
  const failed = text.replace(/\u001b\[[0-9;]*m/g, "").split("\n").filter((l) => /✖\s+test\w+/.test(l));
  return failed.length > 0 && failed.every((l) => l.includes("a stuck simulator does this, restart it"));
}

/**
 * Do each run in turn with `runOne` (which gives back the run's output and how the tool ended),
 * and stop at the first that fails. Passed only when every run passed. `out` is the failed run's
 * whole output, for the file the last line names.
 */
export function runAll(runs, runOne, say = console.log) {
  const counts = [];
  for (const run of runs) {
    if (run.first) {
      const made = runOne({ target: run.first[0], args: run.first.slice(1) });
      if (made.status !== 0) {
        return { ok: false, say: `ev=app_tests_failed where="${run.where}" msg="make ${run.first.join(" ")} ended with status ${made.status}, so this branch's public web build is not in the app and nothing was pressed"`, out: made.out };
      }
    }
    let { out, status } = runOne(run);
    if (run.pressed && onlyStuck(out)) {
      // Once, and said. Still stuck after that, or failing in any other way, refuses the push.
      say(`ev=simulator_restarted where="${run.where}" msg="it reported sideways and stayed upright, so it is started again and the tests run once more"`);
      const again = runOne({ target: "app-restart-ipad" });
      if (again.status === 0) ({ out, status } = runOne(run));
      else out += again.out;
    }
    const result = run.pressed ? readPressed(out, status) : readResult(out, status);
    if (!result.ok) {
      return { ok: false, say: result.say.replace("ev=app_tests_failed ", `ev=app_tests_failed where="${run.where}" `), out };
    }
    if (run.pressed) counts.push(`${result.tests} click-through tests passed`);
    else counts.push(`${result.groups} ${counts.length === 0 ? `groups passed on ${run.where}` : `in ${run.where}`}`);
  }
  return { ok: true, say: `  app tests: ${counts.join(", ")}`, out: "" };
}

function changedFiles() {
  const r = spawnSync("git", ["diff", "--name-only", "origin/main...HEAD", "--", "native/", READING_SCREEN, LINK_RULES], { encoding: "utf8" });
  return r.status === 0 ? appFiles(r.stdout) : null;
}

function toolsHere() {
  const has = (tool, flag) => spawnSync(tool, [flag], { encoding: "utf8" }).status === 0;
  return { xcodebuild: has("xcodebuild", "-version"), xcodegen: has("xcodegen", "--version") };
}

function main() {
  const mode = process.argv.includes("--always") ? "always" : "push";
  const changed = mode === "always" ? null : changedFiles();
  // Look for the tools only when the answer matters: most pushes change nothing in the app.
  const skip = mode !== "always" && changed && changed.length === 0;
  const d = decide({ changed, tools: skip ? {} : toolsHere(), mode });
  if (d.action === "refuse") {
    console.error(d.say);
    return 1;
  }
  console.log(d.say);
  if (d.action === "skip") return 0;
  const root = fileURLToPath(new URL("..", import.meta.url));
  const result = runAll(RUNS, (each) => {
    const run = spawnSync("make", ["-s", each.target, ...(each.args ?? [])], { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
    return { out: `${run.stdout ?? ""}${run.stderr ?? ""}`, status: run.status ?? 1 };
  });
  if (result.ok) {
    console.log(result.say);
    return 0;
  }
  const out = result.out;
  const log = join(tmpdir(), `hifth-app-tests-${process.pid}.log`);
  writeFileSync(log, out);
  // The lines that say what broke, without the thousands around them.
  // eslint-disable-next-line no-control-regex
  const plain = out.replace(/\u001b\[[0-9;]*m/g, "");
  const broke = plain.split("\n").filter((l) => /✘|✖|\berror:|recorded an issue|failed after/.test(l)).slice(0, 20);
  if (broke.length) console.error(broke.join("\n"));
  console.error(result.say);
  console.error(`  the whole output: ${log}`);
  return 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main());
