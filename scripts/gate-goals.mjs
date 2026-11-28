#!/usr/bin/env node
/**
 * Gate: every goal page in .claude/goals/ follows one outline.
 *
 * The owner asked (2026-11-28) for each goal to have its own page, each page laid
 * out the same way, and a check that holds them to it, so a session finds what is
 * done, what is still open and how we know the goal is met in the same place on
 * every page. The outline:
 *
 *   # <the page's title, a question>       first line
 *   ...anything: the goal, are we on it
 *   # Tasks
 *   ## Done                                 what is finished, never empty
 *   ## Open                                 what is left, never empty
 *   # Measuring Success                     how we know the goal is met, never empty
 *   # ...anything else (how we work on it)
 *
 * Tasks comes before Measuring Success, Done before Open, and Tasks holds no other
 * second-level heading (third-level ones under Done or Open are fine). Headings
 * inside code blocks do not count. README.md is the index, not a goal: every goal
 * page must be linked from it, and every page it links must be there.
 *
 *   node scripts/gate-goals.mjs           check every goal page (make goals, the commit check)
 *   node scripts/gate-goals.mjs --hook    a Claude Code hook after an edit: reads the hook's
 *                                         input on stdin and checks the one file it names
 *
 * The hook checks the file the edit named, not the project folder's copy, because a
 * session often edits a worktree beside the folder it was started in. It exits 2 with
 * the problems when that page is out of the outline (Claude is shown them and fixes
 * the page), 1 with "could not run" when it cannot read its input or the page, and
 * 0 with nothing printed for any other file.
 *
 * HIFTH_GATE_ROOT points the sweep at a made-up tree, for the tests.
 */
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const TASKS = "# Tasks";
const DONE = "## Done";
const OPEN = "## Open";
const SUCCESS = "# Measuring Success";

/** The headings of a page, outside code blocks: [{ level, text, line, body }] */
function headings(text) {
  const lines = text.split("\n");
  const out = [];
  let fenced = false;
  lines.forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) return;
    const m = line.match(/^(#{1,6}) (.+?)\s*$/);
    if (m) out.push({ level: m[1].length, text: `${m[1]} ${m[2]}`, line: i + 1, body: false });
    else if (line.trim() && out.length) out[out.length - 1].body = true;
  });
  return out;
}

/** What is wrong with one goal page's outline; an empty list when nothing is. */
export function checkOutline(text) {
  const problems = [];
  const firstLine = text.split("\n").find((l) => l.trim()) ?? "";
  if (!/^# \S/.test(firstLine)) problems.push('the first line must be the page\'s title, a "# " heading');

  const hs = headings(text);
  const find = (want) => hs.filter((h) => h.text === want);
  const one = (want, why) => {
    const found = find(want);
    if (found.length === 0) problems.push(`no "${want}" heading: add one (${why})`);
    if (found.length > 1) problems.push(`"${want}" is written more than once (lines ${found.map((h) => h.line).join(", ")})`);
    return found[0];
  };
  const tasks = one(TASKS, 'with "## Done" and "## Open" under it');
  const success = one(SUCCESS, "how we know the goal is met");
  if (tasks && success && success.line < tasks.line) problems.push(`"${TASKS}" must come before "${SUCCESS}"`);

  // Everything between "# Tasks" and the next top heading belongs to it.
  let done, open;
  if (tasks) {
    const start = hs.indexOf(tasks);
    const rest = hs.slice(start + 1);
    const end = rest.findIndex((h) => h.level === 1);
    const under = end === -1 ? rest : rest.slice(0, end);
    for (const h of under.filter((h) => h.level === 2)) {
      if (h.text !== DONE && h.text !== OPEN)
        problems.push(`"${h.text}" (line ${h.line}) sits under "${TASKS}", which holds only "${DONE}" and "${OPEN}"; make it a "###" under one of them, or move it`);
    }
    for (const want of [DONE, OPEN]) {
      const inside = under.filter((h) => h.text === want);
      const anywhere = find(want);
      if (inside.length === 0)
        problems.push(
          anywhere.length
            ? `"${want}" (line ${anywhere[0].line}) must sit under "${TASKS}"`
            : `no "${want}" heading under "${TASKS}": add one`,
        );
      if (inside.length > 1) problems.push(`"${want}" is written more than once under "${TASKS}"`);
      if (want === DONE) done = inside[0];
      else open = inside[0];
    }
    if (done && open && open.line < done.line) problems.push(`"${DONE}" must come before "${OPEN}"`);
  }

  // A section is empty when neither it nor any heading under it has words.
  const empty = (h) => {
    if (!h) return false;
    const i = hs.indexOf(h);
    const below = [];
    for (const next of hs.slice(i + 1)) {
      if (next.level <= h.level) break;
      below.push(next);
    }
    return !h.body && !below.some((b) => b.body);
  };
  for (const h of [done, open, success])
    if (empty(h)) problems.push(`"${h.text}" (line ${h.line}) is empty: write what belongs there, or "Nothing yet."`);
  return problems;
}

/** The index and the goal pages agree both ways. */
export function checkIndex(readme, pages) {
  const linked = new Set([...readme.matchAll(/\]\(([a-z0-9-]+\.md)\)/g)].map((m) => m[1]));
  const problems = [];
  for (const p of pages) if (!linked.has(p)) problems.push(`${p} is a goal page the README never lists: add a row to its table`);
  for (const l of linked) if (!pages.includes(l)) problems.push(`the README links ${l}, which is not there`);
  return problems;
}

function sweep() {
  const root = process.env.HIFTH_GATE_ROOT || fileURLToPath(new URL("..", import.meta.url));
  const dir = join(root, ".claude", "goals");
  const fail = (lines) => {
    console.error(`gate:goals — FAIL\n${lines.map((l) => `  ${l}`).join("\n")}\nThe outline is in scripts/gate-goals.mjs and .claude/goals/README.md.`);
    process.exit(1);
  };
  if (!existsSync(dir)) fail([`no goals folder at ${dir}`]);
  const pages = readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md").sort();
  if (pages.length === 0) fail([`no goal pages in ${dir}: every goal has one`]);
  const readmePath = join(dir, "README.md");
  const problems = existsSync(readmePath)
    ? checkIndex(readFileSync(readmePath, "utf8"), pages).map((p) => `README.md: ${p}`)
    : ["README.md, the index of goals, is missing"];
  for (const p of pages) for (const q of checkOutline(readFileSync(join(dir, p), "utf8"))) problems.push(`${p}: ${q}`);
  if (problems.length) fail(problems);
  console.log(`gate:goals — ok: ${pages.length} goal page${pages.length === 1 ? "" : "s"} in the outline, all listed in the README`);
}

function hook() {
  let input = "";
  try {
    input = readFileSync(0, "utf8");
  } catch {
    // Unreadable input falls through to the JSON check below, which says it could not run.
  }
  let file;
  try {
    file = JSON.parse(input)?.tool_input?.file_path;
  } catch {
    console.error(`goal outline hook could not run: its input was not the JSON a Claude Code hook sends (${input.slice(0, 60)})`);
    process.exit(1);
  }
  if (typeof file !== "string" || !/\/\.claude\/goals\/[^/]+\.md$/.test(file) || basename(file) === "README.md") return;
  if (!existsSync(file)) {
    console.error(`goal outline hook could not run: ${file} is not there to check`);
    process.exit(1);
  }
  const problems = checkOutline(readFileSync(file, "utf8"));
  if (problems.length) {
    console.error(
      `${basename(file)} is out of the goal page outline (# Tasks with ## Done and ## Open, then # Measuring Success):\n` +
        problems.map((p) => `  - ${p}`).join("\n"),
    );
    process.exit(2);
  }
}

// Compare real paths: run through a symlinked folder, the two spellings differ, and a plain
// comparison would skip the check and pass in silence.
if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {
  if (process.argv.includes("--hook")) hook();
  else sweep();
}
