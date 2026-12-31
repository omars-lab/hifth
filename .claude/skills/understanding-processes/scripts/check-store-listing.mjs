#!/usr/bin/env node
// Do the words drafted for Apple's store forms still fit Apple's limits, and
// still agree with the app? Reads the listing page (docs/design/store-listing.md),
// where each box Apple asks for sits under a `<!-- field: <name> -->` line, and
// checks each one. Prints one line per field with its length and Apple's limit,
// then any problem, and exits 1 when there is one.
//
//   node .claude/skills/understanding-processes/scripts/check-store-listing.mjs
//   make app-store-listing                       the same, from the repo root
//   --file <path>                                check another listing page (tests)
//   --root <dir>                                 read the app's files from there (tests)
//
// It prints lengths and field names only, never a field's words, so its output
// can go anywhere.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { appWords } from "../../../../scripts/lib/app-words.mjs";

const args = process.argv.slice(2);
const flag = (name) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};
const root = resolve(flag("--root") ?? fileURLToPath(new URL("../../../../", import.meta.url)));
const file = resolve(flag("--file") ?? join(root, "docs/design/store-listing.md"));

// Apple's limits, in characters (App Store Connect's app information and
// version pages, read 2026-11-17).
const LIMITS = {
  name: 30,
  subtitle: 30,
  keywords: 100,
  "promotional-text": 170,
  description: 4000,
  "review-notes": 4000,
  "privacy-answer": undefined,
};
// Apple shows the store page in the reader's language, so each box a reader
// sees has an Arabic twin under the same limit. The review notes and the
// privacy answer are read by Apple, in English.
const SHOWN = ["name", "subtitle", "keywords", "promotional-text", "description"];
for (const name of SHOWN) LIMITS[`${name}-ar`] = LIMITS[name];

/** Each `<!-- field: x -->` line, and the text block or quote right after it. */
export function readFields(page) {
  const fields = {};
  const lines = page.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const marker = lines[i].match(/^<!-- field: ([\w-]+) -->$/);
    if (!marker) continue;
    let j = i + 1;
    const body = [];
    if (lines[j]?.startsWith("```")) {
      for (j++; j < lines.length && !lines[j].startsWith("```"); j++) body.push(lines[j]);
    } else {
      for (; j < lines.length && lines[j].startsWith(">"); j++) body.push(lines[j].replace(/^> ?/, ""));
    }
    fields[marker[1]] = body.join("\n").trim();
  }
  return fields;
}

const read = (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : "");
/** The value after a key in an Apple settings file, as its raw XML. */
const plistValue = (xml, key) => xml.match(new RegExp(`<key>${key}</key>\\s*(<[^>]+/>|<[^>]+>[^<]*</[^>]+>)`))?.[1] ?? "";
// Vowel marks are dropped first, so كَلِمة and كلمة are one word.
const words = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^\p{L}\p{N}']+/u).filter(Boolean);

export function check(page) {
  const fields = readFields(page);
  const problems = [];
  const lines = [];

  for (const [name, limit] of Object.entries(LIMITS)) {
    const text = fields[name];
    if (text === undefined || text === "") {
      problems.push(`${name}: missing (no "<!-- field: ${name} -->" line with text after it)`);
      continue;
    }
    const length = [...text].length;
    lines.push(limit ? `${name}: ${length} of ${limit}` : `${name}: set`);
    if (limit && length > limit) problems.push(`${name}: ${length} characters, ${length - limit} over Apple's ${limit}`);
    if (/[—–]/.test(text)) problems.push(`${name}: has a long dash; the house style uses none`);
    if (/study\s+qur'?an/i.test(text)) problems.push(`${name}: names a book the public listing must not name`);
  }

  const ios = read("native/Hifth/Resources/Info-iOS.plist");
  const mac = read("native/Hifth/Resources/Info-macOS.plist");

  // The store name is the name under the icon.
  // The app has no Arabic display name, so the Arabic store name is the same word.
  for (const key of ["name", "name-ar"]) {
    if (!fields[key]) continue;
    for (const [label, xml] of [["iPad and iPhone", ios], ["Mac", mac]]) {
      if (plistValue(xml, "CFBundleDisplayName") !== `<string>${fields[key]}</string>`) {
        problems.push(`${key}: differs from the ${label} app's display name`);
      }
    }
  }

  // Keywords: Apple already searches the name and subtitle, so a keyword that
  // repeats one of their words spends characters on nothing.
  for (const end of ["", "-ar"]) {
    const key = `keywords${end}`;
    if (!fields[key]) continue;
    const list = fields[key].split(",").map((k) => words(k).join(" "));
    if (list.some((k) => k === "")) problems.push(`${key}: an empty keyword (two commas together, or one at the end)`);
    if (new Set(list).size !== list.length) problems.push(`${key}: a keyword is listed twice`);
    const taken = new Set(words(`${fields[`name${end}`] ?? ""} ${fields[`subtitle${end}`] ?? ""}`));
    const repeats = list.filter((k) => k.split(" ").some((w) => taken.has(w))).length;
    if (repeats) problems.push(`${key}: ${repeats} keyword(s) repeat a word already in the name or subtitle`);
  }

  // "Data Not Collected" must agree with the app's privacy file.
  if (fields["privacy-answer"]) {
    const privacy = read("native/Hifth/Resources/PrivacyInfo.xcprivacy");
    if (fields["privacy-answer"] === "Data Not Collected") {
      if (plistValue(privacy, "NSPrivacyTracking") !== "<false/>") problems.push("privacy-answer: the privacy file says the app tracks");
      if (plistValue(privacy, "NSPrivacyCollectedDataTypes") !== "<array/>") problems.push("privacy-answer: the privacy file lists collected data");
    } else if (plistValue(privacy, "NSPrivacyCollectedDataTypes") === "<array/>") {
      problems.push("privacy-answer: declares collected data, but the privacy file lists none");
    }
  }

  // The export answer lives in both settings files, so Apple does not ask at each upload.
  for (const [label, xml] of [["iPad and iPhone", ios], ["Mac", mac]]) {
    if (plistValue(xml, "ITSAppUsesNonExemptEncryption") !== "<false/>") {
      problems.push(`export answer: the ${label} settings do not say the app uses only exempt encryption`);
    }
  }

  // The first category on the page is the one the Mac app's settings carry.
  const category = page.match(/\*\*Category:\*\* (\w+) first/)?.[1];
  if (!category) problems.push('category: no "**Category:** <name> first" line');
  else if (plistValue(mac, "LSApplicationCategoryType") !== `<string>public.app-category.${category.toLowerCase()}</string>`) {
    problems.push("category: differs from the Mac app's category");
  }

  // Every hifth.app page the listing gives Apple is in the site's files.
  for (const [, path] of page.matchAll(/https:\/\/hifth\.app\/([\w/-]+\.html)/g)) {
    if (!existsSync(join(root, "apps/landing", path))) problems.push(`addresses: hifth.app/${path} is not in the site's files`);
  }

  // The review notes name the report button by the words the app shows.
  if (fields["review-notes"]) {
    const button = appWords("en", root).reportOpen;
    if (!button || !fields["review-notes"].includes(button)) problems.push("review-notes: does not name the report button by the app's own words");
  }

  // What the listing says must be what the store build does (found 2026-12-22 by the apps
  // design page). These catch the honest slip of a sentence that outlived the build; they read
  // the English boxes by a few plain phrases, and the Arabic description by its shape.
  const said = (key, pattern) => pattern.test(fields[key] ?? "");
  // The store build is made without the recitation (native/Makefile.native passes
  // VITE_NO_RECITATION=1), so no box a reader sees may offer it.
  if (/VITE_NO_RECITATION=1/.test(read("native/Makefile.native"))) {
    for (const key of ["promotional-text", "description"]) {
      if (said(key, /\brecit(e|ed|es|ing|ation)\b|\bhear a verse\b/i)) problems.push(`${key}: offers the recitation, which the store build leaves out`);
    }
  }
  // A store build reads one public file from hifth.app each time it opens
  // (native/Hifth/App/AppStatus.swift), so no box may say it asks nothing of the internet.
  if (read("native/Hifth/App/AppStatus.swift").includes("app-status.json")) {
    for (const key of ["review-notes", "promotional-text", "description"]) {
      if (said(key, /nothing (of|from) the internet/i)) {
        problems.push(`${key}: says the app asks nothing of the internet, but a store build reads the launch file each time it opens`);
      }
    }
  }
  // "No account" is true while the apps' privacy file lists nothing collected. The release
  // check refuses to switch sign-in on until that file lists what an account keeps
  // (.claude/skills/deploy-site/scripts/shipped.mjs); from that day these boxes must change too.
  const privacyFile = read("native/Hifth/Resources/PrivacyInfo.xcprivacy");
  if (privacyFile && plistValue(privacyFile, "NSPrivacyCollectedDataTypes") !== "<array/>") {
    for (const key of ["review-notes", "promotional-text", "description"]) {
      if (said(key, /\bno accounts?\b/i)) problems.push(`${key}: says there is no account, but the apps' privacy file lists what an account keeps`);
    }
  }
  // The Arabic description says the same things in the same order, so a line taken out of one
  // and left in the other shows as a different count.
  const listLines = (key) => (fields[key] ?? "").split("\n").filter((line) => line.startsWith("- ")).length;
  if (fields.description && fields["description-ar"] && listLines("description-ar") !== listLines("description")) {
    problems.push(`description-ar: ${listLines("description-ar")} list lines, the English description has ${listLines("description")}`);
  }

  return { lines, problems };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!existsSync(file)) {
    console.log(`no listing page at ${file}`);
    process.exit(1);
  }
  const { lines, problems } = check(readFileSync(file, "utf8"));
  for (const line of lines) console.log(line);
  for (const problem of problems) console.log(`problem: ${problem}`);
  console.log(problems.length ? `${problems.length} problem(s)` : "the listing fits Apple's limits and agrees with the app");
  process.exit(problems.length ? 1 : 0);
}
