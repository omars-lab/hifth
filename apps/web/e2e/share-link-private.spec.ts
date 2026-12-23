import { test, expect, type Locator, type Page } from "@playwright/test";
import { ayahTarget } from "./ayah";
import { COACH_STORAGE_KEY } from "../src/coach";

/*
 * A link the app hands out carries the place, and nothing of the reader's own
 * record (docs/design/links-and-sharing.md, question 4; backlog row
 * link-checks-three-holes).
 *
 * The app builds a link in three places, and two of them are inside the one
 * large file that also reads the reader's bookmarks, notes and mistake marks.
 * The privacy check cannot see inside that file. So this asks the running app:
 * every link is read once with nothing kept, and again with a named bookmark,
 * a written note and a mistake mark on that same page. Each must be the same
 * text, letter for letter.
 *
 *   1. the share sheet's two links (the website's and the app's)
 *   2. Copy in a verse's small menu
 *   3. Copy and Share in the menu of a held page number, surah name and juz number
 *   and the address bar, which a reader can copy too
 *
 * The revision record (which pages were opened) cannot be empty for the first
 * read: opening a page writes it. So for that record the test proves less: the
 * links hold none of it while it holds a day, both times.
 *
 * Desktop, because the note and mistake tools live on the desktop's bar. A
 * headless browser has no share sheet, so the clipboard is replaced before the
 * page loads and `navigator.share` is removed, which sends Share down its copy
 * path (as share-sheet.spec.ts does).
 */
test.use({ locale: "en-US" });

/** A made-up word no link could hold by accident. */
const MARKER = "Zebraquartz";
/** Every key the link grammar may write (docs/query-params.md). */
const KEYS = new Set(["w", "skin", "field", "via", "trail", "view", "tool", "open"]);
const CORNERS = ["page", "surah", "juz"] as const;

const pageSvg = (page: Page): Locator => page.locator("svg[aria-labelledby='page-label-7']:visible");
const bar = (page: Page): Locator => page.getByRole("toolbar", { name: "Page tools" });
const pins = (page: Page): Locator => page.locator("[data-note-pin]:visible");
const washes = (page: Page): Locator => page.locator("[data-mistake-word]:visible");
const ribbon = (page: Page): Locator => page.getByRole("button", { name: `Bookmark: ${MARKER} ribbon` });
const menu = (page: Page): Locator => page.getByRole("menu", { name: /^More for / });
const copied = (page: Page): Promise<string[]> =>
  page.evaluate(() => (window as unknown as { copied?: string[] }).copied ?? []);

async function prepare(page: Page): Promise<void> {
  await page.addInitScript((coach) => {
    try {
      localStorage.setItem(coach, "1");
    } catch {
      /* private mode */
    }
    (window as unknown as { copied: string[] }).copied = [];
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (s: string) => void (window as unknown as { copied: string[] }).copied.push(s) },
    });
  }, COACH_STORAGE_KEY);
}

/**
 * A fresh load of one address: a change after the `#` alone would keep the old page.
 * With `kept`, the reader's record must be drawn before any link is read, so a
 * slow read of the store cannot pass as "the link ignored it".
 */
async function load(page: Page, hash: string, kept: boolean): Promise<void> {
  await page.goto(`/?lang=en${hash}`);
  await page.reload();
  await expect(pageSvg(page)).toBeVisible({ timeout: 20_000 });
  await expect(ribbon(page)).toHaveCount(kept ? 1 : 0);
  await expect(pins(page)).toHaveCount(kept ? 1 : 0);
  await expect(washes(page)).toHaveCount(kept ? 1 : 0);
}

async function holdAt(page: Page, x: number, y: number): Promise<void> {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(600);
  await page.mouse.up();
}

/** Hold one of the page's corners and pick an item from its menu. */
async function fromCorner(page: Page, which: (typeof CORNERS)[number], item: "Copy" | "Share"): Promise<void> {
  const before = (await copied(page)).length;
  const b = (await page.locator(`[data-host-page="7"] [data-running-head="${which}"]`).boundingBox())!;
  await holdAt(page, b.x + b.width / 2, b.y + b.height / 2);
  await menu(page).getByRole("menuitem", { name: item, exact: true }).click();
  await expect.poll(async () => (await copied(page)).length).toBe(before + 1);
}

/** How many days the revision record holds, asked of the browser's own store. */
const revisionDays = (page: Page): Promise<number> =>
  page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const open = indexedDB.open("hifth.revision.v1");
        open.onerror = () => resolve(-1);
        open.onsuccess = () => {
          const db = open.result;
          if (!db.objectStoreNames.contains("days")) {
            db.close();
            resolve(0);
            return;
          }
          const count = db.transaction("days").objectStore("days").count();
          count.onsuccess = () => {
            db.close();
            resolve(count.result);
          };
          count.onerror = () => {
            db.close();
            resolve(-1);
          };
        };
      }),
  );

/** Every link the app hands out for verse 2:39 and its page, in a fixed order. */
async function everyLink(page: Page, kept: boolean): Promise<string[]> {
  // 1. The share sheet, opened from the verse's tools.
  await load(page, "#/hafs-kfqc/2:39", kept);
  const verseAddress = page.url();
  await page.getByRole("button", { name: "Share this ayah as a link" }).click();
  const sheet = page.getByRole("dialog", { name: "Share this ayah as a link" });
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: "Copy the app link" }).click();
  await expect.poll(async () => (await copied(page)).length).toBe(1);
  await sheet.getByRole("button", { name: "Share the website link" }).click();
  await expect.poll(async () => (await copied(page)).length).toBe(2);
  const fromSheet = await copied(page);

  // 2. Copy in the verse's small menu, and 3. Copy and Share for each held corner.
  await load(page, "#/hafs-kfqc/p7", kept);
  const pageAddress = page.url();
  const at = await ayahTarget(page, "#verse-46");
  await holdAt(page, at.x, at.y);
  await menu(page).getByRole("menuitem", { name: "Copy", exact: true }).click();
  await expect.poll(async () => (await copied(page)).length).toBe(1);
  for (const which of CORNERS) {
    await fromCorner(page, which, "Copy");
    await fromCorner(page, which, "Share");
  }
  return [verseAddress, ...fromSheet, pageAddress, ...(await copied(page))];
}

test.describe("Hifth · a link carries none of the reader's record", () => {
  test("every link is the same with a bookmark, a note and a mistake mark on the page as with none", async ({ page }) => {
    test.setTimeout(120_000);
    await prepare(page);
    const before = await everyLink(page, false);
    // Two addresses, the sheet's two links, the verse's Copy, and Copy and Share for three corners.
    expect(before).toHaveLength(11);
    expect(before[1]).toBe("hifth:///hafs-kfqc/2:39");
    // Opening a page writes the revision record, so it already holds a day here.
    expect(await revisionDays(page), "the revision record holds a day at the first read").toBeGreaterThan(0);

    // The reader's own record, on the page the links are about.
    await page.getByRole("button", { name: "Drop a bookmark on this page" }).first().click();
    const drawer = page.getByRole("dialog", { name: "Bookmark" });
    await drawer.getByLabel("Name").fill(`${MARKER} ribbon`);
    await drawer.getByRole("button", { name: "Save name" }).click();
    await expect(ribbon(page)).toBeVisible();

    await page.keyboard.press("KeyN");
    await expect(bar(page)).toContainText("Click a word to pin a note");
    const noteAt = await ayahTarget(page, "#verse-45");
    await page.mouse.click(noteAt.x, noteAt.y);
    await page.getByRole("dialog", { name: /^Your note on / }).getByRole("textbox").fill(`${MARKER} note`);
    await page.keyboard.press("Escape");
    await expect(pins(page)).toHaveCount(1);

    await page.keyboard.press("KeyM");
    await expect(bar(page)).toContainText("Click a word to mark a mistake");
    const wrongAt = await ayahTarget(page, "#verse-47");
    await page.mouse.click(wrongAt.x, wrongAt.y);
    await page.getByRole("dialog", { name: /^What went wrong in / }).getByRole("button", { name: "The whole word" }).click();
    await expect(washes(page)).toHaveCount(1);

    // The Mistake tool is still in hand. The tool in hand is not part of a link the app
    // hands out either (the links page's table of what a link never shows).
    await page.evaluate(() => void ((window as unknown as { copied: string[] }).copied = []));
    await fromCorner(page, "page", "Copy");
    expect((await copied(page))[0]).toBe(before[5]);
    await page.keyboard.press("Escape");

    const after = await everyLink(page, true);
    expect(await revisionDays(page), "the revision record holds a day at the second read").toBeGreaterThan(0);

    expect(after).toEqual(before);
    for (const text of after) {
      expect(decodeURIComponent(text).toLowerCase()).not.toContain(MARKER.toLowerCase());
      const query = text.includes("#") ? (text.split("#")[1]!.split("?")[1] ?? "") : (text.split("?")[1] ?? "");
      for (const pair of query.split("&").filter(Boolean)) {
        const key = pair.split("=")[0]!;
        expect(KEYS.has(key), `a link key the grammar does not have: ${key}`).toBe(true);
      }
    }
  });
});
