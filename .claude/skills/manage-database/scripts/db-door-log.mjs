// Read the live web door's own log, each kind of line once with how often it came, reading only.
//
//   make db-door-log                  the last 2 hours
//   make db-door-log SINCE=30m        a shorter window
//
// The outside test (scripts/db-front-door.mjs) sees only what a visitor sees: a status and a code.
// When the door answers 503 PGRST002 ("cannot read the database's layout"), the reason is in the
// door's own log, such as the section list it is really running with. This prints that log
// grouped, newest first, with the project's id, email addresses and network addresses blanked,
// so it can be read in a chat. Found on 2026-12-03: the door kept Supabase's "no sections served"
// placeholder after a settings push timed out (docs/issues/web-door-kept-old-settings.md).

import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LIMIT = 500; // the most lines one read asks for
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

/** Blank what must never reach a chat: the project's id, email addresses, network addresses, keys. */
export function blank(text) {
  return String(text)
    .replace(/eyJ[A-Za-z0-9._-]+/g, "<key>")
    .replace(/sb_[a-z]+_[A-Za-z0-9_-]+/g, "<key>")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g, "<email>")
    .replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, "<address>")
    .replace(/\b[a-z]{20}\b/g, "<ref>");
}

/** One entry per kind of line (digits folded), newest first, with a count and the newest time. */
export function group(rows) {
  const kinds = new Map();
  for (const r of rows) {
    const line = blank(r.event_message ?? r.message ?? "").slice(0, 400);
    const kind = line.replace(/\d+/g, "#");
    const at = r.timestamp ?? "";
    const k = kinds.get(kind);
    if (k) {
      k.count += 1;
      if (at > k.newest) k.newest = at;
    } else kinds.set(kind, { kind, count: 1, newest: at });
  }
  return [...kinds.values()].sort((a, b) => (a.newest < b.newest ? 1 : -1));
}

/** How far back the lines really reach. The command returns at most `limit` lines, so a busy
 *  door can fill them long before the window asked for; `cut` says that happened. */
export function coverage(rows, limit) {
  const times = rows.map((r) => r.timestamp ?? "").filter(Boolean).sort();
  return { lines: rows.length, oldest: times[0] ?? "", cut: rows.length >= limit };
}

/** The first line of the printout: what was asked, what was covered, and a warning when cut short. */
export function coverHeader(since, c) {
  const head = `ev=door_log since=${since} lines=${c.lines} oldest=${c.oldest || "none"} cut=${c.cut ? "yes" : "no"}`;
  if (!c.cut) return head;
  return `${head}\nWARNING: the line limit was reached, so this only reaches back to ${c.oldest}, not the full ${since}. Something older (a restart, say) would not show. Ask for a shorter window to see it in full.`;
}

/** The JSON array the logs command prints after its own status lines. */
export function parseLogs(out) {
  const i = out.indexOf("[");
  if (i < 0) throw new Error(`the logs command printed no list of lines: ${blank(out).slice(0, 300)}`);
  return JSON.parse(out.slice(i));
}

function run(since) {
  const env = { ...process.env };
  delete env.SUPABASE_ACCESS_TOKEN; // it would beat the profile's login
  const args = ["--profile", `${process.env.HOME}/.supabase/profiles/hifth.yaml`, "--workdir", REPO, "logs", "--remote",
    "--service", "postgrest", "--since", since, "--limit", String(LIMIT), "--output-format", "json"];
  const r = spawnSync("supabase", args, { encoding: "utf8", env });
  if (r.status !== 0) throw new Error(`the logs command failed (exit ${r.status}): ${blank(`${r.stdout}\n${r.stderr}`).slice(0, 300)}`);
  const rows = parseLogs(r.stdout);
  const kinds = group(rows);
  console.log(`${coverHeader(since, coverage(rows, LIMIT))} kinds=${kinds.length}`);
  for (const k of kinds) console.log(`${String(k.count).padStart(4)} x  newest ${k.newest}  ${k.kind}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    run(process.argv[2] || "2h");
  } catch (e) {
    console.log(`ev=door_log result=problem msg="${e.message}"`);
    process.exitCode = 1;
  }
}
