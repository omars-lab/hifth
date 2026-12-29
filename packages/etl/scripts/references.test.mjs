import { onTestFinished, test } from "vitest";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fingerprint } from "@hifth/core";
import { buildReferences, pullReferences, readReferenceSet, wordReader } from "./lib/references.mjs";
import plugin from "./plugins/reviewed-references.mjs";

/* Everything here is made up: no such person, book or page exists. */
async function folder(change = () => {}) {
  const dir = mkdtempSync(join(tmpdir(), "references-"));
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  const put = (name, value) => (mkdirSync(join(dir, name, ".."), { recursive: true }), writeFileSync(join(dir, name), JSON.stringify(value)));
  put("words/1.json", { page: 1, words: { "2:30": { from: 1, boxes: [[0], [0], [0]], marks: [2] } } });
  const ref = { id: "r-aaaaaaaa", verse: "quran/hafs-kfqc/2:30#w1", work: "example-lamp", relation: "explains", at: { section: "The first word" }, note: "On what the word covers.",
    added: { on: "2027-01-10", chain: [{ by: "c-giver001", way: "opened", via: "https://example.org/lamp" }] }, checks: [] };
  ref.checks.push({ by: "c-check001", on: "2027-01-11", saw: "https://example.org/lamp", seen: await fingerprint(ref, "https://example.org/lamp"), verdict: "confirmed" });
  const waiting = { ...ref, id: "r-bbbbbbbb", relation: "story", checks: [] };
  const set = { file: "in/by-surah/2.json", refs: [ref, waiting] };
  change(set);
  put(set.file, set.refs);
  put("in/works/example-lamp.json", { id: "example-lamp", kind: "tafsir", order: "verse", title: "The Example Lamp", lang: "en", by: [{ name: "Author Example", role: "author" }], links: [{ url: "https://example.org/lamp", seen: "2027-01-01" }] });
  put("in/contributors.json", ["c-giver001", "c-check001"].map((id) => ({ id, name: "Reader Example", since: "2027-01-01", status: "active" })));
  return { dir, run: () => buildReferences({ from: join(dir, "in"), out: join(dir, "out"), wordsDir: join(dir, "words"), today: "2027-02-01" }) };
}

test("only checked references are written, and a second run gives the same bytes", async () => {
  const { dir, run } = await folder();
  assert.deepEqual(await run(), { shards: 1, references: 1, waiting: 1 });
  const all = () => readdirSync(join(dir, "out")).map((f) => [f, readFileSync(join(dir, "out", f), "utf8")]);
  const first = all();
  assert.deepEqual(first.map(([f]) => f), ["2.json", "people.json", "works.json"]);
  assert.ok(!JSON.stringify(first).includes("r-bbbbbbbb"));
  await run();
  assert.deepEqual(all(), first);
});

test("a fault stops the build, names the record, and leaves the old files alone", async () => {
  const { dir, run } = await folder((s) => (s.refs[1].verse = "quran/hafs-kfqc/2:30#w2"));
  mkdirSync(join(dir, "out"));
  writeFileSync(join(dir, "out/2.json"), "old");
  await assert.rejects(run(), /r-bbbbbbbb: .*pause mark.* \(rule 21\)/);
  assert.equal(readFileSync(join(dir, "out/2.json"), "utf8"), "old");
});

test("a reference in another surah's file is refused", async () => {
  const { run } = await folder((s) => (s.file = "in/by-surah/3.json"));
  await assert.rejects(run(), /Move it to its own surah's file/);
});

test("a surah that lost its last checked reference loses its file", async () => {
  const { dir, run } = await folder();
  await run();
  writeFileSync(join(dir, "in/by-surah/2.json"), "[]");
  assert.equal((await run()).references, 0);
  assert.deepEqual(readdirSync(join(dir, "out")), []);
});

test("an empty folder writes nothing, and words read as word, pause or none", async () => {
  const { dir } = await folder();
  await buildReferences({ from: join(dir, "nowhere"), out: join(dir, "out"), wordsDir: join(dir, "words"), today: "2027-02-01" });
  assert.ok(!existsSync(join(dir, "out")));
  const at = wordReader(join(dir, "words"));
  assert.deepEqual([1, 2, 4].map((n) => at(2, 30, n)), ["word", "pause", "none"]);
});

test("the source refuses one of --from and --out without the other", async () => {
  await assert.rejects(plugin.run(["--from", "/tmp/private"]), /together/);
});

test("a pull adds and replaces, keeps what was there, and refuses a check of another version", async () => {
  const { dir } = await folder();
  const pull = (sent, savedAt = "2027-02-01T10:00:00.000Z") => pullReferences({ sent: { savedAt, ...sent }, into: join(dir, "in"), wordsDir: join(dir, "words"), today: "2027-02-01" });
  const { set } = readReferenceSet(join(dir, "in"));
  const [ref] = set.references;
  const fresh = { ...ref, id: "r-cccccccc", verse: "quran/hafs-kfqc/3:7", checks: [] };
  assert.deepEqual(await pull({ ...set, references: [{ ...ref, checks: [] }, fresh] }), { added: 1, changed: 1, total: 3 });
  assert.deepEqual(readdirSync(join(dir, "in/by-surah")), ["2.json", "3.json"]);
  const kept = readFileSync(join(dir, "in/by-surah/3.json"), "utf8");
  await assert.rejects(pull({ ...set, references: [{ ...fresh, checks: ref.checks }] }), /rule 45/);
  assert.equal(readFileSync(join(dir, "in/by-surah/3.json"), "utf8"), kept);
  await assert.rejects(pull({ works: [] }), /no list of references/);
  // An older file would bring back what was withdrawn since.
  await assert.rejects(pull(set, "2027-01-31T10:00:00.000Z"), /before the last one pulled/);
  await assert.rejects(pull(set, null), /does not say when/);
  assert.equal(readFileSync(join(dir, "in/by-surah/3.json"), "utf8"), kept);
});
