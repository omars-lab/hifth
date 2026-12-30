#!/usr/bin/env node
/**
 * Take the pictures of today's app that the Figma journey map shows: the same
 * walk on a phone, a tablet and a computer, from a built public copy.
 *
 *   cd apps/web && pnpm exec vite build --outDir /tmp/hifth-public --emptyOutDir
 *   node scripts/shoot-journeys.mjs --dist /tmp/hifth-public --out <folder outside the repo> [--only <picture>,<picture>]
 *
 * Every word typed is made up. No recitation is fetched: the player is handed a
 * silent sound instead. The pictures are not committed; docs/design/journeys/
 * holds the lists that put them in order. A picture that cannot be taken is
 * named, the others are still taken, and the script then ends with an error.
 */
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./code-pointers.mjs";
import { outsideTheRepo } from "./lib/outside-the-repo.mjs";
import { serveBuiltCopy } from "./lib/serve-built-copy.mjs";

const { values } = parseArgs({ options: { dist: { type: "string" }, out: { type: "string" }, only: { type: "string" } } });
const log = (ev, extra = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${extra}`);
if (!values.dist || !values.out) {
  console.error("usage: node scripts/shoot-journeys.mjs --dist <a built copy> --out <folder outside the repo> [--only <picture>,<picture>]");
  process.exit(2);
}
const DIST = resolve(values.dist);
const OUT = resolve(values.out);
for (const [name, folder] of [["--dist", DIST], ["--out", OUT]]) {
  if (!outsideTheRepo(folder)) {
    log("error", `msg="${name} must be a folder outside the repo"`);
    process.exit(1);
  }
}
if (!existsSync(join(DIST, "index.html"))) {
  log("error", `msg="no built app in ${DIST}; build the copy first (see this file's header)"`);
  process.exit(1);
}

const SIZES = {
  phone: { width: 393, height: 852, scale: 2 },
  tablet: { width: 834, height: 1194, scale: 1.5 },
  desktop: { width: 1440, height: 900, scale: 1 },
};
const NOTE = "Made-up note: I rush this line. Slow down at the pause sign.";

/** Half a minute of silence, as a WAV file. */
function silence() {
  const bytes = 8000 * 30;
  const wav = Buffer.alloc(44 + bytes, 128);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + bytes, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(8000, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(bytes, 40);
  return wav;
}
const SILENCE = silence();

const press = (page, name) => page.getByRole("button", { name }).filter({ visible: true }).first().click();
const dialog = (page, name) => page.getByRole("dialog", name ? { name } : {}).filter({ visible: true }).first().waitFor({ timeout: 10_000 });
/** Pick a tool the way a reader does: a touch screen keeps them behind "Page tools". */
async function pick(page, tool) {
  const tools = page.getByRole("button", { name: /^Page tools/ }).filter({ visible: true });
  if (await tools.count()) await tools.first().click();
  if (tool) await page.getByRole("radio", { name: tool, exact: true }).filter({ visible: true }).first().click();
  await page.waitForTimeout(500);
}
/** Press a verse on the page, at a point that lands on it. */
async function pressVerse(page, id) {
  const at = await page.locator(`${id}:visible`).first().evaluate((el) => {
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    for (const fy of [0.5, 0.25, 0.75, 0.1]) {
      for (const fx of [0.5, 0.3, 0.7, 0.85]) {
        const x = r.left + r.width * fx;
        const y = r.top + r.height * fy;
        const hit = globalThis.document.elementFromPoint(x, y);
        if (hit && (hit === el || el.contains(hit))) return { x, y };
      }
    }
    return null;
  });
  if (!at) throw new Error(`nothing of ${id} can be pressed`);
  await page.mouse.click(at.x, at.y);
}
async function writeNote(page) {
  await pick(page, "Note");
  await pressVerse(page, "#verse-47");
  await dialog(page, /^Your note on /);
  await page.getByRole("dialog", { name: /^Your note on / }).locator("textarea").first().fill(NOTE);
}

/** Each picture: where the app opens, and what is pressed before it is taken. */
const PICTURES = {
  open: { route: "" },
  goto: { route: "p7", do: async (p) => (await press(p, /^Go to/), await dialog(p)) },
  verse: { route: "2:48" },
  lookalikes: { route: "2:48", do: async (p) => (await press(p, /^Similar verses in this surah/), await dialog(p)) },
  compare: {
    route: "2:48?open=lookalikes",
    do: async (p) => {
      await dialog(p);
      const row = p.getByRole("listitem").filter({ hasText: "2:123" }).filter({ hasNotText: "Most alike" }).last();
      await row.getByRole("button").first().click();
      await p.waitForTimeout(1200);
      await row.scrollIntoViewIfNeeded();
    },
  },
  listen: { route: "2:48", do: async (p) => (await press(p, /^Listen to/), await p.getByRole("button", { name: /^Pause/ }).filter({ visible: true }).first().waitFor({ timeout: 10_000 })) },
  share: { route: "2:48", do: async (p) => (await press(p, /^Share this ayah/), await p.waitForTimeout(800)) },
  tools: { route: "p7", do: (p) => pick(p) },
  "mistake-ask": { route: "p7", do: async (p) => (await pick(p, "Mistake"), await pressVerse(p, "#verse-46"), await dialog(p, /^What went wrong in /)) },
  "mistake-marked": {
    route: "p7",
    do: async (p) => {
      await pick(p, "Mistake");
      await pressVerse(p, "#verse-46");
      await dialog(p, /^What went wrong in /);
      await press(p, "The whole word");
      await p.locator("[data-mistake-word]:visible").first().waitFor({ timeout: 10_000 });
    },
  },
  note: { route: "p7", do: writeNote },
  opened: {
    route: "p7",
    do: async (p) => {
      await writeNote(p);
      await press(p, "Done");
      await press(p, /what you have opened/);
      await dialog(p, "What you have opened");
    },
  },
  tajweed: { route: "p7", do: async (p) => (await press(p, /^Tajweed unchecked/), await p.waitForTimeout(1200)) },
  settings: { route: "p7", do: async (p) => (await press(p, /About Hifth/), await dialog(p)) },
  // The coach's first verse, for the screens drawn in Figma.
  "coach-verse": { route: "58:20" },
};
const wanted = Object.entries(PICTURES).filter(([name]) => !values.only || values.only.split(",").includes(name));
if (!wanted.length) {
  log("error", `msg="no picture called ${values.only}; there are ${Object.keys(PICTURES).join(", ")}"`);
  process.exit(2);
}

mkdirSync(OUT, { recursive: true });
const require = createRequire(join(ROOT, "apps/web/package.json"));
const { chromium } = require("@playwright/test");
const { url, close } = await serveBuiltCopy(DIST);
const browser = await chromium.launch();
log("serve", `url=${url} dist=${DIST}`);
const failed = [];

async function take(device, name, { route, do: act }) {
  const { scale, ...viewport } = SIZES[device];
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, locale: "en-US", serviceWorkers: "block", hasTouch: device !== "desktop" });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15_000);
    await page.route("https://verses.quran.com/**", (r) => r.fulfill({ contentType: "audio/wav", body: SILENCE }));
    await page.addInitScript(() => globalThis.localStorage.setItem("hifth.lang.v1", "en"));
    await page.goto(route ? `${url}/#/hafs-kfqc/${route}` : url);
    await page.locator('svg[aria-labelledby^="page-label-"]:visible').first().waitFor({ timeout: 30_000 });
    await page.waitForTimeout(900);
    if (act) await act(page);
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(OUT, `${device}-${name}.png`) });
    log("shot", `file=${device}-${name}.png`);
  } catch (e) {
    failed.push(`${device}-${name}`);
    log("shot_failed", `file=${device}-${name}.png msg=${JSON.stringify(String(e.message).split("\n")[0])}`);
  } finally {
    await ctx.close();
  }
}

try {
  // Three at a time: one lane a device, so a laptop is not swamped.
  await Promise.all(
    Object.keys(SIZES).map(async (device) => {
      for (const [name, how] of wanted) await take(device, name, how);
    }),
  );
} finally {
  await browser.close();
  await close();
}
log("done", `folder=${OUT} failed=${failed.length}${failed.length ? ` which=${failed.join(",")}` : ""}`);
process.exit(failed.length ? 1 : 0);
