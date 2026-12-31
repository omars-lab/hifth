#!/usr/bin/env node
/**
 * CI gate: the reader decides who sees their data (owner, 2026-11-12,
 * sharpening 2026-11-08's "not unless it is in the reader's interest and under
 * their control"). The revision record and the confusion-jump record, the same
 * kind of thing (see RECORDS below), go nowhere until the reader presses a
 * button that says what goes and to whom. In code that means neither leaves by
 * accident: every way off the device is a deliberate act this gate has to be
 * told about.
 *
 * Every other thing this app stores is a preference — a language, a skin, a
 * dismissed notice. The revision record is different in kind: it is a log of
 * when a particular person was reading Qur'an, at what time of night, and which
 * passages they kept going back to. That is a record of someone's worship, and
 * the promise attached to it is that it is theirs alone.
 *
 * A promise like that written in a doc comment is a promise until the first
 * refactor. The failure mode is not malice, it is convenience: a share sheet
 * that wants to include "last revised", a URL builder that takes a state object
 * and gets handed one field too many, an analytics call added to measure
 * engagement. Each is one import away, and none of them looks wrong in review.
 *
 * So the promise is a gate. Four invariants (the fourth is about the app,
 * which can talk to hifth.app for the page):
 *
 *   1. **Nothing that can reach the network may import the record.** The set of
 *      modules allowed to import `revision.ts` or `revision-store.ts` is listed
 *      below, explicitly. Adding an importer means adding it here, which is the
 *      point — it turns "should this see the record?" from something nobody asks
 *      into something the build asks on every push.
 *   2. **The record's own modules contain no way out.** No `fetch`, no beacon,
 *      no WebSocket, no URL or query-string construction. Even reachable only
 *      from allowed callers, a serialiser inside the store is a loaded gun.
 *   3. **The record leaves only by the ways the reader chooses, each named in
 *      WAYS_OUT below.** Today there is one: the card at the old address that
 *      carries the reader's marks to hifth.app sends the record too, but only
 *      when the reader ticks the box that says what goes and to whom. The app
 *      hands the record's reader to that card and to nothing else.
 *   4. **Only the files in ASKERS may ask the app a question**, and they hold
 *      no way out of their own. The app answers some questions by talking to
 *      hifth.app, so a question is a way off the device one step removed.
 *
 * Deliberately NOT an ESLint rule. `import/no-restricted-paths` can say "this
 * directory may not import that one", which is the wrong shape: the rule here is
 * a closed allow-list of importers, and expressing it as a growing list of
 * forbidden directories means every new file that builds a URL is unguarded
 * until someone remembers to add it. A gate that is wrong by default is not a
 * gate.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// HIFTH_GATE_ROOT points the check at a made-up tree, so a test can feed it one
// thing it must refuse and one it must pass (scripts/gate-fixture.mjs).
const ROOT = process.env.HIFTH_GATE_ROOT
  ? process.env.HIFTH_GATE_ROOT.replace(/\/?$/, "/")
  : new URL("..", import.meta.url).pathname;

/**
 * The records this check guards, each with the modules that hold it and the
 * closed list of who may import them, and why each one is allowed to.
 *
 * The revision record: `App.tsx` is where a tap lands; `RevisionMap.tsx` is the
 * picture the record exists for — it reads the record and draws it, with no
 * route and no link, and it is the module a "share your progress" button would
 * be added to first. `RevisionDays.tsx` is the same record drawn day by day, and
 * `revision-days.ts` is the count it reads: that count is the record with the
 * days added up, so it is guarded as part of the record, not as a reader of it.
 *
 * The confusion-jump record (docs/design/confusion-jumps.md) is the same kind
 * of thing: a list of where one person's memory of the Qur'an slips, and how
 * often. It leaves the device only in a saved file the reader chooses to make
 * (docs/decisions/confusion-map-export.md), which is why the saved file's
 * module is on its list. Its store is the device's notes store, so that is
 * held to the same rule. The wavy arrow's drawing rule is not the record and is
 * not listed.
 */
const RECORDS = [
  {
    name: "the revision record",
    why: "The record is a log of when someone was reading Qur'an",
    modules: ["packages/core/src/revision.ts", "packages/core/src/revision-days.ts", "apps/web/src/revision-store.ts"],
    files: ["revision", "revision-days", "revision-store"],
    symbols: ["rollUp", "lastSeen", "scopesOf", "dayOf", "daysBetween", "editionOf", "daysOf", "DayCount", "RevisionEvent", "RevisionScope", "DayStamp"],
    allowed: new Map([
      ["apps/web/src/App.tsx", "where a deliberate tap becomes a recorded look, and where the carry card is handed the record (WAYS_OUT)"],
      ["apps/web/src/components/RevisionMap.tsx", "the picture; reads the record, sends nothing"],
      ["apps/web/src/components/RevisionDays.tsx", "the record day by day; reads it, sends nothing"],
      ["apps/web/src/day-rings.ts", "a day's three rings, worked out from its count; sends nothing"],
      ["apps/web/src/use-work.ts", "where a stay on a page or a verse's meaning becomes one event; writes, never reads"],
      ["packages/core/src/revision-days.ts", "the day-by-day count, built on the pure module; part of the record itself"],
      ["apps/web/src/revision-store.ts", "the store is built on the pure module"],
      ["packages/core/src/index.ts", "the barrel that exports it"],
    ]),
  },
  {
    name: "the confusion-jump record",
    why: "The record is a list of where someone's memory of the Qur'an slips",
    modules: ["packages/core/src/confusions.ts", "apps/web/src/bookmark-store.ts"],
    files: ["confusions", "bookmark-store"],
    symbols: [
      "markConfusion",
      "againConfusion",
      "setDestination",
      "setConfusionState",
      "removeConfusion",
      "restoreConfusion",
      "removeLastTime",
      "confusionMarks",
      "confusionsFrom",
      "allConfusions",
      "dismissedConfusions",
      "waslMarks",
      "jumpArrows",
      "arrowsShown",
      "mergeConfusions",
      "isConfusion",
      "Confusion",
      "readConfusions",
      "writeConfusions",
    ],
    allowed: new Map([
      ["apps/web/src/App.tsx", "where a marked jump is made and drawn"],
      ["apps/web/src/useBookmarks.ts", "holds the device's notes and jumps for the app"],
      ["apps/web/src/bookmark-store.ts", "the store is built on the pure module"],
      ["packages/core/src/bookmarks.ts", "the saved file the reader chooses to make"],
      [
        "packages/core/src/marks-copy.ts",
        "puts two saved files together for the copy on hifth.app; pure, sends nothing, and the copy goes only when the reader presses the keep button",
      ],
      [
        "packages/core/src/teacher-copy.ts",
        "builds what a reader sends a teacher, field by field, with no time and no device; pure, sends nothing (TEACHER_COPY says who may)",
      ],
      ["packages/core/src/index.ts", "the barrel that exports it"],
    ]),
  },
  {
    name: "the usage counts",
    why: "The counts are the owner's own record of how they use the app",
    modules: ["apps/web/src/usage.ts", "apps/web/src/usage-store.ts"],
    files: ["usage", "usage-store"],
    symbols: ["countUse", "readUse", "forgetUse", "rollUpUse", "UseFeature", "UseDay"],
    allowed: new Map([
      ["apps/web/src/App.tsx", "where a feature opening becomes one count"],
      ["apps/web/src/use-count.ts", "the two hooks that count an opening, and nothing else"],
      ["apps/web/src/components/UsageReadout.tsx", "the list in the info panel; reads the counts, sends nothing"],
      ["apps/web/src/usage-store.ts", "the store is built on the pure module"],
    ]),
  },
];

/**
 * The ways the record may leave, each one a choice the reader makes on screen.
 * `reader` is the store's function that reads the whole record; in `file` it may
 * appear only in its import and in the `only` spellings, so handing it to a new
 * part of the app means adding that part here, with the button that guards it.
 * (The saved file of jumps is the confusion-jump record's way out; it is guarded
 * by that record's importer list above.)
 */
const WAYS_OUT = [
  {
    file: "apps/web/src/App.tsx",
    reader: "readRecord",
    only: ["readRecord={readRecord}"],
    why: "the carry to hifth.app, sent only when the reader ticks the box that names it",
  },
];

/**
 * Who may ask the app a question (sign-in step 16, docs/design/sign-in.md). The
 * app answers some questions by talking to hifth.app, so a question is a way off
 * the device too, one step removed: the page hands the app something and the
 * app sends it on. Two parts of the page ask.
 *
 * The account section sends on, through the app, Apple's number for the reader,
 * Apple's one-time code (which hifth.app swaps for the ticket that lets it
 * cancel the Apple sign-in) and, for a tester, the invite code they type.
 *
 * The copy of the reader's marks (sign-in step 21c) sends the saved marks file,
 * the same file "Save my marks" writes, and so the marked jumps inside it. It
 * goes only when the reader presses "Keep a copy of my marks on hifth.app",
 * under the sentence that says what goes and who could read it.
 *
 * The revision record and the usage counts go with neither: the askers may not
 * import them (invariant 1 already says so, and the tests prove it), and they
 * hold no way out of their own.
 *
 * `text` is whether the file may hand the app words of its own with a question.
 * Only the question helpers may: the invite code a tester types, and the marks
 * file the reader chose to keep.
 *
 * The question helper lives in its own small file (ask-app.ts), so the start of
 * the app does not load it; an import from there or from native-bridge counts.
 */
const ASKERS = new Map([
  ["apps/web/src/account.ts", { text: true, why: "the account section's questions; hands the app only the typed invite code" }],
  ["apps/web/src/components/Account.tsx", { text: false, why: "the account section; asks through account.ts, hands the app nothing of its own" }],
  ["apps/web/src/marks-copy.ts", { text: true, why: "the copy's questions; hands the app the marks file only when the reader presses the keep button" }],
]);
const ASK = /\bimport\s*\{[^}]*\baskApp\b[^}]*\}\s*from\s*["'][^"']*(?:native-bridge|ask-app)(\.(js|ts))?["']/;

/**
 * The copy a reader sends a teacher they chose (docs/design/books-and-references.md ⑤). One file
 * builds it, one draws it with the Send button that names the teacher, and one talks to the
 * teachers' site. Asking a question goes the same way, from its own Send button. Each is listed with who may import it, so nothing else in the app can build a
 * copy or reach the site..
 */
const TEACHER_COPY = [
  { file: "teacher-copy", allowed: ["apps/web/src/teachers/MyTeachers.tsx", "apps/web/src/teachers/teach-site.ts"], why: "builds the copy a teacher is sent" },
  { file: "questions", allowed: ["MyTeachers.tsx", "AskTeacher.tsx", "TeacherAnswers.tsx"].map((f) => `apps/web/src/teachers/${f}`), why: "holds what the reader asked their teacher, and asks the site for answers" },
  { file: "teach-site", allowed: ["MyTeachers.tsx", "AskTeacher.tsx", "TeacherAnswers.tsx", "questions.ts", "trouble.ts"].map((f) => `apps/web/src/teachers/${f}`), why: "is the app's one way to the teachers' site" },
];

/** Ways out of the device. Matched as plain substrings — a grep, not a parse. */
const ESCAPE_HATCHES = [
  "fetch(",
  "XMLHttpRequest",
  "sendBeacon",
  "WebSocket",
  "EventSource",
  "new URL(",
  "URLSearchParams",
  "location.href",
  "location.hash",
  "location.search",
  "serializeState",
];

/** Every source file that could plausibly import anything. Tests included. */
function sources() {
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      if (entry === "node_modules" || entry === "dist" || entry.startsWith(".")) continue;
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(ts|tsx|mts|mjs)$/.test(entry)) out.push(full);
    }
  };
  for (const root of ["packages", "apps", "scripts"]) walk(join(ROOT, root));
  return out;
}

const failures = [];

// ── Invariant 1: a closed allow-list of importers ────────────────────────────
//
// Matches the module by basename rather than by resolved path: `./revision.js`,
// `../revision-store.js` and `@hifth/core/revision.js` are the same reach, and a
// gate that only knew one spelling would be trivially side-stepped by another.
//
// The extension is optional, and that is not a nicety: core is authored with the
// `.js` suffix ESM requires, but the app is bundled by Vite and omits it — which
// is how `App.tsx`, the one production importer this gate was written for, slipped
// past the pattern meant to catch it. The gate still passed, because it passes
// when it finds nothing. (This comment may not spell an import out: invariant 1
// reads the file as text, and prose is text.)
const importsOf = (record) => ({
  file: new RegExp(`\\bfrom\\s+["'][^"']*\\/(${record.files.join("|")})(\\.(js|ts|tsx))?["']`),
  barrel: new RegExp(
    `\\bimport\\s*(?:type\\s*)?\\{[^}]*\\b(${record.symbols.join("|")})\\b[^}]*\\}\\s*from\\s*["']@hifth\\/core["']`,
    "s",
  ),
});

for (const record of RECORDS) {
  const imports = importsOf(record);
  for (const file of sources()) {
    const rel = relative(ROOT, file);
    // A test proving the record stays put has to be able to see it.
    if (rel.endsWith(".test.ts") || rel.endsWith(".test.tsx")) continue;
    const text = readFileSync(file, "utf8");
    if (!imports.file.test(text) && !imports.barrel.test(text)) continue;
    if (record.allowed.has(rel)) continue;
    failures.push(
      `${rel} imports ${record.name}.\n` +
        `    ${record.why}, and it does not\n` +
        `    leave the device. If this module genuinely needs it and cannot send it\n` +
        `    anywhere, add it to that record's allowed list in this file with the reason.`,
    );
  }
}

// ── Invariant 1b: who may build a teacher's copy, or reach the teachers' site ─
for (const way of TEACHER_COPY) {
  const imports = new RegExp(`(?:\\bfrom\\s+|\\bimport\\s*\\(\\s*|\\bimport\\s+)["'][^"']*\\/${way.file}(\\.(js|ts))?["']`);
  for (const file of sources()) {
    const rel = relative(ROOT, file);
    if (/\.test\.(ts|tsx|mjs)$/.test(rel) || way.allowed.includes(rel) || !imports.test(readFileSync(file, "utf8"))) continue;
    failures.push(
      `${rel} imports ${way.file}, which ${way.why}.\n` +
        `    A reader's mistakes go to a teacher only from the Send button that names them.\n` +
        `    If this file is that button, add it to TEACHER_COPY in this file and say why.`,
    );
  }
}

// ── Invariant 2: no way out inside the record's own modules ──────────────────
for (const rel of RECORDS.flatMap((r) => r.modules)) {
  const text = readFileSync(join(ROOT, rel), "utf8");
  // Strip block comments: this very file's prose names every hatch it forbids,
  // and so does the store's header. A gate that cannot survive being explained
  // is a gate that gets deleted.
  const code = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  for (const hatch of ESCAPE_HATCHES) {
    if (code.includes(hatch)) {
      failures.push(
        `${rel} contains \`${hatch}\` — the record's own modules must hold no way ` +
          `off the device, even one only reachable from an allowed caller.`,
      );
    }
  }
}

// ── Invariant 3: the record's reader goes only where the reader chooses ──────
for (const way of WAYS_OUT) {
  let code;
  try {
    code = readFileSync(join(ROOT, way.file), "utf8");
  } catch {
    continue; // a made-up tree without the app; the importer list still holds
  }
  code = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const renamed = new RegExp(`\\b${way.reader}\\s+as\\b`).test(code);
  let rest = code.replace(/\bimport\s*\{[^}]*\}\s*from\s*["'][^"']*revision-store(\.js)?["']/g, (m) =>
    m.replace(new RegExp(`\\b${way.reader}\\b,?`), ""),
  );
  for (const spelling of way.only) rest = rest.split(spelling).join("");
  if (renamed || new RegExp(`\\b${way.reader}\\b`).test(rest)) {
    failures.push(
      `${way.file} uses ${way.reader} outside the carry card.\n` +
        `    The whole record goes only by a way the reader chooses on screen:\n` +
        `    ${way.why}. A new way out needs its own button, saying what goes and\n` +
        `    to whom, and its own entry in WAYS_OUT in this file.`,
    );
  }
}

// ── Invariant 4: a closed list of who asks the app, and no way out in them ───
const uncommented = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
for (const file of sources()) {
  const rel = relative(ROOT, file);
  if (rel.endsWith(".test.ts") || rel.endsWith(".test.tsx") || rel.includes("/e2e/")) continue;
  const code = uncommented(readFileSync(file, "utf8"));
  const asker = ASKERS.get(rel);
  if (!asker) {
    if (ASK.test(code)) {
      failures.push(
        `${rel} asks the app a question.\n` +
          `    The app answers some questions by talking to hifth.app, so a question is a\n` +
          `    way off the device. Only the files in ASKERS in this file may ask; add\n` +
          `    this one there with what it hands the app and why.`,
      );
    }
    continue;
  }
  for (const hatch of ESCAPE_HATCHES) {
    if (code.includes(hatch)) {
      failures.push(`${rel} contains \`${hatch}\` — a file that asks the app holds no way off the device of its own.`);
    }
  }
  if (!asker.text && /\btext\s*:/.test(code)) {
    failures.push(`${rel} hands the app words with a question. Only the files ASKERS marks may (${asker.why}).`);
  }
}

// A gate whose allow-list points at deleted files silently guards nothing.
for (const rel of ASKERS.keys()) {
  try {
    statSync(join(ROOT, rel));
  } catch {
    failures.push(`The list of askers names ${rel}, which no longer exists — prune it.`);
  }
}
for (const [rel] of RECORDS.flatMap((r) => [...r.allowed])) {
  try {
    statSync(join(ROOT, rel));
  } catch {
    failures.push(`The allowed list names ${rel}, which no longer exists — prune it.`);
  }
}

if (failures.length > 0) {
  console.error("gate:revision-privacy — FAILED\n");
  for (const f of failures) console.error(`  ✗ ${f}\n`);
  process.exit(1);
}

console.error(
  `gate:revision-privacy — OK (${RECORDS.flatMap((r) => r.modules).length} record modules, ` +
    `${RECORDS.reduce((n, r) => n + r.allowed.size, 0)} permitted importers, ${ASKERS.size} askers, ` +
    `${ESCAPE_HATCHES.length} hatches checked)`,
);
