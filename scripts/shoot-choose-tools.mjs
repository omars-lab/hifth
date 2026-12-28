#!/usr/bin/env node
/**
 * Take the pictures docs/design/choose-your-tools.md embeds: the list where a
 * reader chooses the tools on the bar, and the bar it makes, in the real app.
 *
 *   docs/design/choose-your-tools/list-1280.png   the list with the Revise set on, on a computer
 *   docs/design/choose-your-tools/list-390.png    the same on a phone
 *   docs/design/choose-your-tools/list-390-ar.png the same on a phone, in Arabic
 *   docs/design/choose-your-tools/bar-*.png       the page with that shorter bar
 *
 * It needs a built copy outside the repo, so the browser tests' own build is
 * never touched:
 *
 *   cd apps/web && VITE_NO_RECITATION=1 VITE_NO_TAJWEED=1 pnpm exec vite build --outDir /tmp/hifth-store --emptyOutDir
 *   node scripts/shoot-choose-tools.mjs --dist /tmp/hifth-store
 */
import { existsSync, mkdirSync } from "node:fs";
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
  console.error("usage: node scripts/shoot-choose-tools.mjs --dist <a built copy outside the repo>");
  process.exit(2);
}
const DIST = resolve(values.dist);
if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo; build it there (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the copy first (see this file's header)`);
const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/choose-your-tools");
mkdirSync(OUT, { recursive: true });

const SHOTS = [
  { name: "1280", width: 1280, height: 800, lang: "en" },
  { name: "390", width: 390, height: 844, lang: "en" },
  { name: "390-ar", width: 390, height: 844, lang: "ar" },
];

const { chromium } = createRequire(join(ROOT, "apps/web/package.json"))("@playwright/test");
const { url, close } = await serveBuiltCopy(DIST);
const browser = await chromium.launch();
try {
  await Promise.all(
    SHOTS.map(async ({ name, width, height, lang }) => {
      const ctx = await browser.newContext({ viewport: { width, height }, locale: lang === "ar" ? "ar" : "en-US", serviceWorkers: "block", hasTouch: width < 500 });
      const page = await ctx.newPage();
      page.setDefaultTimeout(15_000);
      page.on("pageerror", (e) => log("page_error", `at=${name} msg="${e.message}"`));
      await page.addInitScript((l) => {
        globalThis.localStorage.setItem("hifth.lang.v1", l);
        globalThis.localStorage.setItem("hifth.coach.v1", "1");
      }, lang);
      await page.goto(`${url}/#/hafs-kfqc/p7`);
      await page.locator("svg[aria-labelledby='page-label-7']:visible").waitFor();
      await page.getByRole("button", { name: lang === "ar" ? /عن حِفظ، الرخصة والمصادر/ : /About Hifth/ }).first().click();
      const list = page.locator('[aria-labelledby="colophon-tool-choice"]');
      await list.locator('[data-tool-set="revise"]').click();
      await list.screenshot({ path: join(OUT, `list-${name}.png`) });
      const [wide, room] = await list.evaluate((e) => [e.scrollWidth, e.clientWidth]);
      if (wide > room) stop(`the list is ${wide}px wide in ${room}px at ${name}`);
      await page.keyboard.press("Escape");
      if (width < 500) await page.locator('[data-phone-bar="c"] button').first().click();
      await page.waitForTimeout(700);
      await page.screenshot({ path: join(OUT, `bar-${name}.png`) });
      log("shot", `at=${name}`);
      await ctx.close();
    }),
  );
} finally {
  await browser.close();
  await close();
}
