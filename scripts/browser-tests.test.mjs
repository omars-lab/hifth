/**
 * The browser tests run on the Mac Studio (scripts/browser-tests.mjs). What is
 * held here: where they run, that nothing git ignores is sent beside the two
 * built folders, that a private file in the build stops the send, and that an
 * unreachable Studio refuses instead of passing.
 *
 * Run with the other script tests: pnpm test:scripts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { filesToSend, quoted, whereToRun } from "./browser-tests.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

function checkout(t, files, ignored = {}) {
  const root = mkdtempSync(join(tmpdir(), "hifth-browser-tests-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  // The hook's own git settings must not reach the pretend checkout.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
  const put = (all) => {
    for (const [name, text] of Object.entries(all)) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), text);
    }
  };
  execFileSync("git", ["init", "-q", root], { env });
  put({ ".gitignore": "dist/\nsecret/\n", ...files });
  execFileSync("git", ["-C", root, "add", "."], { env });
  put(ignored);
  return root;
}
const BUILT = { "apps/web/dist/index.html": "x", "packages/core/dist/index.js": "x" };

test("they run on the Studio unless asked to run here", () => {
  assert.equal(whereToRun({}), "studio");
  assert.equal(whereToRun({ HIFTH_E2E: "" }), "studio");
  assert.equal(whereToRun({ HIFTH_E2E: "here" }), "here");
});

test("a name with spaces or quotes stays one word on the Studio", () => {
  const word = `it's "$HOME" ; echo no`;
  assert.equal(execFileSync("sh", ["-c", `printf %s ${quoted(word)}`], { encoding: "utf8" }), word);
});

test("it sends tracked files and the build, and nothing else git ignores", (t) => {
  const root = checkout(t, { "a.txt": "a", "gone.txt": "g" }, { ...BUILT, "secret/notes.json": "s", "new.txt": "not added" });
  rmSync(join(root, "gone.txt"));
  assert.deepEqual(filesToSend(root).sort(), [".gitignore", "a.txt", "apps/web/dist/index.html", "packages/core/dist/index.js"]);
});

test("a private file in the build stops the send", (t) => {
  const root = checkout(t, { "a.txt": "a" }, { ...BUILT, "apps/web/dist/assets/private/book/1.json": "s" });
  assert.throws(() => filesToSend(root), /private file/);
});

test("a site that is not built is named, not sent without", (t) => {
  assert.throws(() => filesToSend(checkout(t, { "a.txt": "a" })), /apps\/web\/dist is not built/);
});

test("an unreachable Studio refuses and says how to run them here", (t) => {
  // Far more than a pipe holds, and an older run's results beside it.
  const old = "apps/web/test-results/results.json";
  const root = checkout(t, { "a.txt": "a", "big.txt": "x".repeat(20_000_000) }, { ...BUILT, [old]: "{}" });
  mkdirSync(join(root, "scripts"));
  cpSync(join(HERE, "browser-tests.mjs"), join(root, "scripts/browser-tests.mjs"));
  const r = spawnSync(process.execPath, [join(root, "scripts/browser-tests.mjs"), "--project=desktop"], {
    encoding: "utf8",
    timeout: 60_000,
    env: { ...process.env, HIFTH_E2E: "", REMOTE_RUN_HOST: "no-such-host.invalid" },
  });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /ev=browser_tests_refused .*HIFTH_E2E=here/);
  assert.equal(existsSync(join(root, old)), false, "an older run's results must not pass for this one's");
});

test("the push check runs them this way", () => {
  const makefile = readFileSync(join(HERE, "../Makefile"), "utf8");
  assert.match(makefile, /^\tnode scripts\/browser-tests\.mjs --project=desktop .*second-tries\.mjs; exit \$\$s$/m);
});
