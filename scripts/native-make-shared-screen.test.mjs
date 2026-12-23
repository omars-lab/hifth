// The look at the iPad app in a window that shares the screen (iPadOS 26's
// windows, half the screen, Slide Over) is one make target. A dry run shows
// what `make` would start, which is all this needs: the steps, the language
// and the turn reach the one test that takes the pictures, and a look with no
// steps is refused before anything is built.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const args = (...vars) => ["-n", "-s", "-C", root, "-f", "native/Makefile.native", "app-shared-screen", ...vars];
const dry = (...vars) => execFileSync("make", args(...vars), { encoding: "utf8" });

test("the steps reach the one test that takes the pictures, and only that test runs", () => {
  const out = dry("LOOK=shrink menu label:Left");
  assert.match(out, /TEST_RUNNER_SHARED_SCREEN_STEPS='shrink menu label:Left'/);
  assert.match(out, /-only-testing:HifthUITests-iOS\/WalkTests\/testLookAtASharedScreen/);
  assert.match(out, /TEST_RUNNER_SHARED_SCREEN_OUT='\/[^']*native\/shots\/shared-screen'/);
});

test("the app's language and the turn are passed on; without them the app keeps its own and stays upright", () => {
  const set = dry("LOOK=shrink", "LOCALE=ar", "SIDEWAYS=1");
  assert.match(set, /TEST_RUNNER_SHARED_SCREEN_LANG='ar'/);
  assert.match(set, /TEST_RUNNER_SHARED_SCREEN_SIDEWAYS='1'/);
  // The simulator sometimes stops turning; a sideways look starts from a restart, as the walk does.
  assert.match(set, /simctl shutdown/);
  const bare = dry("LOOK=shrink");
  assert.match(bare, /TEST_RUNNER_SHARED_SCREEN_LANG=''/);
  assert.doesNotMatch(bare, /simctl shutdown/);
});

test("a look with no steps is refused, saying what to give", () => {
  const run = spawnSync("make", args().filter((a) => a !== "-n"), { encoding: "utf8" });
  assert.notEqual(run.status, 0);
  assert.match(run.stdout + run.stderr, /LOOK=/);
});
