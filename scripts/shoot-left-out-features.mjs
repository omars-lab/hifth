#!/usr/bin/env node
/**
 * Take the pictures docs/design/left-out-features.md embeds: the two features
 * the first App Store release leaves out, switched on, in the real app.
 *
 *   docs/design/left-out-features/page-plain.png     a page as the store app shows it
 *   docs/design/left-out-features/tajweed-on.png     the same page with the tajweed colours on
 *   docs/design/left-out-features/tajweed-key.png    the colour key open
 *   docs/design/left-out-features/roots-list.png     a verse chosen and "Same roots" open
 *   docs/design/left-out-features/roots-phone.png    the same on a phone
 *   docs/design/left-out-features/tajweed-by-letter.png  the drawing of colours on the exact
 *                                                    letter, cut from the page that choice
 *                                                    was made on (docs/design/mark-granularity.html)
 *
 * With --hub <address>, also the root review page as it is today, for
 * docs/design/shaykh-review-tool.md (start it in the root validator's folder
 * with `make hub PORT=4183`; nothing is answered, so nothing is saved):
 *
 *   docs/design/shaykh-review-tool/today.png         on a computer
 *   docs/design/shaykh-review-tool/today-phone.png   on a phone
 *
 * It needs a copy of the app built the way the store copy is (no recitation),
 * but with both features on, which no shipped build has. Build it to a folder
 * outside the repo, so the browser tests' own build is never touched:
 *
 *   cd apps/web && VITE_NO_RECITATION=1 VITE_ROOTS=1 pnpm exec vite build --outDir /tmp/hifth-both --emptyOutDir
 *   (cd /tmp/hifth-both && python3 -m http.server 5198 --bind 127.0.0.1)
 *   node scripts/shoot-left-out-features.mjs --url http://127.0.0.1:5198
 *
 * The root list in these pictures is drawn from today's root files, the ones
 * the panel used until it was switched off (from the Quranic Arabic Corpus).
 * They show what the panel looks like, not the data it will come back with.
 * The colours are drawn from quran-tajweed's rule data (Collin Fair, CC BY 4.0).
 */
import { mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { ROOT } from "./code-pointers.mjs";

const { values } = parseArgs({ options: { url: { type: "string" }, hub: { type: "string" } } });
if (!values.url) {
  console.error("usage: node scripts/shoot-left-out-features.mjs --url http://127.0.0.1:5198");
  process.exit(2);
}
const OUT = join(ROOT, "docs/design/left-out-features");
mkdirSync(OUT, { recursive: true });
const require = createRequire(join(ROOT, "apps/web/package.json"));
const { chromium } = require("@playwright/test");
const browser = await chromium.launch();
const log = (ev, extra = "") => console.log(`${new Date().toISOString()} ev=${ev} ${extra}`);
const save = async (page, name) => {
  const file = join(OUT, name);
  await page.screenshot({ path: file });
  log("shot", `file=${name} kb=${(statSync(file).size / 1024).toFixed(0)}`);
};
const VERSE = "2:49";

async function open(size, { tools } = {}) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, locale: "en-US", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.addInitScript((drawer) => {
    if (drawer) globalThis.localStorage.setItem("hifth.drawer.tools.v1", "drawer");
  }, Boolean(tools));
  return { ctx, page };
}

// The page, plain and then with the colours.
{
  const { ctx, page } = await open({ width: 1180, height: 820 });
  await page.goto(`${values.url}/#/hafs-kfqc/p8`);
  await page.locator('svg[aria-labelledby="page-label-8"]').waitFor({ state: "visible", timeout: 30_000 });
  await page.waitForTimeout(800);
  await save(page, "page-plain.png");
  await page.getByText("Tajweed", { exact: true }).first().click();
  await page.waitForTimeout(1500);
  await save(page, "tajweed-on.png");
  await page.getByRole("button", { name: /^Tajweed colour key$/ }).click();
  await page.getByRole("dialog", { name: /^Tajweed colour key$/ }).waitFor({ state: "visible" });
  await page.waitForTimeout(400);
  await save(page, "tajweed-key.png");
  await ctx.close();
}

// A verse chosen, and the roots list open in its drawer.
for (const [name, size] of [["roots-list.png", { width: 1180, height: 820 }], ["roots-phone.png", { width: 390, height: 844 }]]) {
  const { ctx, page } = await open(size, { tools: true });
  await page.goto(`${values.url}/#/hafs-kfqc/${VERSE}`);
  const roots = page.getByRole("button", { name: /^Same roots · / }).first();
  await roots.waitFor({ state: "visible", timeout: 30_000 });
  await roots.click();
  await page.getByRole("button", { name: /^Hop to / }).first().waitFor({ state: "visible", timeout: 15_000 });
  await page.waitForTimeout(600);
  await save(page, name);
  await ctx.close();
}

// The drawing of the decided target: each rule on the exact letter it lands on.
{
  const ctx = await browser.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(join(ROOT, "docs/design/mark-granularity.html")).href, { waitUntil: "load" });
  const figure = page.locator("figure", { has: page.locator("figcaption", { hasText: /^B — / }) }).first();
  await figure.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const file = join(OUT, "tajweed-by-letter.png");
  await figure.screenshot({ path: file });
  log("shot", `file=tajweed-by-letter.png kb=${(statSync(file).size / 1024).toFixed(0)}`);
  await ctx.close();
}

// The root review page as it is today.
if (values.hub) {
  const dir = join(ROOT, "docs/design/shaykh-review-tool");
  mkdirSync(dir, { recursive: true });
  for (const [name, size] of [["today.png", { width: 1000, height: 660 }], ["today-phone.png", { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(values.hub, { waitUntil: "load" });
    await page.getByText(/^Word 1 of /).waitFor({ state: "visible", timeout: 15_000 });
    const file = join(dir, name);
    await page.screenshot({ path: file });
    log("shot", `file=shaykh-review-tool/${name} kb=${(statSync(file).size / 1024).toFixed(0)}`);
    await ctx.close();
  }
}

await browser.close();
log("done", `folder=${OUT}`);
