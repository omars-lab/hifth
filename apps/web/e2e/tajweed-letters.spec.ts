import { test, expect, type Page } from "@playwright/test";

// Tajweed colours on the letter, a rough build (backlog row
// tajweed-colours-on-the-letter). With the reader's tajweed colours on, the
// three pages that have trial data draw each rule on its letters, and a pill
// offers the looks; with the pill on "the whole verse" the app is as it was.
//
// The module is only in a build made with VITE_TAJWEED_LETTERS=1
// (`make tajweed-letters-e2e`). The ordinary build must carry none of it.
const trial = process.env.HIFTH_TAJWEED_LETTERS === "1";
const toggle = "header button[aria-pressed]";

test("the ordinary build carries no trace of the letter trial", async ({ page }) => {
  test.skip(trial, "this run serves the trial build");
  await page.goto("/#/hafs-kfqc/2:38");
  await expect(page.locator("main svg[role='group']").first()).toBeVisible();
  await expect(page.locator(".tjl-pill")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-tjl-look"))).toBeNull();
  const scripts = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter(Boolean));
  for (const src of scripts) expect(await (await page.request.get(src)).text()).not.toContain("tjl-pill");
});

/**
 * What one drawn page shows of the trial: numbers and states only. The page is
 * named by its number, because the app keeps several pages drawn at once.
 */
async function seen(page: Page, mushafPage = 7) {
  return page.evaluate((n) => {
    const svg = document.querySelector(`[data-host-page="${n}"] svg`);
    // Two layers, one per look (the ink colours and the wash); each holds every shape.
    const layers = [...(svg?.querySelectorAll(".tjl") ?? [])];
    const shown = (el: Element) => getComputedStyle(el).display !== "none";
    const up = layers.filter(shown);
    const paths = [...(svg?.querySelectorAll(".tjl-ink path") ?? [])];
    const wash = [...(svg?.querySelectorAll('.ayahPolygon[class*="tj-mark-"]') ?? [])].map((p) => Number(getComputedStyle(p).fillOpacity));
    return {
      coloursOn: Boolean(svg?.classList.contains("skin-tajweed")),
      layer: layers.length === 0 ? "none" : up.length === 0 ? "hidden" : up.length === 1 ? "shown" : "both",
      look: up.length === 1 ? (up[0]!.classList.contains("tjl-ink") ? "ink" : "wash") : null,
      letters: paths.filter((p) => !p.hasAttribute("data-sign") && !p.hasAttribute("data-whole")).length,
      signsShown: paths.filter((p) => p.hasAttribute("data-sign") && shown(p)).length,
      wholeShown: paths.filter((p) => p.hasAttribute("data-whole") && shown(p)).length,
      versesWashed: wash.filter((o) => o > 0).length,
      versesMarked: wash.length,
    };
  }, mushafPage);
}

/** Press one of the pill's buttons, named by its row and its words. */
/**
 * Switch the tajweed colours on and wait until the page has both its letters
 * (or the word that it has none) and the app's own verse tints, which load a
 * moment after the switch flips.
 */
async function coloursOn(page: Page, mushafPage = 7, layer: "shown" | "none" = "shown") {
  await page.locator(toggle).click();
  await expect.poll(async () => (await seen(page, mushafPage)).layer).toBe(layer);
  await expect.poll(async () => (await seen(page, mushafPage)).versesMarked).toBeGreaterThan(0);
}

async function press(page: Page, row: string, words: string) {
  // The pill starts folded to one line; open it once.
  if (!(await page.locator(".tjl-pill").evaluate((el) => (el as HTMLDetailsElement).open))) await page.locator(".tjl-pill summary").click();
  await page.locator(".tjl-pill div", { hasText: row }).locator("button", { hasText: words }).click();
}

test.describe("the letter trial", () => {
  test.skip(!trial, "needs the build made by make tajweed-letters-e2e");

  test("draws nothing a reader sees until the tajweed colours are on", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:38");
    await expect(page.locator(".tjl-pill")).toBeVisible();
    await expect.poll(async () => (await seen(page)).layer).toBe("hidden");
    expect((await seen(page)).coloursOn).toBe(false);
  });

  test("with the colours on, a trial page shows its letters and not the whole-verse wash", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:38");
    await coloursOn(page);
    const s = await seen(page);
    expect(s.look).toBe("ink");
    expect(s.letters).toBeGreaterThan(50);
    expect(s.signsShown).toBeGreaterThan(0);
    expect(s.versesMarked).toBeGreaterThan(0);
    expect(s.versesWashed).toBe(0);
  });

  test("the wash look shows the wash layer and hides the ink colours", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:38");
    await coloursOn(page);
    await press(page, "tajweed on", "a wash on the letter");
    const s = await seen(page);
    expect(s.layer).toBe("shown");
    expect(s.look).toBe("wash");
    expect(s.versesWashed).toBe(0);
  });

  test("the pill's \"whole verse\" puts the app back as it was", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:38");
    await coloursOn(page);
    await press(page, "tajweed on", "the whole verse");
    const s = await seen(page);
    expect(s.layer).toBe("hidden");
    expect(s.versesWashed).toBe(s.versesMarked);
    expect(s.versesWashed).toBeGreaterThan(0);
  });

  test("a rule on a sign only, and a word that cannot be cut, can each be left uncoloured", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:38");
    await coloursOn(page);
    const before = await seen(page);
    expect(before.wholeShown).toBeGreaterThan(0);
    await press(page, "a rule on a sign only", "leave it");
    expect((await seen(page)).signsShown).toBe(0);
    await press(page, "a word that cannot be cut", "leave it");
    const after = await seen(page);
    expect(after.wholeShown).toBe(0);
    expect(after.letters).toBe(before.letters);
  });

  test("a page with no trial data keeps its whole-verse wash", async ({ page }) => {
    // 2:142 opens page 22, far from the three trial pages.
    await page.goto("/#/hafs-kfqc/2:142");
    await coloursOn(page, 22, "none");
    await expect(page.locator('[data-host-page="22"][data-tjl-dressed="none"]')).toBeAttached();
    const s = await seen(page, 22);
    expect(s.coloursOn).toBe(true);
    expect(s.layer).toBe("none");
    expect(s.versesWashed).toBeGreaterThan(0);
  });
});
