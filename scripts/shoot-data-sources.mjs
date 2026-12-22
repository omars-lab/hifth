#!/usr/bin/env node
/**
 * Take the pictures docs/design/data-sources.md embeds: the places where a
 * reader meets each kind of data, in the real app, built the way the first App
 * Store release is built.
 *
 *   docs/design/data-sources/verse.png    a verse picked on the page: the outline drawn round it is the print's own verse outline
 *   docs/design/data-sources/word.png     the Mistake pen asking what went wrong in one word: the word and its vowel signs
 *   docs/design/data-sources/sign.png     a close-up of the page: one vowel sign marked, with the words round it
 *
 * It needs a built copy outside the repo, so the browser tests' own build is
 * never touched. The first store release has no recitation, no tajweed colours
 * and no "same root" panel:
 *
 *   cd apps/web && VITE_NO_RECITATION=1 VITE_NO_TAJWEED=1 pnpm exec vite build --outDir /tmp/hifth-store --emptyOutDir
 *   node scripts/shoot-data-sources.mjs --dist /tmp/hifth-store
 *
 * The one mark made is in a throwaway browser profile and is gone when the
 * script ends. The page artwork is the King Fahd Complex's print.
 */
import { existsSync, mkdirSync, statSync } from "node:fs";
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
  console.error("usage: node scripts/shoot-data-sources.mjs --dist <a built copy outside the repo> [--out <folder>] [--only <picture name>]");
  process.exit(2);
}
const DIST = resolve(values.dist);
if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo; build it there (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the copy first (see this file's header)`);
const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/data-sources");
mkdirSync(OUT, { recursive: true });

const EDITION = "hafs-kfqc";
const PAGE = 7;
const VERSE = "#verse-46";
const DESK = { width: 1280, height: 820 };

const require = createRequire(join(ROOT, "apps/web/package.json"));
const { chromium } = require("@playwright/test");
const { url, close } = await serveBuiltCopy(DIST);
log("serve", `url=${url} dist=${DIST}`);
const browser = await chromium.launch();

const wanted = (name) => !values.only || values.only === name;
const save = async (page, name, options = {}) => {
  const file = join(OUT, `${name}.png`);
  await page.waitForTimeout(700);
  await page.screenshot({ path: file, ...options });
  log("shot", `file=${name}.png kb=${(statSync(file).size / 1024).toFixed(0)}`);
};
const leaf = (page) => page.locator(`svg[aria-labelledby="page-label-${PAGE}"]:visible`);
async function open({ scale = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: DESK, locale: "en-US", serviceWorkers: "block", deviceScaleFactor: scale });
  const page = await ctx.newPage();
  await page.addInitScript(() => globalThis.localStorage.setItem("hifth.lang.v1", "en"));
  await page.goto(`${url}/#/${EDITION}/p${PAGE}`);
  await leaf(page).waitFor({ state: "visible", timeout: 30_000 });
  return { ctx, page };
}
/** A point inside the verse's own outline, as near its middle as its shape allows. */
async function pointIn(page, selector) {
  const handle = await page.locator(`${selector}:visible`).first().elementHandle({ timeout: 10_000 });
  const at = await page.evaluate((el) => {
    const r = el.getBoundingClientRect();
    for (const fy of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      for (const fx of [0.5, 0.35, 0.65, 0.2, 0.8]) {
        const x = r.x + r.width * fx;
        const y = r.y + r.height * fy;
        if (globalThis.document.elementFromPoint(x, y) === el) return { x, y };
      }
    }
    return null;
  }, handle);
  if (!at) stop(`no point of ${selector} is on top of the page; the picture cannot be taken`);
  return at;
}
const picker = (page) => page.getByRole("dialog", { name: /^What went wrong in / });

try {
  if (wanted("verse")) {
    const { ctx, page } = await open();
    const at = await pointIn(page, VERSE);
    await page.mouse.click(at.x, at.y);
    await page.locator("#hifth-overlay .hl-sel").first().waitFor({ state: "attached", timeout: 10_000 });
    await save(page, "verse");
    await ctx.close();
  }
  if (wanted("word") || wanted("sign")) {
    // Twice the dots, so the close-up of one sign stays sharp.
    const { ctx, page } = await open({ scale: wanted("word") ? 1 : 2 });
    await page.keyboard.press("KeyM");
    const at = await pointIn(page, VERSE);
    await page.mouse.click(at.x, at.y);
    await picker(page).waitFor({ state: "visible", timeout: 10_000 });
    if (wanted("word")) await save(page, "word");
    if (wanted("sign")) {
      await picker(page).locator("[data-sign]").first().click();
      const ring = page.locator("[data-mistake-sign]:visible").first();
      await ring.waitFor({ state: "visible", timeout: 10_000 });
      if (await picker(page).count()) await page.keyboard.press("Escape");
      const box = await ring.boundingBox();
      if (!box) stop("the marked sign has no place on the screen; the close-up cannot be taken");
      // A close-up: the marked word with a few words either side and a line above and below.
      const clip = { x: Math.max(0, box.x + box.width / 2 - 210), y: Math.max(0, box.y + box.height / 2 - 62), width: 420, height: 124 };
      await save(page, "sign", { clip });
    }
    await ctx.close();
  }
  log("done", `out=${OUT}`);
} finally {
  await browser.close();
  await close();
}
