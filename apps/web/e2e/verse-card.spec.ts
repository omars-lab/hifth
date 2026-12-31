import { expect, test, type Page } from "@playwright/test";
import { DRAWER_TOOLS_KEY } from "../src/drawer-tools";
import { LOOKALIKE_PLACE_KEY } from "../src/lookalike-place";
import { WORD_TAP_KEY } from "../src/word-tap";

/*
 * A verse's look-alikes on a card beside it (docs/design/lookalike-rows.md, ㉑).
 * The owner found the buttons at the page's top corner easy to pass over. The
 * card is a setting; these hold what it promises: it never stands on its verse,
 * a wide desk holds it whole, and closing it brings the buttons back.
 */

const card = (page: Page) => page.locator("[data-verse-card]");
const drawer = (page: Page) => page.locator("[data-verse-drawer]");
const buttons = (page: Page) => page.getByRole("group", { name: "Links from this ayah" });

async function open(page: Page, size: { width: number; height: number }, verse: string, place: "card" | "buttons" = "card") {
  await page.setViewportSize(size);
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem("hifth.coach.v1", "1");
      localStorage.setItem("hifth.lang.v1", "en");
      if (localStorage.getItem(key!) === null) localStorage.setItem(key!, value!);
    },
    [LOOKALIKE_PLACE_KEY, place],
  );
  await page.goto(`/#/hafs-kfqc/${verse}`);
}

/** How far the card is from the lit verse's lines, and whether it is over a page, in px. */
const standing = (page: Page) =>
  page.evaluate(() => {
    const c = document.querySelector("[data-verse-card]")!.getBoundingClientRect();
    const meets = (r: DOMRect) => r.width > 0 && r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top;
    const lines = [...document.querySelectorAll("#hifth-overlay .hl-sel")].map((e) => e.getBoundingClientRect());
    return {
      lit: lines.length > 0,
      onVerse: lines.some(meets),
      onPage: [...document.querySelectorAll("[data-tool][data-page]")].some((e) => meets(e.getBoundingClientRect())),
      inWindow: c.left >= 0 && c.top >= 0 && c.right <= innerWidth && c.bottom <= innerHeight,
    };
  });

test("on a wide desk it stands beside the page with the verse's tools, and nothing is covered", async ({ page }) => {
  await open(page, { width: 1663, height: 865 }, "2:40");
  await expect(card(page)).toHaveAttribute("data-verse-card", "desk", { timeout: 20_000 });
  await expect(card(page).getByRole("heading")).toContainText("Look-alikes · 2");
  await expect(card(page).getByRole("button", { name: /Share/ })).toBeVisible();
  expect(await standing(page)).toEqual({ lit: true, onVerse: false, onPage: false, inWindow: true });
  await expect(buttons(page)).toHaveCount(0);
  await expect(drawer(page)).toHaveCount(0);
});

test("with no desk it is a slim list clear of the verse, and the drawer keeps the tools", async ({ page }) => {
  await open(page, { width: 1180, height: 820 }, "2:40");
  await expect(card(page)).toHaveAttribute("data-verse-card", "page", { timeout: 20_000 });
  await expect(card(page).getByRole("button", { name: /Share/ })).toHaveCount(0);
  await expect(drawer(page).getByRole("button", { name: /Share/ })).toBeVisible();
  await expect.poll(async () => (await standing(page)).onVerse).toBe(false);
  expect((await card(page).boundingBox())!.height, "it hides few of the page's lines").toBeLessThan(200);
});

test("closing it brings the buttons back, and the next verse brings the card back", async ({ page }) => {
  await open(page, { width: 1663, height: 865 }, "2:40");
  await expect(card(page)).toBeVisible({ timeout: 20_000 });
  await card(page).getByRole("button", { name: "Close" }).click();
  await expect(card(page)).toHaveCount(0);
  await expect(buttons(page)).toBeVisible();
  await page.goto("/#/hafs-kfqc/2:48");
  await page.locator('[id="verse-54"]:visible').first().click();
  await expect(card(page).getByRole("heading")).toContainText("2:47");
});

test("its arrow goes to the look-alike", async ({ page }) => {
  await open(page, { width: 1663, height: 865 }, "2:40");
  await card(page).getByRole("button", { name: /Hop to .*2:47/ }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/2:47/);
});

test("a verse with no look-alikes keeps its drawer, and the buttons stay the way until the reader picks the card", async ({ page }) => {
  await open(page, { width: 1663, height: 865 }, "2:40", "buttons");
  await expect(buttons(page)).toBeVisible({ timeout: 20_000 });
  await expect(card(page)).toHaveCount(0);
  await page.getByRole("button", { name: /About Hifth/ }).click();
  await page.locator('[data-lookalike-place="card"]').click();
  await page.keyboard.press("Escape");
  await expect(card(page)).toBeVisible();
});

for (const way of ["drawer", "tabs"]) {
  test(`with the verse's tools set to open in the drawer (${way}), Share still opens and the look-alikes show once`, async ({ page }) => {
    await page.addInitScript(([key, value]) => localStorage.setItem(key!, value!), [DRAWER_TOOLS_KEY, way]);
    await open(page, { width: 1663, height: 865 }, "2:40");
    await expect(card(page)).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("button", { name: /Hop to .*2:47/ })).toHaveCount(1);
    await page.getByRole("button", { name: "Share this ayah as a link" }).click();
    await expect(page.getByRole("button", { name: "Copy the app link" })).toBeVisible();
    await expect(card(page)).toBeVisible();
  });
}

test("with a second tap set to open the word, it opens the word and keeps the verse", async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, "word"), WORD_TAP_KEY);
  await open(page, { width: 1663, height: 865 }, "2:40");
  await expect(card(page)).toBeVisible({ timeout: 20_000 });
  const line = (await page.locator("#hifth-overlay .hl-sel").first().boundingBox())!;
  await page.mouse.click(line.x + line.width / 2, line.y + line.height / 2);
  await expect(page.getByRole("dialog", { name: /^The parts of a word in / })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("#hifth-overlay .hl-sel").first()).toBeAttached();
});
