#!/usr/bin/env node
/**
 * Take the pictures docs/design/links-and-sharing.md embeds.
 *
 * From a built copy of today's code, served on this laptop only:
 *   share-next.jpg         the share sheet for one verse, as the code builds it today
 *   arrive-lookalikes.jpg  a link that opens a verse with its look-alikes showing
 *   trail.jpg              the share sheet after one hop through a look-alike: it says "trail"
 *   nowhere.jpg            a link to a verse that does not exist: one line says so
 *   builder.jpg            the "Build a link" form on the link contract's page (a file in docs/)
 *
 * With --live, two more, read-only, from the public sites as a reader has them
 * (a plain page load each; nothing is pressed on the old site, and nothing is sent):
 *   share-today.jpg        the same share sheet on the live reader at hifth.app
 *   moved-card.jpg         an old-address link, as the Apple apps handed out until 2026-12-22
 *
 * The copy must be outside the repo, so the browser tests' own build is never
 * touched. A plain build is what hifth.app serves:
 *
 *   cp -R apps/web/dist /tmp/hifth-site      (after `make build`)
 *   node scripts/shoot-links.mjs --dist /tmp/hifth-site [--live]
 *
 * To retake one picture, write them all to a scratch folder with --out and copy the one over.
 *
 * The pictures are of a test browser (Chromium) at a phone's width, not of a
 * phone. They show the public build only: no held text. Look at each one before
 * committing it.
 */
import { existsSync, mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./code-pointers.mjs";
import { serveBuiltCopy } from "./lib/serve-built-copy.mjs";

const { values } = parseArgs({ options: { dist: { type: "string" }, out: { type: "string" }, live: { type: "boolean" } } });
const log = (ev, extra = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${extra}`);
const stop = (why) => {
  log("error", `msg="${why}"`);
  process.exit(1);
};
if (!values.dist) {
  console.error("usage: node scripts/shoot-links.mjs --dist <a built copy outside the repo> [--out <folder>] [--live]");
  process.exit(2);
}
const DIST = resolve(values.dist);
if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST} (see this file's header)`);
if (existsSync(join(DIST, "assets/private"))) stop("that copy holds private data; these pictures are committed, so use the public build");
const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/links-and-sharing");
mkdirSync(OUT, { recursive: true });

const LIVE = "https://hifth.app/read/";
/** The web app's address before hifth.app. Links shared before 2026-12-22 start with it and still land there. */
const OLD = "https://blog.bytesofpurpose.com/hifth/";
const PHONE = { width: 390, height: 844 };

const require = createRequire(join(ROOT, "apps/web/package.json"));
const { chromium } = require("@playwright/test");
const { url, close } = await serveBuiltCopy(DIST);
const browser = await chromium.launch();

async function open(address, viewport = PHONE) {
  const ctx = await browser.newContext({ viewport, locale: "en-US", serviceWorkers: "block", deviceScaleFactor: 2, hasTouch: viewport === PHONE });
  const page = await ctx.newPage();
  await page.goto(address, { waitUntil: "networkidle", timeout: 60_000 });
  return { ctx, page };
}
async function keep(page, name, options = {}) {
  const file = join(OUT, `${name}.jpg`);
  await page.screenshot({ path: file, type: "jpeg", quality: 82, ...options });
  log("written", `file=${file.startsWith(ROOT + sep) ? file.slice(ROOT.length + 1) : file} kb=${Math.round(statSync(file).size / 1024)}`);
}
/** Open the share sheet for the selected verse and wait until it has settled. */
async function shareSheet(page, label = "Share this ayah as a link") {
  await page.getByRole("button", { name: label }).click();
  const sheet = page.getByRole("dialog", { name: label });
  await sheet.waitFor();
  await page.waitForTimeout(1500);
  const choices = await sheet.getByRole("radio").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? e.closest("label")?.textContent?.trim() ?? "?"));
  return { sheet, choices };
}

try {
  {
    const { ctx, page } = await open(`${url}/?lang=en#/hafs-kfqc/2:48`);
    const { choices } = await shareSheet(page);
    log("share_next", `choices=${JSON.stringify(choices)}`);
    await keep(page, "share-next");
    await ctx.close();
  }
  {
    const { ctx, page } = await open(`${url}/?lang=en#/hafs-kfqc/2:48?open=lookalikes`);
    await page.waitForTimeout(1500);
    await keep(page, "arrive-lookalikes");
    await ctx.close();
  }
  {
    // A link that already carries one hop: the reader came to 2:123 from 2:48.
    const { ctx, page } = await open(`${url}/?lang=en#/hafs-kfqc/2:123?via=2:48`);
    await page.waitForTimeout(1000);
    const names = await page.getByRole("button").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? "").filter((n) => /share/i.test(n)));
    log("trail_buttons", `names=${JSON.stringify(names)}`);
    const label = names.find((n) => /trail/i.test(n)) ?? names[0];
    if (!label) stop("no share button on the hop view");
    await shareSheet(page, label);
    log("trail", `address=${new URL(page.url()).hash}`);
    await keep(page, "trail");
    await ctx.close();
  }
  {
    const { ctx, page } = await open(`${url}/?lang=en#/hafs-kfqc/2:999`);
    await page.waitForTimeout(1500);
    log("nowhere", `address=${new URL(page.url()).hash}`);
    await keep(page, "nowhere");
    await ctx.close();
  }
  {
    const { ctx, page } = await open(`file://${join(ROOT, "docs/design/app-url-scheme.html")}`, { width: 900, height: 1100 });
    const form = page.locator("#builder");
    await form.scrollIntoViewIfNeeded();
    // The form starts empty; type one page so the three links are written out.
    await form.locator("input").filter({ hasNot: page.locator("[type=radio]") }).and(form.locator("input:not([type=radio])")).first().fill("45");
    await page.waitForTimeout(500);
    await keep(form, "builder");
    await ctx.close();
  }
  if (values.live) {
    {
      const { ctx, page } = await open(`${LIVE}?lang=en#/hafs-kfqc/2:48`);
      const { choices } = await shareSheet(page);
      log("share_today", `choices=${JSON.stringify(choices)}`);
      await keep(page, "share-today");
      await ctx.close();
    }
    {
      const { ctx, page } = await open(`${OLD}?lang=en#/hafs-kfqc/2:255`);
      await page.waitForTimeout(3000);
      await keep(page, "moved-card");
      await ctx.close();
    }
  }
  log("done");
} catch (err) {
  log("error", `msg="${String(err).replace(/[^\x20-\x7e]+/g, " ").slice(0, 300)}"`);
  process.exitCode = 1;
} finally {
  await browser.close();
  await close();
}
