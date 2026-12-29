import { test, expect } from "@playwright/test";

/*
 * No grey box flashes over what a finger presses (found 2026-12-29 in the iPad
 * app's gesture test recording: pressing the bookmark corner laid WebKit's own
 * grey tap square over it). Safari and the iPad app's web view draw that square
 * on anything pressable unless the page says otherwise; the app's buttons have
 * their own pressed look, so the square only reads as a fault.
 */

test.use({ locale: "en-US" });

const transparent = /^(transparent|rgba\(0, 0, 0, 0\))$/;

test("pressing a button or the bookmark corner draws no grey tap square", async ({ page }) => {
  await page.goto("/#/hafs-kfqc/p8");
  const corner = page.locator("button[data-bookmark-fold]:visible").first();
  await expect(corner).toBeVisible();
  const tap = (sel: string) =>
    page.locator(sel).first().evaluate((el) => getComputedStyle(el).getPropertyValue("-webkit-tap-highlight-color"));
  expect(await tap("button[data-bookmark-fold]:visible")).toMatch(transparent);
  expect(await tap("header button, nav button, [role=toolbar] button")).toMatch(transparent);
});
