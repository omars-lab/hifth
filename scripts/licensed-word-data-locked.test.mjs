// The licensed word data (the Quranic Arabic Corpus file) may be read only by the
// steps that are meant to: the root shards and the checks that measure against it.
// A build for the App Store must be able to prove nothing else read it. So one
// switch, HIFTH_NO_LICENSED_WORDS=1, makes every reader of that file stop with an
// error, and the rebuild-and-compare check (make etl-check) runs the shipped
// folders' builders with the switch on. These tests hold the switch itself.
// They use a made-up file, never the real one.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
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

// The switch only stops a step that goes through the reader, or asks first.
// A new builder that opens the file by its own path would slip past it, and a
// rebuild that still matches could not notice. So the file may be named only by
// the scripts listed here, and each builder among them must ask first.
// A new entry: say in its comment why it is safe, and add it.
const MAY_NAME_THE_FILE = {
  "packages/etl/scripts/morphology.mjs": "the reader itself; holds the switch",
  "packages/etl/scripts/build-roots.mjs": "builds the root lists, which a store copy leaves out; asks first",
  "packages/etl/scripts/build-alignment.mjs": "builds a table nothing shipped reads without the roots; asks first",
  "scripts/gate-notices.mjs": "the sources check: names the file to list it, never opens it",
  "scripts/gate-align.mjs": "a check, ships nothing; opens it through the reader",
  "scripts/gate-edges.mjs": "a check, ships nothing; opens it through the reader",
};
const MUST_ASK_FIRST = ["packages/etl/scripts/build-roots.mjs", "packages/etl/scripts/build-alignment.mjs"];
const REPO = fileURLToPath(new URL("..", import.meta.url));

function scripts(dir) {
  return readdirSync(join(REPO, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "node_modules" ? [] : scripts(rel);
    return /\.(mjs|js|ts)$/.test(e.name) && !/\.test\./.test(e.name) ? [rel] : [];
  });
}

test("only the listed scripts name the licensed word file, and each builder among them asks first", () => {
  const naming = [...scripts("packages/etl/scripts"), ...scripts("scripts")].filter((rel) =>
    /quranic-corpus-morphology|MORPHOLOGY_PATH|MORPHOLOGY_FILE/.test(readFileSync(join(REPO, rel), "utf8")),
  );
  const unlisted = naming.filter((rel) => !(rel in MAY_NAME_THE_FILE));
  assert.deepEqual(
    unlisted,
    [],
    "these scripts name the licensed word file but are not on the list in this test. " +
      "Read it through wordsByAyah, or call licensedWordsAllowed first, then add the script here with its reason",
  );
  for (const rel of MUST_ASK_FIRST) {
    assert.match(readFileSync(join(REPO, rel), "utf8"), /licensedWordsAllowed\(/, `${rel} must ask before it opens the file`);
  }
});
