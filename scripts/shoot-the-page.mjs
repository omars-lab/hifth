#!/usr/bin/env node
/**
 * Take the pictures docs/design/the-page.md embeds: the printed page on screen
 * and the ways around it, in the real app, built the way the first App Store
 * release is built.
 *
 *   docs/design/the-page/book.png      a computer: the open book, the bar of controls, the page bar
 *   docs/design/the-page/phones.png    a phone-sized and a tablet-sized screen side by side: one page each
 *   docs/design/the-page/bar.png       the page bar under a pointer: it grows and names the place
 *   docs/design/the-page/goto.png      "Go to": a surah, a juz or an ayah
 *   docs/design/the-page/zoom.png      the open book magnified
 *   docs/design/the-page/turn.png      a leaf part of the way through a turn
 *   docs/design/the-page/arabic.png    the same screen with the app's wording in Arabic
 *
 * It needs a built copy outside the repo, so the browser tests' own build is
 * never touched. The first store release has no recitation, no tajweed colours
 * and no "same root" panel:
 *
 *   cd apps/web && VITE_NO_RECITATION=1 VITE_NO_TAJWEED=1 pnpm exec vite build --outDir /tmp/hifth-store --emptyOutDir
 *   node scripts/shoot-the-page.mjs --dist /tmp/hifth-store
 *
 * Nothing is marked or typed: each picture is the app as it opens, after the
 * presses named beside it. The page artwork is the King Fahd Complex's print.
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
  console.error("usage: node scripts/shoot-the-page.mjs --dist <a built copy outside the repo> [--out <folder>] [--only <picture name>]");
  process.exit(2);
}
const DIST = resolve(values.dist);
if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo; build it there (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the copy first (see this file's header)`);
const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/the-page");
mkdirSync(OUT, { recursive: true });

const EDITION = "hafs-kfqc";
const PAGE = 7;
const DESK = { width: 1280, height: 820 };
const PHONE = { width: 390, height: 844 };
const TABLET = { width: 834, height: 1194 };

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
const leaf = (page, n = PAGE) => page.locator(`svg[aria-labelledby="page-label-${n}"]:visible`);
async function open(size, { lang = "en", touch = size.width < 1000 } = {}) {
  const ctx = await browser.newContext({ viewport: size, locale: lang === "ar" ? "ar" : "en-US", serviceWorkers: "block", hasTouch: touch });
  const page = await ctx.newPage();
  await page.addInitScript((l) => globalThis.localStorage.setItem("hifth.lang.v1", l), lang);
  await page.goto(`${url}/#/${EDITION}/p${PAGE}`);
  await leaf(page).waitFor({ state: "visible", timeout: 30_000 });
  return { ctx, page };
}

try {
  if (wanted("book")) {
    const { ctx, page } = await open(DESK);
    await save(page, "book");
    await ctx.close();
  }
  // A phone-sized and a tablet-sized screen, set side by side at one height so the
  // page shows two things at once: each has one page, and the tablet's is larger.
  if (wanted("phones")) {
    const shots = [];
    for (const size of [PHONE, TABLET]) {
      const { ctx, page } = await open(size);
      await page.waitForTimeout(700);
      shots.push((await page.screenshot()).toString("base64"));
      await ctx.close();
    }
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.setContent(
      `<body style="margin:0;background:#fff"><div id="pair" style="display:inline-flex;gap:40px;align-items:flex-end;padding:20px">` +
        shots.map((b64) => `<img src="data:image/png;base64,${b64}" style="height:820px;border:1px solid #bbb;border-radius:14px">`).join("") +
        `</div></body>`,
    );
    const file = join(OUT, "phones.png");
    await page.locator("#pair").screenshot({ path: file });
    log("shot", `file=phones.png kb=${(statSync(file).size / 1024).toFixed(0)}`);
    await ctx.close();
  }
  // The page bar under a pointer: held down a third of the way along, then moved a little.
  if (wanted("bar")) {
    const { ctx, page } = await open(DESK);
    const bar = (await page.getByRole("slider", { name: "Choose a page" }).boundingBox()) ?? stop("no page bar on the screen");
    const y = bar.y + bar.height / 2;
    await page.mouse.move(bar.x + bar.width * 0.5, y);
    await page.mouse.down();
    await page.mouse.move(bar.x + bar.width * 0.42, y, { steps: 10 });
    await page.mouse.move(bar.x + bar.width * 0.4, y, { steps: 6 });
    await save(page, "bar", { clip: { x: 0, y: DESK.height - 300, width: DESK.width, height: 300 } });
    await page.mouse.up();
    await ctx.close();
  }
  if (wanted("goto")) {
    const { ctx, page } = await open(DESK);
    await page.getByRole("button", { name: /^Go to/ }).click();
    await save(page, "goto");
    await ctx.close();
  }
  if (wanted("zoom")) {
    const { ctx, page } = await open(DESK);
    const more = page.getByRole("button", { name: "Zoom in" });
    await more.click();
    await more.click();
    await save(page, "zoom");
    await ctx.close();
  }
  // A leaf part of the way through a turn: the strip at the book's outer left edge, held and drawn inward.
  if (wanted("turn")) {
    const { ctx, page } = await open(DESK);
    const rail = (await page.getByTestId("edge-grab-left").boundingBox()) ?? stop("no outer edge to grab on the screen");
    const y = rail.y + rail.height * 0.15;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 40, y + i * 4);
    await save(page, "turn");
    await page.mouse.up();
    await ctx.close();
  }
  if (wanted("arabic")) {
    const { ctx, page } = await open(DESK, { lang: "ar" });
    await save(page, "arabic");
    await ctx.close();
  }
  log("done", `out=${OUT}`);
} finally {
  await browser.close();
  await close();
}
