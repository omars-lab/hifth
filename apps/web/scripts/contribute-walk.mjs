#!/usr/bin/env node
/**
 * One reference, the whole way: a made-up scholar gives it on contribute.hifth.app's pages, a
 * second person checks it, an admin saves the file, it is pulled and built as it would be in the
 * repo (in a folder thrown away after), and a reader opens it on its verse, with its giver's name.
 *
 *   node apps/web/scripts/contribute-walk.mjs [--shots <folder>]      (or: make contribute-walk)
 *
 * It fails if a reference nobody has checked reaches the file or the app, if a new scholar is
 * offered the Check page, if a name its owner did not agree to show is shown, if a sheet loses
 * its rows to mend, or if the pages, the line or the credit change on the way.
 */
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildReferences, pullReferences } from "../../../packages/etl/scripts/lib/references.mjs";
import { APP, say, walk } from "./lib/walk.mjs";

const SITE = "http://localhost:7440";
const wordsDir = fileURLToPath(new URL("../public/assets/words/hafs-kfqc", import.meta.url));
const LINE = "Sample line: what the angels asked, and why.";
const UNCHECKED = "Sample line that nobody has checked.";

await walk({ name: "contribute_walk", site: "contribute", address: SITE, env: { VITE_REFERENCES: "1" } }, async ({ as, picture, built, errors }) => {
  const open = async (page, name) => {
    await page.locator("#nav").getByRole("link", { name, exact: true }).click();
    await page.getByRole("heading", { level: 1 }).waitFor();
  };

  const scholar = await as("new");
  // Their name goes beside their work only once they say so.
  await open(scholar, "My profile");
  await scholar.locator('[name="showName"]').check();
  await scholar.locator('[name="agree"]').check();
  await scholar.getByRole("button", { name: "Save", exact: true }).click();
  await scholar.getByText("Saved.").waitFor();
  const give = async (verse, from, to, note) => {
    await open(scholar, "My references");
    await scholar.getByRole("button", { name: "Add a reference" }).click();
    await scholar.locator('[name="verse"]').fill(verse);
    await scholar.locator('[name="volume"]').fill("1");
    await scholar.locator('[name="from"]').fill(from);
    await scholar.locator('[name="to"]').fill(to);
    await scholar.locator('[name="relation"][value="explains"]').check();
    await scholar.locator('[name="note"]').fill(note);
    await scholar.getByRole("button", { name: "Send it to be checked" }).click();
    await scholar.locator("ul.rows").getByText(note).waitFor();
  };
  await give("2:31", "216", "218", LINE);
  await picture(scholar, "given");
  assert.equal(await scholar.locator("#nav").getByRole("link", { name: "Check", exact: true }).count(), 0, "a new scholar was offered the Check page");
  say("given");

  const checker = await as("trusted");
  await open(checker, "Check");
  for (let i = 0; ; i++) {
    assert.ok(i < 5, "the scholar's reference never came up to be checked");
    assert.equal(await checker.getByText("Made-up New Scholar").count(), 0, "the checker was told who gave it");
    const mine = (await checker.locator("ul.rows").getByText(LINE).count()) === 1;
    if (mine) await picture(checker, "check");
    const shown = await checker.locator("ul.rows").innerText();
    await checker.locator('[name="verdict"][value="confirmed"]').check();
    await checker.getByRole("button", { name: "Record my check" }).click();
    await checker.waitForFunction((was) => document.querySelector("ul.rows")?.innerText !== was, shown);
    if (mine) break;
  }
  say("checked");
  // Given after the check, so the one above can never be mistaken for it: nobody opens this one.
  await give("2:33", "220", "221", UNCHECKED);

  // A sheet with a row to mend: the good row goes, and the other stays to be mended.
  await open(scholar, "Import");
  await scholar.locator('[name="sheet"]').fill("Verse,Volume,Pages,Relation,Note\n2:34,1,222-223,explains,Sample line from a sheet.\n2:35,1,5-Jan,explains,Sample line to mend.");
  await scholar.locator('[name="how"]').selectOption("opened-this-edition");
  await scholar.getByRole("button", { name: "Look it over" }).click();
  await scholar.getByRole("heading", { name: "1 row ready, 1 to mend" }).waitFor();
  await scholar.getByRole("button", { name: "Send the 1 that are ready" }).click();
  await scholar.getByRole("heading", { name: "1 row still to mend" }).waitFor();
  assert.match(await scholar.locator('[name="sheet"]').inputValue(), /Sample line to mend/, "the sheet was cleared with a row still to mend");
  assert.equal(await scholar.getByRole("button", { name: /^Send the/ }).count(), 0, "rows already sent are offered again");
  await picture(scholar, "import");
  // Mended in the same sheet, it goes too, and the row sent before is not called a mistake.
  const sheet = scholar.locator('[name="sheet"]');
  await sheet.fill((await sheet.inputValue()).replace("5-Jan", "224-225"));
  await scholar.getByRole("button", { name: "Look it over" }).click();
  await scholar.getByRole("heading", { name: "1 row ready, 0 to mend" }).waitFor();
  await scholar.getByText("Already here, so not sent again: row 2.").waitFor();
  await picture(scholar, "import-mended");
  await scholar.getByRole("button", { name: "Send 1 row to be checked" }).click();
  await scholar.waitForFunction(() => document.querySelector('[name="sheet"]')?.value === "");
  say("imported");

  const admin = await as("admin");
  await open(admin, "For the app");
  const [saved] = await Promise.all([admin.waitForEvent("download"), admin.getByRole("link", { name: "Save the file" }).click()]);
  const file = readFileSync(await saved.path(), "utf8");
  assert.ok(file.includes(LINE), "the checked reference is not in the file");
  assert.ok(!file.includes(UNCHECKED), "a reference nobody checked is in the file");

  const repo = mkdtempSync(join(tmpdir(), "hifth-pulled-"));
  try {
    const today = new Date().toISOString().slice(0, 10);
    const pulled = await pullReferences({ sent: JSON.parse(file), into: repo, wordsDir, today });
    const done = await buildReferences({ from: repo, out: join(built, "assets/refs/hafs-kfqc"), wordsDir, today });
    say("pulled", `added=${pulled.added} shown=${done.references} waiting=${done.waiting}`);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }

  for (const [name, viewport] of [["wide", { width: 1280, height: 900 }], ["phone", { width: 390, height: 844 }]]) {
    const reader = await as("trusted", { viewport });
    await reader.goto(`${APP}/#/hafs-kfqc/2:31`);
    await reader.locator("[data-discussed-in]:visible").first().click();
    const panel = reader.locator('[data-panel="discussed-in"]');
    await panel.getByText(LINE).waitFor();
    await panel.getByText("The Sample Lamp (made up)").first().waitFor();
    await panel.getByText(/216.*218/).first().waitFor();
    await picture(reader, `verse-${name}`);
    await panel.getByRole("button", { name: "Made-up New Scholar" }).first().click();
    await panel.getByRole("heading", { name: "Made-up New Scholar" }).waitFor();
    await picture(reader, `person-${name}`);
    // With no verse open, settings names them too.
    await panel.getByRole("button", { name: "Close" }).click();
    await reader.getByRole("button", { name: /About Hifth/ }).click();
    const people = reader.locator("[data-contributors]:visible");
    await people.getByRole("button", { name: /^Everyone who contributed/ }).click();
    await people.getByText("Made-up New Scholar").click();
    await people.getByText("The Sample Lamp (made up)").scrollIntoViewIfNeeded();
    await picture(reader, `settings-${name}`);
    assert.equal(await reader.getByText("Made-up Trusted Scholar").count(), 0, "the checker's name is shown, and they never agreed to it");
    await reader.keyboard.press("Escape");
    await reader.goto(`${APP}/#/hafs-kfqc/2:33`);
    await reader.locator("#verse-40:visible").first().waitFor();
    // Its own tools are up, so a "Discussed in" button would be too.
    await reader.getByText(/2:33/).locator("visible=true").first().waitFor();
    await reader.waitForTimeout(500);
    assert.equal(await reader.locator("[data-discussed-in]:visible").count(), 0, "a verse shows a reference nobody checked");
  }
  assert.deepEqual(errors, []);
  say("done", 'msg="given, checked, pulled, and shown on its verse with its credit"');
});
