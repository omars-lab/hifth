#!/usr/bin/env node
/**
 * CI gate: JS bundle budget. The web app's total gzipped JS must stay under
 * 230 KB (PLAN §6 set 150; raised 2026-09-27, 2026-10-11, 2026-11-10, 2026-11-16, 2026-11-20 and 2026-12-29 on measured start-up sweeps —
 * see the optimizing-performance skill). Runs after `pnpm build`.
 *
 * The budget alone was not enough, and performance.md ⑤ named why: **it notices at the
 * cliff rather than on the slope.** At 108 KB against 150 there are forty
 * kilobytes of headroom, and nothing distinguishes a PR that spends nine of them
 * from a PR that spends none — both print "OK". Loop 6b's pack manager and Loop
 * 7's polish both land in the bundle, and the first time anyone would have been
 * told is the commit that runs out.
 *
 * So the gate carries a **baseline**: `scripts/budget-baseline.json`, committed,
 * holding what each chunk weighed last time someone looked. Every run prints the
 * delta, and a move of more than a kilobyte in **either direction** fails until
 * the baseline is updated and committed. That is the whole mechanism, and it is
 * chosen for where the number ends up: a reviewer reading a diff sees
 *
 *     -  "assets/index.js": 100249,
 *     +  "assets/index.js": 109461,
 *
 * which is "this PR adds 9 KB" in the one place a human is already looking. A
 * printed line in a CI log is not that. It is the same trade the golden images
 * already make — an accepted baseline is the gate agreeing with you, which is
 * worth nothing unless you looked.
 *
 * **Why a committed baseline and not a build of `main`.** Diffing against the
 * merge base is the obvious alternative and it was rejected: it doubles the build
 * in CI, it cannot run at all on a machine that is offline or on a detached
 * checkout, and — decisively — it puts the number nowhere a person reads. The
 * committed file costs one `make budget-update` on the PRs that move bytes, and
 * in exchange the history of this bundle's weight is `git log -p` on one file.
 *
 * **Why a tolerance rather than an exact match.** The chunk *hash* is not stable
 * even where the bytes are: three builds of this app's app chunk — one in CI, two
 * here — produced `index-CywQJkCX.js`, `index-C_PRj0XG.js` and `index-M-HaqE5a.js`,
 * all 97.9 KB gz. Which is why the baseline is keyed on the name with the hash
 * removed, and why the *size* is compared with room in it. A kilobyte is under 1%
 * of the bundle, comfortably above any compression noise, and small enough that
 * nothing anyone would call a feature slips under it. It absorbs drift; it does
 * not absorb a change.
 *
 * Run: `pnpm gate:budget`. Accept a new baseline with `make budget-update`.
 */
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

// HIFTH_GATE_ROOT points the check at a made-up build in its own tests.
const ROOT = process.env.HIFTH_GATE_ROOT ?? new URL("..", import.meta.url).pathname;
const DIST = join(ROOT, "apps", "web", "dist");
const BASELINE = join(ROOT, "scripts", "budget-baseline.json");
const BUDGET_GZ = 230 * 1024;

/** How far the total may drift before someone has to look. See the docblock. */
const TOLERANCE_GZ = 1024;

const UPDATE = process.argv.includes("--update");

if (!existsSync(DIST)) {
  console.error("gate:budget — dist/ not found; run `pnpm --filter @hifth/web build` first");
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

/**
 * Vite hashes the content into the filename, so `assets/index-C_PRj0XG.js` names
 * a different file on every build of a changed chunk. The baseline is keyed by
 * the name with that hash removed — otherwise every entry would be "new" and the
 * delta would be unreadable exactly when it matters most.
 */
const stable = (name) => name.replace(/-[A-Za-z0-9_-]{8}(?=\.js$)/, "");

// Count all shipped .js (app + workbox + SW). Exclude sourcemaps.
const jsFiles = walk(DIST).filter((f) => f.endsWith(".js") && !f.endsWith(".map"));
// The limit is about what a phone downloads to run the app. The build also copies the design
// pages under docs/, and a page may link a helper script for a reader to open; the app never
// loads those, so they are not weighed (found 2026-12-21, when one such link spent 0.9 KB of the
// app's room). The checks further down for code that must not ship still read every script.
const appFiles = jsFiles.filter((f) => !f.startsWith(join(DIST, "docs") + "/"));
let totalGz = 0;
const rows = [];
const measured = {};
for (const f of appFiles) {
  const gz = gzipSync(readFileSync(f)).length;
  const name = f.replace(DIST + "/", "");
  totalGz += gz;
  rows.push([name, gz]);
  measured[stable(name)] = gz;
}
rows.sort((a, b) => b[1] - a[1]);

// The commentary drawer must not ride along in a build with nothing to show in
// it. It did once: read through `import.meta.env`, the pitch switch was not a
// constant the bundler could fold, and the whole commentary sheet shipped
// unused, pushing the app over this budget. The drawer is drawn only when a
// build has a commentary source (the pitch, or a live service it was built
// for); the pitch's held book and its demo library only in the pitch. The marker is a name only the
// drawer's own code writes, not one of its words: those live in the shared word
// list with every other screen's, so they are in every build.
const PITCH = Boolean(process.env.VITE_PITCH);
const LIVE = Boolean(process.env.VITE_TAFSIR_QF_BASE && process.env.VITE_TAFSIR_QF_ID);
const MUST_BE_ABSENT = [
  ...(PITCH || LIVE ? [] : ["data-tall"]),
  ...(PITCH ? [] : ["private/study-quran", "data-library-door", "sample-lamp", "hifth.library.demo"]),
];
const leaked = jsFiles.flatMap((f) => {
  const src = readFileSync(f, "utf8");
  return MUST_BE_ABSENT.filter((s) => src.includes(s)).map((s) => `${f.replace(DIST + "/", "")}: "${s}"`);
});
if (leaked.length) {
  console.error(
    "gate:budget — FAIL: commentary code is in a build with no commentary source.\n" +
      leaked.map((l) => `  ${l}`).join("\n") +
      "\n  Check that PITCH (src/pitch/pitch.ts) and LIVE_TAFSIR (src/tafsir/quran-foundation.ts)" +
      "\n  still read their build-time literals.",
  );
  process.exit(1);
}

// The developer page is for the laptop's dev server alone (docs/design/app-pages.md ②):
// no build may carry it, the pitch build included. The marker is an attribute only that
// page writes.
const developer = jsFiles
  .filter((f) => readFileSync(f, "utf8").includes("data-developer-page"))
  .map((f) => `  ${f.replace(DIST + "/", "")}: "data-developer-page"`);
if (developer.length) {
  console.error(
    "gate:budget — FAIL: the developer page is in a build.\n" +
      developer.join("\n") +
      "\n  Check that App.tsx still reaches it only behind import.meta.env.DEV.",
  );
  process.exit(1);
}

// "My teachers" sends a reader's mistakes to someone, so it stays out of every build until the
// owner says a real reader may use it (docs/design/books-and-references.md ⑤). The markers are
// attributes only its own parts write.
const teachers = jsFiles
  .filter((f) => !process.env.VITE_TEACHERS && /data-(my-teachers|ask-teacher|teacher-answers)/.test(readFileSync(f, "utf8")))
  .map((f) => `  ${f.replace(DIST + "/", "")}`);
if (teachers.length) {
  console.error(
    "gate:budget — FAIL: My teachers is in a build that did not ask for it.\n" +
      teachers.join("\n") +
      "\n  Check that TEACHERS (src/teachers/in-build.ts) still reads its build-time literal.",
  );
  process.exit(1);
}

const kb = (b) => (b / 1024).toFixed(1);
const signed = (b) => `${b >= 0 ? "+" : "−"}${kb(Math.abs(b))}`;

if (UPDATE) {
  writeFileSync(
    BASELINE,
    `${JSON.stringify(
      {
        $comment: [
          "What the shipped JS weighed, gzipped, the last time someone accepted it.",
          "gate:budget fails when the total moves more than 1 KB in either direction,",
          "so this file's diff is where a PR's effect on bundle size is read.",
          "Keys have vite's content hash stripped; see `stable` in gate-budget.mjs.",
          "Regenerate with `make budget-update` — and look at the diff before committing.",
        ],
        totalGz,
        chunks: Object.fromEntries(Object.entries(measured).sort(([a], [b]) => a.localeCompare(b))),
      },
      null,
      2,
    )}\n`,
  );
  console.log(`gate:budget — baseline rewritten: ${kb(totalGz)} KB gz across ${rows.length} files`);
  console.log("  Review `git diff -- scripts/budget-baseline.json` before committing.");
  process.exit(0);
}

if (!existsSync(BASELINE)) {
  console.error(
    "gate:budget — FAIL: no baseline at scripts/budget-baseline.json.\n" +
      "  The gate compares this build against what was last accepted; without the file it\n" +
      "  can only tell you whether you have hit the cliff. Run `make budget-update`.",
  );
  process.exit(1);
}

const baseline = JSON.parse(readFileSync(BASELINE, "utf8"));
const was = baseline.chunks ?? {};

for (const [name, gz] of rows) {
  const before = was[stable(name)];
  const note = before === undefined ? "new" : signed(gz - before);
  console.log(`  ${kb(gz).padStart(6)} KB gz  ${note.padStart(7)}  ${name}`);
}
for (const name of Object.keys(was)) {
  if (!(name in measured)) console.log(`  ${"—".padStart(6)} KB gz  ${"gone".padStart(7)}  ${name}`);
}

const budgetKb = (BUDGET_GZ / 1024).toFixed(0);
if (totalGz > BUDGET_GZ) {
  console.error(`gate:budget — FAIL: ${kb(totalGz)} KB gz > ${budgetKb} KB budget`);
  process.exit(1);
}

// What a reader downloads before the first page can be used: the main script,
// the English words and the style sheet. The total above cannot see code move
// from a late-loading file into start-up, and start-up time does not grow
// smoothly: it goes up about 150 ms at a time (docs/performance.md ⑳). Measured
// 2026-11-11: the step from about 2140 ms to about 2290 ms is near 160 KB, the
// app is at 170 KB, and 190 KB still read 2290 ms, so the limit was 185. Measured
// 2026-11-14 (item ㉑): 159.5 KB reads about 2107 ms and 162.6 KB about 2257, so
// the step sits between them. 161 keeps the app on the lower step. Measured again
// 2026-12-29 by adding filler to the main script, run alone, from a first download
// of 159.8 KB (compressed sizes): up to 163.4 KB every run was fast (2104-2110 ms),
// 164.5 was mixed (2137), 166.7 slow (2255). So the step is between 163.4 and
// 164.5 KB: it is not a fixed point on this three-file total (162.6 read slow on
// 2026-11-14, with a different split between the files). 162 stays 1.4 KB under the
// last all-fast point (docs/performance.md item 26).
const STARTUP_GZ = 162 * 1024;
const startupFiles = walk(DIST)
  .map((f) => f.replace(DIST + "/", ""))
  .filter((n) => /^assets\/(index|en\.gen)-[A-Za-z0-9_-]{8}\.(js|css)$/.test(n));
const startupGz = startupFiles.reduce((sum, n) => sum + gzipSync(readFileSync(join(DIST, n))).length, 0);
if (startupFiles.length) console.log(`  start-up download: ${kb(startupGz)} KB gz of ${kb(STARTUP_GZ)} (main script, English words, style sheet)`);
// Some panels' words load with the panel, not at start-up (sign-in ⑳, i18n.md).
// Pulled back into start-up a set would weigh about a kilobyte, under the drift
// the baseline absorbs, so look for each by name. The marker is a key of that
// pack; keys survive minifying.
const LATER_WORDS = [
  { what: "account section's", marker: "accountLeaves", folder: "account", reader: "account-words.ts" },
  { what: "record panel's", marker: "mapCaveat", folder: "record", reader: "record-words.ts" },
  { what: "info panel's", marker: "langSectionNote", folder: "info", reader: "info-words.ts" },
];
for (const { what, marker, folder, reader } of LATER_WORDS) {
  const atStart = startupFiles.filter((n) => readFileSync(join(DIST, n), "utf8").includes(marker));
  if (!atStart.length) continue;
  console.error(
    `gate:budget — FAIL: the ${what} words are in the start-up download.\n` +
      atStart.map((n) => `  ${n}: "${marker}"`).join("\n") +
      `\n  They belong in their own pack (apps/web/src/messages/${folder}/), read through` +
      `\n  ${reader}, so a reader who never opens it never downloads them.`,
  );
  process.exit(1);
}
if (startupGz > STARTUP_GZ) {
  console.error(
    `gate:budget — FAIL: the start-up download is ${kb(startupGz)} KB gz, over its ${kb(STARTUP_GZ)} KB limit.\n` +
      "  Past this size the app takes about 150 ms longer to be usable on a slow phone.\n" +
      "  Move what the first page does not need into a file that loads later (the\n" +
      "  optimizing-performance skill), or measure again with `make perf-sweep` before raising it.",
  );
  process.exit(1);
}

const drift = totalGz - baseline.totalGz;
if (Math.abs(drift) > TOLERANCE_GZ) {
  console.error(
    `gate:budget — FAIL: the bundle moved ${signed(drift)} KB ` +
      `(${kb(baseline.totalGz)} → ${kb(totalGz)} KB gz), more than the ` +
      `${kb(TOLERANCE_GZ)} KB the baseline absorbs quietly.\n` +
      `  This is not the budget — there are still ${kb(BUDGET_GZ - totalGz)} KB of headroom.\n` +
      "  It is the slope rather than the cliff, which is the whole reason the baseline\n" +
      "  exists. If the move is intended, run `make budget-update` and commit\n" +
      "  scripts/budget-baseline.json so the number lands in the diff a reviewer reads.\n" +
      "  A shrink fails too, on purpose: unrecorded headroom is headroom the next change\n" +
      "  spends without anyone seeing it go.",
  );
  process.exit(1);
}

console.log(
  `gate:budget — OK (${kb(totalGz)} KB gz / ${budgetKb} KB budget, ` +
    `${signed(drift)} KB against the baseline)`,
);
