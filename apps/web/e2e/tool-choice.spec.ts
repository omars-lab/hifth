import { test, expect, type Locator, type Page } from "@playwright/test";
import { COACH_STORAGE_KEY } from "../src/coach";
import { TOOL_CHOICE_KEY } from "../src/tool-choice";

/*
 * The reader's own tool bar (docs/design/choose-your-tools.md; the owner asked
 * for it on 2026-12-28): put a tool away, move it, take a ready-made set, and
 * find it all as left after a reload. A tool put away still answers its key.
 */
test.use({ locale: "en-US" });

async function open(page: Page): Promise<void> {
  await page.addInitScript((coach) => {
    try {
      localStorage.setItem(coach, "1");
    } catch {
      /* private mode */
    }
  }, COACH_STORAGE_KEY);
  await page.goto("/#/hafs-kfqc/p7");
  await expect(page.locator("svg[aria-labelledby='page-label-7']:visible")).toBeVisible();
}

const bar = (page: Page): Locator => page.getByRole("radiogroup", { name: "Page tools" });
const tool = (page: Page, name: string): Locator => bar(page).getByRole("radio", { name, exact: true });
const row = (page: Page, name: string): Locator => page.getByRole("dialog").locator(`[data-tool-row="${name}"]`);

async function settings(page: Page): Promise<void> {
  await page.getByRole("button", { name: /About Hifth/ }).click();
  await expect(row(page, "read")).toBeVisible();
}

async function showTools(page: Page, isMobile: boolean): Promise<void> {
  // Already out: a phone's tray stays open behind the info panel.
  if (await bar(page).isVisible()) return;
  if (isMobile) await page.locator('[data-phone-bar="c"]').getByRole("button", { name: /^Page tools · / }).click();
  else if (await page.getByRole("button", { name: "Mark up" }).count()) await page.getByRole("button", { name: "Mark up" }).click();
}

const order = (page: Page): Promise<(string | null)[]> =>
  bar(page).getByRole("radio").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));

test.describe("Hifth · the reader chooses the tools on the bar", () => {
  test("a tool put away leaves the bar and stays away after a reload; Read and Select can't go", async ({ page, isMobile }) => {
    await open(page);
    await settings(page);
    await expect(row(page, "read").getByRole("checkbox")).toBeDisabled();
    await expect(row(page, "select").getByRole("checkbox")).toBeDisabled();
    await row(page, "crop").getByRole("checkbox").uncheck();
    await page.keyboard.press("Escape");
    await showTools(page, !!isMobile);
    await expect(tool(page, "Mistake")).toHaveCount(1);
    await expect(tool(page, "Crop")).toHaveCount(0);
    await page.reload();
    await expect(page.locator("svg[aria-labelledby='page-label-7']:visible")).toBeVisible();
    await showTools(page, !!isMobile);
    await expect(tool(page, "Mistake")).toHaveCount(1);
    await expect(tool(page, "Crop")).toHaveCount(0);
  });

  test("the one button for Note, Harakat and Word goes and comes back as one", async ({ page, isMobile }) => {
    await open(page);
    await settings(page);
    await row(page, "note").getByRole("checkbox").uncheck();
    await page.keyboard.press("Escape");
    await showTools(page, !!isMobile);
    await expect(tool(page, "Mistake")).toHaveCount(1);
    for (const name of ["Note", "Harakat", "Word"]) await expect(tool(page, name)).toHaveCount(0);
  });

  test("a tool moves one place with a press, and the keyboard keeps its place", async ({ page, isMobile }) => {
    await open(page);
    await settings(page);
    const earlier = row(page, "mistake").getByRole("button", { name: "Move Mistake earlier" });
    await earlier.focus();
    await page.keyboard.press("Enter");
    await expect(earlier).toBeFocused();
    // Later goes another way through the page: the row itself is moved (review, 2026-12-28).
    const later = row(page, "mistake").getByRole("button", { name: "Move Mistake later" });
    await later.focus();
    await page.keyboard.press("Enter");
    await expect(later).toBeFocused();
    await earlier.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    await showTools(page, !!isMobile);
    const now = await order(page);
    expect(now.indexOf("Mistake")).toBe(now.indexOf("Note") - 1);
  });

  test("a ready-made set changes the bar at once, and All tools brings every tool back", async ({ page, isMobile }) => {
    await open(page);
    await showTools(page, !!isMobile);
    const before = await order(page);
    await settings(page);
    const dialog = page.getByRole("dialog");
    await dialog.locator('[data-tool-set="revise"]').click();
    await expect(dialog.locator('[data-tool-set="revise"]')).toHaveAttribute("aria-pressed", "true");
    await expect(row(page, "highlight").getByRole("checkbox")).not.toBeChecked();
    await dialog.locator('[data-tool-set="all"]').click();
    expect(await page.evaluate((k) => localStorage.getItem(k), TOOL_CHOICE_KEY)).toBe('{"order":[],"hidden":[]}');
    await page.keyboard.press("Escape");
    await showTools(page, !!isMobile);
    expect(await order(page)).toEqual(before);
  });

  test("on a computer, a tool put away still answers its key, and stands on the bar while it is on", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "a phone has no keys to press");
    await open(page);
    await settings(page);
    await row(page, "crop").getByRole("checkbox").uncheck();
    await page.keyboard.press("Escape");
    await showTools(page, false);
    await expect(tool(page, "Crop")).toHaveCount(0);
    await page.keyboard.press("c");
    await expect(tool(page, "Crop")).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("v");
    await expect(tool(page, "Crop")).toHaveCount(0);

    // A double-click on it locks it, not the tool that would slide into its place.
    await page.keyboard.press("c");
    await tool(page, "Crop").dblclick();
    await expect(tool(page, "Crop")).toHaveAttribute("aria-checked", "true");
    await expect(tool(page, "Jump")).toHaveAttribute("aria-checked", "false");
  });
});
