import { test, expect } from "@playwright/test";
import { tapAyah } from "./ayah";
import { inkToken } from "./ink";
import { contextWithout } from "./inventory";
import { pageNumber } from "./page-number";
import { ROOTS } from "./roots-in-build";

// Loop 5, the range half of the exit criterion (PLAN §Loop 5):
//   highlight 2:47–2:48 → merged, deduped hop list → leap, with the URL in the
//   spec §7 range form (`#/hafs-kfqc/2:47-2:48`).
//
// The highlight is driven here through that very link rather than through the
// drag gesture: opening a range link and releasing a marquee land on the same
// `selectedRange` state (spec §7 — no separate deep-link path), so this covers
// the menu without depending on gesture timing.
//
// A disabled row in this menu has two possible reasons, and Loop 4b separated
// them. «هذه الصفحة غير متوفّرة بعد» — the target's page is not in this edition —
// used to be free, because 82:19 lives on page 587 and the build carried three
// pages; it is now arranged (`./inventory`), because the build carries all 604.
// «الربط على مستوى الكلمة» — the edge is anchored to a *word* and the corpus has
// no word geometry — is unarranged and still true: Loop 4b vendored pages, not
// words. Keeping both in one row is deliberate. A menu that collapsed the two
// reasons into one sentence would still pass every other assertion here.
const RANGE_LINK = "/#/hafs-kfqc/2:47-2:48";

test.describe("Hifth · the highlighted range", () => {
  test("a range surfaces the merged menu, and the URL keeps the range form", async ({ page }) => {
    await page.goto(RANGE_LINK);
    // A range keeps its hop targets' pages warm, so more than one page SVG is
    // mounted — assert on the first, as the share/a11y tour already does.
    await expect(page.locator("svg[role='group']").first()).toBeVisible();

    // ...but each page must be mounted exactly once. A cold range link races the
    // initial mount against navigateTo's, and both used to append their own
    // <svg>, leaving two regions sharing one label (a duplicated landmark, and
    // the reason this spec was flaky). PageStage now de-duplicates in-flight
    // mounts; this is the guard.
    await expect(page.locator('svg[aria-labelledby="page-label-7"]')).toHaveCount(1);

    // The menu is a modal dialog titled with the range in Arabic-Indic digits.
    const menu = page.getByRole("dialog");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("heading")).toHaveText("البقرة، ٢:٤٧–٢:٤٨");

    // Merged: rows from BOTH members of the range, each naming its source.
    // 2:47 → 2:40 / 2:122 / 2:123 (+ shared roots); 2:48 → 2:122 / 2:123 / 82:19.
    await expect(menu.getByText("من ٢:٤٧").first()).toBeVisible();
    await expect(menu.getByText("من ٢:٤٨").first()).toBeVisible();
    await expect(menu.getByRole("button", { name: /انتقل إلى البقرة، ٢:٤٠/ }).first()).toBeVisible();
    await expect(menu.getByRole("button", { name: /انتقل إلى البقرة، ٢:١٢٣/ })).toBeVisible();

    // Hifz order holds across the merge: the same-page hop (2:40) comes first.
    const first = menu.getByRole("button", { name: /انتقل إلى/ }).first();
    await expect(first).toHaveAttribute("aria-label", /٢:٤٠/);

    // The address bar holds the shareable §7 range form, not a single ayah.
    expect(page.url()).toContain("#/hafs-kfqc/2:47-2:48");
  });

  test("a range link paints the whole passage, the way a drag does", async ({ page }) => {
    // Opening `2:47-2:48` from a link and releasing a drag over the same two
    // verses land on the same state, so they must look the same: the amber
    // passage ink over every verse in the range, and no single-verse selection
    // mark on top of the first one. Before this test the link painted only the
    // first verse (as a selection), and the passage ink was drawn on a drag
    // alone — a shared passage arrived looking like a shared verse.
    await page.goto(RANGE_LINK);
    await expect(page.getByRole("dialog")).toBeVisible();
    // Counted, one band per line: 2:47 wraps two lines and 2:48 one, so there
    // are at least three bands, never the one or two a single verse gives.
    const ink = page.locator("#hifth-overlay .hl-hlt");
    await expect.poll(() => ink.count()).toBeGreaterThanOrEqual(3);
    await expect(page.locator("#hifth-overlay .hl-sel")).toHaveCount(0);
    // A passage is its own colour, not the verse's amber (highlight-texture
    // decision, 2026-09-30): the amber belongs to the verse you are on.
    const fill = await ink.first().evaluate((el) => getComputedStyle(el).fill);
    expect(fill, "the passage is filled with the passage's own ink").toBe(await inkToken(page, "--ink-range"));
    expect(fill, "the passage ink is not the verse's amber").not.toMatch(/232, 161, 58/);

    // Closing the passage's menu drops its ink with it (a wash with no menu
    // would be a dead end), and the next tap paints a verse, not a passage.
    await page.getByRole("dialog").getByRole("button", { name: "إغلاق" }).tap();
    await expect(ink).toHaveCount(0);
  });

  test("un-vendored targets stay visible but disabled, with an honest reason", async ({
    browser,
  }) => {
    // 82:19 sits on page 587, which this edition now carries — so the row is
    // enabled unless page 587 is taken away. Taking it away is the point: the
    // rail's promise is to show an edge it cannot follow rather than hide it,
    // and hiding it is what a menu built from "what we have" would do.
    const { context, page } = await contextWithout(browser, [587]);
    try {
      await page.goto(RANGE_LINK);
      const menu = page.getByRole("dialog");
      await expect(menu).toBeVisible();

      await expect(menu.getByRole("button", { name: /انتقل إلى الانفطار، ٨٢:١٩/ })).toBeDisabled();
      await expect(menu.getByText(/هذه الصفحة غير متوفّرة بعد/).first()).toBeVisible();
      // …while the shared-root row anchored to a word (2:122#w3) blames the right
      // thing, and blames it in a build where the page reason is also on screen:
      // its page IS vendored; word granularity is what is missing. Only a build
      // with the same-root panel carries that row at all (see the next test).
      if (ROOTS) await expect(menu.getByText(/الربط على مستوى الكلمة/).first()).toBeVisible();
      else await expect(menu.getByText(/الربط على مستوى الكلمة/)).toHaveCount(0);
    } finally {
      await context.close();
    }
  });

  test("a build without the same-root panel shows no same-root row in a passage's list", async ({ page }) => {
    // Found 2026-12-21 in the build made for the first store release: a passage
    // that takes in 2:40 listed 2:47 and 2:122 twice each, the second time as a
    // row naming a root, one of them promising word-level links "in a later
    // update". The panel is off in that build; its links must be off with it.
    test.skip(ROOTS, "this build carries the same-root panel, so its links belong in the list");
    await page.goto("/#/hafs-kfqc/2:40-2:41");
    const menu = page.getByRole("dialog");
    await expect(menu).toBeVisible();
    // The look-alike rows are still there, once each.
    await expect(menu.getByRole("button", { name: /انتقل إلى البقرة، ٢:٤٧/ })).toHaveCount(1);
    await expect(menu.getByRole("button", { name: /انتقل إلى البقرة، ٢:١٢٢/ })).toHaveCount(1);
    await expect(menu.getByText(/الربط على مستوى الكلمة/)).toHaveCount(0);
  });

  test("a merged row hops from the range member that produced it", async ({ page }) => {
    await page.goto(RANGE_LINK);
    const menu = page.getByRole("dialog");
    await expect(menu).toBeVisible();
    await expect(page.locator("header .numeric")).toHaveText(pageNumber(7));

    // 2:123 is an edge of BOTH members, so the row names both — and the leap
    // still has to depart from exactly one ayah. It departs from the member
    // whose edge survived the merge (mergeRangeEdges rule 2): 2:47's carries a
    // bare `ctx` flag, 2:48's a hand-written note (in Arabic here, the app's
    // language), and a note outranks any amount of derived flagging. So the
    // row reads as 2:48's and leaps from it.
    await expect(menu.getByRole("button", { name: "البقرة، ٢:١٢٣ من ٢:٤٧، ٢:٤٨" })).toBeVisible();
    await expect(menu.getByText("تبادلت «شفاعة» و«عدل» موضعيهما، واختلف الفعلان")).toBeVisible();
    await menu.getByRole("button", { name: /انتقل إلى البقرة، ٢:١٢٣/ }).tap();

    await expect(page.locator("header .numeric")).toHaveText(pageNumber(19));
    await expect(
      page.getByRole("button", { name: /الآية الحالية البقرة، ٢:١٢٣/ }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /ارجع إلى البقرة، ٢:٤٨/ })).toBeVisible();
    // The highlight is gone with the leap: one hop list at a time.
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("tapping an ayah replaces the highlight (never both selections at once)", async ({ page }) => {
    await page.goto(RANGE_LINK);
    const menu = page.getByRole("dialog");
    await expect(menu).toBeVisible();

    // Dismiss the menu, then tap 2:48 (verse-55 on page 7).
    await menu.getByRole("button", { name: "إغلاق" }).tap();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Scope to the visible page: hop targets keep page 19 warm, and its SVG
    // carries an element id of its own (ids are per-page, not global).
    await tapAyah(page, "#verse-55:visible");
    await expect(page.getByRole("group", { name: "روابط الآية" })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(page.url()).toContain("#/hafs-kfqc/2:48");
  });
});
