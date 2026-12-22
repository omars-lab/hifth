#!/usr/bin/env node
/**
 * Take the pictures docs/design/marks-notes-bookmarks.md embeds: the tools a
 * reader marks a page with, in the real app, built the way the first App Store
 * release is built.
 *
 *   docs/design/marks-notes-bookmarks/highlight.png    the tool bar, the four pens, a passage swept and its list
 *   docs/design/marks-notes-bookmarks/mistake-ask.png  the Mistake pen asks what went wrong in a word
 *   docs/design/marks-notes-bookmarks/mistakes.png     three mistakes marked: a word, a vowel sign, a tajweed rule
 *   docs/design/marks-notes-bookmarks/note.png         a note being typed on a word
 *   docs/design/marks-notes-bookmarks/bookmark.png     a bookmark dropped and named
 *   docs/design/marks-notes-bookmarks/shelf.png        the lists: bookmarks, notes, and the file buttons
 *   docs/design/marks-notes-bookmarks/crop.png         a cut-out of part of the page
 *   docs/design/marks-notes-bookmarks/phone.png        the same tools on a phone
 *
 * It needs a built copy outside the repo, so the browser tests' own build is
 * never touched. The first store release has no recitation, no tajweed colours
 * and no "same root" panel:
 *
 *   cd apps/web && VITE_NO_RECITATION=1 VITE_NO_TAJWEED=1 pnpm exec vite build --outDir /tmp/hifth-store --emptyOutDir
 *   node scripts/shoot-marks.mjs --dist /tmp/hifth-store
 *
 * Every mark, note and bookmark in these pictures is made by this script, by
 * pressing the app's own buttons, in a browser that starts empty. The note's
 * words and the bookmark's name are made up. The page artwork is the King Fahd
 * Complex's print.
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
  console.error("usage: node scripts/shoot-marks.mjs --dist <a built copy outside the repo>");
  process.exit(2);
}
const DIST = resolve(values.dist);
if (DIST === ROOT || DIST.startsWith(ROOT + sep)) stop("the copy must be outside the repo; build it there (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the copy first (see this file's header)`);
const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/marks-notes-bookmarks");
mkdirSync(OUT, { recursive: true });

const EDITION = "hafs-kfqc";
const PAGE = 7;
const DESK = { width: 1180, height: 820 };
const PHONE = { width: 390, height: 844 };
/** Made-up words for the pictures. */
const NOTE_TEXT = "Made-up note: I rush this line. Slow down at the pause sign.";
const BOOKMARK_NAME = "Morning review";

const require = createRequire(join(ROOT, "apps/web/package.json"));
const { chromium } = require("@playwright/test");
const { url, close } = await serveBuiltCopy(DIST);
log("serve", `url=${url} dist=${DIST}`);
const browser = await chromium.launch();

const save = async (page, name, options = {}) => {
  const file = join(OUT, name);
  await page.waitForTimeout(700);
  await page.screenshot({ path: file, ...options });
  log("shot", `file=${name} kb=${(statSync(file).size / 1024).toFixed(0)}`);
};
async function open(size, route = `p${PAGE}`, scale = 1) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: scale, locale: "en-US", serviceWorkers: "block", hasTouch: size.width < 500 });
  const page = await ctx.newPage();
  await page.addInitScript(() => globalThis.localStorage.setItem("hifth.lang.v1", "en"));
  await page.goto(`${url}/#/${EDITION}/${route}`);
  await page.locator(`svg[aria-labelledby="page-label-${PAGE}"]:visible`).waitFor({ state: "visible", timeout: 30_000 });
  return { ctx, page };
}
/** A point inside a verse that a press really lands on (a verse can wrap a line). */
async function pointIn(page, selector) {
  const handle = await page.locator(`${selector}:visible`).first().elementHandle({ timeout: 10_000 });
  await handle.scrollIntoViewIfNeeded();
  return page.evaluate((el) => {
    const r = el.getBoundingClientRect();
    for (let fy = 0.5; fy > 0.05; fy -= 0.1) {
      for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85]) {
        const x = r.left + r.width * fx;
        const y = r.top + r.height * fy;
        const hit = globalThis.document.elementFromPoint(x, y);
        if (hit && (hit === el || el.contains(hit))) return { x, y };
      }
    }
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, handle);
}
const asked = (page) => page.getByRole("dialog", { name: /^What went wrong in / });

try {
  // The tool bar and the highlighter: a passage swept, and the list it opens.
  {
    const { ctx, page } = await open(DESK);
    await page.keyboard.press("KeyH");
    // 2:38 to 2:39: neither carries a hand-written note, so the list is the same in every build.
    const from = await pointIn(page, "#verse-45");
    const to = await pointIn(page, "#verse-46");
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 8 });
    await page.mouse.move(to.x, to.y, { steps: 8 });
    await page.mouse.up();
    await page.getByRole("dialog").first().waitFor({ state: "visible", timeout: 15_000 });
    await save(page, "highlight.png");
    await ctx.close();
  }
  // The Mistake pen asks what went wrong.
  {
    const { ctx, page } = await open(DESK);
    await page.keyboard.press("KeyM");
    const at = await pointIn(page, "#verse-46");
    await page.mouse.click(at.x, at.y);
    await asked(page).waitFor({ state: "visible", timeout: 15_000 });
    await save(page, "mistake-ask.png");
    await ctx.close();
  }
  // Three mistakes marked, close up: a whole word, a vowel sign, a tajweed rule.
  {
    const { ctx, page } = await open(DESK, `p${PAGE}`, 2);
    const mark = async (verse, pick) => {
      // The pen is put down after each use, so it is picked up again each time.
      await page.keyboard.press("KeyM");
      const at = await pointIn(page, verse);
      await page.mouse.click(at.x, at.y);
      await asked(page).waitFor({ state: "visible", timeout: 15_000 });
      await pick(asked(page)).click();
      if (await asked(page).isVisible()) await page.keyboard.press("Escape");
      await asked(page).waitFor({ state: "hidden", timeout: 15_000 });
    };
    await mark("#verse-46", (ask) => ask.locator('[data-part="word"]').first());
    await mark("#verse-47", (ask) => ask.locator('[data-part="sign"]').first());
    await mark("#verse-48", (ask) => ask.locator('[data-part="rule"][data-rule="madd"]').first());
    await page.mouse.move(5, 5);
    const leaf = await page.locator(`svg[aria-labelledby="page-label-${PAGE}"]:visible`).boundingBox();
    await save(page, "mistakes.png", { clip: { x: leaf.x, y: leaf.y, width: leaf.width, height: Math.round(leaf.height * 0.5) } });
    await ctx.close();
  }
  // A note on a word.
  {
    const { ctx, page } = await open(DESK);
    await page.keyboard.press("KeyN");
    const at = await pointIn(page, "#verse-47");
    await page.mouse.click(at.x, at.y);
    const box = page.getByRole("dialog", { name: /^Your note on / });
    await box.waitFor({ state: "visible", timeout: 15_000 });
    await box.locator("textarea").first().fill(NOTE_TEXT);
    await save(page, "note.png");
    await ctx.close();
  }
  // A bookmark, and then the lists the page map keeps.
  {
    const { ctx, page } = await open(DESK);
    // A note first, so the list of notes is not empty.
    await page.keyboard.press("KeyN");
    const at = await pointIn(page, "#verse-47");
    await page.mouse.click(at.x, at.y);
    const box = page.getByRole("dialog", { name: /^Your note on / });
    await box.waitFor({ state: "visible", timeout: 15_000 });
    await box.locator("textarea").first().fill(NOTE_TEXT);
    await box.getByRole("button", { name: "Done" }).click();
    await box.waitFor({ state: "hidden", timeout: 15_000 });

    await page.getByRole("button", { name: "Drop a bookmark on this page" }).first().click();
    const drawer = page.getByRole("dialog", { name: "Bookmark" });
    await drawer.waitFor({ state: "visible", timeout: 15_000 });
    await drawer.getByLabel("Name").fill(BOOKMARK_NAME);
    await save(page, "bookmark.png");
    await drawer.getByRole("button", { name: "Save name" }).click();
    await drawer.waitFor({ state: "hidden", timeout: 15_000 });

    await page.getByRole("button", { name: /what you have opened/ }).click();
    const map = page.getByRole("dialog", { name: "What you have opened" });
    await map.waitFor({ state: "visible", timeout: 15_000 });
    await map.getByText("Save to a file").scrollIntoViewIfNeeded();
    await map.getByText("Your notes").first().scrollIntoViewIfNeeded();
    await save(page, "shelf.png");
    await ctx.close();
  }
  // A cut-out of part of the page.
  {
    const { ctx, page } = await open(DESK, `p${PAGE}?tool=crop`);
    const leaf = await page.locator(`svg[aria-labelledby="page-label-${PAGE}"]:visible`).boundingBox();
    await page.mouse.move(leaf.x + leaf.width * 0.08, leaf.y + leaf.height * 0.12);
    await page.mouse.down();
    await page.mouse.move(leaf.x + leaf.width * 0.5, leaf.y + leaf.height * 0.25, { steps: 8 });
    await page.mouse.move(leaf.x + leaf.width * 0.92, leaf.y + leaf.height * 0.36, { steps: 8 });
    await page.mouse.up();
    await page.getByRole("dialog", { name: /^A cut-out of page / }).waitFor({ state: "visible", timeout: 15_000 });
    await save(page, "crop.png");
    await ctx.close();
  }
  // The same tools on a phone.
  {
    const { ctx, page } = await open(PHONE);
    await page.getByRole("button", { name: /^Page tools/ }).first().click();
    await save(page, "phone.png");
    await ctx.close();
  }
} finally {
  await browser.close();
  await close();
}
log("done", `folder=${OUT}`);
