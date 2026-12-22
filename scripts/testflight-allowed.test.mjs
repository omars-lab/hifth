import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { leftOutDataIn, uploadAllowed, uploadVerdict } from "./testflight-allowed.mjs";

const SCRIPT = fileURLToPath(new URL("./testflight-allowed.mjs", import.meta.url));

// The owner's choice about the store release (2026-12-21): A keeps the lock
// until both data owners say yes, B releases now without the two data sets,
// C waits four weeks. Only B opens the upload.
const row = (fields) => ({ decisions: [{ id: "store-upload-licence-choice", ...fields }] });
const B = row({ status: "decided", decided: "B" });

test("an open question keeps the upload locked", () => {
  assert.equal(uploadAllowed(row({ status: "open" })), false);
});

test("only 'release now without the two' opens the upload", () => {
  assert.equal(uploadAllowed(B), true);
});

// The letters do not mean what they meant on the older question, where A and B
// both opened the upload. Here A is "keep the lock" and C is "wait".
test("settled on keeping the lock, or on waiting, keeps the upload locked", () => {
  assert.equal(uploadAllowed(row({ status: "decided", decided: "A" })), false);
  assert.equal(uploadAllowed(row({ status: "decided", decided: "C" })), false);
});

test("a letter with no 'decided' status keeps the upload locked", () => {
  assert.equal(uploadAllowed(row({ status: "open", decided: "B" })), false);
});

test("no row at all keeps the upload locked", () => {
  assert.equal(uploadAllowed({ decisions: [] }), false);
});

// The older question was about the private build going to named testers. Its
// answer must never open the store upload again.
test("the older question's answer does not open the upload", () => {
  const older = { decisions: [{ id: "native-testflight-licence", status: "decided", decided: "A" }] };
  assert.equal(uploadAllowed(older), false);
});

// The choice covers only a store copy without the two data sets, so the lock
// looks at the built copy too.
function webFiles(...folders) {
  const dir = mkdtempSync(join(tmpdir(), "hifth-store-copy-"));
  for (const f of folders) {
    mkdirSync(join(dir, f), { recursive: true });
    writeFileSync(join(dir, f, "made-up.json"), "{}\n");
  }
  return dir;
}

test("a store copy with neither data set holds nothing left out", () => {
  assert.deepEqual(leftOutDataIn(webFiles("assets/pages")), []);
});

test("a store copy with the tajweed colour data is named", () => {
  assert.deepEqual(leftOutDataIn(webFiles("assets/pages", "assets/skins")), ["the tajweed colour data (assets/skins)"]);
});

test("a store copy with root files is named, from either folder", () => {
  assert.deepEqual(leftOutDataIn(webFiles("assets/roots")), ["the word-root files (assets/roots)"]);
  assert.deepEqual(leftOutDataIn(webFiles("assets/private/own-roots")), ["the word-root files (assets/private/own-roots)"]);
});

test("a folder that is not there is not passed off as a clean copy", () => {
  assert.throws(() => leftOutDataIn(join(tmpdir(), "hifth-no-such-store-copy")), /no web files/);
});

test("the choice and a clean copy together allow the upload", () => {
  assert.deepEqual(uploadVerdict(B, webFiles("assets/pages")), { ok: true, why: "" });
});

test("the choice with a copy that holds the colours refuses, and says what it found", () => {
  const v = uploadVerdict(B, webFiles("assets/skins"));
  assert.equal(v.ok, false);
  assert.match(v.why, /tajweed colour data/);
  assert.match(v.why, /NO_TAJWEED=1/);
});

test("a clean copy without the choice still refuses", () => {
  const v = uploadVerdict(row({ status: "open" }), webFiles("assets/pages"));
  assert.equal(v.ok, false);
  assert.match(v.why, /store-upload-licence-choice/);
});

// The command the make steps call.
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });

test("the command, given a built copy that holds the colours, exits 1 and says why", () => {
  const r = run("--web", webFiles("assets/skins"), "--register", registerFile(B));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /tajweed colour data/);
});

test("the command, given a clean copy and the choice, exits 0", () => {
  const r = run("--web", webFiles("assets/pages"), "--register", registerFile(B));
  assert.equal(r.status, 0, r.stderr);
});

test("the command refuses a flag it does not know", () => {
  const r = run("--bundle", webFiles("assets/pages"));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /does not know/);
});

function registerFile(register) {
  const f = join(mkdtempSync(join(tmpdir(), "hifth-register-")), "decisions.json");
  writeFileSync(f, JSON.stringify(register));
  return f;
}
