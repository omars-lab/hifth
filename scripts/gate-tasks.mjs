#!/usr/bin/env node
/**
 * CI gate: the pages drawn from the backlog records are not checked in, and no
 * picture is left over from a decision that is settled.
 *
 * docs/backlog.md, docs/issues.md and docs/waiting-on-you.md are built on each
 * machine (build-local-pages.mjs). Checked in, they clash on almost every merge.
 * A branch started before 2027-01-01 still carries them, and keeping "our" side
 * of its one merge clash would quietly bring them back, so this refuses it.
 *
 * Whether each item is real, resolves, and is named in the right register is
 * `gate:issues`, `gate:decisions` and `gate:validation`'s job.
 *
 * `--list` prints the summary without failing, which is what `make tasks` runs.
 */
import { spawnSync } from "node:child_process";
import { ROOT } from "./code-pointers.mjs";
import { LOCAL_PAGES } from "./local-pages.mjs";
import { payload } from "./tasks.mjs";
import { leftoverShots, readShots, shotFiles } from "./waiting.mjs";

const p = payload();
const mine = p.issues.filter((i) => i.owner === "user").length;
const summary =
  `${p.decisions.length} decision(s) open, ${p.checks.length} check(s) only a person can run, ` +
  `${mine} other item(s) yours, ${p.issues.length - mine} for whoever picks them up, ` +
  `${p.loops.length} loop(s) unfinished`;

if (process.argv.includes("--list")) {
  console.log(summary);
  console.log("  docs/backlog.md and docs/waiting-on-you.md — rebuild with `make local-pages`");
  process.exit(0);
}

const ls = spawnSync("git", ["-C", ROOT, "ls-files", "--", ...LOCAL_PAGES], { encoding: "utf8" });
if (ls.status !== 0) {
  console.error(`gate:tasks — FAIL: git could not list the checked-in files: ${ls.stderr.trim()}`);
  process.exit(1);
}
const checkedIn = [...new Set(ls.stdout.split("\n").filter(Boolean))];
// A settled decision drops out of the note but its pictures stay in the folder,
// checked in and served, until the camera runs again. Say so.
const leftover = leftoverShots(readShots(), p.decisions.map((d) => d.id), shotFiles());
if (checkedIn.length || leftover.length) {
  console.error("gate:tasks — FAIL:");
  for (const l of leftover) console.error(`  - docs/waiting-on-you/: ${l}. Run \`make waiting-shots\`.`);
  if (checkedIn.length) {
    console.error(
      `  - ${checkedIn.join(", ")}: built on each machine, never checked in. ` +
        `Run \`git rm --cached ${checkedIn.join(" ")}\`, then \`make local-pages\`.`,
    );
  }
  process.exit(1);
}

console.log(`gate:tasks — OK (${summary})`);
