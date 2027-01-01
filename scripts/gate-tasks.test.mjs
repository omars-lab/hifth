/**
 * The open-work page check must refuse a page drawn from the records that is
 * checked in (they clash on every merge, scripts/build-local-pages.mjs), a
 * picture of a decision that is no longer open, and a picture on disk that the
 * picture list does not name. Asked only to list, it prints and never fails
 * (docs/design/robust-validation.md ⑦). The builder itself is tested here too:
 * it draws all three pages, and never leaves an old one behind when it fails.
 *
 * Run with the other script tests: pnpm test:scripts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { makeFixture, dropFixture, runGate, fixtureEnv } from "./gate-fixture.mjs";
import { LOCAL_PAGES } from "./local-pages.mjs";

const DESIGN = "docs/design/page-turning.md";
const RECORD = "docs/decisions/page-bar.md";

const plan = (status) =>
  "# Plan\n\n| Loop | Status | Exit | Record |\n| --- | --- | --- | --- |\n" +
  "| 1 | complete | a page turns | done |\n" +
  `| 2 | ${status} | the bar reads | open |\n\n### Open follow-ups\n\n### Done\n`;

const files = ({ shots } = {}) => ({
  "docs/issues.json": JSON.stringify({
    issues: [{ id: "late-turn", source: { file: DESIGN, item: "②" }, status: "open", severity: "question", owner: "user" }],
  }),
  [DESIGN]:
    "# Page turning\n\n## Open questions, and what would answer each\n\n### ② A turn can feel late · **open**\n\nSometimes.\n",
  "docs/PLAN.md": plan("in flight"),
  "docs/validation/ledger.json": JSON.stringify({
    checks: [{ id: "on-device", title: "Try it on a phone", status: "pending", owner: "user", blocks: [] }],
  }),
  "docs/decisions.json": JSON.stringify({
    decisions: [
      {
        id: "page-bar",
        status: "open",
        question: "How thick should the page bar be?",
        doc: RECORD,
        options: [
          { id: "A", label: "Thick" },
          { id: "B", label: "Thin" },
        ],
      },
      { id: "colours", status: "decided", date: "2026-09-01" },
    ],
  }),
  [RECORD]: "# Page bar\n\n**Recommendation:** B. Keep the bar thin.\n",
  ...(shots ? { "docs/waiting-on-you/shots.json": JSON.stringify(shots) } : {}),
});

const git = (root, ...args) => {
  const r = spawnSync("git", ["-C", root, ...args], { encoding: "utf8", env: fixtureEnv() });
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
};

const build = (root, ...args) => {
  const r = spawnSync(process.execPath, [new URL("./build-local-pages.mjs", import.meta.url).pathname, ...args], {
    encoding: "utf8",
    env: { ...fixtureEnv(), HIFTH_GATE_ROOT: root },
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};

/** The pages built, and everything but them known to git, as on a real machine. */
function stamp(root) {
  const r = build(root);
  assert.equal(r.status, 0, r.out);
  git(root, "init", "-q");
  writeFileSync(join(root, ".gitignore"), `${LOCAL_PAGES.join("\n")}\n`);
  git(root, "add", ".");
}

function withTree(tree, fn, { after } = {}) {
  const root = makeFixture(tree);
  try {
    stamp(root);
    if (after) after(root);
    return fn(root);
  } finally {
    dropFixture(root);
  }
}

function refuses(tree, pattern, opts) {
  withTree(
    tree,
    (root) => {
      const r = runGate("tasks", root);
      assert.equal(r.status, 1, r.out);
      assert.match(r.out, /gate:tasks — FAIL/);
      assert.match(r.out, pattern);
    },
    opts,
  );
}

const SUMMARY =
  /1 decision\(s\) open, 1 check\(s\) only a person can run, 1 other item\(s\) yours, 0 for whoever picks them up, 1 loop\(s\) unfinished/;

test("gate:tasks passes when the drawn pages are built here and not checked in", () => {
  withTree(files(), (root) => {
    const r = runGate("tasks", root);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /gate:tasks — OK/);
    assert.match(r.out, SUMMARY);
  });
});

for (const page of LOCAL_PAGES) {
  test(`gate:tasks refuses ${page} checked in, and says how to take it out`, () => {
    refuses(files(), new RegExp(`git rm --cached ${page}`), { after: (root) => git(root, "add", "-f", page) });
  });
}

test("the builder draws all three pages from the records as they stand", () => {
  withTree(files(), (root) => {
    writeFileSync(join(root, "docs/PLAN.md"), plan("gated on a phone"));
    assert.equal(build(root).status, 0);
    for (const page of LOCAL_PAGES) assert.ok(existsSync(join(root, page)), page);
    assert.match(readFileSync(join(root, "docs/backlog.md"), "utf8"), /gated on a phone/);
  });
});

test("a record that cannot be read leaves no old page behind, and the message names the fix", () => {
  withTree(files(), (root) => {
    writeFileSync(join(root, "docs/issues.json"), "<<<<<<< ours");
    const r = build(root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /make local-pages/);
    for (const page of LOCAL_PAGES) assert.ok(!existsSync(join(root, page)), `${page} is left from before`);
    // At session start the same fault is said, and the session still starts.
    const s = build(root, "--session-start");
    assert.equal(s.status, 0, s.out);
    assert.match(s.out, /make local-pages/);
  });
});

test("gate:tasks refuses a picture of a decision that is no longer open", () => {
  const shots = { colours: { shots: [{ file: "colours-1.png", caption: "The old colours" }] } };
  refuses(files({ shots }), /colours — pictured, but no longer an open decision/);
});

test("gate:tasks refuses a picture on disk that the list does not name", () => {
  const shots = { "page-bar": { shots: [{ file: "page-bar-1.png", caption: "Thick and thin" }] } };
  const tree = { ...files({ shots }), "docs/waiting-on-you/page-bar-1.png": "", "docs/waiting-on-you/stray.png": "" };
  refuses(tree, /stray\.png — on disk, but not in the picture list/);
});

test("gate:tasks only lists, and never fails, when asked to list", () => {
  withTree(
    files(),
    (root) => {
      const r = spawnSync(process.execPath, [new URL("./gate-tasks.mjs", import.meta.url).pathname, "--list"], {
        encoding: "utf8",
        env: { ...fixtureEnv(), HIFTH_GATE_ROOT: root },
      });
      assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
      assert.match(r.stdout, SUMMARY);
    },
    { after: (root) => git(root, "add", "-f", "docs/backlog.md") },
  );
});

// The made-up registers above must stay readable to the renderers; if a field
// they need is renamed, this is the test that says so, not a confusing hash.
test("gate:tasks fixture builds a backlog page that names the open item", () => {
  withTree(files(), (root) => {
    assert.match(readFileSync(join(root, "docs/backlog.md"), "utf8"), /late-turn|A turn can feel late/);
  });
});
