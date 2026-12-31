import { test, expect, type Locator, type Page } from "@playwright/test";
import { ayahTarget } from "./ayah";
import { MISTAKE_TAP_KEY } from "../src/mistake-tap";
import { MISTAKE_ASK_KEY } from "../src/mistake-ask";

/*
 * The mistake tool, step 3 of docs/design/page-toolbar-plan.md, as the owner
 * reshaped it on 2026-10-13 (docs/PLAN.md, item 103): M picks it, a tap on a
 * word asks what went wrong (the harakat, the whole word, or another verse it
 * went into), and nothing is marked until the reader says. The mark is red,
 * the tool stays on, it is still there after a reload, and clearing it asks
 * nothing while Undo puts it back. The older way, a tap that marks at once
 * and a second tap for the sign, is a setting. Desktop only, like the bar.
 */
test.use({ locale: "en-US" });

const pageSvg = (page: Page, pageNo: number): Locator =>
  page.locator(`svg[aria-labelledby="page-label-${pageNo}"]:visible`);
const bar = (page: Page): Locator => page.getByRole("toolbar", { name: "Page tools" });
const toolBtn = (page: Page, name: string): Locator => bar(page).getByRole("radio", { name, exact: true });
const washes = (page: Page): Locator => page.locator("[data-mistake-word]:visible");
const signRings = (page: Page): Locator => page.locator("[data-mistake-sign]:visible");
const picker = (page: Page): Locator => page.getByRole("dialog", { name: /^What went wrong in / });
/** A tap on the word, then "The whole word": a word marked wrong. */
async function markWholeWord(page: Page, at: { x: number; y: number }): Promise<void> {
  await page.mouse.click(at.x, at.y);
  await picker(page).getByRole("button", { name: "The whole word" }).click();
  await expect(picker(page)).toHaveCount(0);
}
const said = (page: Page): Locator => page.locator('[role="status"][aria-live="polite"]');

test.describe("Hifth · the mistake tool", () => {
  test("a tap asks what went wrong, nothing is marked until you say, and it outlasts a reload", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();

    await page.keyboard.press("KeyM");
    await expect(toolBtn(page, "Mistake")).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("[data-tool-tip]")).toContainText("Click a word to mark a mistake");

    const at = await ayahTarget(page, "#verse-46");
    await page.mouse.click(at.x, at.y);
    // The three kinds, and none chosen for you.
    await expect(picker(page)).toBeVisible();
    await expect(picker(page).getByRole("button", { name: "The whole word" })).toBeVisible();
    expect(await picker(page).locator("[data-sign]").count()).toBeGreaterThan(0);
    await expect(picker(page).getByRole("button", { name: "Went into another verse…" })).toBeVisible();
    await expect(picker(page).locator('[aria-pressed="true"]')).toHaveCount(0);
    await expect(picker(page).getByRole("button", { name: "Clear mark" })).toHaveCount(0);
    await expect(washes(page)).toHaveCount(0);
    // Closed without a choice, nothing happened.
    await page.keyboard.press("Escape");
    await expect(picker(page)).toHaveCount(0);
    await expect(washes(page)).toHaveCount(0);

    await markWholeWord(page, at);
    await expect(washes(page)).toHaveCount(1);
    await expect(said(page)).toHaveText(/^Wrong word marked on /);
    // The tool stays on for the next mistake, and the tap did not select the verse.
    await expect(toolBtn(page, "Mistake")).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("#hifth-overlay .hl-sel")).toHaveCount(0);
    // The wash is the app's danger colour, not a stock red.
    const fill = await washes(page).first().evaluate((el) => getComputedStyle(el).fill);
    const danger = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--danger)";
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    });
    expect(fill).toBe(danger);

    // A tap on the marked word opens the picker again, to change or clear it.
    await page.mouse.click(at.x, at.y);
    await expect(picker(page)).toBeVisible();
    await expect(washes(page)).toHaveCount(1);
    const signs = picker(page).locator("[data-sign]");
    expect(await signs.count()).toBeGreaterThan(0);
    await expect(picker(page).getByRole("button", { name: "The whole word" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await signs.first().click();
    await expect(picker(page)).toHaveCount(0);
    await expect(said(page)).toHaveText(/^Wrong harakat marked: the /);
    await expect(signRings(page)).toHaveCount(1);

    await page.reload();
    await expect(pageSvg(page, 7)).toBeVisible();
    await expect(washes(page)).toHaveCount(1);
    await expect(signRings(page)).toHaveCount(1);

    // The picker remembers the sign; Escape closes it without a change.
    await page.keyboard.press("KeyM");
    const again = await ayahTarget(page, "#verse-46");
    await page.mouse.click(again.x, again.y);
    await expect(picker(page).locator('[data-sign][aria-pressed="true"]')).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(picker(page)).toHaveCount(0);
    await expect(signRings(page)).toHaveCount(1);
  });

  test("a marked mistake shows on the calendar, and stays there once the mark is cleared", async ({ page }) => {
    // Opened with the tool in hand; the first test here presses the key.
    await page.goto("/#/hafs-kfqc/p7?tool=mistake");
    await expect(pageSvg(page, 7)).toBeVisible();
    await expect(toolBtn(page, "Mistake")).toHaveAttribute("aria-checked", "true");
    const at = await ayahTarget(page, "#verse-46");
    await page.mouse.click(at.x, at.y);
    await picker(page).locator("[data-sign]").first().click();
    await expect(picker(page)).toHaveCount(0);
    await expect(washes(page)).toHaveCount(1);
    await expect(said(page)).toHaveText(/^Wrong harakat marked: the /);
    // Picking a different sign later is the same mistake, not a second one.
    await page.mouse.click(at.x, at.y);
    await picker(page).getByRole("button", { name: "The whole word" }).click();
    await expect(picker(page)).toHaveCount(0);

    const cellFor7 = async () => {
      await page.getByRole("button", { name: /what you have opened$/ }).click();
      const sheet = page.getByRole("dialog", { name: "What you have opened" });
      await sheet.getByRole("radio", { name: "Map", exact: true }).click();
      await sheet.getByRole("radio", { name: "Page", exact: true }).click();
      return { sheet, cell: sheet.getByRole("list", { name: "Map of the mus'haf" }).locator('[data-id="7"]') };
    };
    const first = await cellFor7();
    const sheet = first.sheet;
    let cell = first.cell;
    await expect(cell).toHaveAttribute("data-slips", "1");
    await expect(cell).toHaveAccessibleName(/1 mistake marked$/);
    await expect(sheet.getByText("Where you marked a mistake")).toBeVisible();
    // A page with no mistake carries no dot.
    await expect(sheet.locator('[data-id="8"]')).not.toHaveAttribute("data-slips", /.*/);
    await page.keyboard.press("Escape");

    // Clearing the red mark off the page says "I have it now", not "I never got it wrong".
    await page.keyboard.press("KeyM");
    await page.mouse.click(at.x, at.y);
    await picker(page).getByRole("button", { name: "Clear mark" }).click();
    await expect(washes(page)).toHaveCount(0);
    ({ cell } = await cellFor7());
    await expect(cell).toHaveAttribute("data-slips", "1");
  });

  test("clearing a mark asks nothing, and Undo puts it back", async ({ page }) => {
    // Opened with the tool in hand; the first test here presses the key.
    await page.goto("/#/hafs-kfqc/p7?tool=mistake");
    await expect(pageSvg(page, 7)).toBeVisible();
    await expect(toolBtn(page, "Mistake")).toHaveAttribute("aria-checked", "true");
    const at = await ayahTarget(page, "#verse-47");
    await markWholeWord(page, at);
    await expect(washes(page)).toHaveCount(1);

    await page.mouse.click(at.x, at.y);
    await picker(page).getByRole("button", { name: "Clear mark" }).click();
    await expect(washes(page)).toHaveCount(0);
    const undo = page.locator("[data-undo-bar]");
    await expect(undo).toContainText("Mark cleared");
    await undo.getByRole("button", { name: "Undo" }).click();
    await expect(washes(page)).toHaveCount(1);
    await expect(said(page)).toHaveText("Mark put back");
  });

  test("a word at the outer edge of an open book asks too, past the strip that turns the page", async ({ page }) => {
    // The first word of each line on the right-hand page, and the last on the left, sit under
    // the outer strip a reader grabs to turn. It steps aside for the harakat and word pens; a
    // walk of the iPad app on its side (2026-10-13) found it did not for the Mistake pen, so a
    // tap there turned nothing and asked nothing.
    await page.goto("/#/hafs-kfqc/p7?tool=mistake");
    await expect(pageSvg(page, 7)).toBeVisible();
    await expect(toolBtn(page, "Mistake")).toHaveAttribute("aria-checked", "true");
    const spots = await page.evaluate(() => {
      const shown = [...document.querySelectorAll<SVGSVGElement>("svg[aria-labelledby^='page-label-']")].filter(
        (e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility === "visible",
      );
      const mid = innerWidth / 2;
      return shown.map((svg) => {
        const lines = [...svg.querySelectorAll(".ayahPolygon")].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0);
        const outer = svg.getBoundingClientRect().left + svg.getBoundingClientRect().width / 2 > mid ? "right" : "left";
        const x = outer === "right" ? Math.max(...lines.map((b) => b.right)) - 24 : Math.min(...lines.map((b) => b.left)) + 24;
        const y = Math.max(...lines.map((b) => b.bottom)) - 14;
        return { outer, x, y };
      });
    });
    expect(spots.map((s) => s.outer).sort()).toEqual(["left", "right"]);
    for (const at of spots) {
      await page.mouse.click(at.x, at.y);
      await expect(picker(page), `the ${at.outer} page's outer word`).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(picker(page)).toHaveCount(0);
    }
    await expect(washes(page)).toHaveCount(0);
  });

  test("set to mark at once, a tap marks the word and a second tap asks what went wrong", async ({ page }) => {
    // The plan's first way (page-toolbar-plan step 3), kept as a setting.
    await page.addInitScript((k) => {
      try {
        localStorage.setItem(k, "quiet");
      } catch {
        /* private mode */
      }
    }, MISTAKE_TAP_KEY);
    await page.goto("/#/hafs-kfqc/p7?tool=mistake");
    await expect(pageSvg(page, 7)).toBeVisible();
    const at = await ayahTarget(page, "#verse-46");
    await page.mouse.click(at.x, at.y);
    await expect(washes(page)).toHaveCount(1);
    await expect(picker(page)).toHaveCount(0);
    await expect(said(page)).toHaveText(/^Wrong word marked on /);
    await page.mouse.click(at.x, at.y);
    await expect(picker(page)).toBeVisible();
    await expect(picker(page).getByRole("button", { name: "The whole word" })).toHaveAttribute("aria-pressed", "true");
  });

  test("the setting is in the info panel, asks first by default, and is remembered", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();
    await page.getByRole("button", { name: /About Hifth/ }).click();
    const choices = page.getByRole("dialog").locator('[aria-labelledby="colophon-mistake-tap"]').getByRole("radio");
    await expect(choices).toHaveText(["Ask what went wrong", "Mark at once"]);
    await expect(choices.first()).toHaveAttribute("aria-checked", "true");
    await choices.nth(1).click();
    await expect(choices.nth(1)).toHaveAttribute("aria-checked", "true");
    expect(await page.evaluate((k) => localStorage.getItem(k), MISTAKE_TAP_KEY)).toBe("quiet");
  });
});

/*
 * The question asks the kind of mistake too (the owner, 2026-11-12, on the
 * front page): the harakat, a letter said from the wrong place (makharij), a
 * tajweed rule left out, the whole word, or another verse. Three layouts of
 * the same question, built to be picked by hand; each must reach every kind.
 */
const ASK_LAYOUTS = ["steps", "tabs", "list"] as const;
async function useLayout(page: Page, layout: (typeof ASK_LAYOUTS)[number]): Promise<void> {
  await page.addInitScript(
    ([k, v]) => {
      try {
        localStorage.setItem(k, v);
      } catch {
        /* private mode */
      }
    },
    [MISTAKE_ASK_KEY, layout] as const,
  );
}
/** Open the kind's choices, the way each layout does it. */
async function openKind(page: Page, layout: (typeof ASK_LAYOUTS)[number], kind: "sign" | "letter" | "rule") {
  if (layout === "steps") await picker(page).locator(`[data-kind="${kind}"]`).click();
  if (layout === "tabs") await picker(page).locator(`[role="tab"][data-kind="${kind}"]`).click();
}

test.describe("Hifth · the mistake question asks the kind of mistake", () => {
  for (const layout of ASK_LAYOUTS) {
    test(`${layout}: a tajweed rule left out is marked, and the question reopens on it`, async ({ page }) => {
      await useLayout(page, layout);
      await page.goto("/#/hafs-kfqc/p7?tool=mistake");
      await expect(pageSvg(page, 7)).toBeVisible();
      const at = await ayahTarget(page, "#verse-46");
      await page.mouse.click(at.x, at.y);
      await expect(picker(page).locator(`[data-ask="${layout}"]`).first()).toBeVisible();
      // Every way in offers the whole word and the turn into another verse.
      await expect(picker(page).getByRole("button", { name: "The whole word" })).toBeVisible();
      await expect(picker(page).getByRole("button", { name: "Went into another verse…" })).toBeVisible();
      await openKind(page, layout, "rule");
      const rules = picker(page).locator('[data-part="rule"]');
      expect(await rules.count()).toBe(7);
      const id = await rules.first().getAttribute("data-rule");
      await rules.first().click();
      await expect(picker(page)).toHaveCount(0);
      await expect(washes(page)).toHaveCount(1);
      await expect(said(page)).toHaveText(/^Tajweed rule marked: /);

      await page.reload();
      await expect(pageSvg(page, 7)).toBeVisible();
      await expect(washes(page)).toHaveCount(1);
      await page.keyboard.press("KeyM");
      const again = await ayahTarget(page, "#verse-46");
      await page.mouse.click(again.x, again.y);
      // A word already marked opens on its own kind, with its rule pressed.
      await expect(picker(page).locator(`[data-part="rule"][data-rule="${id}"]`)).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      // Only that rule: not the whole word too.
      await expect(picker(page).locator('[aria-pressed="true"]')).toHaveCount(1);
    });

    test(`${layout}: a letter said wrong is marked, then changed to the harakat`, async ({ page }) => {
      await useLayout(page, layout);
      await page.goto("/#/hafs-kfqc/p7?tool=mistake");
      await expect(pageSvg(page, 7)).toBeVisible();
      const at = await ayahTarget(page, "#verse-46");
      await page.mouse.click(at.x, at.y);
      await openKind(page, layout, "letter");
      await picker(page).locator('[data-part="letter-any"]').click();
      await expect(picker(page)).toHaveCount(0);
      await expect(said(page)).toHaveText("Wrong letter marked");
      await expect(washes(page)).toHaveCount(1);

      await page.mouse.click(at.x, at.y);
      await expect(picker(page).locator('[data-part="letter-any"]')).toHaveAttribute("aria-pressed", "true");
      if (layout === "steps") {
        // From a kind's choices, Back shows the kinds again.
        await picker(page).locator("[data-ask-back]").click();
        await expect(picker(page).locator('[data-kind="letter"]')).toHaveAttribute("aria-pressed", "true");
      }
      await openKind(page, layout, "sign");
      await picker(page).locator("[data-sign]").first().click();
      await expect(picker(page)).toHaveCount(0);
      await expect(said(page)).toHaveText(/^Wrong harakat marked: the /);
      // Changed, not added: still one mistake, now on a sign.
      await expect(washes(page)).toHaveCount(1);
      await expect(signRings(page)).toHaveCount(1);
    });
  }

  test("a kind's choices sit in the middle of the question, not bunched to one side", async ({ page }) => {
    // Seen 2026-11-12 on a phone: in the tabs layout the harakat cards wrapped from
    // the right and left an empty column down the left of the question.
    await page.setViewportSize({ width: 390, height: 844 });
    await useLayout(page, "tabs");
    await page.goto("/#/hafs-kfqc/p7?tool=mistake");
    await expect(pageSvg(page, 7)).toBeVisible();
    const at = await ayahTarget(page, "#verse-46");
    await page.mouse.click(at.x, at.y);
    // The row the harakat cards sit in.
    const row = picker(page).locator('[role="tabpanel"] [data-sign]').first().locator("..");
    await expect(row).toBeVisible();
    const gaps = await row.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const cards = [...el.children].map((c) => c.getBoundingClientRect());
      const left = Math.min(...cards.map((c) => c.left)) - box.left;
      const right = box.right - Math.max(...cards.map((c) => c.right));
      return { left, right };
    });
    expect(Math.abs(gaps.left - gaps.right)).toBeLessThanOrEqual(2);
  });

  test("the layout is a setting in the info panel, everything at once until chosen, and remembered", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();
    await page.getByRole("button", { name: /About Hifth/ }).click();
    const choices = page.getByRole("dialog").locator('[aria-labelledby="colophon-mistake-ask"]').getByRole("radio");
    await expect(choices).toHaveText(["Kind first, then which", "Kinds as tabs", "Everything at once"]);
    await expect(choices.nth(2)).toHaveAttribute("aria-checked", "true");
    await choices.first().click();
    await expect(choices.first()).toHaveAttribute("aria-checked", "true");
    expect(await page.evaluate((k) => localStorage.getItem(k), MISTAKE_ASK_KEY)).toBe("steps");
  });
});
