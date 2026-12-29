import { test } from "node:test";
import assert from "node:assert/strict";
import { readRows, readText, readVerse } from "../public/rows.js";

/* Made-up work and notes. */
const WORK = { id: "example-lamp", order: "verse" };
const read = (text, over = {}) => readRows(text, { work: WORK, printing: "example-lamp.first", relation: "explains", ...over });
const V = (s) => `quran/hafs-kfqc/${s}`;

test("cells pasted from a sheet are read, with the pages in the chosen printing", () => {
  const { rows } = read("Verse\tVolume\tPages\tNote\n2:30-39\t1\t212–215\tTells the story in order.\n\n2:255\t3\txii\tTakes it word by word.\n");
  assert.deepEqual(rows.map((r) => [r.line, r.reference.verse, r.reference.through, r.reference.at.spots[0]]), [
    [2, V("2:30"), V("2:39"), { printing: "example-lamp.first", from: "212", to: "215", volume: "1" }],
    [4, V("2:255"), undefined, { printing: "example-lamp.first", from: "xii", volume: "3" }],
  ]);
  assert.deepEqual(rows[1].reference.at.under, { verse: V("2:255") });
});

test("a CSV file with quotes, commas inside a cell and a heading in any case is read", () => {
  const { rows, unknown } = read('\uFEFFVERSE,note,Colour\r\n2:30,"One line, with a ""quoted"" word",red\r\n');
  assert.equal(rows[0].reference.note, 'One line, with a "quoted" word');
  assert.deepEqual(unknown, ["Colour"], "a column that is not used is named, never dropped in silence");
});

test("a row that can't be read says why, and the others are still read", () => {
  const { rows } = read("Verse,Pages,Relation,Note\ntwo thirty,1,,A note\n2:31,1 and 5,,A note\n2:32,1,praises,A note\n2:33,1,,\n2:34,1,Story,A note\n2:35-3:2,1,,A note");
  assert.deepEqual(rows.map((r) => !!r.problem), [true, true, true, true, false, true]);
  assert.equal(rows[4].reference.relation, "story");
  assert.match(rows[2].problem, /praises/);
});

test("a sheet with no headings, no rows or an open quote is refused in words", () => {
  assert.throws(() => read("2:30,A note"), /first row must name the columns/);
  assert.throws(() => read("Verse,Note\n"), /no rows/);
  assert.throws(() => read('Verse,Note\n2:30,"open'), /never closed/);
  assert.throws(() => read("  "), /Paste the cells/);
});

test("a verse is written one way", () => {
  assert.deepEqual(readVerse(" 2 : 30 - 39 "), { verse: V("2:30"), through: V("2:39") });
  assert.deepEqual(readVerse("2:30-2:39"), { verse: V("2:30"), through: V("2:39") });
  assert.throws(() => readVerse("2.30"));
});

test("pages a spreadsheet turned into a date are refused, and roman pages are not", () => {
  const { rows } = read("Verse,Pages,Note\n2:30,5-Jan,A note\n2:31,Oct-45,A note\n2:32,1/5/2027,A note\n2:33,xii-3,A note\n2:34,12-15,A note\n2:35,45a-46b,A note\n2:36,45a-46,A note\n2:37,45-46b,A note\n2:38,12ب-13,A note");
  assert.deepEqual(rows.map((r) => /into a date/.test(r.problem ?? "")), [true, true, true, false, false, false, false, false, false]);
  assert.deepEqual(rows.slice(3).map((r) => r.problem), [undefined, undefined, undefined, undefined, undefined, undefined]);
});

test("a file whose letters can't be read back is refused, not kept with holes in it", () => {
  assert.equal(readText(new TextEncoder().encode("Ibn À ب")), "Ibn À ب");
  assert.throws(() => readText(new Uint8Array([73, 98, 110, 32, 0xc0, 0x20])), /CSV UTF-8/);
});
