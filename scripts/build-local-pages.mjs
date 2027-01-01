#!/usr/bin/env node
/**
 * Build the backlog, the issue list and the note of what waits on the owner,
 * here, on this machine.
 *
 * WHY THEY ARE NOT CHECKED IN. They were, until 2027-01-01. All three are drawn
 * from the records, so any two branches that touched a record both changed them,
 * and every pull request clashed with main as soon as another one merged: of 201
 * merges replayed, 49 clashed, and in 29 of those these three pages were the
 * only clash. Each one cost another merge, another push and another full run of
 * the checks. The records themselves merge cleanly. GitHub cannot rebuild a page
 * while it merges, so the pages had to leave the tree
 * (docs/issues/generated-pages-clash-on-every-merge.md).
 *
 * WHEN IT RUNS. When a session starts, after each pull or merge (the post-merge
 * git hook) and at each commit. `make local-pages` runs it by hand.
 *
 * The old pages are removed first. If a record cannot be read, a missing page
 * sends the reader to the error; an old one would look right.
 *
 * Usage:  node scripts/build-local-pages.mjs [--session-start]
 *   --session-start   say nothing when all is well, and never fail the session
 */
import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./code-pointers.mjs";
import { LOCAL_PAGES } from "./local-pages.mjs";

const sessionStart = process.argv.includes("--session-start");
const BUILDERS = ["build-issues-doc.mjs", "build-tasks-doc.mjs", "build-waiting-doc.mjs"];
const names = LOCAL_PAGES.join(", ");

// The renderers read the checks ledger through the core package. A new working
// copy has not built it yet, and the renderer's own message does not say so.
if (!existsSync(new URL("../packages/core/dist/index.js", import.meta.url))) {
  console.log(`${names} are not built in this copy yet. Run: pnpm install && make core local-pages`);
  process.exit(0);
}

for (const page of LOCAL_PAGES) rmSync(join(ROOT, page), { force: true });

for (const builder of BUILDERS) {
  const r = spawnSync(process.execPath, [new URL(`./${builder}`, import.meta.url).pathname], { encoding: "utf8" });
  if (r.status === 0) continue;
  console.error(`${r.stdout}${r.stderr}`.trim());
  console.error(`✗ ${builder} failed, so ${names} may be missing. Fix the record it names, then run: make local-pages`);
  process.exit(sessionStart ? 0 : 1);
}
if (!sessionStart) console.log(`✓ built ${names}`);
