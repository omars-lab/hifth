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
