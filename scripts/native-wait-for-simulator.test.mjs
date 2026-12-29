// Two test runs on one simulator press each other's app (2026-12-28), so a run waits its turn and
// holds the simulator until it ends. A made-up list of programs stands in for the real one, and
// the holds go in a folder of their own; no simulator is needed.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../native/scripts/wait-for-simulator.sh", import.meta.url));
const BUSY = "/Applications/A long made-up path/usr/bin/xcodebuild -scheme Hifth-iOS -destination platform=iOS Simulator,id=MADE-UP-1 test";
const dirs = [];
const folder = () => (dirs.push(mkdtempSync(join(tmpdir(), "hifth-hold-"))), dirs.at(-1));
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** What `lists` says each time every program is asked for, the last one from then on. */
function wait({ lists = ["/bin/zsh"], udid = "MADE-UP-1", holder = process.pid, most = 0, holds = folder(), env = {} }) {
  const dir = folder();
  lists.forEach((said, i) => writeFileSync(join(dir, `said-${i}`), `${said}\n`));
  writeFileSync(join(dir, "ps"), `#!/bin/bash\n[ "$1" = -axo ] || exec /bin/ps "$@"\nn=$(cat "${dir}/n" 2>/dev/null || echo 0)\necho $((n + 1)) > "${dir}/n"\n[ -e "${dir}/said-$n" ] || n=${lists.length - 1}\ncat "${dir}/said-$n"\n`);
  chmodSync(join(dir, "ps"), 0o755);
  return spawnSync(script, [udid, "A made-up iPad", String(holder), String(most)], { encoding: "utf8", env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, WAIT_STEP: "0.05", HIFTH_HOLDS: holds, ...env } });
}
const another = () => spawn("/bin/sleep", ["30"]);

test("a free simulator is used at once, and another simulator's run does not count", () => {
  for (const said of ["/bin/zsh", BUSY]) {
    const r = wait({ lists: [said], udid: "MADE-UP-2" });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, "");
  }
});

test("a run waits for tests started by a checkout that takes no hold, and says so", () => {
  const r = wait({ lists: [BUSY, BUSY, "/bin/zsh"], most: 20 });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /ev=simulator_wait[\s\S]*ev=simulator_free/);
});

test("still in use after the wait, it refuses and names the way out", () => {
  const r = wait({ lists: [BUSY] });
  assert.equal(r.status, 3);
  assert.match(r.stderr, /another test run is using "A made-up iPad"[\s\S]*IPAD=/);
});

test("a held simulator is refused though no test is running yet, and is free once its holder ends", async () => {
  const holds = folder();
  const first = another();
  try {
    assert.equal(wait({ holds, holder: first.pid }).status, 0);
    assert.equal(wait({ holds }).status, 3, "its holder is restarting the simulator");
    assert.equal(wait({ holds, env: { TZ: "Asia/Riyadh", LC_ALL: "ar_SA.UTF-8" } }).status, 3, "a session in another language and time zone");
    assert.equal(wait({ holds, holder: "look" }).status, 3, "a stuck one is not restarted under it");
  } finally {
    first.kill("SIGKILL");
    await new Promise((r) => first.once("exit", r));
  }
  assert.equal(wait({ holds }).status, 0, "a hold must not outlive a run that crashed");
});

test("a make inside the one that holds it goes on, and only looking holds nothing", () => {
  const holds = folder();
  assert.equal(wait({ holds, holder: "look" }).status, 0);
  assert.equal(wait({ holds, holder: process.ppid }).status, 0);
  assert.equal(wait({ holds, holder: process.pid }).status, 0);
});

test("every command that runs tests on the iPad simulator takes the hold, before it restarts it", () => {
  const make = readFileSync(new URL("../native/Makefile.native", import.meta.url), "utf8");
  const rules = make.split(/\n(?=[a-z][\w-]*:)/).filter((r) => /id=\$\(IPAD_UDID\)[\s\S]*? test \|/.test(r));
  assert.ok(rules.length >= 5, `only ${rules.length} found`);
  for (const rule of rules) {
    const [head, ...recipe] = rule.split("\n");
    const body = recipe.join("\n");
    const inside = body.indexOf("wait-for-simulator.sh");
    assert.ok(/ ipad-free\b/.test(head) || (inside !== -1 && inside < body.indexOf("simctl shutdown")), `${head.split(":")[0]} takes no hold`);
  }
});
