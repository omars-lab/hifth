#!/usr/bin/env node
/**
 * Take the pictures docs/design/look-alike-verses.md embeds: the look-alike
 * verses of a chosen verse, in the real app, built the way the first App Store
 * release is built.
 *
 *   docs/design/look-alike-verses/buttons.png   a verse chosen: the look-alike buttons beside the page
 *   docs/design/look-alike-verses/list.png      one button opened: the list, with a passage row and a twin
 *   docs/design/look-alike-verses/compare.png   a row opened: both verses as printed, side by side
 *   docs/design/look-alike-verses/landed.png    after the row's arrow: the other verse, and the way back
 *   docs/design/look-alike-verses/phone.png     the list on a phone
 *   docs/design/look-alike-verses/drawer.png    the other layout: the look-alikes inside the verse's drawer
 *   docs/design/look-alike-verses/jumps.png     the reader's own jumps from a verse (made-up record)
 *
 * It needs a built copy outside the repo, so the browser tests' own build is
 * never touched. The first store release has no recitation, no tajweed colours
 * and no "same root" panel:
 *
 *   cd apps/web && VITE_NO_RECITATION=1 VITE_NO_TAJWEED=1 pnpm exec vite build --outDir /tmp/hifth-store --emptyOutDir
 *   node scripts/shoot-look-alikes.mjs --dist /tmp/hifth-store
 *
 * The page artwork is the King Fahd Complex's print. The pairs come from
 * Waqar144's Quran_Mutashabihat_Data (after Qari Idrees Al-Asim); the shared
 * words and the word-for-word twins are found in the print's own words.
 * The jumps in jumps.png are made up for the picture: a reader's real jumps
 * are kept on their own device and are in no build.
 */
import { existsSync, mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./code-pointers.mjs";
import { serveBuiltCopy } from "./lib/serve-built-copy.mjs";

const { values } = parseArgs({ options: { dist: { type: "string" }, out: { type: "string" } } });
const log = (ev, extra = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${extra}`);
const stop = (why) => {
  log("error", `msg="${why}"`);
  process.exit(1);
};
if (!values.dist) {
  console.error("usage: node scripts/shoot-look-alikes.mjs --dist <a built copy outside the repo>");
  process.exit(2);
}
const DIST = resolve(values.dist);
if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo; build it there (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the copy first (see this file's header)`);
const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/look-alike-verses");
mkdirSync(OUT, { recursive: true });

const EDITION = "hafs-kfqc";
const DESK = { width: 1180, height: 820 };
const PHONE = { width: 390, height: 844 };
/** A pair many readers know: the two verses differ in the order of two words. */
const VERSE = "2:48";
const OTHER = "2:123";
/** A verse whose look-alike is a passage in another surah, with a twin inside it. */
const PASSAGE_VERSE = "15:30";

/** The made-up jumps shown in jumps.png: from one verse to two others. */
const key = (verse) => `quran/${EDITION}/${verse}`;
const DAY = 86_400_000;
const T0 = Date.UTC(2026, 0, 5, 6);
const madeUpJump = (id, from, to, days) => ({
  id,
  from: { key: key(from), word: 3 },
  to: { key: key(to) },
  times: days.map((d) => ({ at: T0 + d * DAY, device: "d-picture" })),
  state: "sometimes",
  createdAt: T0 + days[0] * DAY,
  updatedAt: T0 + days[days.length - 1] * DAY,
});
const MADE_UP_JUMPS = [madeUpJump("picture-1", "2:58", "7:161", [0, 9, 20]), madeUpJump("picture-2", "2:58", "2:35", [14])];

const { url, close } = await serveBuiltCopy(DIST);
log("serve", `url=${url} dist=${DIST}`);
const require = createRequire(join(ROOT, "apps/web/package.json"));
const { chromium } = require("@playwright/test");
const browser = await chromium.launch();
const save = async (page, name) => {
  const file = join(OUT, name);
  await page.screenshot({ path: file });
  log("shot", `file=${name} kb=${(statSync(file).size / 1024).toFixed(0)}`);
};
async function open(size, route, storage = {}) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, locale: "en-US", serviceWorkers: "block", hasTouch: size.width < 500 });
  const page = await ctx.newPage();
  await page.addInitScript((kv) => {
    globalThis.localStorage.setItem("hifth.lang.v1", "en");
    for (const [k, v] of Object.entries(kv)) globalThis.localStorage.setItem(k, v);
  }, storage);
  await page.goto(`${url}/#/${EDITION}/${route}`);
  return { ctx, page };
}
const list = (page) => page.getByRole("dialog").first();

try {
  // A verse chosen: the buttons beside the page.
  {
    const { ctx, page } = await open(DESK, VERSE);
    await page.getByRole("group", { name: "Links from this ayah" }).first().waitFor({ state: "visible", timeout: 30_000 });
    await page.waitForTimeout(900);
    await save(page, "buttons.png");
    await ctx.close();
  }
  // One button opened: a passage row and a twin, each with the words they share.
  {
    const { ctx, page } = await open(DESK, `${PASSAGE_VERSE}?open=lookalikes`);
    await list(page).waitFor({ state: "visible", timeout: 30_000 });
    await page.waitForTimeout(1200);
    await save(page, "list.png");
    await ctx.close();
  }
  // A row opened, then its arrow pressed.
  {
    const { ctx, page } = await open(DESK, `${VERSE}?open=lookalikes`);
    await list(page).waitFor({ state: "visible", timeout: 30_000 });
    // The row for the one verse, not the passage row that also names it.
    const row = list(page).getByRole("listitem").filter({ hasText: new RegExp(`· ${OTHER}`) }).filter({ hasNotText: "Most alike" }).last();
    await row.getByRole("button").first().click();
    await page.waitForTimeout(1800);
    await row.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await save(page, "compare.png");
    await row.getByRole("button", { name: /^Hop to / }).click();
    await page.getByRole("button", { name: new RegExp(`^Back to .*${VERSE}$`) }).waitFor({ state: "visible", timeout: 15_000 });
    await page.waitForTimeout(1800);
    await save(page, "landed.png");
    await ctx.close();
  }
  // The list on a phone.
  {
    const { ctx, page } = await open(PHONE, `${VERSE}?open=lookalikes`);
    await list(page).waitFor({ state: "visible", timeout: 30_000 });
    await page.waitForTimeout(1200);
    await save(page, "phone.png");
    await ctx.close();
  }
  // The other layout a reader can choose: the look-alikes in the verse's drawer.
  {
    const { ctx, page } = await open(DESK, VERSE, { "hifth.drawer.tools.v1": "drawer" });
    await page.getByRole("region", { name: /^Look-alikes · / }).first().waitFor({ state: "visible", timeout: 30_000 });
    await page.waitForTimeout(1200);
    await save(page, "drawer.png");
    await ctx.close();
  }
  // The reader's own jumps from a verse. The record is made up for the picture.
  {
    const { ctx, page } = await open(DESK, "p9");
    await page.locator('svg[aria-labelledby="page-label-9"]:visible').waitFor({ state: "visible", timeout: 30_000 });
    await page.evaluate(
      (confusions) =>
        new Promise((done, fail) => {
          const req = globalThis.indexedDB.open("hifth.bookmarks.v1");
          req.onerror = () => fail(req.error);
          req.onsuccess = () => {
            const tx = req.result.transaction("sets", "readwrite");
            tx.objectStore("sets").put({ id: "confusions", confusions });
            tx.oncomplete = () => {
              req.result.close();
              done();
            };
            tx.onerror = () => fail(tx.error);
          };
        }),
      MADE_UP_JUMPS,
    );
    await page.reload();
    const mark = page.locator('svg[aria-labelledby="page-label-9"]:visible [data-confusion-mark="2:58"]');
    await mark.waitFor({ state: "visible", timeout: 30_000 });
    await mark.click();
    await page.getByRole("dialog", { name: "Jumps from 2:58" }).waitFor({ state: "visible", timeout: 15_000 });
    await page.waitForTimeout(900);
    await save(page, "jumps.png");
    await ctx.close();
  }
} finally {
  await browser.close();
  await close();
}
log("done", `folder=${OUT}`);
