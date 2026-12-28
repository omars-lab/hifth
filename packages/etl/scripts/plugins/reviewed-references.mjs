/**
 * ETL plugin: REVIEWED REFERENCES (where a verse is discussed in a tafseer, a book or a talk).
 *
 * People give these on contribute.hifth.app, and a second person opens the pages. The approved
 * records are pulled into packages/etl/data/references/ as an ordinary reviewed change, and this
 * source checks them and writes the small files the app loads. It is offline, and the same records
 * always give the same files. A reference holds a place and one line in the contributor's own
 * words, never the book's text.
 *
 * With --from and --out it builds another set the same way; the private demo's set never leaves
 * the ignored assets/private/ folder.
 */
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildReferences } from "../lib/references.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const ASSETS = join(ROOT, "apps/web/public/assets");

/** @type {import("../lib/etl-plugins.mjs").EtlPlugin} */
export default {
  name: "reviewed-references",
  title: "Check the reviewed references and write one small file per surah for the app",
  role: "derive",
  default: true,
  reads: ["packages/etl/data/references (works, references by surah, contributors, imports)", "the app's word files, to check word numbers"],
  writes: ["apps/web/public/assets/refs/hafs-kfqc (nothing at all while no reference is approved)"],
  gates: ["pnpm gate:scripture", "pnpm gate:notices"],
  async run(args = []) {
    const flag = (name, usual) => {
      const at = args.indexOf(name);
      if (at === -1) return usual;
      if (!args[at + 1] || args[at + 1].startsWith("--")) throw new Error(`${name} needs a folder after it.`);
      return resolve(args[at + 1]);
    };
    // One without the other would mix a private set into the public files, or the reverse.
    if (args.includes("--from") !== args.includes("--out")) throw new Error("Give --from and --out together, or neither.");
    const from = flag("--from", join(ROOT, "packages/etl/data/references"));
    const out = flag("--out", join(ASSETS, "refs/hafs-kfqc"));
    const done = await buildReferences({ from, out, wordsDir: join(ASSETS, "words/hafs-kfqc"), today: new Date().toISOString().slice(0, 10) });
    console.log(done.references ? `${done.references} checked references in ${done.shards} surahs; ${done.waiting} not yet checked, left out.` : `No checked reference yet, so nothing is written (${done.waiting} waiting).`);
  },
};
