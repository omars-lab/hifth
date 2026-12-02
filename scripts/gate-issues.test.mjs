/**
 * The open-work index check must pass an index that names every item its
 * registers hold, with the same status each register gives it. It must refuse
 * an entry pointing at a row that is gone, an entry whose status disagrees with
 * the register, a register item nobody indexed (in a design page, the plan, or
 * the by-hand checks list), "fixed" with no test named or a test that is not
 * there, a blocker that matches nothing, an item still waiting on a decision
 * already made, and an index page built from an older index
 * (docs/design/robust-validation.md ⑦).
 *
 * Run with the other script tests: pnpm test:scripts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { makeFixture, dropFixture, runGate, fixtureEnv } from "./gate-fixture.mjs";

const DESIGN = "docs/design/page-turning.md";
const HEADING = "## Open questions, and what would answer each";
const TEST = "apps/web/e2e/fade-in.spec.ts";

const register = (rows) =>
  `# Page turning\n\nSome design.\n\n${HEADING}\n\n${rows.join("\n\n")}\n\n## Alternatives rejected\n\n### ③ An idea we dropped · **open**\n`;

const designRows = ["### ① The page fade-in never runs · **fixed**", "### ② A turn can feel late · **open**"];

const entries = () => [
  {
    id: "fade-in",
    source: { file: DESIGN, item: "①" },
    status: "fixed",
    severity: "defect",
    owner: "agent",
    closedBy: TEST,
  },
  { id: "late-turn", source: { file: DESIGN, item: "②" }, status: "open", severity: "question", owner: "user" },
  {
    id: "plan-licence",
    source: { file: "docs/PLAN.md", item: "1" },
    status: "blocked",
    severity: "risk",
    owner: "user",
    blockedBy: ["a hafiz", "on-device"],
  },
  { id: "on-device", source: { ledger: "on-device" }, severity: "risk", owner: "user", blockedBy: ["page-bar"] },
];

const files = (issues, { rows = designRows, plan = ["1. **Read the licence** before holding anything."] } = {}) => ({
  "docs/issues.json": JSON.stringify({ issues }, null, 2),
  [DESIGN]: register(rows),
  "docs/PLAN.md": `# Plan\n\n### Open follow-ups\n\n${plan.join("\n")}\n\n### Done\n`,
  "docs/validation/ledger.json": JSON.stringify({
    checks: [{ id: "on-device", title: "Try it on a phone", status: "pending", blocks: ["loop-7"] }],
  }),
  "docs/decisions.json": JSON.stringify({
    decisions: [
      { id: "page-bar", status: "open" },
      { id: "colours", status: "decided", date: "2026-09-01" },
    ],
  }),
  [TEST]: "test('fade-in runs', () => {});\n",
});

/** Run the real renderer so the index page is stamped from what the fixture holds. */
function stamp(root) {
  const r = spawnSync(process.execPath, [new URL("./build-issues-doc.mjs", import.meta.url).pathname], {
    encoding: "utf8",
    env: { ...fixtureEnv(), HIFTH_GATE_ROOT: root },
  });
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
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
      const r = runGate("issues", root);
      assert.equal(r.status, 1, r.out);
      assert.match(r.out, /gate:issues — FAIL/);
      assert.match(r.out, pattern);
    },
    opts,
  );
}

const patched = (id, patch) => entries().map((i) => (i.id === id ? { ...i, ...patch } : i));

test("gate:issues passes an index that accounts for every register item", () => {
  withTree(files(entries()), (root) => {
    const r = runGate("issues", root);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /OK \(4 indexed across 4 registers, 3 open, every register item accounted for\)/);
  });
});

test("gate:issues refuses an entry pointing at a row that is gone", () => {
  refuses(files(patched("late-turn", { source: { file: DESIGN, item: "④" } })), /late-turn: .*page-turning\.md has no ④ row/);
});

test("gate:issues, for an entry that names no item, says to name one rather than \"no undefined row\"", () => {
  refuses(files(patched("late-turn", { source: { file: DESIGN } })), /late-turn: its source names no item\. Add "item"/);
});

test("gate:issues refuses an entry whose status disagrees with the register", () => {
  refuses(files(patched("late-turn", { status: "confirmed" })), /late-turn: this file says "confirmed", .*says "open"/);
});

test("gate:issues refuses a register item nobody indexed", () => {
  const rows = [...designRows, "### ③ Nobody wrote this down · **suspected**"];
  refuses(files(entries(), { rows }), /page-turning\.md:\d+ — ③ “Nobody wrote this down” \(suspected\) is not in docs\/issues\.json/);
});

test("gate:issues refuses a plan follow-up nobody indexed", () => {
  const plan = ["1. **Read the licence** first.", "2. **Measure the turn** on a phone."];
  refuses(files(entries(), { plan }), /follow-up 2 “Measure the turn” is not in docs\/issues\.json/);
});

test("gate:issues refuses a by-hand check nobody indexed", () => {
  const issues = entries().filter((i) => i.id !== "on-device");
  const tree = files(issues.map((i) => (i.id === "plan-licence" ? { ...i, blockedBy: ["a hafiz"] } : i)));
  refuses(tree, /ledger check "on-device" is not in docs\/issues\.json/);
});

test("gate:issues refuses a by-hand check entry that keeps its own status", () => {
  refuses(files(patched("on-device", { status: "open" })), /on-device: a ledger-backed entry must not carry its own status/);
});

test("gate:issues refuses \"fixed\" with no test named", () => {
  refuses(files(patched("fade-in", { closedBy: null })), /fade-in: "fixed" with no closedBy/);
});

test("gate:issues refuses \"fixed\" naming a test that is not there", () => {
  refuses(files(patched("fade-in", { closedBy: "apps/web/e2e/gone.spec.ts" })), /closedBy names apps\/web\/e2e\/gone\.spec\.ts, which does not exist/);
});

test("gate:issues refuses a blocker that matches nothing", () => {
  refuses(files(patched("late-turn", { blockedBy: ["loop-99"] })), /late-turn: blockedBy "loop-99" matches no issue, ledger check or milestone/);
});

test("gate:issues refuses an item still waiting on a decision already made", () => {
  refuses(files(patched("late-turn", { blockedBy: ["colours"] })), /late-turn: still open, waiting on the decision "colours", which was decided on 2026-09-01/);
});

test("gate:issues refuses an index page built from an older index", () => {
  const edit = (root) => {
    const path = join(root, "docs/issues.json");
    const reg = JSON.parse(readFileSync(path, "utf8"));
    reg.issues[1].severity = "risk";
    writeFileSync(path, JSON.stringify(reg));
  };
  refuses(files(entries()), /docs\/issues\.md was built from [0-9a-f]+, the source is now [0-9a-f]+/, { after: edit });
});

// A row may say which use case and which feature it is for. Both are optional;
// when given, each must be a name the other two lists really have.
const LISTS = {
  "docs/use-cases.json": JSON.stringify({ useCases: [{ id: "turn-a-page" }] }),
  "docs/map.json": JSON.stringify({ features: [{ id: "page-turning" }] }),
};

test("gate:issues passes a row naming a use case and a feature that exist", () => {
  const tree = { ...files(patched("late-turn", { useCase: "turn-a-page", feature: "page-turning" })), ...LISTS };
  withTree(tree, (root) => {
    const r = runGate("issues", root);
    assert.equal(r.status, 0, r.out);
  });
});

test("gate:issues refuses a row naming a use case that does not exist", () => {
  const tree = { ...files(patched("late-turn", { useCase: "turn-a-leaf" })), ...LISTS };
  refuses(tree, /late-turn: useCase "turn-a-leaf" is not a use case in docs\/use-cases\.json/);
});

test("gate:issues refuses a row naming a feature that does not exist", () => {
  const tree = { ...files(patched("late-turn", { feature: "page-flipping" })), ...LISTS };
  refuses(tree, /late-turn: feature "page-flipping" is not a feature in docs\/map\.json/);
});

const listPitch = (root) => {
  const r = spawnSync(process.execPath, [new URL("gate-issues.mjs", import.meta.url).pathname, "--list", "--pitch"], {
    encoding: "utf8",
    env: { ...fixtureEnv(), HIFTH_GATE_ROOT: root },
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};

test("make issues PITCH=1 lists only the open items on the demo path, and counts them", () => {
  withTree(files(patched("late-turn", { pitch: true }).map((i) => (i.id === "fade-in" ? { ...i, pitch: true } : i))), (root) => {
    const r = listPitch(root);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /On the pitch path — 1 still open/);
    assert.match(r.out, /late-turn/);
    assert.doesNotMatch(r.out, /fade-in|plan-licence|on-device/);
  });
});

test("gate:issues refuses a pitch tag that is anything but true", () => {
  refuses(files(patched("late-turn", { pitch: "yes" })), /late-turn: "pitch" is true or left out, not "yes"/);
});

// The App Store launch has its own tag, counted the same way (.claude/goals/app-store-launch.md).
const listLaunch = (root) => {
  const r = spawnSync(process.execPath, [new URL("gate-issues.mjs", import.meta.url).pathname, "--list", "--launch"], {
    encoding: "utf8",
    env: { ...fixtureEnv(), HIFTH_GATE_ROOT: root },
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};

test("make issues LAUNCH=1 lists only the open items standing between us and the App Store, and counts them", () => {
  withTree(files(patched("late-turn", { launch: true }).map((i) => (i.id === "fade-in" ? { ...i, launch: true } : i))), (root) => {
    const r = listLaunch(root);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /Before the App Store — 1 still open/);
    assert.match(r.out, /late-turn/);
    assert.doesNotMatch(r.out, /fade-in|plan-licence|on-device/);
  });
});

test("gate:issues refuses a launch tag that is anything but true", () => {
  refuses(files(patched("late-turn", { launch: "yes" })), /late-turn: "launch" is true or left out, not "yes"/);
});

// The hifth.app front page is the third goal, with its own tag (.claude/goals/hifth-app.md).
// Added 2026-12-02: its open rows could not be listed by a command the way the other two could.
const listSite = (root) => {
  const r = spawnSync(process.execPath, [new URL("gate-issues.mjs", import.meta.url).pathname, "--list", "--site"], {
    encoding: "utf8",
    env: { ...fixtureEnv(), HIFTH_GATE_ROOT: root },
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};

test("make issues SITE=1 lists only the open items for the hifth.app front page, and counts them", () => {
  withTree(files(patched("late-turn", { site: true }).map((i) => (i.id === "fade-in" ? { ...i, site: true } : i))), (root) => {
    const r = listSite(root);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /For hifth\.app — 1 still open/);
    assert.match(r.out, /late-turn/);
    assert.doesNotMatch(r.out, /fade-in|plan-licence|on-device/);
  });
});

test("gate:issues refuses a site tag that is anything but true", () => {
  refuses(files(patched("late-turn", { site: "yes" })), /late-turn: "site" is true or left out, not "yes"/);
});

test("make issues NOGOAL=1 lists the open items that name none of the three goals", () => {
  withTree(files(patched("late-turn", { site: true })), (root) => {
    const r = spawnSync(process.execPath, [new URL("gate-issues.mjs", import.meta.url).pathname, "--list", "--no-goal"], {
      encoding: "utf8",
      env: { ...fixtureEnv(), HIFTH_GATE_ROOT: root },
    });
    const out = `${r.stdout}${r.stderr}`;
    assert.equal(r.status, 0, out);
    assert.match(out, /Naming no goal — \d+ still open/);
    assert.doesNotMatch(out, /late-turn/);
  });
});
