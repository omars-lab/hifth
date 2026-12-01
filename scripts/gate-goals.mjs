#!/usr/bin/env node
/**
 * Gate: every goal page in .claude/goals/ follows one outline.
 *
 * The owner asked (2026-11-28) for each goal to have its own page, each page laid
 * out the same way, and a check that holds them to it. On 2026-11-29 the owner chose
 * the outline of the task-management plugin's track-goals skill, the same in every
 * repo, so this check refuses exactly what that skill's check refuses:
 *
 *   # Goal: <the goal in plain words>      first line; a line or two on why under it
 *   # Tasks
 *   ## Done
 *   ## Open
 *   # Blockers
 *   ## Addressed
 *   ## Open
 *   # Measuring Success
 *
 * Those # and ## headings, in that order, and no others; ### and deeper are free.
 * Every one has words under it ("- None yet." counts), except Tasks and Blockers,
 * whose ## sections carry them. Headings inside code blocks do not count. One rule
 * is this repo's own: README.md is the index, not a goal; every goal page must be
 * linked from it, and every page it links must be there.
 *
 * It is written in JavaScript, not the plugin's Python, so the commit check runs it
 * on any copy of the repo, with or without the plugin installed. Change the outline
 * in the plugin first, then here.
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

// [level, title] in order; the goal's own title is checked by its "Goal: " start.
const OUTLINE = [
  [1, null],
  [1, "Tasks"],
  [2, "Done"],
  [2, "Open"],
  [1, "Blockers"],
  [2, "Addressed"],
  [2, "Open"],
  [1, "Measuring Success"],
];
// A # heading whose ## sections carry the words needs none of its own.
const PARENTS = new Set(["Tasks", "Blockers"]);
export const WANT = OUTLINE.map(([lvl, t]) => `${"#".repeat(lvl)} ${t ?? "Goal: <the goal>"}`).join("\n");

/** What is wrong with one goal page's outline; an empty list when nothing is. */
export function checkOutline(text) {
  const found = []; // { level, title, line, words }
  let fenced = false;
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) fenced = !fenced;
    const m = fenced ? null : line.match(/^(#{1,2}) (.+?)\s*$/);
    if (m) found.push({ level: m[1].length, title: m[2], line: i + 1, words: 0 });
    else if (found.length && line.trim()) found[found.length - 1].words++;
    else if (!found.length && line.trim())
      return [`line ${i + 1}: words before the first heading; the page starts with "# Goal: …"`];
  }
  const fits =
    found.length === OUTLINE.length &&
    found.every((h, i) => h.level === OUTLINE[i][0] && (OUTLINE[i][1] === null || h.title === OUTLINE[i][1]));
  if (!fits) {
    const seen = found.map((h) => `  line ${h.line}: ${"#".repeat(h.level)} ${h.title}`).join("\n") || "  (none)";
    return [
      `the # and ## headings do not match the goal outline (### and deeper are free).\nExpected, in this order:\n${WANT}\nFound:\n${seen}`,
    ];
  }
  const problems = [];
  const title = found[0].title;
  if (!title.startsWith("Goal: ") || title.length <= "Goal: ".length)
    problems.push(`line ${found[0].line}: the title is "# Goal: <the goal>", not "# ${title}"`);
  for (const h of found)
    if (h.words === 0 && !PARENTS.has(h.title))
      problems.push(`line ${h.line}: "${"#".repeat(h.level)} ${h.title}" is empty; write "- None yet." if there is nothing`);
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
      `${basename(file)} is out of the goal page outline (the task-management plugin's track-goals outline):\n` +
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
