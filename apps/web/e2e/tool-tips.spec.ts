import { expect, test, type Page } from "@playwright/test";
import { ayahTarget } from "./ayah";
import { TOOL_HELP_KEY } from "../src/tool-help";

/*
 * A tool's help said once, as a phone's notice does (docs/design/app-layout.md ⑤).
 * Owner, 2026-12-28, on the line "Click an ayah on the page to select it": "do we
 * need this whole row? can a tip pop up / ios like notification appear if its the
 * first time someone uses a tool".
 */

test.use({ locale: "en-US" });

const tip = (page: Page) => page.locator("[data-tool-tip]");
const foot = (page: Page) => page.locator("footer[data-keep-clear]");
const height = async (page: Page) => (await foot(page).boundingBox())?.height ?? 0;

async function open(page: Page, size: { width: number; height: number }, at = "p11", help?: string) {
  await page.setViewportSize(size);
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem("hifth.coach.v1", "1");
      localStorage.setItem("hifth.lang.v1", "en");
      if (value && localStorage.getItem(key!) === null) localStorage.setItem(key!, value);
    },
    [TOOL_HELP_KEY, help] as const,
  );
  await page.goto(`/#/hafs-kfqc/${at}`);
}

const LAPTOP = { width: 1260, height: 655 };

test("each tool says what it does the first time, over the top bar, and leaves by itself", async ({ page }) => {
  await open(page, LAPTOP);
  await expect(tip(page)).toContainText("Click a verse to open the verses like it", { timeout: 20_000 });
  const box = (await tip(page).boundingBox())!;
  const main = (await page.locator("main").boundingBox())!;
  expect(box.y + box.height, "it stays off the page").toBeLessThanOrEqual(main.y);
  expect(await tip(page).evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
  await expect(tip(page)).toHaveCount(0, { timeout: 7_000 });

  await page.keyboard.press("KeyC");
  await expect(tip(page)).toHaveAttribute("data-tool-tip", "crop");
  // Another tool takes its place: two never stack.
  await page.waitForTimeout(1200);
  await page.keyboard.press("KeyB");
  await expect(tip(page)).toHaveCount(1);
  await expect(tip(page)).toHaveAttribute("data-tool-tip", "bookmark");
  await page.waitForTimeout(1200);
  await page.keyboard.press("KeyC");
  await expect(tip(page)).toHaveCount(0);

  await page.reload();
  await expect(page.locator("svg[aria-labelledby='page-label-11']:visible")).toBeVisible();
  await page.waitForTimeout(800);
  await expect(tip(page)).toHaveCount(0);
});

test("on a laptop the row under the page is bare, a chosen verse neither moves the page nor covers it, and a trail brings the row back", async ({ page }) => {
  await open(page, LAPTOP);
  const leaf = page.locator("svg[aria-labelledby='page-label-11']:visible");
  await expect(leaf).toBeVisible({ timeout: 20_000 });
  await expect(foot(page)).toHaveAttribute("data-idle", "");
  await expect(foot(page)).toHaveText("");
  const before = (await leaf.boundingBox())!;
  const at = await ayahTarget(page, "#verse-77");
  await page.mouse.click(at.x, at.y);
  await expect(page.locator("#hifth-overlay .hl-sel").first()).toBeAttached();
  await expect.poll(async () => (await leaf.boundingBox())!.height).toBeCloseTo(before.height, 0);
  // The verse's own drawer stands clear of the page's last line.
  const now = (await leaf.boundingBox())!;
  const drawer = (await page.locator("[data-verse-drawer]").first().boundingBox())!;
  expect(drawer.y, "the drawer's top is under the page's foot").toBeGreaterThanOrEqual(now.y + now.height);

  await page.goto("/#/hafs-kfqc/2:40");
  await page.getByRole("button", { name: /Similar verses/ }).first().click();
  await page.getByRole("button", { name: /Hop to / }).first().click();
  await expect(foot(page).locator("button").first()).toBeVisible();
});

test("on a touch screen the row keeps its buttons and height, without the words", async ({ page }) => {
  await open(page, { width: 820, height: 1180 });
  await expect(page.locator("svg[aria-labelledby='page-label-11']:visible")).toBeVisible({ timeout: 20_000 });
  expect(await height(page)).toBeGreaterThan(40);
  await expect(foot(page)).not.toContainText("an ayah on the page");
});

test("the info panel brings the lines back for good, and choosing the notice again shows every tip again", async ({ page }) => {
  await open(page, LAPTOP);
  await expect(tip(page)).toHaveCount(1, { timeout: 20_000 });
  await expect(tip(page)).toHaveCount(0, { timeout: 7_000 });
  const pick = async (name: string) => {
    await page.getByRole("button", { name: /About Hifth/ }).click();
    await page.getByRole("radiogroup", { name: "Help for the page tools" }).getByRole("radio", { name }).click();
    await page.keyboard.press("Escape");
  };
  await pick("Always, beside the bar");
  await expect(page.locator("[data-tool-help-line]")).toBeVisible();
  await expect(foot(page)).toContainText("Click an ayah on the page to select it");
  await pick("The first time you use each tool");
  await expect(page.locator("[data-tool-help-line]")).toHaveCount(0);
  await expect(tip(page)).toHaveAttribute("data-tool-tip", "select");
});
