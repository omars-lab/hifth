/**
 * Reading the reviewed references from their folder, and writing what the app loads.
 * The rules themselves are in @hifth/core/references-check, shared with contribute.hifth.app.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkReferences, packForReaders } from "@hifth/core/references-check";

const jsonIn = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : []);
function read(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    throw new Error(`${path} can't be read as JSON (${err.message}). Fix the file and run this again.`);
  }
}

/** Every record under `dir`: works/, by-surah/, contributors.json and imports.json. */
export function readReferenceSet(dir) {
  const list = (name) => (existsSync(join(dir, name)) ? read(join(dir, name)) : []);
  const misplaced = [];
  const works = jsonIn(join(dir, "works")).map((f) => {
    const work = read(join(dir, "works", f));
    if (`${work.id}.json` !== f) misplaced.push(`works/${f} holds "${work.id}". Name the file after the work.`);
    return work;
  });
  const references = jsonIn(join(dir, "by-surah")).flatMap((f) => {
    const rows = read(join(dir, "by-surah", f));
    for (const r of rows) if (!String(r.verse).includes(`/${f.slice(0, -5)}:`)) misplaced.push(`by-surah/${f} holds ${r.id}, which is about ${r.verse}. Move it to its own surah's file.`);
    return rows;
  });
  return { set: { works, references, contributors: list("contributors.json"), imports: list("imports.json") }, misplaced };
}

/** What each printed word number is, read from the app's own word files. */
export function wordReader(wordsDir) {
  const verses = new Map();
  for (const f of jsonIn(wordsDir)) {
    for (const [verse, { from, boxes, marks = [] }] of Object.entries(read(join(wordsDir, f)).words)) {
      const seen = verses.get(verse) ?? new Map();
      boxes.forEach((_, i) => seen.set(from + i, marks.includes(from + i) ? "pause" : "word"));
      verses.set(verse, seen);
    }
  }
  return (surah, ayah, word) => verses.get(`${surah}:${ayah}`)?.get(word) ?? "none";
}

/** Check the folder and write the app's files. Throws, listing every fault, and then writes nothing. */
export function buildReferences({ from, ...rest }) {
  return writeReferences({ ...readReferenceSet(from), name: from, ...rest });
}

/**
 * Bring a set from the contribute site into the folder. What the folder already holds stays; a
 * record with the same id is replaced. Nothing is written unless the whole result keeps the rules,
 * checks made since included, so a file that lost records or was edited by hand is refused. So is
 * one saved before the last one pulled: it would undo what was withdrawn or questioned since.
 */
export async function pullReferences({ sent, into, wordsDir, today }) {
  const kinds = ["works", "references", "contributors", "imports"];
  for (const kind of kinds) if (!Array.isArray(sent?.[kind])) throw new Error(`The file has no list of ${kind}. Save it again from the site's "For the app" page.`);
  if (!(Date.parse(sent.savedAt) > 0)) throw new Error('The file does not say when it was saved. Save it again from the site\'s "For the app" page.');
  const last = existsSync(join(into, "pulled.json")) ? read(join(into, "pulled.json")).savedAt : null;
  if (last && Date.parse(sent.savedAt) < Date.parse(last)) throw new Error(`This file was saved ${sent.savedAt}, before the last one pulled (${last}). Save a new one from the site's "For the app" page.`);
  const { set: before, misplaced } = readReferenceSet(into);
  const byId = (a, b) => (a.id < b.id ? -1 : 1);
  const after = Object.fromEntries(kinds.map((kind) => [kind, [...new Map([...before[kind], ...sent[kind]].map((r) => [r.id, r])).values()].sort(byId)]));
  const faults = await checkReferences(after, { today, before, wordAt: wordReader(wordsDir) });
  const lines = [...misplaced, ...faults.map((f) => `${f.where}: ${f.say} (rule ${f.rule})`)];
  if (lines.length) throw new Error(`${lines.length} thing(s) to fix, so nothing was written:\n  ${lines.join("\n  ")}`);
  const put = (name, value) => (mkdirSync(join(into, name, ".."), { recursive: true }), writeFileSync(join(into, name), `${JSON.stringify(value, null, 2)}\n`));
  for (const work of after.works) put(`works/${work.id}.json`, work);
  const surahOf = (r) => /\/(\d+):/.exec(r.verse)[1];
  // A mended reference may have moved to another surah, so every file is written afresh.
  for (const f of jsonIn(join(into, "by-surah"))) rmSync(join(into, "by-surah", f));
  for (const surah of new Set(after.references.map(surahOf))) put(`by-surah/${surah}.json`, after.references.filter((r) => surahOf(r) === surah));
  put("contributors.json", after.contributors);
  put("imports.json", after.imports);
  put("pulled.json", { savedAt: sent.savedAt });
  const old = new Map(before.references.map((r) => [r.id, JSON.stringify(r)]));
  return { added: after.references.filter((r) => !old.has(r.id)).length, changed: after.references.filter((r) => old.has(r.id) && old.get(r.id) !== JSON.stringify(r)).length, total: after.references.length };
}

/** The same for a set already in hand: the sample the pitch build shows. */
export async function writeReferences({ set, misplaced = [], name, out, wordsDir, today }) {
  if (set.references.length === 0 && set.works.length === 0) return { shards: 0, references: 0, waiting: 0 };
  const faults = await checkReferences(set, { today, wordAt: wordReader(wordsDir) });
  const lines = [...misplaced, ...faults.map((f) => `${f.where}: ${f.say} (rule ${f.rule})`)];
  if (lines.length) throw new Error(`${lines.length} thing(s) to fix in ${name}, so nothing was written:\n  ${lines.join("\n  ")}`);

  const pack = await packForReaders(set);
  // Every file here is made by this step, so a surah that lost its last reference loses its file.
  for (const f of jsonIn(out)) rmSync(join(out, f));
  const shown = pack.shards.reduce((n, s) => n + s.references.length, 0);
  if (shown > 0) {
    mkdirSync(out, { recursive: true });
    const write = (name, value) => writeFileSync(join(out, name), `${JSON.stringify({ generated: "by packages/etl reviewed-references; edit the source files, not this one", ...value })}\n`);
    for (const shard of pack.shards) write(`${shard.surah}.json`, shard);
    write("works.json", { works: pack.works });
    write("people.json", { people: pack.people });
  }
  return { shards: pack.shards.length, references: shown, waiting: set.references.filter((r) => !r.withdrawn).length - shown };
}
