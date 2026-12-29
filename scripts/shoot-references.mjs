#!/usr/bin/env node
/**
 * Take the pictures docs/design/books-and-references.md embeds: where a verse is discussed, a
 * contributor's page, and contribute.hifth.app with a sheet looked over. All people, books and
 * notes on screen are made up (packages/etl/tools/pitch/sample-references.mjs).
 *
 *   docs/design/books-and-references/discussed-{1280,390-ar}.png
 *   docs/design/books-and-references/person-390.png
 *   docs/design/books-and-references/import-1280.png
 *
 * It needs a built copy outside the repo, the sample, and the contribute site running:
 *
 *   node packages/etl/tools/pitch/sample-references.mjs
 *   cd apps/web && VITE_REFERENCES=1 VITE_NO_RECITATION=1 VITE_NO_TAJWEED=1 pnpm exec vite build --outDir /tmp/hifth-refs --emptyOutDir
 *   make contribute        (in another window)
 *   node scripts/shoot-references.mjs --dist /tmp/hifth-refs
 *
 * The teacher pictures (ask.png, answer.png) come from the teacher walk:
 *   VITE_NO_TAJWEED=1 VITE_NO_RECITATION=1 node apps/web/scripts/teach-walk.mjs --shots <a folder>, then copy those two
 */
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./code-pointers.mjs";
import { serveBuiltCopy } from "./lib/serve-built-copy.mjs";

const { values } = parseArgs({ options: { dist: { type: "string" } } });
const log = (ev, extra = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${extra}`);
const stop = (why) => {
  log("error", `msg="${why}"`);
  process.exit(1);
};
if (!values.dist) stop("usage: node scripts/shoot-references.mjs --dist <a built copy outside the repo>");
const DIST = resolve(values.dist);
if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo; build it there (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the copy first (see this file's header)`);
const SAMPLE = join(ROOT, "apps/web/public/assets/private/references");
if (!existsSync(SAMPLE)) stop("no made-up references yet: run node packages/etl/tools/pitch/sample-references.mjs");
cpSync(SAMPLE, join(DIST, "assets/refs/hafs-kfqc"), { recursive: true });
const OUT = join(ROOT, "docs/design/books-and-references");
mkdirSync(OUT, { recursive: true });

const { chromium } = createRequire(join(ROOT, "apps/web/package.json"))("@playwright/test");
const { url, close } = await serveBuiltCopy(DIST);
const browser = await chromium.launch();
try {
  for (const [name, width, height, lang] of [["1280", 1280, 800, "en"], ["390", 390, 844, "en"], ["390-ar", 390, 844, "ar"]]) {
    const page = await (await browser.newContext({ viewport: { width, height }, locale: lang === "ar" ? "ar" : "en-US", serviceWorkers: "block" })).newPage();
    page.setDefaultTimeout(15_000);
    await page.addInitScript((l) => {
      globalThis.localStorage.setItem("hifth.lang.v1", l);
      globalThis.localStorage.setItem("hifth.coach.v1", "1");
    }, lang);
    await page.goto(`${url}/#/hafs-kfqc/2:255`);
    await page.locator("[data-discussed-in]:visible").first().click();
    const list = page.locator('[data-panel="discussed-in"]');
    await list.getByRole("button", { name: /^Sample Contributor/ }).first().waitFor();
    await page.waitForTimeout(900);
    if (name !== "390") await page.screenshot({ path: join(OUT, `discussed-${name}.png`) });
    if (name === "390") {
      await list.getByRole("button", { name: /^Sample Contributor/ }).first().click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: join(OUT, "person-390.png") });
    }
    log("shot", `at=${name}`);
  }
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  page.setDefaultTimeout(15_000);
  await page.goto("http://localhost:7440/as/trusted").catch(() => stop("the contribute site is not running: make contribute, in another window"));
  await page.getByRole("button", { name: "Import" }).or(page.getByRole("link", { name: "Import" })).first().click();
  await page.locator('textarea[name="sheet"]').fill('Verse,Volume,Pages,Relation,Note\n2:31,1,216-219,explains,Sample note: how the names were taught.\n2:32,1,220,explains,Sample note: what the angels answered.\n2:287,1,222,explains,Sample note: a verse that is not there.');
  await page.getByRole("button", { name: "Look it over" }).click();
  await page.getByRole("heading", { name: /ready/ }).waitFor();
  await page.screenshot({ path: join(OUT, "import-1280.png"), fullPage: true });
  log("shot", "at=import");
} finally {
  await browser.close();
  await close();
}
