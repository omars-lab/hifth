import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { secondTries, repeats } from "./second-tries.mjs";

const script = fileURLToPath(new URL("./second-tries.mjs", import.meta.url));

/** A made-up Playwright results file: one file, one group, three tests. */
function results({ flaky = true, error = null } = {}) {
  return {
    stats: { expected: 2, unexpected: 0, flaky: flaky ? 1 : 0, skipped: 0 },
    suites: [
      {
        title: "made-up.spec.ts",
        file: "made-up.spec.ts",
        specs: [
          {
            title: "opens the page",
            file: "made-up.spec.ts",
            line: 4,
            tests: [{ projectName: "desktop", status: "expected", results: [{ retry: 0, status: "passed" }] }],
          },
        ],
        suites: [
          {
            title: "the tools bar",
            file: "made-up.spec.ts",
            specs: [
              {
                title: "a pen picked twice stays picked",
                file: "made-up.spec.ts",
                line: 12,
                tests: [
                  {
                    projectName: "iphone",
                    status: flaky ? "flaky" : "expected",
                    results: flaky
                      ? [
                          { retry: 0, status: "timedOut", ...(error ? { error } : {}) },
                          { retry: 1, status: "passed" },
                        ]
                      : [{ retry: 0, status: "passed" }],
                  },
                  { projectName: "android", status: "expected", results: [{ retry: 0, status: "passed" }] },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
}

function run(args) {
  return spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
}

test("a test that failed first and passed on its retry is named, with its project and place", () => {
  assert.deepEqual(secondTries(results()), [
    {
      project: "iphone",
      file: "made-up.spec.ts",
      line: 12,
      title: "the tools bar › a pen picked twice stays picked",
      first: "timedOut",
    },
  ]);
});

test("a run where every test passed on its first try names none", () => {
  assert.deepEqual(secondTries(results({ flaky: false })), []);
});

test("the push prints each second try and keeps it in the history", () => {
  const dir = mkdtempSync(join(tmpdir(), "second-tries-"));
  const file = join(dir, "results.json");
  const history = join(dir, "history.jsonl");
  writeFileSync(file, JSON.stringify(results()));
  const r = run(["--results", file, "--history", history, "--commit", "abc1234"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /1 browser test passed only on its second try/);
  assert.match(r.stdout, /iphone .*made-up\.spec\.ts:12 .*a pen picked twice stays picked/);
  assert.match(r.stdout, /first try: timedOut/);
  const kept = readFileSync(history, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(kept.length, 1);
  assert.equal(kept[0].commit, "abc1234");
  assert.equal(kept[0].tests.length, 1);
});

test("a clean run says so in one line, and is kept so the history counts it", () => {
  const dir = mkdtempSync(join(tmpdir(), "second-tries-"));
  const file = join(dir, "results.json");
  const history = join(dir, "history.jsonl");
  writeFileSync(file, JSON.stringify(results({ flaky: false })));
  const r = run(["--results", file, "--history", history]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Every browser test passed on its first try/);
  assert.equal(readFileSync(history, "utf8").trim().split("\n").length, 1);
});

for (const [what, broken, says] of [
  ["a test that failed on both tries", (r) => { r.stats.unexpected = 2; }, /2 browser tests failed/],
  ["a run that stopped on an error of its own", (r) => { r.errors = [{ message: "made-up" }]; }, /The browser run stopped on an error/],
]) {
  test(`${what} is never followed by "every browser test passed"`, () => {
    const dir = mkdtempSync(join(tmpdir(), "second-tries-"));
    const report = results({ flaky: false });
    broken(report);
    writeFileSync(join(dir, "results.json"), JSON.stringify(report));
    const r = run(["--results", join(dir, "results.json"), "--history", join(dir, "h.jsonl"), "--commit", "abc1234"]);
    assert.equal(r.status, 0, r.stderr);
    assert.doesNotMatch(r.stdout, /Every browser test passed/);
    assert.match(r.stdout, says);
  });
}

test("a test that keeps needing a second try says how often, out of the runs kept", () => {
  const dir = mkdtempSync(join(tmpdir(), "second-tries-"));
  const flakyFile = join(dir, "flaky.json");
  const cleanFile = join(dir, "clean.json");
  const history = join(dir, "history.jsonl");
  writeFileSync(flakyFile, JSON.stringify(results()));
  writeFileSync(cleanFile, JSON.stringify(results({ flaky: false })));
  run(["--results", flakyFile, "--history", history]);
  run(["--results", cleanFile, "--history", history]);
  const r = run(["--results", flakyFile, "--history", history]);
  assert.match(r.stdout, /2 of the last 3 runs/);
});

test("repeats counts each test across the kept runs, most often first", () => {
  const t = { project: "iphone", file: "a.spec.ts", line: 1, title: "x" };
  const u = { project: "desktop", file: "b.spec.ts", line: 2, title: "y" };
  const rows = [{ tests: [t] }, { tests: [t, u] }, { tests: [] }];
  assert.deepEqual(
    repeats(rows).map((r) => [r.test.title, r.times]),
    [
      ["x", 2],
      ["y", 1],
    ],
  );
});

test("a results file that is missing is said out loud, not passed over in silence", () => {
  const dir = mkdtempSync(join(tmpdir(), "second-tries-"));
  const history = join(dir, "history.jsonl");
  const r = run(["--results", join(dir, "nope.json"), "--history", history]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /could not check for second tries/);
  assert.equal(existsSync(history), false);
});

test("--list prints the tests that needed a second try most often, from the history alone", () => {
  const dir = mkdtempSync(join(tmpdir(), "second-tries-"));
  const file = join(dir, "results.json");
  const history = join(dir, "history.jsonl");
  writeFileSync(file, JSON.stringify(results()));
  run(["--results", file, "--history", history]);
  run(["--results", file, "--history", history]);
  const r = run(["--list", "--history", history]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /2 runs kept/);
  assert.match(r.stdout, /2× {2}iphone .*a pen picked twice stays picked/);
});

// The history kept only "failed" or "timedOut", so a test that needed a second try once in
// 243 runs left nothing to work from when its fuller log was gone (2026-12-23).
const MADE_UP_ERROR = {
  message:
    "\u001b[31mError: where the made-up buttons stand\u001b[39m\n\nexpect(received).toBe(expected)\nExpected: \"on the card\"\nReceived string: \"a long made-up sentence that stands in for words a page showed\"",
  location: { file: "/somewhere/on/a/laptop/e2e/made-up.spec.ts", line: 31, column: 9 },
};

test("a second try keeps what the first try saw: the first line of its error, and where", () => {
  const [t] = secondTries(results({ error: MADE_UP_ERROR }));
  assert.equal(t.saw, "Error: where the made-up buttons stand");
  assert.equal(t.sawAt, "made-up.spec.ts:31");
});

test("what the first try saw never carries the page's words: later lines are dropped and long quoted text is cut", () => {
  const error = { message: 'Error: expected "a made-up sentence far too long to be one of our own short labels" in the note\nmore' };
  const [t] = secondTries(results({ error }));
  assert.equal(t.saw, 'Error: expected "…" in the note');
  assert.equal(t.sawAt, undefined);
});

test("a first try that left no error keeps the old shape", () => {
  const [t] = secondTries(results());
  assert.equal("saw" in t, false);
});

test("the push prints what the first try saw and keeps it in the history", () => {
  const dir = mkdtempSync(join(tmpdir(), "second-tries-"));
  const file = join(dir, "results.json");
  const history = join(dir, "history.jsonl");
  writeFileSync(file, JSON.stringify(results({ error: MADE_UP_ERROR })));
  const r = run(["--results", file, "--history", history, "--commit", "abc1234"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /it saw, at made-up\.spec\.ts:31: Error: where the made-up buttons stand/);
  assert.doesNotMatch(r.stdout, /made-up sentence/);
  const kept = JSON.parse(readFileSync(history, "utf8").trim());
  assert.equal(kept.tests[0].saw, "Error: where the made-up buttons stand");
  assert.doesNotMatch(JSON.stringify(kept), /made-up sentence|somewhere\/on/);
});

// The two tests made to describe themselves put their report in the poll's answer, which
// lands on a later line of the error. Kept only when the test marks it, so a page's words
// on such a line still never reach the history (2026-12-23).
test("a report the test marked with {saw: …} is kept beside the first line, and nothing else from that line", () => {
  const error = {
    message:
      'Error: where the made-up buttons stand\n\nExpected: "on the card"\nReceived: "made-up words before {saw: outside; buttons 10..40 x 5..20; card 50..90 x 0..60; holder: seated=true card=-} made-up words after"',
  };
  const [t] = secondTries(results({ error }));
  assert.equal(t.saw, "Error: where the made-up buttons stand | outside; buttons 10..40 x 5..20; card 50..90 x 0..60; holder: seated=true card=-");
  assert.doesNotMatch(t.saw, /made-up words/);
});

test("a marked report is cut at 600 characters, on top of the first line's 200", () => {
  const error = { message: `Error: made-up label\nReceived: "{saw: ${"9".repeat(900)}}"` };
  const [t] = secondTries(results({ error }));
  assert.equal(t.saw.length, "Error: made-up label | ".length + 600);
});
