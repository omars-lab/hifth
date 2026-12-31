/**
 * ETL plugin — HELD RECITATION (the example the tilawa coach compares a student with).
 *
 * It saves a published recording untouched, in the gitignored private/ folder, with
 * its link, its fingerprint and "no licence stated". It ships nothing: no sound, and
 * no melody line measured from it, goes in the repo or in a build other than the
 * owner's private one. Not a default, because it downloads and because a person must
 * hear a recording before the coach may use it.
 */
import { main } from "../hold-recitation.mjs";

/** @type {import("../lib/etl-plugins.mjs").EtlPlugin} */
export default {
  name: "held-recitation",
  title: "Hold a recitation, untouched, for the tilawa coach to compare a student with",
  role: "hold",
  default: false,
  reads: ["archive.org: Minshawi, surah 58, labelled Nahawand by its uploader"],
  writes: ["private/tilawa/ (gitignored) — never the tree and never the shipped bundle"],
  gates: ["node packages/etl/scripts/hold-recitation.mjs --check"],
  needs: ["a person to hear it and confirm the reciter, the maqam and the verse", "a rights answer before anyone but the owner uses it"],
  run: (args = []) => main(args),
};
