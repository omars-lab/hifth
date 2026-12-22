// May the store build be sent to Apple? Two things must both hold.
//
// 1. The owner's choice. The question "does the App Store release go out now,
//    without the 'same root' panel and the tajweed colours, or wait for the two
//    written permissions?" (docs/design/store-upload-licence-choice.md) must be
//    settled on B, release now without the two. A (keep the lock) and C (wait
//    four weeks) keep it shut. The older question, native-testflight-licence,
//    is about the private build going to named testers and opens nothing here.
// 2. The built copy. The choice covers only a store copy that holds neither
//    data set, so the web files inside the app are looked at: no tajweed
//    colour data (assets/skins) and no word-root files (assets/roots, or our
//    own table's folder). When a data set's owner says yes, or our own root
//    table is checked and the panel returns, this rule changes with a new
//    answer in the decision index, not with a flag.
//
// This opens a lock; it sends nothing. The upload is its own step, and it
// needs the owner's yes at the time.
//
//   node scripts/testflight-allowed.mjs                 the choice alone (exit 0 allowed, 1 not)
//   node scripts/testflight-allowed.mjs --web <folder>  the choice and that built copy's web files
//   --register <file>                                   another decision index (for the tests)
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const STORE_CHOICE = "store-upload-licence-choice";
const WITHOUT_THE_TWO = "B";

// What a store copy made under that choice must not hold, by folder.
const LEFT_OUT = [
  ["assets/skins", "the tajweed colour data"],
  ["assets/roots", "the word-root files"],
  ["assets/private/own-roots", "the word-root files"],
];

export function uploadAllowed(register) {
  const row = register.decisions.find((d) => d.id === STORE_CHOICE);
  return Boolean(row && row.status === "decided" && row.decided === WITHOUT_THE_TWO);
}

/** What a built copy's web files hold that the choice leaves out; empty when clean. */
export function leftOutDataIn(webDir) {
  if (!existsSync(webDir) || !statSync(webDir).isDirectory()) {
    throw new Error(`no web files at ${webDir}: build the store copy first (make app-web FLAVOUR=public NO_TAJWEED=1)`);
  }
  return LEFT_OUT.filter(([folder]) => existsSync(join(webDir, folder))).map(([folder, what]) => `${what} (${folder})`);
}

export function uploadVerdict(register, webDir) {
  if (!uploadAllowed(register)) {
    return { ok: false, why: `the owner's choice (${STORE_CHOICE} in docs/decisions.json) does not say "release now without the two"` };
  }
  const found = leftOutDataIn(webDir);
  if (found.length) {
    return {
      ok: false,
      why: `the owner chose a release without the two data sets, and this copy holds ${found.join(" and ")}. Build it again: make app-web FLAVOUR=public NO_TAJWEED=1`,
    };
  }
  return { ok: true, why: "" };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const known = new Set(["--web", "--register"]);
  const opts = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!known.has(args[i]) || args[i + 1] === undefined) {
      console.error(`testflight-allowed: it does not know "${args[i]}". It takes --web <folder> and --register <file>.`);
      process.exit(2);
    }
    opts[args[i].slice(2)] = args[i + 1];
  }
  const path = opts.register ?? fileURLToPath(new URL("../docs/decisions.json", import.meta.url));
  const register = JSON.parse(readFileSync(path, "utf8"));
  let verdict;
  try {
    verdict = opts.web ? uploadVerdict(register, opts.web) : { ok: uploadAllowed(register), why: `the owner's choice (${STORE_CHOICE}) does not allow an upload` };
  } catch (e) {
    verdict = { ok: false, why: e.message };
  }
  if (!verdict.ok) console.error(`  upload locked: ${verdict.why}`);
  process.exit(verdict.ok ? 0 : 1);
}
