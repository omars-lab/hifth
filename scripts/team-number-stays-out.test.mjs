/**
 * The Apple team's number is never written into the repo (owner, 2026-12-29). Builds read it from
 * this laptop's signing setup (scripts/lib/signing-team.mjs).
 *
 * Two looks: the real number, where this laptop can name it, and the way a sentence gives one
 * ("team ABCDE12345"), which works on any machine. A failure names the files, never the number.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { signingTeam } from "./lib/signing-team.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");

/** A number given in a sentence: "team" or "team ID", then ten capitals and digits with at least one of each. */
export const WRITTEN = /\bteam(?:'s)?(?: (?:id|ID|number))?(?: is)?[ :|]*`?(?=[A-Z0-9]*[0-9])(?=[A-Z0-9]*[A-Z])[A-Z0-9]{10}\b/;

const filesWith = (args) =>
  spawnSync("git", ["grep", "-l", "-I", ...args], { cwd: REPO, encoding: "utf8" }).stdout.split("\n").filter(Boolean);

test("the sentence check knows a written team number from an ordinary word", () => {
  for (const s of ["team `Q9Z8Y7X6W5`", "team ID Q9Z8Y7X6W5,", "Apple team ID | `Q9Z8Y7X6W5`", "the team ID is `Q9Z8Y7X6W5`"]) assert.match(s, WRITTEN);
  for (const s of ["team membership", "the team ID comes from the signing setup", "team <TEAM>"]) assert.doesNotMatch(s, WRITTEN);
});

test("no checked-in file holds this laptop's Apple team number", (t) => {
  const team = signingTeam();
  if (!team) return t.skip("no signing certificate on this machine; the sentence check below still runs");
  assert.deepEqual(filesWith(["-F", "-e", team]), [], "take the number out: say where it is read from instead");
});

test("no checked-in note writes a team number in a sentence", () => {
  // Git narrows the files; the pattern above decides.
  const near = spawnSync("git", ["grep", "-nIE", "-e", "[Tt]eam.{0,20}[A-Z0-9]{10}", "--", ":!scripts/team-number-stays-out.test.mjs"], {
    cwd: REPO,
    encoding: "utf8",
    maxBuffer: 1 << 28,
  }).stdout.split("\n");
  const hits = near.filter((l) => WRITTEN.test(l)).map((l) => l.split(":").slice(0, 2).join(":"));
  assert.deepEqual(hits, [], "take the number out: say where it is read from instead");
});
