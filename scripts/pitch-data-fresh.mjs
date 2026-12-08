/**
 * Is the pitch's private note file newer than everything it is built from?
 *
 *   node scripts/pitch-data-fresh.mjs <note file> <source> [<source> ...]
 *
 * A source is a file or a folder (its .mjs and .json files, tests left out). Exit 1 naming each
 * source that changed after the notes were built, with the command that rebuilds them.
 */
import { readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function files(p) {
  const s = statSync(p, { throwIfNoEntry: false });
  if (!s) return [];
  if (!s.isDirectory()) return [p];
  return readdirSync(p, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(p, e.name))
      : /\.(mjs|json)$/.test(e.name) && !/\.test\.mjs$/.test(e.name) ? [join(p, e.name)] : []);
}

/** The sources changed after `data` was written; [] when it is fresh. */
export function staleBecause(data, sources) {
  const built = statSync(data).mtimeMs;
  return sources.flatMap(files).filter((f) => statSync(f).mtimeMs > built);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [data, ...sources] = process.argv.slice(2);
  const newer = staleBecause(data, sources);
  if (newer.length) {
    console.error(`ev=pitch_data_stale data=${data} newer=${newer.length} first=${newer[0]}`);
    console.error("  The pitch's notes were built before these changed. Rebuild them:  node packages/etl/tools/pitch/extract.mjs");
    process.exit(1);
  }
}
