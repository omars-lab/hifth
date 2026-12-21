// The licensed word data (the Quranic Arabic Corpus file) may be read only by the
// steps that are meant to: the root shards and the checks that measure against it.
// A build for the App Store must be able to prove nothing else read it. So one
// switch, HIFTH_NO_LICENSED_WORDS=1, makes every reader of that file stop with an
// error, and the rebuild-and-compare check (make etl-check) runs the shipped
// folders' builders with the switch on. These tests hold the switch itself.
// They use a made-up file, never the real one.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const READER = pathToFileURL(join(ROOT, "packages/etl/scripts/morphology.mjs")).href;

// Three made-up segments in the file's shape: (surah:ayah:word:segment), form, tag, features.
const dir = mkdtempSync(join(tmpdir(), "licensed-words-"));
const MADE_UP = join(dir, "made-up.txt");
writeFileSync(MADE_UP, ["(1:1:1:1)\tfoo\tN\tSTEM", "(1:1:2:1)\tbar\tN\tSTEM", "(1:2:1:1)\tbaz\tN\tSTEM", ""].join("\n"));

function read(call, locked) {
  const env = { ...process.env };
  delete env.HIFTH_NO_LICENSED_WORDS;
  if (locked) env.HIFTH_NO_LICENSED_WORDS = "1";
  return spawnSync(process.execPath, ["--input-type=module", "-e", `const m = await import(${JSON.stringify(READER)}); ${call}`], { env, encoding: "utf8" });
}

test("with the switch off, the reader reads a file in the licensed data's shape", () => {
  const r = read(`console.log(m.wordsByAyah(${JSON.stringify(MADE_UP)}).size)`, false);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), "2");
});

test("with the switch on, reading the words stops with an error that says why", () => {
  const r = read(`m.wordsByAyah(${JSON.stringify(MADE_UP)})`, true);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /HIFTH_NO_LICENSED_WORDS/);
  assert.match(r.stderr, /licensed word data/);
});

test("with the switch on, reading the file's copyright notice stops too", () => {
  const r = read("m.copyrightBlock()", true);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /HIFTH_NO_LICENSED_WORDS/);
});

test("with the switch on, a step that opens the file itself can ask first and is stopped", () => {
  const r = read(`m.licensedWordsAllowed("a made-up step")`, true);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /HIFTH_NO_LICENSED_WORDS=1: a made-up step may not read the licensed word data/);
});

test("loading the reader reads nothing, so a builder that only borrows its pure helpers still runs", () => {
  const r = read(`console.log(m.normalise("ab"))`, true);
  assert.equal(r.status, 0, r.stderr);
});
