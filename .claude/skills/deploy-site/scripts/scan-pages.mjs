/**
 * The look at the design pages before they go up. The owner's standing yes covers them "so long
 * they dont contain any keys, security vulns, etc" (2027-01-01), so an upload that fails this
 * look stops before anything is sent.
 *
 *   keys, passwords, mail addresses, project ids   gitleaks, with the repo's own rules
 *   team number, device ids, home folders, private network names, the private build's folder
 *   the raw backlog                                it lists the security steps still to do
 *
 * It names the file and line, never the value. It cannot read a picture, and it cannot judge
 * prose: a page that describes an open hole in words is still for the person publishing to catch.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { signingTeam } from "../../../../scripts/lib/signing-team.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const PICTURE = /\.(png|jpe?g|gif|webp|woff2?|ttf|mp4|ico)$/i;

/** What only this project must keep back, each with the words a person needs to fix it. */
const PRIVATE = [
  ["a device's id", /\b0000[0-9A-F]{4}-[0-9A-F]{16}\b/],
  ["a home folder on a laptop", /\/Users\/[a-z]/i],
  ["a private network name", /\b[a-z0-9-]+\.ts\.net\b/i],
  ["the private build's folder", /private\/study-quran|read\/pitch\//],
];

/** Files that never go up whole. */
const KEPT_BACK = new Map([["docs/issues.json", "the raw backlog lists the security steps still to do; link to a page instead"]]);

function files(root, rel = "") {
  return readdirSync(join(root, rel)).flatMap((name) => {
    const r = posix.join(rel, name);
    return statSync(join(root, r)).isDirectory() ? files(root, r) : [r];
  });
}

/** True when the folder may go up. Says each thing found, or that nothing was. */
export function scanPages(root, { team = signingTeam(), gitleaks = "gitleaks", say = console.log } = {}) {
  const found = [];
  const all = files(root);
  const looks = team ? [...PRIVATE, ["the Apple team's number", new RegExp(`\\b${team}\\b`)]] : PRIVATE;
  for (const file of all) {
    if (KEPT_BACK.has(file)) found.push(`${file}: ${KEPT_BACK.get(file)}`);
    if (PICTURE.test(file)) continue;
    readFileSync(join(root, file), "utf8")
      .split("\n")
      .forEach((line, i) => {
        for (const [what, pattern] of looks) if (pattern.test(line)) found.push(`${file}:${i + 1}: ${what}`);
      });
  }

  const run = spawnSync(gitleaks, ["dir", ".", "--config", join(REPO, ".gitleaks.toml"), "--redact", "--no-banner", "--report-format", "json", "--report-path", "-"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
  let hits;
  try {
    hits = JSON.parse(run.stdout);
  } catch {
    hits = null;
  }
  if (run.error || !Array.isArray(hits) || (run.status !== 0 && hits.length === 0)) {
    say("✗ the search for keys could not run, so nothing goes up. Is gitleaks installed? brew install gitleaks");
    return false;
  }
  for (const h of hits) found.push(`${h.File}:${h.StartLine}: ${h.Description}`);

  if (found.length) {
    say(`✗ nothing goes up: ${found.length} thing(s) in the pages must come out first`);
    for (const f of found) say(`  ${f}`);
    return false;
  }
  say(`✓ ${all.length} files looked through: no keys, no private ids or addresses${team ? "" : " (the team's number was not looked for: no signing certificate here)"}`);
  return true;
}
