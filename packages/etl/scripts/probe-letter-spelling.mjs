#!/usr/bin/env node
/**
 * How many letter lines change when the cut spells words another way?
 *
 * Compares two folders of letter shards (build-letters.mjs output), word by
 * word, and prints counts only: words cut the same, cut differently, cut in
 * one and left whole in the other. No word, spelling or line is printed, so
 * the output can go in a plan page as it is.
 *
 *   node packages/etl/scripts/probe-letter-spelling.mjs <before-folder> <after-folder> [--list]
 *
 * `--list` also prints where each changed, dropped and gained word is (page, verse, print
 * word number: positions only), so they can be drawn with probe-letter-cuts.mjs and looked at.
 */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

/** Every word in a folder's shards: `"page key#print"` → its lines as one string. */
function wordsIn(folder) {
  const out = new Map();
  for (const f of readdirSync(folder).filter((n) => n.endsWith(".json"))) {
    const { page, words } = JSON.parse(readFileSync(join(folder, f), "utf8"));
    for (const [key, byPrint] of Object.entries(words)) for (const [print, lines] of Object.entries(byPrint)) out.set(`${page} ${key}#${print}`, JSON.stringify(lines));
  }
  return out;
}

/** Counts for two shard folders, over the pages both hold. */
export function compareShards(before, after) {
  const pages = readdirSync(after).filter((n) => n.endsWith(".json") && existsSync(join(before, n)));
  const pick = (m) => new Map([...m].filter(([k]) => pages.includes(`${k.split(" ")[0]}.json`)));
  const a = pick(wordsIn(before));
  const b = pick(wordsIn(after));
  const c = { pages: pages.length, before: a.size, after: b.size, same: 0, changed: 0, dropped: 0, gained: 0, where: { changed: [], dropped: [], gained: [] } };
  for (const [k, v] of a) {
    if (!b.has(k)) { c.dropped += 1; c.where.dropped.push(k); }
    else if (b.get(k) === v) c.same += 1;
    else { c.changed += 1; c.where.changed.push(k); }
  }
  for (const k of b.keys()) if (!a.has(k)) { c.gained += 1; c.where.gained.push(k); }
  return c;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [before, after] = process.argv.slice(2).filter((x) => !x.startsWith("--"));
  if (!before || !after) {
    console.error("usage: probe-letter-spelling.mjs <before-folder> <after-folder>");
    process.exit(2);
  }
  const c = compareShards(before, after);
  console.log(`probe-letter-spelling — ${c.pages} pages · words cut before ${c.before}, after ${c.after} · same ${c.same} · changed ${c.changed} · cut before, whole after ${c.dropped} · whole before, cut after ${c.gained}`);
  if (process.argv.includes("--list")) for (const [kind, list] of Object.entries(c.where)) console.log(`${kind}: ${list.join(", ")}`);
}
