#!/usr/bin/env node
/**
 * Take the pictures docs/design/record-of-what-you-opened.md embeds: the panel
 * "What you have opened" in the real app, built the way the first App Store
 * release is built.
 *
 *   docs/design/record-of-what-you-opened/map.png         the map by hizb on a computer-sized window: four strengths of colour, a red dot where a mistake was marked
 *   docs/design/record-of-what-you-opened/month.png       the month, with one day pressed and spelled out underneath
 *   docs/design/record-of-what-you-opened/days-phone.png  the list of days at a phone's width
 *   docs/design/record-of-what-you-opened/map-phone.png   the map by page at a phone's width: 604 squares
 *
 * An empty record draws an empty map, so the script fills the record first with
 * MADE-UP days: six weeks of a revision nobody did, ending on a made-up "today"
 * of 20 March 2026. The verses and pages are real places in the book; that they
 * were opened on those days is invented. It is written into a throwaway browser
 * profile and is gone when the script ends.
 *
 * It needs a built copy outside the repo, so the browser tests' own build is
 * never touched. The first store release has no recitation, no tajweed colours
 * and no "same root" panel:
 *
 *   cd apps/web && VITE_NO_RECITATION=1 VITE_NO_TAJWEED=1 pnpm exec vite build --outDir /tmp/hifth-store --emptyOutDir
 *   node scripts/shoot-revision-record.mjs --dist /tmp/hifth-store
 *
 * The pictures are of a test browser (Chromium), not of a phone or an iPad.
 */
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./code-pointers.mjs";
import { serveBuiltCopy } from "./lib/serve-built-copy.mjs";

const { values } = parseArgs({ options: { dist: { type: "string" }, out: { type: "string" }, only: { type: "string" } } });
const log = (ev, extra = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${extra}`);
const stop = (why) => {
  log("error", `msg="${why}"`);
  process.exit(1);
};
if (!values.dist) {
  console.error("usage: node scripts/shoot-revision-record.mjs --dist <a built copy outside the repo> [--out <folder>] [--only <picture name>]");
  process.exit(2);
}
const DIST = resolve(values.dist);
if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo; build it there (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the copy first (see this file's header)`);
const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/record-of-what-you-opened");
mkdirSync(OUT, { recursive: true });

const EDITION = "hafs-kfqc";
/** Tall enough that the whole panel shows without scrolling. */
const DESK = { width: 1280, height: 1180 };
const PHONE = { width: 390, height: 844 };
/** The reader's clock in every picture: three hours ahead of UTC, all year. */
const ZONE = "Asia/Riyadh";
const TZ = 180;
/** The made-up today: Friday 20 March 2026, four in the afternoon on that clock. */
const TODAY = Date.UTC(2026, 2, 20, 13, 0, 0);
const BEGAN = "2026-02-08";

/**
 * The made-up revision: [first day, last day, first page, last page, verses a day].
 * Chosen so the map shows each strength of colour and the month each step of a day.
 */
const PLAN = [
  ["2026-02-09", "2026-02-14", 582, 604, 34], // the last juz, about five weeks back
  ["2026-02-20", "2026-02-27", 82, 121, 18], // three weeks back
  ["2026-03-08", "2026-03-12", 42, 81, 9], // last week
  ["2026-03-14", "2026-03-18", 22, 41, 16], // this week
  ["2026-03-19", "2026-03-20", 2, 21, 31], // yesterday and today
];
/** Made-up mistakes: [day, page, what went wrong]. "word" is the whole word, which the record keeps with no kind. */
const MISTAKES = [
  ["2026-03-10", 50, "sign"],
  ["2026-03-17", 36, "letter"],
  ["2026-03-19", 7, "word"],
  ["2026-03-19", 9, "sign"],
  ["2026-03-19", 9, "verse"],
  ["2026-03-20", 14, "rule"],
];

const { AYAH_COUNTS } = await import(join(ROOT, "packages/core/dist/index.js"));
const manifest = JSON.parse(readFileSync(join(DIST, "assets/manifest.json"), "utf8"));
/** page → the verses printed on it, as "surah:ayah". */
const versesOn = new Map();
{
  let i = 0;
  AYAH_COUNTS.forEach((count, s) => {
    for (let a = 1; a <= count; a++, i++) {
      const page = manifest.ayahPages[i];
      if (!versesOn.has(page)) versesOn.set(page, []);
      versesOn.get(page).push(`${s + 1}:${a}`);
    }
  });
}
const dayStamp = (ms) => new Date(ms).toISOString().slice(0, 10);
const nineInTheMorning = (day) => Date.parse(`${day}T06:00:00Z`);

/** day → the looks made on it. */
function madeUpRecord() {
  const days = new Map();
  const add = (day, event) => days.set(day, [...(days.get(day) ?? []), event]);
  for (const [from, to, firstPage, lastPage, perDay] of PLAN) {
    const stretch = [];
    for (let ms = Date.parse(`${from}T00:00:00Z`); ms <= Date.parse(`${to}T00:00:00Z`); ms += 86_400_000) stretch.push(dayStamp(ms));
    const pagesEach = Math.ceil((lastPage - firstPage + 1) / stretch.length);
    stretch.forEach((day, d) => {
      const pages = [];
      for (let p = firstPage + d * pagesEach; p < firstPage + (d + 1) * pagesEach && p <= lastPage; p++) pages.push(p);
      const verses = pages.flatMap((p) => (versesOn.get(p) ?? []).map((v) => ({ v, p })));
      const step = Math.max(1, Math.floor(verses.length / perDay));
      for (let k = 0, n = 0; k < verses.length && n < perDay; k += step, n++) {
        add(day, { key: `quran/${EDITION}/${verses[k].v}`, page: verses[k].p, at: nineInTheMorning(day) + n * 40_000, tz: TZ });
      }
    });
  }
  MISTAKES.forEach(([day, page, what], n) => {
    const v = (versesOn.get(page) ?? [])[2];
    if (!v) stop(`page ${page} has no third verse to mark a made-up mistake on`);
    add(day, { key: `quran/${EDITION}/${v}`, page, at: nineInTheMorning(day) + 3_600_000 + n * 1000, tz: TZ, slip: true, ...(what === "word" ? {} : { what }) });
  });
  return [...days.entries()].map(([day, events]) => ({ day, events }));
}

const require = createRequire(join(ROOT, "apps/web/package.json"));
const { chromium } = require("@playwright/test");
const { url, close } = await serveBuiltCopy(DIST);
log("serve", `url=${url} dist=${DIST}`);
const browser = await chromium.launch();
const wanted = (name) => !values.only || values.only === name;
const save = async (target, name) => {
  const file = join(OUT, `${name}.png`);
  await target.screenshot({ path: file });
  log("shot", `file=${name}.png kb=${(statSync(file).size / 1024).toFixed(0)}`);
};

/** Open the app on the made-up today, write the made-up record, and open the panel. */
async function openPanel(viewport, { scale = 1, touch = false } = {}) {
  const ctx = await browser.newContext({ viewport, locale: "en-US", timezoneId: ZONE, serviceWorkers: "block", deviceScaleFactor: scale, hasTouch: touch });
  const page = await ctx.newPage();
  await page.addInitScript(() => globalThis.localStorage.setItem("hifth.lang.v1", "en"));
  await page.clock.install({ time: new Date(TODAY) });
  await page.goto(`${url}/#/${EDITION}/p7`);
  await page.locator('svg[aria-labelledby="page-label-7"]:visible').waitFor({ state: "visible", timeout: 30_000 });
  // The app makes the record's stores a beat after it opens; nothing here makes them.
  const days = madeUpRecord();
  const deadline = Date.now() + 15_000;
  for (;;) {
    const written = await page.evaluate(
      ({ days, began }) =>
        new Promise((done) => {
          const req = globalThis.indexedDB.open("hifth.revision.v1");
          req.onupgradeneeded = () => req.transaction.abort();
          req.onerror = () => done(false);
          req.onsuccess = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains("days")) {
              db.close();
              return done(false);
            }
            const tx = db.transaction(["days", "meta"], "readwrite");
            for (const day of days) tx.objectStore("days").put(day);
            tx.objectStore("meta").put({ id: "since", day: began });
            tx.oncomplete = () => {
              db.close();
              done(true);
            };
            tx.onerror = () => {
              db.close();
              done(false);
            };
          };
        }),
      { days, began: BEGAN },
    );
    if (written) break;
    if (Date.now() > deadline) stop("the app never made the record's stores, so the made-up record could not be written");
    await page.waitForTimeout(300);
  }
  log("seeded", `days=${days.length} looks=${days.reduce((n, d) => n + d.events.length, 0)} mistakes=${MISTAKES.length}`);
  await page.getByRole("button", { name: /what you have opened$/ }).click();
  const sheet = page.getByRole("dialog", { name: "What you have opened" });
  await sheet.waitFor({ state: "visible", timeout: 10_000 });
  await sheet.getByText(/^Active since /).waitFor({ state: "visible", timeout: 10_000 });
  return { ctx, page, sheet };
}
const pick = async (sheet, group, name) => {
  await sheet.getByRole("radiogroup", { name: group }).getByRole("radio", { name, exact: true }).click();
};
const settle = (page) => page.waitForTimeout(700);

try {
  if (wanted("map") || wanted("month")) {
    const { ctx, page, sheet } = await openPanel(DESK);
    if (wanted("map")) {
      await settle(page);
      await save(sheet, "map");
    }
    if (wanted("month")) {
      await pick(sheet, "What to show", "Month");
      await sheet.locator('[data-day="2026-03-19"]').click();
      await settle(page);
      await save(sheet, "month");
    }
    await ctx.close();
  }
  if (wanted("days-phone") || wanted("map-phone")) {
    const { ctx, page, sheet } = await openPanel(PHONE, { scale: 2, touch: true });
    if (wanted("map-phone")) {
      await pick(sheet, "Division", "Page");
      await settle(page);
      await save(page, "map-phone");
    }
    if (wanted("days-phone")) {
      await pick(sheet, "What to show", "Days");
      await settle(page);
      await save(page, "days-phone");
    }
    await ctx.close();
  }
  log("done", `out=${OUT}`);
} finally {
  await browser.close();
  await close();
}
