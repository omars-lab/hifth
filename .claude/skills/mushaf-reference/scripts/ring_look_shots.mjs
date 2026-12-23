#!/usr/bin/env node
/**
 * Photograph the built public app with a chosen verse-number marker, without changing the app.
 *
 * It serves apps/web/dist to a test browser (WebKit) and, for the pages found in --pages-dir,
 * hands the browser that folder's page file in place of the app's own. So the picture is the
 * real app with only the marker changed, and nothing is left in the build folder.
 *
 *   node .claude/skills/mushaf-reference/scripts/ring_look_shots.mjs \
 *     --out <scratch folder> --name phone-medallion [--pages-dir <folder from ring_swap_pages.mjs>] \
 *     [--size phone|ipad] [--verse 2:40] [--clicks "Similar verses in this surah|^Al-Baqarah · 2:47"]
 *
 * --pages-dir  a folder of <page>.svg files written by ring_swap_pages.mjs; leave it out for
 *              today's marker.
 * --clicks     button names (regular expressions, split by |) pressed in order before the picture.
 * Run `make -s build` first. Prints ev= lines only. The picture shows a mus'haf page: cut what a
 * design page needs from it, and keep the rest in the scratch folder.
 */
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const WEB = join(REPO, "apps", "web");
const DIST = join(WEB, "dist");
const { values: a } = parseArgs({
  options: {
    out: { type: "string" }, name: { type: "string" }, "pages-dir": { type: "string" },
    size: { type: "string", default: "phone" }, verse: { type: "string", default: "2:40" }, clicks: { type: "string", default: "" },
  },
});
const SIZES = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  ipad: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const fail = (msg) => { console.error(`ev=error msg="${msg}"`); process.exit(2); };
if (!a.out || !a.name) fail("usage: ring_look_shots.mjs --out <folder> --name <picture name> [--pages-dir <folder>] [--size phone|ipad] [--verse 2:40] [--clicks a|b]");
if (!SIZES[a.size]) fail(`--size is phone or ipad, not ${a.size}`);
if (!existsSync(join(DIST, "index.html"))) fail("apps/web/dist has no build; run make -s build first");
if (a["pages-dir"] && !existsSync(a["pages-dir"])) fail(`--pages-dir ${a["pages-dir"]} does not exist`);

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const { webkit } = createRequire(join(WEB, "package.json"))("@playwright/test");
const browser = await webkit.launch();
const ctx = await browser.newContext({ ...SIZES[a.size], serviceWorkers: "block" });
const swapped = new Set();
await ctx.route("http://hifth.test/**", (route) => {
  let path = decodeURIComponent(new URL(route.request().url()).pathname);
  if (path === "/") path = "/index.html";
  let file = join(DIST, path);
  const page = /^\/assets\/pages\/[^/]+\/(\d+)\.svg$/.exec(path);
  if (page && a["pages-dir"] && existsSync(join(a["pages-dir"], `${page[1]}.svg`))) {
    file = join(a["pages-dir"], `${page[1]}.svg`);
    swapped.add(Number(page[1]));
  }
  if (!file.startsWith(DIST) && !page) return route.fulfill({ status: 404, body: "" });
  if (!existsSync(file) || !statSync(file).isFile()) return route.fulfill({ status: 404, body: "" });
  route.fulfill({ status: 200, contentType: TYPES[extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
});
const page = await ctx.newPage();
await page.goto(`http://hifth.test/#/hafs-kfqc/${a.verse}`);
await page.waitForTimeout(3000);
for (const name of a.clicks.split("|").filter(Boolean)) {
  const button = page.getByRole("button", { name: new RegExp(name, "i") }).first();
  if (!(await button.count())) { await browser.close(); fail(`no button named ${name}`); }
  await button.click();
  await page.waitForTimeout(1500);
  console.log(`ev=click name="${name}"`);
}
mkdirSync(a.out, { recursive: true });
const out = join(a.out, `${a.name}.png`);
// The page on screen, read from the header's own label, must be one this run swapped.
const shown = await page.evaluate(() => {
  for (const el of document.querySelectorAll("[aria-label]")) {
    const m = /^Page (\d+)\b/.exec(el.getAttribute("aria-label"));
    if (m) return Number(m[1]);
  }
  return null;
});
if (a["pages-dir"] && !swapped.has(shown)) {
  await browser.close();
  fail(`page ${shown} is on screen and --pages-dir has no file for it, so the picture would show today's marker`);
}
await page.screenshot({ path: out });
await browser.close();
console.log(`ev=shot out=${out} size=${a.size} verse=${a.verse} page=${shown} swapped=${[...swapped].sort((x, y) => x - y).join(",") || "none"}`);
