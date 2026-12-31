/**
 * The revision-record check must refuse a module outside its allow-list that
 * imports the record, refuse a way off the device inside the record's own
 * modules, and pass a tree where only the allowed modules touch it. The check
 * reads this file too, so the offending import is assembled at run time rather
 * than written out (docs/design/robust-validation.md ⑦).
 *
 * Run with the other script tests: pnpm test:scripts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { makeFixture, dropFixture, runGate } from "./gate-fixture.mjs";

const RECORD = "packages/core/src/revision.ts";
const STORE = "apps/web/src/revision-store.ts";
const importStore = "import { x } " + "from " + '"../revision-store";';
const importBarrel = "import { rollUp } " + "from " + '"@hifth/core";';
const DAYS = "packages/core/src/revision-days.ts";
const importDays = "import { daysOf, type DayCount } " + "from " + '"@hifth/core";';
const JUMPS = "packages/core/src/confusions.ts";
const JUMP_STORE = "apps/web/src/bookmark-store.ts";
const importJumps = "import {\n  markConfusion,\n} " + "from " + '"@hifth/core";';
const USAGE = "apps/web/src/usage.ts";
const USAGE_STORE = "apps/web/src/usage-store.ts";
const importUsage = "import { countUse } " + "from " + '"./usage-store";';
// The page's questions to the app: the one way the account section sends
// anything, and the app, not the page, is what talks to hifth.app.
const BRIDGE = "apps/web/src/native-bridge.ts";
const ACCOUNT = "apps/web/src/account.ts";
const ACCOUNT_PANEL = "apps/web/src/components/Account.tsx";
const COPY = "apps/web/src/marks-copy.ts";
const MERGE = "packages/core/src/marks-copy.ts";
const importAsk = (from) => "import { ask" + "App } " + "from " + `"${from}";\n`;

/** The record, its store, and every module the check already permits. */
const clean = {
  [RECORD]: "export function rollUp() { return 1; }",
  [STORE]: "import { rollUp } " + "from " + '"@hifth/core/src/revision.js";\nexport const s = rollUp();',
  "apps/web/src/App.tsx": importBarrel,
  "apps/web/src/components/RevisionMap.tsx": importBarrel,
  "apps/web/src/components/RevisionDays.tsx": importDays,
  "apps/web/src/day-rings.ts": importDays,
  "apps/web/src/use-work.ts": "import { x } " + "from " + '"./revision-store";',
  [DAYS]: "import { dayOf } " + "from " + '"./revision.js";\nexport function daysOf() { return [dayOf]; }',
  "packages/core/src/index.ts": "export * " + "from " + '"./revision.js";',
  "scripts/build-thing.mjs": "export const nothing = 0;",
  [JUMPS]: "export function markConfusion() { return []; }",
  [JUMP_STORE]: importJumps,
  "apps/web/src/useBookmarks.ts": "import { x } " + "from " + '"./bookmark-store";',
  "packages/core/src/bookmarks.ts": "import { isConfusion } " + "from " + '"./confusions.js";',
  [USAGE]: "export function rollUpUse() { return []; }",
  [USAGE_STORE]: "import { rollUpUse } " + "from " + '"./usage.js";',
  "apps/web/src/use-count.ts": importUsage,
  "apps/web/src/components/UsageReadout.tsx": importUsage,
  [BRIDGE]: "export function ask" + "App() {}",
  [ACCOUNT]: importAsk("./native-bridge") + "export const signIn = () => ask" + 'App("sign-in", { text: "x" });',
  [ACCOUNT_PANEL]: importAsk("../native-bridge"),
  [COPY]: importAsk("./ask-app") + "export const keep = () => ask" + 'App("marks-keep", { text: "{}" });',
  [MERGE]: "import { mergeConfusions } " + "from " + '"./confusions.js";',
  "packages/core/src/teacher-copy.ts": "import type { Confusion } " + "from " + '"./confusions.js";',
};

function withFixture(files, fn) {
  const root = makeFixture(files);
  try {
    return fn(root);
  } finally {
    dropFixture(root);
  }
}

test("gate:revision-privacy passes when only the allowed modules reach the record", () => {
  withFixture(clean, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /OK \(7 record modules/);
  });
});

test("gate:revision-privacy refuses a new importer of the record", () => {
  withFixture({ ...clean, "apps/web/src/components/ShareSheet.tsx": importStore }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /ShareSheet\.tsx imports the revision record/);
  });
});

test("gate:revision-privacy refuses a module that reaches the record through the barrel", () => {
  withFixture({ ...clean, "apps/web/src/analytics.ts": importBarrel }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /analytics\.ts imports the revision record/);
  });
});

test("gate:revision-privacy refuses a way off the device inside the record's own module", () => {
  const hatch = "fet" + "ch(";
  withFixture({ ...clean, [RECORD]: `export function rollUp() { ${hatch}"/x"); return 1; }` }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /revision\.ts contains `fetch\(`/);
  });
});

test("gate:revision-privacy refuses a new reader of the day-by-day count", () => {
  withFixture({ ...clean, "apps/web/src/components/ShareDays.tsx": importDays }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /ShareDays\.tsx imports the revision record/);
  });
});

test("gate:revision-privacy refuses a way off the device inside the day-by-day count", () => {
  withFixture({ ...clean, [DAYS]: clean[DAYS] + "\nfetch" + '("/days");' }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /revision-days\.ts contains/);
  });
});

test("gate:revision-privacy lets a test file see the record", () => {
  withFixture({ ...clean, "apps/web/src/revision-store.test.ts": importStore }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 0, r.out);
  });
});

test("gate:revision-privacy refuses an allow-list that names a file which is gone", () => {
  const { "apps/web/src/components/RevisionMap.tsx": _gone, ...without } = clean;
  withFixture(without, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /RevisionMap\.tsx, which no longer exists/);
  });
});

test("gate:revision-privacy refuses a new importer of the confusion-jump record", () => {
  withFixture({ ...clean, "apps/web/src/components/ShareSheet.tsx": importJumps }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /ShareSheet\.tsx imports the confusion-jump record/);
  });
});

test("gate:revision-privacy refuses a way off the device inside the jump store", () => {
  const hatch = "navigator.send" + "Beacon(";
  withFixture({ ...clean, [JUMP_STORE]: `${importJumps}\n${hatch}"/x");` }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /bookmark-store\.ts contains `sendBeacon`/);
  });
});

test("gate:revision-privacy refuses a new importer of the usage counts", () => {
  withFixture({ ...clean, "apps/web/src/components/ShareSheet.tsx": importUsage }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /ShareSheet\.tsx imports the usage counts/);
  });
});

test("gate:revision-privacy refuses a way off the device inside the usage store", () => {
  const hatch = "fet" + "ch(";
  withFixture({ ...clean, [USAGE_STORE]: `export function countUse() { ${hatch}"/x"); }` }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /usage-store\.ts contains `fetch\(`/);
  });
});

// The record leaves the device one way the reader chooses: the carry to
// hifth.app, sent only when they tick the box that names it. The app hands the
// record's reader to that card and to nothing else.
const readerImport = "import { readRecord, recordLook } " + "from " + '"./revision-store";\n';
const toCard = "<MovedSheet readRecord={readRecord} />";

test("gate:revision-privacy passes when the app hands the record only to the carry card", () => {
  withFixture({ ...clean, "apps/web/src/App.tsx": readerImport + toCard }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 0, r.out);
  });
});

test("gate:revision-privacy refuses the app handing the record anywhere else", () => {
  withFixture({ ...clean, "apps/web/src/App.tsx": readerImport + toCard + "\n<ShareSheet read={readRecord} />" }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /App\.tsx uses readRecord outside the carry card/);
  });
});

test("gate:revision-privacy refuses a new file asking the app a question", () => {
  withFixture({ ...clean, "apps/web/src/components/ShareSheet.tsx": importAsk("../native-bridge") }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /ShareSheet\.tsx asks the app a question/);
  });
});

// The question helper moved to its own small file so the start of the app does
// not load it. A file asking through that one is asking all the same.
test("gate:revision-privacy refuses a new file asking the app through the question file", () => {
  withFixture({ ...clean, "apps/web/src/components/ShareSheet.tsx": importAsk("../ask-app") }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /ShareSheet\.tsx asks the app a question/);
  });
});

// The copy of the reader's marks hands the app the marks file itself; only the
// copy's own file may, never the section that draws its button.
test("gate:revision-privacy lets the copy's file hand the app the marks file", () => {
  withFixture(clean, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 0, r.out);
  });
});

test("gate:revision-privacy refuses a way off the device inside the copy's file", () => {
  withFixture({ ...clean, [COPY]: clean[COPY] + "\nfet" + 'ch("https://hifth.app/api/marks");' }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /marks-copy\.ts contains `fetch\(`/);
  });
});

test("gate:revision-privacy lets a test file ask the app", () => {
  withFixture({ ...clean, "apps/web/src/share.test.ts": importAsk("./native-bridge") }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 0, r.out);
  });
});

test("gate:revision-privacy refuses a way off the device inside the account section", () => {
  const hatch = "fet" + "ch(";
  withFixture({ ...clean, [ACCOUNT_PANEL]: clean[ACCOUNT_PANEL] + `${hatch}"https://hifth.app/api/sign-in");` }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /Account\.tsx contains `fetch\(`/);
  });
});

test("gate:revision-privacy refuses the account section reaching a record", () => {
  withFixture({ ...clean, [ACCOUNT]: clean[ACCOUNT] + "\n" + importStore }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /account\.ts imports the revision record/);
  });
});

test("gate:revision-privacy refuses the account section handing the app words of its own", () => {
  withFixture({ ...clean, [ACCOUNT_PANEL]: clean[ACCOUNT_PANEL] + "ask" + 'App("sign-in", { text: "x" });' }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /Account\.tsx hands the app words with a question/);
  });
});

test("gate:revision-privacy refuses a list of askers that names a file which is gone", () => {
  const { [ACCOUNT_PANEL]: _gone, ...without } = clean;
  withFixture(without, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /Account\.tsx, which no longer exists/);
  });
});

test("gate:revision-privacy refuses the record's reader under another name", () => {
  const renamed = "import { readRecord as everything } " + "from " + '"./revision-store";\n';
  withFixture({ ...clean, "apps/web/src/App.tsx": renamed + "<ShareSheet read={everything} />" }, (root) => {
    const r = runGate("revision-privacy", root);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /App\.tsx uses readRecord outside the carry card/);
  });
});

test("gate:revision-privacy refuses anything but the Send button's own file reaching the teachers' site", () => {
  for (const way of ["./teachers/teach-site", "@hifth/core/teacher-copy", "./teachers/questions"]) {
    const reach = "import { share } " + "from " + `"${way}";\n`;
    withFixture({ ...clean, "apps/web/src/auto-send.ts": reach }, (root) => {
      const r = runGate("revision-privacy", root);
      assert.equal(r.status, 1, r.out);
      assert.match(r.out, /auto-send\.ts imports (teach|questions)/);
    });
    withFixture({ ...clean, "apps/web/src/teachers/MyTeachers.tsx": reach }, (root) => assert.equal(runGate("revision-privacy", root).status, 0));
  }
});
