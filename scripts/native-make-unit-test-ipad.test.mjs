// The app's own tests (native/HifthTests/) were built for the Mac only, so the
// parts of the app that exist only on the iPad and iPhone were compiled into no
// test run (docs/design/the-apps.md, item 9). One make target builds the same
// tests into the iPad app and runs them in the simulator. A dry run shows what
// `make` would start, which is all this needs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const args = (...vars) => ["-n", "-s", "-C", root, "-f", "native/Makefile.native", "app-unit-test-ipad", ...vars];
const project = readFileSync(new URL("../native/project.yml", import.meta.url), "utf8");

test("the iPad run builds the iPad app and runs only the app's own tests, in the simulator, unsigned", () => {
  const out = execFileSync("make", args(), { encoding: "utf8" });
  assert.match(out, /-scheme Hifth-iOS/);
  assert.match(out, /platform=iOS Simulator,id=[A-F0-9-]{36}/);
  assert.match(out, /-only-testing:HifthTests-iOS/);
  assert.match(out, /CODE_SIGNING_ALLOWED=NO/);
  // Not the click-through tests: those take minutes and have their own targets.
  assert.doesNotMatch(out, /HifthUITests/);
});

test("with no such simulator the run is refused, naming the simulator and what to do", () => {
  const run = spawnSync("make", args("IPAD=A made-up iPad nobody has").filter((a) => a !== "-n"), { encoding: "utf8" });
  assert.notEqual(run.status, 0);
  const said = run.stdout + run.stderr;
  assert.match(said, /error: no simulator named "A made-up iPad nobody has"/);
  assert.match(said, /IPAD=/);
  // Refused before anything is built.
  assert.doesNotMatch(said, /xcodebuild|xcodegen/);
});

test("the project has the tests as an iPad target too, from the same folder, inside the iPad app", () => {
  const start = project.indexOf("\n  HifthTests-iOS:");
  assert.notEqual(start, -1, "a HifthTests-iOS target");
  const body = project.slice(start, project.indexOf("\n  HifthUITests-iOS:", start));
  assert.match(body, /type: bundle\.unit-test/);
  assert.match(body, /platform: iOS/);
  assert.match(body, /sources:\n\s+- HifthTests\n/);
  assert.match(body, /- target: Hifth-iOS/);
  // The scheme the make target names must know the tests, or xcodebuild selects nothing.
  const scheme = project.slice(project.indexOf("\nschemes:"));
  const ios = scheme.slice(scheme.indexOf("\n  Hifth-iOS:"), scheme.indexOf("\n  Hifth-macOS:"));
  assert.match(ios, /- HifthTests-iOS/);
});
