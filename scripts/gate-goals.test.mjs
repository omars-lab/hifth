// The goal pages in .claude/goals/ all follow one outline, so a session can find
// what is done, what is open and how we know the goal is met in the same place on
// every page. These tests hold the check to that outline, and the hook mode to
// saying something different for each way it is reached.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkIndex, checkOutline } from "./gate-goals.mjs";

const script = fileURLToPath(new URL("./gate-goals.mjs", import.meta.url));

const GOOD = `# Goal: Finish the made-up thing

Why it matters, in a line.

### Are we on it?

Partly.

# Tasks

## Done

- the first step.

## Open

### What comes next

1. the next step.

# Blockers

## Addressed

- None yet.

## Open

- a made-up answer we are waiting on.

# Measuring Success

### How we measure progress

A table.
`;

test("a page in the outline passes", () => {
  assert.deepEqual(checkOutline(GOOD), []);
});

test("a page with no Blockers section is refused, showing the outline it wants", () => {
  const page = GOOD.replace(/# Blockers[\s\S]*?(?=# Measuring Success)/, "");
  const problems = checkOutline(page);
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /# Blockers/);
  assert.match(problems[0], /Found:/);
});

test("a page with no Tasks or no Measuring Success is refused", () => {
  assert.equal(checkOutline(GOOD.replace("# Tasks\n", "")).length, 1);
  assert.equal(checkOutline(GOOD.replace("# Measuring Success", "# Numbers")).length, 1);
});

test("any other # or ## heading is refused, but ### and deeper are free", () => {
  assert.equal(checkOutline(GOOD.replace("### Are we on it?", "## Are we on it?")).length, 1);
  assert.equal(checkOutline(GOOD + "\n# How we work on it\n\nwords\n").length, 1);
  assert.deepEqual(checkOutline(GOOD + "\n#### A deep note\n\nwords\n"), []);
});

test("the sections must come in order", () => {
  const swapped = GOOD.replace("## Done\n\n- the first step.\n\n## Open\n\n### What comes next\n\n1. the next step.", "## Open\n\n1. the next step.\n\n## Done\n\n- the first step.");
  assert.equal(checkOutline(swapped).length, 1);
});

test("the title must start with Goal:", () => {
  const problems = checkOutline(GOOD.replace("# Goal: Finish the made-up thing", "# Is the made-up thing finished?"));
  assert.ok(problems.some((p) => p.includes("Goal: <the goal>")), problems.join("\n"));
  assert.ok(checkOutline(GOOD.replace("# Goal: Finish the made-up thing", "# Goal: ")).length > 0);
});

test("an empty section is refused, but Tasks and Blockers need no words of their own", () => {
  const problems = checkOutline(GOOD.replace("- None yet.\n", ""));
  assert.ok(problems.some((p) => p.includes('"## Addressed"') && p.includes("empty")), problems.join("\n"));
  assert.deepEqual(checkOutline(GOOD), []);
});

test("words under a ### heading count for the ## section above it", () => {
  assert.deepEqual(checkOutline(GOOD), []); // "## Open" under Tasks has only a ### and its list
});

test("a heading inside a code block does not count", () => {
  const page = GOOD.replace("# Tasks\n", "```\n# Tasks\n```\n");
  assert.equal(checkOutline(page).length, 1);
  assert.deepEqual(checkOutline(GOOD + "\n```\n# Not a heading\n```\n"), []);
});

test("words before the first heading are refused", () => {
  assert.ok(checkOutline("Some words.\n" + GOOD).some((p) => p.includes("before the first heading")));
});

test("the index and the goal files agree both ways", () => {
  const readme = "| [A](a.md) | current |\n| [Gone](gone.md) | done |\n";
  const problems = checkIndex(readme, ["a.md", "b.md"]);
  assert.ok(problems.some((p) => p.includes("b.md") && p.includes("README")), problems.join("\n"));
  assert.ok(problems.some((p) => p.includes("gone.md")), problems.join("\n"));
  assert.deepEqual(checkIndex(readme, ["a.md", "gone.md"]), []);
});

function tree(pages) {
  const root = mkdtempSync(join(tmpdir(), "gate-goals-"));
  mkdirSync(join(root, ".claude/goals"), { recursive: true });
  for (const [name, text] of Object.entries(pages)) writeFileSync(join(root, ".claude/goals", name), text);
  return root;
}

function run(args, { root, input } = {}) {
  return spawnSync("node", [script, ...args], {
    encoding: "utf8",
    input,
    env: { ...process.env, HIFTH_GATE_ROOT: root ?? "" },
  });
}

test("the sweep passes a tree in the outline and fails one out of it", () => {
  const ok = tree({ "README.md": "| [G](g.md) |\n", "g.md": GOOD });
  const pass = run([], { root: ok });
  assert.equal(pass.status, 0, pass.stderr);
  assert.match(pass.stdout, /1 goal page/);
  const bad = tree({ "README.md": "| [G](g.md) |\n", "g.md": GOOD.replace("# Tasks\n", "") });
  const fail = run([], { root: bad });
  assert.equal(fail.status, 1);
  assert.match(fail.stderr, /g\.md/);
});

test("the sweep fails loudly when there are no goal pages at all", () => {
  const empty = tree({ "README.md": "nothing\n" });
  const r = run([], { root: empty });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no goal pages/);
});

test("the hook: a goal page out of the outline is sent back, with exit 2", () => {
  const root = tree({ "README.md": "| [G](g.md) |\n", "g.md": GOOD.replace("## Addressed\n", "") });
  const file = join(root, ".claude/goals/g.md");
  const r = run(["--hook"], { input: JSON.stringify({ tool_input: { file_path: file } }) });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /# Addressed/);
});

test("the hook: a goal page in the outline passes quietly", () => {
  const root = tree({ "README.md": "| [G](g.md) |\n", "g.md": GOOD });
  const file = join(root, ".claude/goals/g.md");
  const r = run(["--hook"], { input: JSON.stringify({ tool_input: { file_path: file } }) });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stderr, "");
});

test("the hook: a file that is not a goal page is left alone", () => {
  const r = run(["--hook"], { input: JSON.stringify({ tool_input: { file_path: "/x/docs/backlog.md" } }) });
  assert.equal(r.status, 0);
  assert.equal(r.stdout + r.stderr, "");
  const readme = run(["--hook"], { input: JSON.stringify({ tool_input: { file_path: "/x/.claude/goals/README.md" } }) });
  assert.equal(readme.stdout + readme.stderr, "");
});

test("the hook: input it cannot read says it could not run", () => {
  const r = run(["--hook"], { input: "not json" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /could not run/);
});

test("the hook: a goal page that is not there says so", () => {
  const r = run(["--hook"], { input: JSON.stringify({ tool_input: { file_path: "/nowhere/.claude/goals/g.md" } }) });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /could not run/);
  assert.match(r.stderr, /g\.md/);
});

test("run through a symlinked folder, the check still runs instead of passing in silence", () => {
  const link = join(mkdtempSync(join(tmpdir(), "gate-goals-link-")), "scripts");
  symlinkSync(dirname(script), link);
  const bad = tree({ "README.md": "| [G](g.md) |\n", "g.md": GOOD.replace("# Tasks\n", "") });
  const r = spawnSync("node", [join(link, "gate-goals.mjs")], {
    encoding: "utf8",
    env: { ...process.env, HIFTH_GATE_ROOT: bad },
  });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /FAIL/);
});
