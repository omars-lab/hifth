#!/usr/bin/env node
/**
 * Which build carries which feature, in one table that the reader's page and
 * the checks both read, so neither can say something the other does not.
 *
 * Why: the owner asked (2026-12-29) that a feature left out of a build is not
 * in it at all, and that one page says which build has what. Each feature was
 * already a switch the bundler folds, but the page did not exist and only some
 * left-out features were looked for in what was built.
 *
 *   node scripts/build-features.mjs page           write docs/design/builds-and-features.md
 *   node scripts/build-features.mjs page --check   fail if that page is out of date
 *   node scripts/build-features.mjs check <folder> --build <website|store|pitch>
 *        read a built folder: every feature that build leaves out has no code
 *        and no data in it, and every feature it carries has both (so a marker
 *        that stopped meaning anything is noticed, not passed)
 *
 * Exit 0 it holds, 1 it does not, 2 it could not look.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const PAGE = "docs/design/builds-and-features.md";

/** The builds other people get, and the settings each is made with. */
export const BUILDS = {
  website: { name: "The website", who: "anyone, at hifth.app", env: {} },
  store: { name: "The App Store app", who: "anyone, once it is uploaded", env: { VITE_NO_RECITATION: "1", VITE_NO_TAJWEED: "1" } },
  pitch: { name: "The private demo", who: "only The Study Quran's team, shown in a room", env: { VITE_PITCH: "1" } },
};

/**
 * Every feature a build can leave out. `on` reads a build's settings the way
 * apps/web/vite.config.ts does. `code` holds names only that feature's own code
 * writes; `data` holds its folders. `off` says why a build goes without it.
 * `constant` is the switch in vite.config.ts; a test holds the two lists together.
 */
export const FEATURES = [
  {
    id: "recitation", name: "Listening to the recitation", constant: "__RECITATION__",
    on: (env) => !env.VITE_NO_RECITATION, code: ["verses.quran.com"], data: [],
    off: "The audio's terms allow personal use only, so a store app needs its owner's written yes.",
  },
  {
    id: "tajweed", name: "Tajweed colours", constant: "__TAJWEED__",
    on: (env) => !env.VITE_NO_TAJWEED, code: ["/skins"], data: ["assets/skins"],
    off: "Their data's terms clash with Apple's, so a store app needs the author's written yes.",
  },
  {
    id: "commentary", name: "The commentary's drawer", constant: "__PITCH__",
    on: (env) => Boolean(env.VITE_PITCH || (env.VITE_TAFSIR_QF_BASE && env.VITE_TAFSIR_QF_ID)), code: ["data-tall"], data: [],
    off: "There is no commentary we may show the public yet.",
  },
  {
    id: "study-quran", name: "The Study Quran's own notes, and the sample library", constant: "__PITCH__",
    on: (env) => Boolean(env.VITE_PITCH), code: ["private/study-quran", "data-library-door", "sample-lamp", "hifth.library.demo"], data: ["assets/private"],
    off: "The book belongs to its publisher. It is shown to them and to nobody else.",
  },
  {
    id: "live-commentary", name: "A commentary fetched from Quran.com", constant: "__LIVE_TAFSIR__",
    on: (env) => Boolean(env.VITE_TAFSIR_QF_BASE && env.VITE_TAFSIR_QF_ID), code: [], data: [],
    off: "No commentary service has been chosen.",
  },
  {
    id: "references", name: "\"This verse is explained in this book\"", constant: "__REFERENCES__",
    on: (env) => Boolean(env.VITE_PITCH || env.VITE_REFERENCES), code: ["private/references"], data: [],
    off: "No reference has been checked by a person yet. The demo shows a made-up sample.",
  },
  {
    id: "same-root", name: "The \"same root\" panel", constant: "__ROOTS__",
    on: (env) => Boolean(env.VITE_ROOTS), code: ["own-roots"], data: ["assets/roots", "assets/private/own-roots"],
    off: "Its table of word roots waits to be checked by a person.",
  },
  {
    id: "teachers", name: "Sending mistakes to a teacher", constant: "__TEACHERS__",
    on: (env) => Boolean(env.VITE_TEACHERS), code: ["data-my-teachers", "data-ask-teacher", "teacher-answers"], data: [],
    off: "It sends a reader's record to someone, so it waits for the owner's yes.",
  },
  {
    id: "developer", name: "The developer's page", constant: null,
    on: () => false, code: ["data-developer-page"], data: [],
    off: "It is a tool for building the app, only on the laptop it is built on.",
  },
];

/** Switches in vite.config.ts that are not features a reader could miss. */
export const NOT_FEATURES = ["__SOURCE_COMMIT__"];

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(join(dir, d.name)) : [join(dir, d.name)]));
}

/** What is wrong with a built folder, one line each; none when it is what the build says. */
export function wrongIn(folder, build) {
  const { env } = BUILDS[build];
  // Source maps hold the original source, comments and all, and are never run.
  const code = files(folder).filter((f) => f.endsWith(".js")).map((f) => [relative(folder, f), readFileSync(f, "utf8")]);
  const has = (path) => existsSync(join(folder, path)) && files(join(folder, path)).length > 0;
  return FEATURES.flatMap((f) => {
    if (!f.on(env)) {
      return [
        ...f.code.flatMap((mark) => code.filter(([, text]) => text.includes(mark)).map(([name]) => `${f.name} is left out of this build, but its code is in ${name} ("${mark}")`)),
        ...f.data.filter(has).map((path) => `${f.name} is left out of this build, but its files are in ${path}`),
      ];
    }
    return f.code.filter((mark) => !code.some(([, text]) => text.includes(mark))).map((mark) => `${f.name} should be in this build, but nothing in it says "${mark}": the feature is gone, or its marker in scripts/build-features.mjs is out of date`);
  });
}

export function page() {
  const ids = Object.keys(BUILDS);
  const rows = FEATURES.map((f) => `| ${f.name} | ${ids.map((id) => (f.on(BUILDS[id].env) ? "✓" : "–")).join(" | ")} | ${f.off} |`);
  const boxes = ids.map((id) => {
    const on = FEATURES.filter((f) => f.on(BUILDS[id].env)).map((f) => f.name.replace(/"/g, "'"));
    return `  app --> ${id}["<b>${BUILDS[id].name}</b><br/>adds: ${on.length ? on.join(",<br/>") : "nothing more"}"]`;
  });
  return `# Which build of Hifth carries which feature?

*Written by \`scripts/build-features.mjs\` from the switches themselves. Don't edit it by hand: change the table in that file and run \`make builds-page\`.*

There is one app and three builds of it. The mus'haf pages, the look-alike verses, bookmarks, notes,
marks and the record of what a reader opened are in every one.

\`\`\`mermaid
flowchart LR
  app["One app:<br/>pages, look-alikes, notes,<br/>marks, bookmarks, record"]
${boxes.join("\n")}
\`\`\`

| Feature | ${ids.map((id) => BUILDS[id].name).join(" | ")} | Why a build goes without it |
| --- | ${ids.map(() => ":---:").join(" | ")} | --- |
${rows.join("\n")}

## Who gets each build?

${ids.map((id) => `- **${BUILDS[id].name}:** ${BUILDS[id].who}.`).join("\n")}

## Is a left-out feature really gone, or only hidden?

Gone. Each time a build is made, a check reads the finished files. It fails if a left-out feature's
code or data is in them, and it also fails if a feature that should be there is not.
`;
}

function main(argv) {
  const [what, ...rest] = argv;
  if (what === "page") {
    const at = join(ROOT, PAGE);
    if (!rest.includes("--check")) {
      writeFileSync(at, page());
      console.log(`${PAGE} written`);
      return 0;
    }
    if (existsSync(at) && readFileSync(at, "utf8") === page()) {
      console.log(`build-features: OK, ${PAGE} says what the switches say`);
      return 0;
    }
    console.error(`build-features: FAIL: ${PAGE} is not what the switches say. Run: make builds-page`);
    return 1;
  }
  const build = rest[rest.indexOf("--build") + 1];
  if (what !== "check" || !rest.includes("--build") || !BUILDS[build] || !rest[0] || rest[0].startsWith("--")) {
    console.error("usage: build-features.mjs page [--check] | check <folder> --build <website|store|pitch>");
    return 2;
  }
  if (!existsSync(join(rest[0], "index.html"))) {
    console.error(`build-features: no built app at ${rest[0]}. Make the build first.`);
    return 2;
  }
  const wrong = wrongIn(rest[0], build);
  if (wrong.length) {
    console.error(`build-features: FAIL: ${rest[0]} is not ${BUILDS[build].name.toLowerCase()}:\n  ${wrong.join("\n  ")}`);
    return 1;
  }
  console.log(`build-features: OK, ${BUILDS[build].name.toLowerCase()} carries ${FEATURES.filter((f) => f.on(BUILDS[build].env)).length} of the ${FEATURES.length} optional features and no trace of the rest`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
