// Two test runs on one simulator press each other's app (2026-12-28), so a run waits its turn.
// A made-up `ps` stands in for the real one; no simulator is needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../native/scripts/wait-for-simulator.sh", import.meta.url));
const BUSY = "/Applications/A long made-up path/usr/bin/xcodebuild -scheme Hifth-iOS -destination platform=iOS Simulator,id=MADE-UP-1 test";

/** Runs the script; `lists` is what `ps` says each time it is asked, the last one from then on. */
function wait(lists, udid, most) {
  const dir = mkdtempSync(join(tmpdir(), "hifth-ps-"));
  try {
    lists.forEach((said, i) => writeFileSync(join(dir, `said-${i}`), `${said}\n`));
    writeFileSync(join(dir, "ps"), `#!/bin/bash\nn=$(cat "${dir}/n" 2>/dev/null || echo 0)\necho $((n + 1)) > "${dir}/n"\n[ -e "${dir}/said-$n" ] || n=${lists.length - 1}\ncat "${dir}/said-$n"\n`);
    chmodSync(join(dir, "ps"), 0o755);
    return spawnSync(script, [udid, "A made-up iPad", String(most)], { encoding: "utf8", env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, WAIT_STEP: "0.05" } });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("a free simulator is used at once, and another simulator's run does not count", () => {
  for (const said of ["/bin/zsh", BUSY]) {
    const r = wait([said], "MADE-UP-2", 0);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, "");
  }
});

test("a run waits for the one before it, and says so", () => {
  const r = wait([BUSY, BUSY, "/bin/zsh"], "MADE-UP-1", 20);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /ev=simulator_wait[\s\S]*ev=simulator_free/);
});

test("still in use after the wait, it refuses and names the way out", () => {
  const r = wait([BUSY], "MADE-UP-1", 0);
  assert.equal(r.status, 3);
  assert.match(r.stderr, /another test run is using "A made-up iPad"[\s\S]*IPAD=/);
});
