import { test, expect, type Page } from "@playwright/test";
import { watchFolds, foldsSeen } from "./fold";
import { TURN_STYLE_KEY } from "../src/turn-style";
import { pageNumber } from "./page-number";

/*
 * The turn style — the reader's choice of how a page turn looks (page-turn-curl,
 * decided 2026-09-26): the flat seam, the curl, the shadow, or the real page,
 * the default since the owner chose it on 2026-12-28.
 *
 * Each row turns 7 → 8 → 9. The first turn stays inside one opening (facing
 * pages), which no style curls or lifts, so it is always the seam's crease; the
 * second turns a leaf, and draws in the chosen style. And each row ends at rest
 * with nothing left on the page — a leaf or a shadow that stayed would sit over
 * the words.
 */

const NUM = "header .numeric";
const NEXT = "الصفحة التالية";

async function openWith(page: Page, style: string | null): Promise<void> {
  await watchFolds(page);
  if (style) {
    await page.addInitScript(
      ([k, v]) => {
        localStorage.setItem(k, v);
      },
      [TURN_STYLE_KEY, style] as const,
    );
  }
  await page.goto("/");
  await expect(page.locator("svg[role='group']").first()).toBeVisible();
  await expect(page.locator(NUM)).toHaveText(pageNumber(7));
}

async function turnTwice(page: Page): Promise<void> {
  await page.getByRole("button", { name: NEXT }).tap();
  await expect(page.locator(NUM)).toHaveText(pageNumber(8));
  await page.getByRole("button", { name: NEXT }).tap();
  await expect(page.locator(NUM)).toHaveText(pageNumber(9));
  await expect(page.locator("[data-fold]")).toHaveCount(0);
}

test.describe("Hifth · turn style", () => {
  for (const [stored, drawn] of [
    // Nothing chosen is the real page (owner, 2026-12-28), which curls on a button turn.
    [null, "curl"],
    ["seam", "seam"],
    ["curl", "curl"],
    ["lift", "lift"],
    // The real page has no picture in hand on a button turn, so it curls.
    ["page", "curl"],
  ] as const) {
    test(`a leaf turns in the ${drawn} style${stored === null ? " when nothing was chosen" : stored === drawn ? "" : ` when the ${stored} style was chosen`}`, async ({ page }) => {
      await openWith(page, stored);
      await turnTwice(page);
      const seen = await foldsSeen(page);
      expect(seen.map((f) => [f.word, f.style])).toEqual([
        ["crease", "seam"],
        ["gap", drawn],
      ]);
    });
  }

  test("the setting is picked in the about sheet and remembered", async ({ page }) => {
    await openWith(page, null);
    await page.getByRole("button", { name: /عن حِفظ/ }).tap();
    const sheet = page.getByRole("dialog", { name: "عن حِفظ" });
    const group = sheet.getByRole("radiogroup", { name: "تقليب الصفحة" });
    // The real page is the default, so it comes first and is the one ticked.
    await expect(group.getByRole("radio").first()).toHaveText("الصفحة نفسها");
    await expect(group.getByRole("radio", { checked: true })).toHaveText("الصفحة نفسها");
    await group.getByRole("radio", { name: "انثناء الورقة" }).tap();
    await expect(group.getByRole("radio", { checked: true })).toHaveText("انثناء الورقة");
    expect(await page.evaluate((k) => localStorage.getItem(k), TURN_STYLE_KEY)).toBe("curl");
  });

  test("the real page is a fourth choice in the about sheet, and is remembered", async ({ page }) => {
    await openWith(page, null);
    await page.getByRole("button", { name: /عن حِفظ/ }).tap();
    const sheet = page.getByRole("dialog", { name: "عن حِفظ" });
    const group = sheet.getByRole("radiogroup", { name: "تقليب الصفحة" });
    await expect(group.getByRole("radio")).toHaveCount(4);
    await group.getByRole("radio", { name: "خطّ مسطّح" }).tap();
    await group.getByRole("radio", { name: "الصفحة نفسها" }).tap();
    await expect(group.getByRole("radio", { checked: true })).toHaveText("الصفحة نفسها");
    expect(await page.evaluate((k) => localStorage.getItem(k), TURN_STYLE_KEY)).toBe("page");
  });
});
