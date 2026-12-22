#!/usr/bin/env node
/**
 * Take the pictures docs/design/commentary-beside-the-page.md embeds: a verse's
 * commentary open beside its page, in the real app.
 *
 * The only build that shows commentary today is the private pitch build, and
 * its notes are a book's text, which never goes in a public picture. So this
 * script works on a COPY of the pitch build, in a folder outside the repo, and
 * before any picture it swaps that copy's notes for made-up ones:
 *
 *   1. deletes the copy's whole private notes folder,
 *   2. writes stand-in files of the same shape, every word invented here,
 *      each file marked `"madeUp": true`,
 *   3. refuses to go on unless every file left in that folder carries the mark,
 *   4. swaps the book's name, its editor's credit and the private build's own
 *      caveat line in the copy's code for made-up ones, so no picture puts
 *      invented words under a real book's name, and refuses to go on if the
 *      name is still anywhere in the copy.
 *
 * Build the copy first (it never touches the browser tests' own build):
 *
 *   cd apps/web && VITE_PITCH=1 VITE_NO_RECITATION=1 pnpm exec vite build --outDir /tmp/hifth-commentary --emptyOutDir
 *   node scripts/shoot-commentary-page.mjs --dist /tmp/hifth-commentary
 *
 *   docs/design/commentary-beside-the-page/note-desk.png     two pages, the note beside them
 *   docs/design/commentary-beside-the-page/note-ipad.png     an iPad held upright
 *   docs/design/commentary-beside-the-page/note-phone.png    a phone
 *   docs/design/commentary-beside-the-page/key.png           who a commentator's initials stand for
 *   docs/design/commentary-beside-the-page/related.png       the verses a note points to
 *   docs/design/commentary-beside-the-page/intro.png         a surah's introduction
 *
 * With --only-swap it stops after step 4, to look at the copy by hand.
 */
import { createServer } from "node:http";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./code-pointers.mjs";

// ── 1 and 2: swap the copy's notes for made-up ones ─────────────────────────

/** Verses per surah. A count of verses, not text. */
export const AYAH_COUNTS = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111,
  110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45,
  83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55,
  78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20,
  56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21,
  11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];
const EDITION = "hafs-kfqc";
/** The verse the pictures open, and the two its made-up note points to. */
export const SHOWN = { surah: 2, ayah: 255 };
const POINTS_TO = [[3, 2], [20, 111]];
// Private-use marks the app reads as "slanted from here" and "to here".
const SLANT_ON = "\uE000";
const SLANT_OFF = "\uE001";

/** The long made-up note: every part of a real note's shape, none of its words. */
export function madeUpNote() {
  return [
    "This note is made up. It stands in for the book's commentary, so that this picture can be shown in public. A real note runs to several paragraphs like this one, set the way the printed page sets them.",
    `Words the book prints in a slanted hand are slanted here too, such as ${SLANT_ON}a made-up term${SLANT_OFF} or ${SLANT_ON}The Title of a Made-up Work${SLANT_OFF}. Commentators are cited by their initials (Aa, Bb). Pressing the initials says who they are.`,
    `A note points to other verses, and each one is a link: see ${POINTS_TO.map(([s, a]) => `${s}:${a}`).join(" and ")}. A verse of the same surah is written as v. 163. The verses a note points to are also listed under it.`,
    "Made-up paragraph four. It is here so the note is long enough to run past the foot of its card, as most real notes do, and the reader can see there is more below.",
    "Made-up paragraph five. Nothing in this note says anything about the verse it sits beside.",
    "Made-up paragraph six, the last one.",
  ];
}

export function madeUpSurah(surah, pageOf) {
  const verses = {};
  for (let ayah = 1; ayah <= AYAH_COUNTS[surah - 1]; ayah++) {
    const ref = `${surah}:${ayah}`;
    const shown = surah === SHOWN.surah && ayah === SHOWN.ayah;
    verses[ref] = {
      ref,
      key: `quran/${EDITION}/${ref}`,
      translation: `Made-up line standing in for the translation of verse ${ref}.`,
      commentary: shown ? madeUpNote() : [`A made-up note for verse ${ref}. It stands in for the book's commentary.`],
    };
  }
  const shard = {};
  if (surah === SHOWN.surah) {
    const from = pageOf(SHOWN.surah, SHOWN.ayah);
    shard[String(SHOWN.ayah)] = {
      edges: POINTS_TO.map(([s, a]) => ({
        type: "related-meaning",
        to: `quran/${EDITION}/${s}:${a}`,
        page: pageOf(s, a),
        dir: { dSurah: s - SHOWN.surah, dPage: pageOf(s, a) - from },
        note: "A made-up line saying why the note points here.",
        src: "study-quran-xref",
      })),
      ext: [],
    };
  }
  return {
    madeUp: true,
    source: "made-up",
    license: "made-up words, written for a public picture",
    edition: EDITION,
    surah,
    title: "A made-up title",
    intro: [
      "This introduction is made up. It stands in for the book's introduction to the surah, which says where and when the surah was revealed and what it is about.",
      "Made-up paragraph two of the introduction. It cites a commentator (Aa) and points to a verse, 3:2, the way a real one does.",
    ],
    verses,
    shard,
    note: "Made-up stand-in for a public picture. Not the book's text.",
  };
}

export const MADE_UP_KEY = {
  madeUp: true,
  source: "made-up",
  license: "made-up words, written for a public picture",
  key: {
    Aa: { who: "A made-up commentator (d. 1200)", work: "A Made-up Commentary" },
    Bb: { who: "Another made-up commentator (d. 1300)", work: "A Second Made-up Commentary", also: "its made-up short name" },
  },
  note: "Made-up stand-in for a public picture.",
};

/** Delete the copy's private folder and write the stand-ins. Returns how many files. */
export function swapNotes(dist) {
  const manifest = JSON.parse(readFileSync(join(dist, "assets/manifest.json"), "utf8"));
  const offset = [0];
  for (const n of AYAH_COUNTS) offset.push(offset[offset.length - 1] + n);
  const pageOf = (surah, ayah) => manifest.ayahPages[offset[surah - 1] + (ayah - 1)];
  const priv = join(dist, "assets/private");
  rmSync(priv, { recursive: true, force: true });
  const dir = join(priv, "study-quran");
  mkdirSync(dir, { recursive: true });
  for (let surah = 1; surah <= 114; surah++) {
    writeFileSync(join(dir, `${surah}.json`), JSON.stringify(madeUpSurah(surah, pageOf)));
  }
  writeFileSync(join(dir, "key.json"), JSON.stringify(MADE_UP_KEY));
  return 115;
}

/** Every file under the copy's private folder, or stop: one without the mark is the book's. */
export function everyNoteIsMadeUp(dist) {
  const bad = [];
  let n = 0;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const file = join(dir, name);
      if (statSync(file).isDirectory()) {
        walk(file);
        continue;
      }
      n++;
      let marked = false;
      try {
        marked = JSON.parse(readFileSync(file, "utf8")).madeUp === true;
      } catch {
        marked = false;
      }
      if (!marked) bad.push(file.slice(dist.length + 1));
    }
  };
  const priv = join(dist, "assets/private");
  if (existsSync(priv)) walk(priv);
  return { n, bad };
}

/** What the private build says about its source, and what the pictures say instead. */
export const NAMES = [
  ["The Study Quran", "A made-up book"],
  ["Seyyed Hossein Nasr, editor-in-chief (HarperOne, 2015)", "Its made-up editor (a made-up publisher, 2000)"],
  ["Shown privately, with the rights-holders, for a collaboration.", "Made-up words, written for a public picture."],
  // The name without "The", as the tips and hints write it. Last, so the lines above match first.
  ["Study Quran", "made-up book"],
];
const TEXT_FILE = /\.(js|html|json|css|webmanifest|txt)$/;

/** Swap the names in every text file of the copy. Returns the files that still hold a real one. */
export function swapNames(dist) {
  const left = [];
  let swapped = 0;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const file = join(dir, name);
      if (statSync(file).isDirectory()) {
        walk(file);
        continue;
      }
      if (!TEXT_FILE.test(name)) continue;
      const before = readFileSync(file, "utf8");
      let after = before;
      for (const [real, madeUp] of NAMES) after = after.split(real).join(madeUp);
      if (after !== before) {
        writeFileSync(file, after);
        swapped++;
      }
      if (/Study Quran|Hossein Nasr|HarperOne/.test(after)) left.push(file.slice(dist.length + 1));
    }
  };
  walk(dist);
  return { swapped, left };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname;
if (isMain) {
  const { values } = parseArgs({
    options: { dist: { type: "string" }, "only-swap": { type: "boolean" }, out: { type: "string" } },
  });
  const log = (ev, extra = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${extra}`);
  const stop = (why) => {
    log("error", `msg="${why}"`);
    process.exit(1);
  };
  if (!values.dist) {
    console.error("usage: node scripts/shoot-commentary-page.mjs --dist <a pitch copy outside the repo>");
    process.exit(2);
  }
  const DIST = resolve(values.dist);
  if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo: this script rewrites its notes folder");
  if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the pitch copy first (see this file's header)`);
  log("swap_start", `dist=${DIST}`);
  const wrote = swapNotes(DIST);
  const { n, bad } = everyNoteIsMadeUp(DIST);
  if (bad.length > 0 || n !== wrote) stop(`the copy still holds ${bad.length} notes file(s) without the made-up mark (${bad.slice(0, 3).join(", ")}); no picture taken`);
  const names = swapNames(DIST);
  if (names.left.length > 0) stop(`the copy still names the real book in ${names.left.length} file(s) (${names.left.slice(0, 3).join(", ")}); no picture taken`);
  log("swap_done", `files=${n} all_made_up=yes code_files_renamed=${names.swapped}`);
  if (values["only-swap"]) process.exit(0);

  // ── serve the copy ─────────────────────────────────────────────────────────
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ttf": "font/ttf", ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg" };
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = resolve(join(DIST, path));
    if (!file.startsWith(DIST)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const url = `http://127.0.0.1:${server.address().port}`;
  log("serve", `url=${url}`);

  // ── the pictures ───────────────────────────────────────────────────────────
  const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/commentary-beside-the-page");
  mkdirSync(OUT, { recursive: true });
  const require = createRequire(join(ROOT, "apps/web/package.json"));
  const { chromium } = require("@playwright/test");
  const browser = await chromium.launch();
  const save = async (page, name) => {
    const file = join(OUT, name);
    await page.screenshot({ path: file });
    log("shot", `file=${name} kb=${(statSync(file).size / 1024).toFixed(0)}`);
  };
  const VERSE = `${SHOWN.surah}:${SHOWN.ayah}`;
  const open = async (size, route = `/#/${EDITION}/${VERSE}`) => {
    const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, locale: "en-US", serviceWorkers: "block", hasTouch: size.width < 900 });
    const page = await ctx.newPage();
    await page.goto(`${url}${route}`);
    await page.getByText(/^This (note|introduction) is made up\./).first().waitFor({ state: "visible", timeout: 30_000 });
    await page.waitForTimeout(900);
    return { ctx, page };
  };
  try {
    for (const [name, size] of [["note-desk.png", { width: 1280, height: 820 }], ["note-ipad.png", { width: 820, height: 1180 }], ["note-phone.png", { width: 390, height: 844 }]]) {
      const { ctx, page } = await open(size);
      await save(page, name);
      await ctx.close();
    }
    {
      const { ctx, page } = await open({ width: 1280, height: 820 });
      await page.getByRole("button", { name: /Aa/ }).first().click();
      await page.getByText("A made-up commentator (d. 1200)").first().waitFor({ state: "visible", timeout: 10_000 });
      await page.waitForTimeout(400);
      await save(page, "key.png");
      await ctx.close();
    }
    {
      const { ctx, page } = await open({ width: 1280, height: 820 });
      const related = page.getByRole("heading", { name: "Related verses" });
      await related.scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      await save(page, "related.png");
      await ctx.close();
    }
    {
      const { ctx, page } = await open({ width: 1280, height: 820 }, `/#/${EDITION}/${VERSE}?open=context`);
      await page.getByRole("region", { name: "Surah introduction" }).waitFor({ state: "visible", timeout: 15_000 });
      await page.waitForTimeout(600);
      await save(page, "intro.png");
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  log("done", `folder=${OUT}`);
}
