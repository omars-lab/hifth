// The push's click-through run turns the iPad simulator on its side to move the page's corners.
// The simulator sometimes stops turning: it says sideways and the page stays upright, and the
// sideways tests then fail on their own guard. On 2026-12-28 and 29 this refused six pushes,
// twice in a row on one branch; a restart cured it each time. The sideways walk and probe
// already start from a restart, so the click-through run does too. A dry run shows what `make`
// would start, which is all this needs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dry = () =>
  execFileSync("make", ["-n", "-s", "-C", root, "-f", "native/Makefile.native", "app-press-test"], { encoding: "utf8" });

test("the click-through run restarts the iPad simulator, waits for it, and only then presses", () => {
  const out = dry();
  const shutdown = out.search(/xcrun simctl shutdown [A-F0-9-]{36}/);
  const boot = out.search(/xcrun simctl boot [A-F0-9-]{36}/);
  const ready = out.search(/xcrun simctl bootstatus [A-F0-9-]{36} -b/);
  const press = out.search(/-only-testing:HifthUITests-iOS\/GestureTests/);
  assert.notEqual(press, -1, "the run presses the corner tests");
  assert.ok(shutdown !== -1 && shutdown < boot && boot < ready && ready < press, "shutdown, boot and wait come before the tests");
});
