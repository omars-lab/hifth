#!/usr/bin/env node
/**
 * Bring approved references from contribute.hifth.app into packages/etl/data/references.
 *
 *   node packages/etl/scripts/pull-references.mjs <file>      (or: make contribute-pull FILE=…)
 *
 * The file is saved by an admin from the site's "For the app" page. This checks it by the same
 * rules as the build and writes the records; it commits nothing, so `git diff` is the review.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pullReferences } from "./lib/references.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const file = process.argv[2];
if (!file) {
  console.error("Say which file: node packages/etl/scripts/pull-references.mjs hifth-references.json");
  process.exit(1);
}
try {
  const done = await pullReferences({
    sent: JSON.parse(readFileSync(file, "utf8")),
    into: join(ROOT, "packages/etl/data/references"),
    wordsDir: join(ROOT, "apps/web/public/assets/words/hafs-kfqc"),
    today: new Date().toISOString().slice(0, 10),
  });
  console.log(`${done.added} added, ${done.changed} changed, ${done.total} in all. Read the change with git diff, then run make etl.`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
