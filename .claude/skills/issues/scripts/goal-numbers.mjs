#!/usr/bin/env node
// Prints, for each goal, the numbers its page shows that can be counted from the
// backlog (docs/issues.json): rows tagged for the goal, how many are not closed,
// and whose turn those are. It then reads the number the goal page shows today
// and says whether the two agree, so a page that has fallen behind is seen at
// the start of a pass and not three weeks later. The numbers that need the live
// site, a device or a walk are not counted here: the command that prints each is
// listed under the goal.
//
// Run: make goal-numbers            (or: node .claude/skills/issues/scripts/goal-numbers.mjs)
//      --json     the same as JSON
//      --check    exit 1 when a page's number differs from the count
// It finds the repo's files from where the script sits, so it works from any folder.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

/** A row in one of these states is finished; any other state, or none, is not. */
const CLOSED = new Set(["fixed", "done", "answered"]);

/**
 * The goals, the tag their backlog rows carry, and the row of each page's
 * "current numbers" table that shows the count of rows not closed. `pattern` is
 * for a page whose number is not the first bold number in that row. `live` lists
 * the commands for the numbers this script cannot count.
 */
export const GOALS = [
  {
    name: "pitch",
    tag: "pitch",
    page: `${ROOT}.claude/goals/study-quran-pitch.md`,
    label: "Open faults on the pitch path",
    live: [
      "make pitch-walk            the demo's steps in the iPad simulator (needs the private notes)",
      "make pitch-script          the same steps in the browser",
    ],
  },
  {
    name: "launch",
    tag: "launch",
    page: `${ROOT}.claude/goals/app-store-launch.md`,
    label: "Launch blockers open",
    live: [
      "make raid                  the owner's steps and decisions waiting",
      "make hifth-app-backup-status   days since a backup and a practised restore",
      "make app-store-reviews ARGS=pull   store reviews with no answer",
      "make second-tries          tests that passed only on a second try",
    ],
  },
  {
    name: "hifth.app",
    tag: "site",
    page: `${ROOT}.claude/goals/hifth-app.md`,
    label: "Front-page rows fixed",
    pattern: "(\\d+) not closed",
    live: [
      "make hifth-app-verify      the live pages answer and look right",
      "make hifth-app-list-count  how many are on the list, and how many still to confirm",
      "make hifth-app-tidy-runs   did the daily clean-up run and finish",
    ],
  },
];

function rowsOf(register) {
  if (Array.isArray(register)) return register;
  if (Array.isArray(register.issues)) return register.issues;
  return Object.values(register).find(Array.isArray) ?? [];
}

/** The count for one goal's tag. "Ours" is every row that is not the owner's. */
export function countFor(rows, tag) {
  const tagged = rows.filter((r) => r[tag] === true);
  const live = tagged.filter((r) => !CLOSED.has(r.status));
  const owners = live.filter((r) => r.owner === "user");
  return {
    tagged: tagged.length,
    closed: tagged.length - live.length,
    notClosed: live.length,
    ours: live.length - owners.length,
    owners: owners.length,
    notClosedIds: live.map((r) => r.id),
  };
}

/** The number a goal page shows in the table row that starts with `label`, or null. */
export function numberOnPage(page, label, pattern = "\\*\\*(\\d+)\\*\\*") {
  // The same label can head two rows: one that explains the measure, one that
  // holds today's number. Take the first that holds a number.
  const re = new RegExp(pattern);
  for (const line of page.split("\n")) {
    if (!line.startsWith(`| ${label} |`) && !line.startsWith(`| **${label}** |`)) continue;
    const m = line.match(re);
    if (m) return Number(m[1]);
  }
  return null;
}

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = rowsOf(JSON.parse(readFileSync(arg("--issues", `${ROOT}docs/issues.json`), "utf8")));
  const goalsFile = arg("--goals", null);
  const goals = goalsFile ? JSON.parse(readFileSync(goalsFile, "utf8")) : GOALS;
  const out = goals.map((g) => {
    const n = countFor(rows, g.tag);
    const pageSays = numberOnPage(readFileSync(g.page, "utf8"), g.label, g.pattern);
    return { name: g.name, page: g.page, ...n, pageSays, agrees: pageSays === n.notClosed, live: g.live ?? [] };
  });
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(out, null, 2));
  } else {
    for (const g of out) {
      console.log(`${g.name}: ${g.notClosed} not closed (${g.ours} ours, ${g.owners} the owner's), ${g.closed} closed, ${g.tagged} tagged`);
      if (g.pageSays === null) console.log(`  the page shows no number in its row for this: add one (${g.page})`);
      else if (g.agrees) console.log(`  the page says ${g.pageSays}: agrees`);
      else console.log(`  the page says ${g.pageSays}, the backlog counts ${g.notClosed}: update the page's numbers table (${g.page})`);
      for (const l of g.live) console.log(`  not counted here: ${l}`);
    }
  }
  if (process.argv.includes("--check") && out.some((g) => !g.agrees)) process.exit(1);
}
