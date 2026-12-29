#!/usr/bin/env node
/**
 * The whole way from a hafiz's mark to a teacher's page and back, in a real browser: both halves
 * run on this laptop with made-up people, and stop when it ends.
 *
 *   node apps/web/scripts/teach-walk.mjs [--shots <folder>]      (or: make teach-walk)
 *
 * It fails if anything is asked of the teachers' site before the reader opens My teachers, if
 * anything is shared before the Send press, if what is sent holds more than the mark, or if the
 * teacher still sees anything after it is taken back.
 */
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const SITE = "http://localhost:7441";
const APP = "http://localhost:4173";
const at = process.argv.indexOf("--shots");
const shots = at === -1 ? null : process.argv[at + 1];
const say = (event, more = "") => console.log(`${new Date().toISOString()} ev=${event}${more && ` ${more}`}`);

const running = [];
async function start(name, command, args, options, address) {
  if (await fetch(address).then(() => true, () => false)) throw new Error(`${address} is already in use. Stop what is there, then run this again.`);
  const child = spawn(command, args, { stdio: ["ignore", "ignore", "inherit"], ...options });
  running.push(child);
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null) throw new Error(`${name} stopped before it was ready`);
    if (await fetch(address).then(() => true, () => false)) return say("ready", `what="${name}"`);
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${name} did not answer at ${address} in a minute`);
}

// A build of its own, in a folder thrown away after. The dev server would do, but it carries the
// comment button, which writes in the repo's comment files as pages open.
const built = mkdtempSync(join(tmpdir(), "hifth-teach-walk-"));
const vite = join(ROOT, "apps/web/node_modules/vite/bin/vite.js");
const inApp = { cwd: join(ROOT, "apps/web"), env: { ...process.env, VITE_TEACHERS: "1" } };

let browser;
try {
  say("building");
  const build = spawnSync(process.execPath, [vite, "build", "--outDir", built, "--emptyOutDir"], { ...inApp, encoding: "utf8" });
  if (build.status !== 0) throw new Error(`the app did not build: ${build.stderr.trim().split("\n").slice(-5).join(" ")}`);
  await start("the teachers' site", process.execPath, [join(ROOT, "apps/teach/scripts/laptop.mjs")], {}, SITE);
  await start("the app", process.execPath, [vite, "preview", "--outDir", built, "--host", "localhost", "--port", "4173", "--strictPort"], inApp, APP);
  browser = await chromium.launch();
  const errors = [];
  const as = async (who) => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-US" })).newPage();
    page.setDefaultTimeout(30_000);
    page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
    await page.goto(`${SITE}/as/${who}`);
    return page;
  };
  const picture = (what, name) => shots && what.screenshot({ path: join(shots, `${name}.png`) });

  const hafiz = await as("student");
  const asked = [];
  hafiz.on("request", (r) => r.url().startsWith(`${SITE}/api/`) && asked.push({ name: r.url().split("/api/")[1], body: r.postData() }));
  await hafiz.goto(`${APP}/#/hafs-kfqc/p7`);
  const verse = hafiz.locator("#verse-46:visible").first();
  await verse.waitFor({ timeout: 90_000 });
  await hafiz.keyboard.press("KeyM");
  const box = await verse.boundingBox();
  await hafiz.mouse.click(box.x + box.width * 0.7, box.y + 12);
  await hafiz.getByRole("button", { name: "The whole word" }).click();
  await hafiz.locator("[data-mistake-word]:visible").first().waitFor();
  assert.deepEqual(asked, [], "marking a mistake asked something of the teachers' site");
  say("marked");

  await hafiz.keyboard.press("Escape");
  await hafiz.getByRole("button", { name: /About Hifth/ }).click();
  const mine = hafiz.locator("[data-my-teachers]");
  const press = (name) => mine.getByRole("button", { name, exact: true }).click();
  await press("Leave this teacher");
  await press("Yes, leave");
  await mine.getByText("You have no teacher here yet.").waitFor();

  const teacher = await as("teacher");
  await press("Add a teacher");
  await mine.getByLabel("Your teacher's code").fill(await teacher.locator(".code").textContent());
  await press("Look up the code");
  await mine.getByText("This code belongs to Made-up Teacher.").waitFor();
  await picture(mine, "code");
  await press("Ask to join");
  await mine.getByText(/Waiting for them to accept/).waitFor();
  assert.equal(await mine.getByRole("button", { name: "Send my mistakes" }).count(), 0, "a teacher who has not accepted can be sent mistakes");
  await teacher.reload();
  const row = teacher.locator("li", { hasText: "Made-up Student One" });
  await row.getByRole("button", { name: "Accept" }).click();
  await row.getByRole("button", { name: "Accept" }).click();
  await teacher.getByRole("link", { name: "Made-up Student One" }).waitFor();
  say("joined");

  await hafiz.reload();
  await hafiz.getByRole("button", { name: /About Hifth/ }).click();
  await press("Send my mistakes");
  await mine.getByText("See exactly what goes").click();
  // The word itself, as printed, so the reader sees what the teacher will.
  await mine.locator("details li svg").first().waitFor();
  await picture(mine, "before-send");
  await hafiz.setViewportSize({ width: 390, height: 844 });
  await picture(mine, "before-send-phone");
  await hafiz.setViewportSize({ width: 1280, height: 900 });
  assert.equal(asked.filter((a) => a.name === "share").length, 0, "something was shared before the Send press");
  await press("Send to Made-up Teacher");
  await mine.getByText("Sent to Made-up Teacher.").waitFor();
  const sent = JSON.parse(asked.find((a) => a.name === "share").body);
  assert.deepEqual(Object.keys(sent).sort(), ["copy", "join", "notes"]);
  assert.deepEqual({ ...sent.copy, mistakes: sent.copy.mistakes.map((m) => Object.keys(m).sort()) }, { mistakes: [["verse", "what", "word"]], jumps: [] });
  say("sent", `mistakes=${sent.copy.mistakes.length}`);

  await teacher.getByRole("link", { name: "Made-up Student One" }).click();
  await teacher.locator(".slip").first().waitFor({ state: "attached" });
  await picture(teacher, "teacher");

  // A question from the note box, answered on the teacher's page, read on the verse.
  await hafiz.goto(`${APP}/#/hafs-kfqc/2:38`);
  await hafiz.reload();
  await hafiz.locator("#verse-46:visible").first().waitFor();
  asked.length = 0;
  await hafiz.keyboard.press("KeyN");
  const spot = await hafiz.locator("#verse-46:visible").first().boundingBox();
  await hafiz.mouse.click(spot.x + spot.width * 0.4, spot.y + 12);
  const note = hafiz.locator("[data-note-box]");
  await note.getByRole("textbox").fill("Sample question: may I stop here?");
  assert.deepEqual(asked, [], "opening the app or typing a note asked something of the teachers' site");
  await note.getByRole("button", { name: "Ask my teacher" }).click();
  await note.getByText(/^This goes to Made-up Teacher/).waitFor();
  assert.equal(asked.filter((a) => a.name === "ask").length, 0, "the question went before the Send press");
  await picture(hafiz, "ask");
  await note.getByRole("button", { name: "Send to Made-up Teacher" }).click();
  await note.getByText(/^Sent to Made-up Teacher/).waitFor();
  await note.getByRole("button", { name: "Done" }).click();
  await hafiz.keyboard.press("Escape");
  await teacher.reload();
  await teacher.getByText("Sample question: may I stop here?").waitFor();
  await teacher.getByRole("button", { name: "Answer", exact: true }).click();
  await teacher.getByLabel(/^Your answer/).fill("Sample answer: yes, a light stop.");
  await teacher.getByRole("button", { name: "Answer", exact: true }).click();
  await teacher.getByText("Sample answer: yes, a light stop.").waitFor();
  const verseAsked = JSON.parse(asked.find((a) => a.name === "ask").body).verse.split("/")[2];
  await hafiz.goto(`${APP}/#/hafs-kfqc/${verseAsked}`);
  await hafiz.reload();
  await hafiz.locator("[data-teacher-answers]").first().click();
  await hafiz.getByText("Sample answer: yes, a light stop.").waitFor();
  await picture(hafiz, "answer");
  // Leaving the verse and coming back to it opens nothing and asks the site nothing.
  const answers = hafiz.locator('[data-panel="teacher-answers"]');
  asked.length = 0;
  await hafiz.goto(`${APP}/#/hafs-kfqc/2:40`);
  await answers.waitFor({ state: "detached" });
  await hafiz.goto(`${APP}/#/hafs-kfqc/${verseAsked}`);
  await hafiz.locator("[data-teacher-answers]").first().waitFor();
  await hafiz.waitForTimeout(500);
  assert.equal(await answers.count(), 0, "the answers opened again without a press");
  assert.deepEqual(asked, [], "coming back to a verse asked something of the teachers' site");
  say("answered", `verse=${verseAsked}`);

  await hafiz.reload();
  await hafiz.getByRole("button", { name: /About Hifth/ }).click();
  await press("Take it back");
  await mine.getByText("They can't see anything of yours.").waitFor();
  await teacher.reload();
  await teacher.getByText(/have taken them back/).waitFor();
  assert.equal(await teacher.locator(".slip").count(), 0, "the teacher still sees a mistake that was taken back");
  assert.deepEqual(errors, []);
  say("done", 'msg="sent, seen, asked, answered and taken back"');
} catch (error) {
  console.error(`ev=teach_walk_failed msg=${JSON.stringify(error.message)}`);
  process.exitCode = 1;
} finally {
  await browser?.close();
  for (const child of running) child.kill();
  rmSync(built, { recursive: true, force: true });
}
