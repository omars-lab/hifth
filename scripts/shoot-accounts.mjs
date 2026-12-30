#!/usr/bin/env node
/**
 * Take the pictures docs/design/accounts-and-marks.md embeds: the "Account" section of the
 * info panel, in the real page, built the way the first App Store release is built.
 *
 *   docs/design/accounts-and-marks/today.png       the info panel as every reader has it today: no Account section
 *   docs/design/accounts-and-marks/signed-out.png  the section before signing in: what leaves the device, then the button
 *   docs/design/accounts-and-marks/invite.png      a tester is asked for an invite code
 *   docs/design/accounts-and-marks/signed-in.png   signed in: what hifth.app keeps, the copy of the marks on offer
 *   docs/design/accounts-and-marks/copy-kept.png   after "Keep a copy of my marks on hifth.app"
 *   docs/design/accounts-and-marks/delete-ask.png  "Delete my account" asks once more
 *   docs/design/accounts-and-marks/copy-still-there.png  keeping was switched off again after a copy was kept: its day, and the way to delete it
 *   docs/design/accounts-and-marks/line-today.png    the panel's line about Hifth as every reader has it: "No account, no server"
 *   docs/design/accounts-and-marks/line-offered.png  the same line while an account is offered: the section's own words in its place
 *
 * NO REAL SIGN-IN HAPPENS HERE, and none ever has. The section is drawn only
 * inside the iPad, iPhone and Mac apps, and only once it is switched on, which it
 * is not. So every picture but the first plays the app: a small script written
 * into the page answers the page's questions the way the app would
 * (native/Hifth/Web/ShellModel.swift), from a made-up state. No Apple account, no
 * server, no code and no key is used, and nothing is sent anywhere. It is the
 * same stand-in the browser test uses (apps/web/e2e/account.spec.ts), with the
 * four questions about the copy of the marks added.
 *
 * It needs a built copy outside the repo, so the browser tests' own build is
 * never touched:
 *
 *   cd apps/web && VITE_NO_RECITATION=1 VITE_NO_TAJWEED=1 pnpm exec vite build --outDir /tmp/hifth-store --emptyOutDir
 *   node scripts/shoot-accounts.mjs --dist /tmp/hifth-store
 *
 * The pictures are of a test browser (Chromium) at a phone's width, not of a
 * phone or an iPad.
 */
import { existsSync, mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./code-pointers.mjs";
import { outsideTheRepo } from "./lib/outside-the-repo.mjs";
import { serveBuiltCopy } from "./lib/serve-built-copy.mjs";

const { values } = parseArgs({ options: { dist: { type: "string" }, out: { type: "string" }, only: { type: "string" } } });
const log = (ev, extra = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${extra}`);
const stop = (why) => {
  log("error", `msg="${why}"`);
  process.exit(1);
};
if (!values.dist) {
  console.error("usage: node scripts/shoot-accounts.mjs --dist <a built copy outside the repo> [--out <folder>] [--only <picture name>]");
  process.exit(2);
}
const DIST = resolve(values.dist);
if (!outsideTheRepo(DIST)) stop("the copy must be outside the repo; build it there (see this file's header)");
if (!existsSync(join(DIST, "index.html"))) stop(`no built app in ${DIST}; build the copy first (see this file's header)`);
const OUT = values.out ? resolve(values.out) : join(ROOT, "docs/design/accounts-and-marks");
mkdirSync(OUT, { recursive: true });

const PHONE = { width: 390, height: 844 };
/** A phone's width, and tall enough that the whole section is on screen to be cut out. */
const TALL = { width: 390, height: 1500 };
/** The made-up today: Friday 20 March 2026, four in the afternoon in Riyadh. */
const TODAY = Date.UTC(2026, 2, 20, 13, 0, 0);

/**
 * The app, played by the page. `start` is what the app holds when the page first
 * asks; `invite: "needed"` refuses a sign-in until a code comes with it. `keptBefore`
 * is a time: keeping is switched off, and a copy kept at that time is still on hifth.app.
 */
function standInApp(page, start, invite = "none", keptBefore = null) {
  return page.addInitScript(
    ([first, code, today, before]) => {
      let state = first;
      let kept = false;
      let text;
      /** hifth.app's copy of the marks: nothing until the reader keeps one. */
      let copy = before === null ? null : { marks: null, number: 1, savedAt: before };
      /** Keeping is switched off: the app says "off" to fetching and keeping, as ShellModel does. */
      const keepingOff = before !== null;
      const reply = (id, answer) => setTimeout(() => globalThis.__HIFTH_ANSWER__?.(id, answer), 30);
      const answers = {
        account: () => ({ ok: true, value: state }),
        developer: () => ({ ok: true, value: "off" }),
        "invite-kept": () => ({ ok: true, value: kept ? "yes" : "no" }),
        "forget-invite": () => ((kept = false), { ok: true, value: "forgotten" }),
        "sign-in": () => {
          if (code === "needed" && !kept && !text) return { ok: false, error: "invite-needed" };
          if (code === "needed") kept = true;
          state = "signed-in";
          return { ok: true, value: "signed-in" };
        },
        "sign-out": () => ((state = "signed-out"), { ok: true, value: "signed-out" }),
        "delete-account": () => ((state = "signed-out"), (copy = null), { ok: true, value: "deleted-cut" }),
        "marks-fetch": () =>
          keepingOff ? { ok: false, error: "off" } : copy ? { ok: true, value: JSON.stringify(copy) } : { ok: false, error: "no-copy" },
        "marks-held": () => (copy ? { ok: true, value: JSON.stringify({ savedAt: copy.savedAt }) } : { ok: false, error: "no-copy" }),
        "marks-keep": () => {
          if (keepingOff) return { ok: false, error: "off" };
          const sent = JSON.parse(text);
          copy = { marks: sent.marks, number: (copy?.number ?? 0) + 1, savedAt: today };
          return { ok: true, value: JSON.stringify({ number: copy.number, savedAt: copy.savedAt }) };
        },
        "marks-drop": () => ((copy = null), { ok: true, value: "dropped" }),
      };
      Object.assign(globalThis, {
        __HIFTH_NATIVE__: Object.freeze({ platform: "ios", publicBase: "https://example.test/hifth/" }),
        webkit: {
          messageHandlers: {
            hifth: {
              postMessage: (m) => {
                if (m.type !== "ask" || !m.id || !m.name) return;
                text = m.text;
                reply(m.id, answers[m.name]?.() ?? { ok: false, error: "unknown-question" });
              },
            },
          },
        },
      });
    },
    [start, invite, TODAY, keptBefore],
  );
}

const require = createRequire(join(ROOT, "apps/web/package.json"));
const { chromium } = require("@playwright/test");
const { url, close } = await serveBuiltCopy(DIST);
log("serve", `url=${url} dist=${DIST}`);
const browser = await chromium.launch();
const wanted = (name) => !values.only || values.only === name;
/** `target` is the page (what the window shows) or the section (cut out, with the panel's own margin round it). */
const save = async (target, name, page) => {
  const file = join(OUT, `${name}.png`);
  if (page) {
    const box = await target.boundingBox();
    if (!box) stop(`the Account section is not on screen for ${name}`);
    const top = Math.max(0, box.y - 12);
    await page.screenshot({ path: file, clip: { x: 0, y: top, width: PHONE.width, height: Math.min(TALL.height - top, box.height + 24) } });
  } else await target.screenshot({ path: file });
  log("shot", `file=${name}.png kb=${(statSync(file).size / 1024).toFixed(0)}`);
};

/** Open the app in English on the made-up today and open the info panel. `app` is null for a plain browser. */
async function openPanel(app) {
  const ctx = await browser.newContext({ viewport: app ? TALL : PHONE, locale: "en-US", timezoneId: "Asia/Riyadh", serviceWorkers: "block", deviceScaleFactor: 2, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript(() => globalThis.localStorage.setItem("hifth.lang.v1", "en"));
  await page.clock.install({ time: new Date(TODAY) });
  if (app) await standInApp(page, app.start, app.invite, app.keptBefore);
  await page.goto(`${url}/#/hafs-kfqc/p7`);
  await page.locator('svg[aria-labelledby="page-label-7"]:visible').waitFor({ state: "visible", timeout: 30_000 });
  await page.getByRole("button", { name: /About Hifth/ }).click();
  const sheet = page.getByRole("dialog");
  await sheet.waitFor({ state: "visible" });
  // The report section is drawn whatever the app says: once it is there, the
  // account section has had its chance to be drawn above it.
  await sheet.locator("#colophon-report").waitFor({ state: "attached" });
  const section = sheet.locator("section", { has: page.getByRole("heading", { name: "Account", exact: true }) });
  return { ctx, page, sheet, section };
}
/** Let the section finish asking the app, then bring it into view. */
async function settle(page, section) {
  await page.clock.runFor(600);
  await section.scrollIntoViewIfNeeded();
  await page.clock.runFor(300);
}

try {
  if (wanted("today")) {
    const { ctx, page, sheet, section } = await openPanel(null);
    await page.clock.runFor(600);
    if ((await section.count()) !== 0) stop("a plain browser drew an Account section; the page's account of today is wrong");
    await sheet.locator("#colophon-report").scrollIntoViewIfNeeded();
    await page.clock.runFor(300);
    await save(page, "today");
    await ctx.close();
  }
  if (wanted("signed-out")) {
    const { ctx, page, section } = await openPanel({ start: "signed-out" });
    await settle(page, section);
    await save(section, "signed-out", page);
    await ctx.close();
  }
  if (wanted("invite")) {
    const { ctx, page, section } = await openPanel({ start: "signed-out", invite: "needed" });
    await settle(page, section);
    await section.getByRole("button", { name: "Sign in with Apple" }).click();
    await section.getByLabel("Invite code").waitFor({ state: "visible" });
    await settle(page, section);
    await save(section, "invite", page);
    await ctx.close();
  }
  if (wanted("signed-in") || wanted("copy-kept") || wanted("delete-ask")) {
    const { ctx, page, section } = await openPanel({ start: "signed-in" });
    const keep = section.getByRole("button", { name: "Keep a copy of my marks on hifth.app" });
    await page.clock.runFor(600);
    await keep.waitFor({ state: "visible" });
    await settle(page, section);
    if (wanted("signed-in")) await save(section, "signed-in", page);
    if (wanted("copy-kept")) {
      await keep.click();
      await section.getByRole("button", { name: "Delete the copy on hifth.app" }).waitFor({ state: "visible" });
      await settle(page, section);
      await save(section, "copy-kept", page);
    }
    if (wanted("delete-ask")) {
      await section.getByRole("button", { name: "Delete my account" }).click();
      await section.getByRole("button", { name: "Yes, delete it" }).waitFor({ state: "visible" });
      await settle(page, section);
      await save(section, "delete-ask", page);
    }
    await ctx.close();
  }
  // Keeping was switched off again after the reader kept a copy, nine days before the made-up
  // today. The copy is still on hifth.app: the section names its day and offers to delete it,
  // and does not offer to keep one.
  if (wanted("copy-still-there")) {
    const { ctx, page, section } = await openPanel({ start: "signed-in", keptBefore: TODAY - 9 * 24 * 60 * 60 * 1000 });
    await page.clock.runFor(600);
    await section.getByRole("button", { name: "Delete the copy on hifth.app" }).waitFor({ state: "visible" });
    if (await section.getByRole("button", { name: "Keep a copy of my marks on hifth.app" }).count()) {
      stop("the section offers to keep a copy while keeping is switched off");
    }
    if (await section.getByText("It keeps none of your marks or notes.").count()) stop("the section says it keeps none while a copy is there");
    await settle(page, section);
    await save(section, "copy-still-there", page);
    await ctx.close();
  }
  // The panel's line about Hifth sits lower down than the Account section. In a
  // plain browser it says "No account, no server"; while the section is drawn,
  // the section's own line is said in its place.
  for (const [name, app, says, never] of [
    ["line-today", null, /No account, no server, no tracking/, /Signing in is optional, and the Account section/],
    ["line-offered", { start: "signed-out" }, /Signing in is optional, and the Account section/, /No account, no server/],
  ]) {
    if (!wanted(name)) continue;
    const { ctx, page, sheet, section } = await openPanel(app);
    await page.clock.runFor(600);
    // The section's words are a download of their own; the line changes once they are in.
    if (app) await section.waitFor({ state: "visible" });
    await page.clock.runFor(300);
    const line = sheet.getByText(/Hifth is a navigation instrument/);
    await line.waitFor({ state: "attached" });
    const text = (await line.textContent()) ?? "";
    if (!says.test(text) || never.test(text)) stop(`the panel's line for ${name} is not what the page says it is: ${text}`);
    await line.scrollIntoViewIfNeeded();
    await page.clock.runFor(300);
    await save(line, name, page);
    await ctx.close();
  }
  log("done", `out=${OUT}`);
} finally {
  await browser.close();
  await close();
}
