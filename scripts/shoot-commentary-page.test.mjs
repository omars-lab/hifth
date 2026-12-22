// The picture script for the commentary design page works on a copy of the
// private build. These hold its two guards: no picture is taken while the copy
// still has a notes file that is not made up, or still names the real book.
// Every fixture here is invented.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { AYAH_COUNTS, NAMES, SHOWN, everyNoteIsMadeUp, madeUpSurah, swapNames, swapNotes } from "./shoot-commentary-page.mjs";

/** A stand-in for a built copy: a page list, and a notes folder holding one file nobody marked. */
function copy() {
  const dist = mkdtempSync(join(tmpdir(), "commentary-copy-"));
  mkdirSync(join(dist, "assets/private/study-quran"), { recursive: true });
  mkdirSync(join(dist, "assets/private/older"), { recursive: true });
  const verses = AYAH_COUNTS.reduce((a, b) => a + b, 0);
  writeFileSync(join(dist, "assets/manifest.json"), JSON.stringify({ ayahPages: Array.from({ length: verses }, (_, i) => 1 + (i % 604)) }));
  writeFileSync(join(dist, "assets/private/study-quran/2.json"), JSON.stringify({ surah: 2, verses: { "2:1": { commentary: ["The well ran dry."] } } }));
  writeFileSync(join(dist, "assets/private/older/9.json"), JSON.stringify({ surah: 9, verses: {} }));
  return dist;
}

test("a notes file without the made-up mark is named, wherever it sits", () => {
  const dist = copy();
  const { n, bad } = everyNoteIsMadeUp(dist);
  assert.equal(n, 2);
  assert.deepEqual(bad.sort(), ["assets/private/older/9.json", "assets/private/study-quran/2.json"]);
});

test("a notes file that is not JSON counts as not made up", () => {
  const dist = copy();
  writeFileSync(join(dist, "assets/private/study-quran/3.json"), "not json");
  assert.ok(everyNoteIsMadeUp(dist).bad.includes("assets/private/study-quran/3.json"));
});

test("the swap deletes every file that was there and leaves only marked ones", () => {
  const dist = copy();
  const wrote = swapNotes(dist);
  const { n, bad } = everyNoteIsMadeUp(dist);
  assert.equal(wrote, 115);
  assert.equal(n, 115);
  assert.deepEqual(bad, []);
  assert.deepEqual(readdirSync(join(dist, "assets/private")), ["study-quran"]);
  const two = JSON.parse(readFileSync(join(dist, "assets/private/study-quran/2.json"), "utf8"));
  assert.equal(Object.keys(two.verses).length, 286);
  assert.match(two.verses["2:1"].commentary[0], /^A made-up note/);
});

test("the made-up surah has every part of the real shape, and only the shown verse has links", () => {
  const pageOf = (surah, ayah) => surah * 2 + (ayah > 100 ? 1 : 0);
  const shown = madeUpSurah(SHOWN.surah, pageOf);
  for (const field of ["surah", "title", "intro", "verses", "shard"]) assert.ok(field in shown, field);
  assert.deepEqual(Object.keys(shown.shard), [String(SHOWN.ayah)]);
  const [first] = shown.shard[String(SHOWN.ayah)].edges;
  assert.equal(first.dir.dPage, first.page - pageOf(SHOWN.surah, SHOWN.ayah));
  assert.deepEqual(madeUpSurah(5, pageOf).shard, {});
});

test("the real book's name, credit and caveat are swapped in the copy's code", () => {
  const dist = copy();
  const code = NAMES.map(([real]) => `say("${real}")`).join(";");
  writeFileSync(join(dist, "assets/app.js"), code);
  const { swapped, left } = swapNames(dist);
  assert.equal(swapped, 1);
  assert.deepEqual(left, []);
  const after = readFileSync(join(dist, "assets/app.js"), "utf8");
  for (const [real, madeUp] of NAMES) {
    assert.ok(!after.includes(real), real);
    assert.ok(after.includes(madeUp), madeUp);
  }
});

test("a file that still names the publisher some other way stops the pictures", () => {
  const dist = copy();
  writeFileSync(join(dist, "index.html"), "<p>From HarperOne, with thanks.</p>");
  assert.deepEqual(swapNames(dist).left, ["index.html"]);
});
