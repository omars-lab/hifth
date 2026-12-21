// The numbers each goal page shows are counted from the backlog by one command,
// and the command says when a page's number no longer matches the count.
// Made-up rows and pages only.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { countFor, numberOnPage } from "./goal-numbers.mjs";

const SCRIPT = fileURLToPath(new URL("./goal-numbers.mjs", import.meta.url));

const rows = [
  { id: "a", launch: true, status: "open", owner: "agent" },
  { id: "b", launch: true, status: "blocked", owner: "user" },
  { id: "c", launch: true, status: "fixed", owner: "agent" },
  { id: "d", launch: true, status: "answered", owner: "user" },
  { id: "e", launch: true, status: "done", owner: "agent" },
  { id: "f", launch: true, owner: "user" },
  { id: "g", pitch: true, status: "suspected", owner: "agent" },
  { id: "h", status: "open", owner: "agent" },
];

test("a goal's rows are counted by state and by whose turn it is", () => {
  const n = countFor(rows, "launch");
  assert.equal(n.tagged, 6);
  assert.equal(n.closed, 3);
  assert.equal(n.notClosed, 3);
  assert.equal(n.ours, 1);
  assert.equal(n.owners, 2);
});

test("a row with no state, or a state that is not a closed one, counts as not closed", () => {
  assert.equal(countFor(rows, "pitch").notClosed, 1);
  assert.deepEqual(countFor(rows, "launch").notClosedIds, ["a", "b", "f"]);
});

test("the page's number is the first bold number in the row with that label", () => {
  const page = "| Measure | Value |\n|---|---|\n| Other | **9** |\n| Launch blockers open | **3** (was **7**) | today |\n";
  assert.equal(numberOnPage(page, "Launch blockers open"), 3);
  assert.equal(numberOnPage(page, "No such row"), null);
});

test("a row that explains the measure, with no number in it, is passed over for the row that has one", () => {
  const page = "| **Launch blockers open** | Rows tagged for the launch. Goes to zero. | the backlog |\n\n| Launch blockers open | **28** | today |\n";
  assert.equal(numberOnPage(page, "Launch blockers open"), 28);
});

test("a page can name its own pattern when its number is not in bold", () => {
  const page = "| Front-page rows fixed | 33 rows: 18 fixed, 14 not closed | 29 fixed |\n";
  assert.equal(numberOnPage(page, "Front-page rows fixed", "(\\d+) not closed"), 14);
});

function fixture(pageNumber) {
  const dir = mkdtempSync(join(tmpdir(), "goal-numbers-"));
  writeFileSync(join(dir, "issues.json"), JSON.stringify({ issues: rows }));
  writeFileSync(join(dir, "launch.md"), `| Launch blockers open | **${pageNumber}** | today |\n`);
  writeFileSync(
    join(dir, "goals.json"),
    JSON.stringify([{ name: "launch", tag: "launch", page: join(dir, "launch.md"), label: "Launch blockers open", live: ["make made-up-check"] }]),
  );
  return dir;
}
const run = (dir, ...more) =>
  spawnSync("node", [SCRIPT, "--issues", join(dir, "issues.json"), "--goals", join(dir, "goals.json"), ...more], { encoding: "utf8" });

test("the command prints each goal's count and says the page agrees", () => {
  const r = run(fixture(3));
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /launch: 3 not closed \(1 ours, 2 the owner's\), 3 closed, 6 tagged/);
  assert.match(r.stdout, /the page says 3: agrees/);
  assert.match(r.stdout, /make made-up-check/);
});

test("a page whose number is behind is named, and --check fails on it", () => {
  const dir = fixture(5);
  const plain = run(dir);
  assert.equal(plain.status, 0);
  assert.match(plain.stdout, /the page says 5, the backlog counts 3: update the page/);
  const checked = run(dir, "--check");
  assert.equal(checked.status, 1);
});

test("--json prints the same numbers for a script to read", () => {
  const r = run(fixture(3), "--json");
  const out = JSON.parse(r.stdout);
  assert.equal(out[0].name, "launch");
  assert.equal(out[0].notClosed, 3);
  assert.equal(out[0].pageSays, 3);
  assert.equal(out[0].agrees, true);
});
