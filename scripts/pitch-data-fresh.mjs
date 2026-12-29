/**
 * Is the pitch's private note file newer than everything it is built from?
 *
 *   node scripts/pitch-data-fresh.mjs <built file> <source> [<source> ...] [--except <file>] [--rebuild "<command>"]
 *
 * A source is a file or a folder (its .mjs and .json files, tests left out); --except leaves one
 * out (a file in the same folder that writes something else). Exit 1 when the built file is not
 * there, or naming each source that changed after it was built, with the command that rebuilds it
 * (--rebuild; the notes' extractor when none is given).
 */
import { existsSync, readdirSync, statSync } from "node:fs";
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
  const args = process.argv.slice(2);
  const take = (flag) => {
    const out = [];
    for (let i = args.indexOf(flag); i !== -1; i = args.indexOf(flag)) out.push(...args.splice(i, 2).slice(1));
    return out;
  };
  const rebuild = take("--rebuild").at(-1) ?? "node packages/etl/tools/pitch/extract.mjs";
  const except = new Set(take("--except").map((f) => resolve(f)));
  const [data, ...sources] = args;
  if (!existsSync(data)) {
    console.error(`ev=pitch_data_missing data=${data}`);
    console.error(`  This private pitch file was never built on this copy. Build it:  ${rebuild}`);
    process.exit(1);
  }
  const newer = staleBecause(data, sources).filter((f) => !except.has(resolve(f)));
  if (newer.length) {
    console.error(`ev=pitch_data_stale data=${data} newer=${newer.length} first=${newer[0]}`);
    console.error(`  This private pitch file was built before these changed. Rebuild it:  ${rebuild}`);
    process.exit(1);
  }
}
