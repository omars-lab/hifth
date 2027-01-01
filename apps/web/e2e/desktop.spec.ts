import { test, expect, type Locator, type Page } from "@playwright/test";
import { ROOTS, ROOTS_OFF } from "./roots-in-build";
import { boxOf, stillBoxOf } from "./box";
import { CARD_ROOM_KEY } from "../src/card-room";
import { LANG_STORAGE_KEY } from "../src/lang";
import { TOOL_HELP_KEY } from "../src/tool-help";
import { watchFolds, foldsSeen } from "./fold";
import { contextWithout } from "./inventory";
import { ayahTarget } from "./ayah";
import { lum, pixelsAt } from "./ink";
import { pageNumber, readPageNumber } from "./page-number";
import { linesCutBy, oversizeSquares } from "./map";

/*
 * The desktop spread — an open mus'haf, and honest about the half it does not
 * have.
 *
 * Everything here is a claim no phone project can check, which is the entire
 * reason a fifth Playwright project exists. Three of the four are geometry
 * against the real layout engine, and geometry is exactly what the jsdom
 * component tests in `src/components/PageSpread.test.tsx` cannot see: those
 * assert DOM order, and DOM order only becomes *sides* once an RTL flow has run.
 * A `flex-direction: row-reverse` added by someone "fixing" the layout would
 * pass every unit test in this repo and put the mus'haf on backwards.
 *
 * The fourth is the mount gate, and it is checked by resizing rather than by
 * trusting the media query: the whole argument for gating in JavaScript instead
 * of CSS is that a hidden leaf still costs a ~170 KB fetch and a Highlighter, so
 * the assertion has to be that the element is *absent*, not that it is invisible.
 *
 * Page 7 throughout, and it now faces a real page 8. This build vendored all 604
 * (Loop 4b), so every opening is complete and the facing leaf is a second
 * `PageStage` rather than the well that says a page is missing — which is what
 * `renders a vendored facing leaf` in the component test was written against.
 * The well is not gone and is not untested: an edition arrives partial the way
 * `hafs-kfqc` was partial for six loops, so the row that asserts it drives a
 * trimmed inventory (`./inventory`) rather than waiting for a hole to happen to
 * be there. See docs/design/desktop.md §4.
 *
 * The last rows are about the fold. Everything the band *says* is asserted on the
 * phone projects in `page-turn.spec.ts`; what belongs here is what needs a second
 * leaf to be false, and there are two of those. A turn *across* openings crosses
 * the whole open book (docs/design/page-transition.md §3.5), so the band is a
 * child of the book and sweeps its full width — a band confined to the live leaf
 * would look correct in every screenshot and would stop dead at the gutter. And a
 * turn *inside* one opening draws no band at all, because the crease between
 * those two leaves is already on screen, drawn by the gutter. That second claim
 * was unreachable before 4b: with only 7, 9 and 19 vendored, no turn this project
 * could make was ever a crease.
 */

/** The spread wrapper. Only exists above the breakpoint — that is the point. */
const spread = (page: Page): Locator => page.getByTestId("page-spread");

/**
 * The open book inside it: the two leaves and nothing else.
 *
 * A different width from the wrapper, and the difference is the point of the two
 * elements — `page-spread` is the desk and runs the width of the window, so a
 * fold measured against it would be allowed to sweep empty field and still pass.
 */
const book = (page: Page): Locator => page.getByTestId("page-book");

/** The visible page's SVG — the only host not `display: none` (PageStage). */
const pageSvg = (page: Page, pageNo: number): Locator =>
  page.locator(`svg[aria-labelledby="page-label-${pageNo}"]:visible`);

/** The header's page number. The one place the app says where the reader is. */
const NUM = "header .numeric";

/**
 * The box of a page, once exactly one copy of it is on screen.
 *
 * A complete corpus put the same page number in two places at once: the live
 * stage cross-fades the arriving page over the leaving one while the *facing*
 * stage is remounting around the new opening, and for a frame or two both
 * stages hold the same number. `boundingBox()` on two matches is a strict-mode
 * error rather than a failure, which is the least useful thing a measurement
 * can do — so wait for the turn to settle before reading it.
 */
async function restingBox(page: Page, pageNo: number) {
  await expect(pageSvg(page, pageNo)).toHaveCount(1);
  return boxOf(pageSvg(page, pageNo));
}

/**
 * The zoom the stage is actually at, read off the host's own matrix.
 *
 * The matrix rather than the chrome's readout, deliberately, because the two are
 * exactly what a desync is *between* — the readout is a React mirror of a value
 * that lives in a ref on the stage. The rows below assert both, side by side,
 * for that reason.
 */
const scaleOf = (page: Page, pageNo: number): Promise<number> =>
  pageSvg(page, pageNo)
    .locator("xpath=..")
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);

/** The chrome's page-mode radios. Desktop only — that is where the second leaf is. */
const modeBtn = (page: Page, which: "one" | "two"): Locator =>
  page.getByRole("radio", { name: which === "one" ? "صفحة واحدة" : "صفحتان اثنتان" });

/** The stepper's two buttons. */
const zoomBtn = (page: Page, dir: "in" | "out"): Locator =>
  page.getByRole("button", { name: dir === "in" ? "تكبير" : "تصغير" });

test.describe("Hifth · the desktop spread", () => {
  test("appears above the breakpoint and does not exist below it", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();
    await expect(spread(page)).toBeVisible();

    // Below on the *height* axis alone, at a width that still qualifies. This is
    // the case a width-only breakpoint would have got wrong: a mus'haf leaf is
    // portrait, so under 600 pixels tall two leaves would be too small to read
    // (docs/design/desktop.md §3). From 600 up a window with a mouse keeps the
    // book open (PLAN 115); the tests below hold that.
    await page.setViewportSize({ width: 1440, height: 590 });
    await expect(spread(page)).toHaveCount(0);
    // The reader keeps their page. Falling back to one leaf is a layout change,
    // not a navigation.
    await expect(pageSvg(page, 7)).toBeVisible();

    // Below on width alone.
    await page.setViewportSize({ width: 1000, height: 900 });
    await expect(spread(page)).toHaveCount(0);

    // A phone. `toHaveCount(0)` rather than `not.toBeVisible()` throughout,
    // deliberately: a hidden second leaf would still have fetched its SVG and
    // built its Highlighter, and passing a visibility assertion is exactly how
    // that regression would hide.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(spread(page)).toHaveCount(0);

    // And it comes back. The gate is a subscription, not a first-render read —
    // a reader who maximises a window should not have to reload to get the book.
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(spread(page)).toBeVisible();
  });

  /*
   * A short window keeps the open book (PLAN 115, the owner's pick of
   * 2026-10-23). A 768-pixel laptop, a 720 projector and a window shrunk to
   * share in a call all leave less than 775 pixels inside the browser, and there
   * the app used to drop to the phone's layout: one page, its last lines under
   * the bars, in a wide empty table. Now the two pages shrink to fit, even though
   * each then gives less scripture than the narrowest phone does (the rule the
   * breakpoint used to be derived from), and one page fitted to the height is
   * the reader's other choice.
   */
  const SHORT_WINDOWS = [
    { width: 1366, height: 660 },
    { width: 1280, height: 610 },
    { width: 1024, height: 600 },
  ];

  /** Whether the last line of a page is on screen and under nothing: no bar, no edge of the window. */
  const footClear = (svg: Locator): Promise<string> =>
    svg.evaluate((el) => {
      const box = el.getBoundingClientRect();
      if (box.bottom > window.innerHeight + 0.5) return `runs ${Math.round(box.bottom - window.innerHeight)}px past the window`;
      for (const x of [box.left + box.width * 0.25, box.left + box.width / 2, box.left + box.width * 0.75]) {
        const hit = document.elementFromPoint(x, box.bottom - 3);
        const bar = hit?.closest("header, footer, nav, [role=toolbar], [role=dialog]");
        if (bar) return `covered by a ${bar.tagName.toLowerCase()}${bar.getAttribute("role") ? ` (${bar.getAttribute("role")})` : ""}`;
      }
      return "clear";
    });

  for (const size of SHORT_WINDOWS) {
    test(`a ${size.width} by ${size.height} window keeps both pages open, their feet in sight`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/#/hafs-kfqc/p7");
      await expect(spread(page)).toBeVisible();
      for (const n of [7, 8]) {
        await expect(pageSvg(page, n)).toBeVisible();
        await expect.poll(() => footClear(pageSvg(page, n)), { message: `the foot of page ${n}` }).toBe("clear");
      }
    });
  }

  test("in a short window, one page picked fills the height and its foot stays in sight", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 610 });
    await page.goto("/#/hafs-kfqc/p7");
    await expect(spread(page)).toBeVisible();
    const two = await boxOf(pageSvg(page, 7));
    await modeBtn(page, "one").click();
    await expect(pageSvg(page, 8)).toHaveCount(0);
    await expect.poll(() => footClear(pageSvg(page, 7)), { message: "the foot of the one page" }).toBe("clear");
    // One page is the choice for a reader who wants the words bigger: it must
    // not come out the same size as each of the two.
    const one = await boxOf(pageSvg(page, 7));
    expect(one.height, "the one page's height against each of the two's").toBeGreaterThanOrEqual(two.height - 1);
  });

  test("a touch screen as short as an iPad mini on its side keeps its one page", async ({ browser, browserName }) => {
    // The iPad mini held on its side is 1133 by 744 and shows one page beside
    // the note (look-alike rows ⑪, PLAN 99 and 107). The short-window book is
    // for a laptop or a projector, which have a mouse or a trackpad; a screen
    // driven only by a finger keeps the layout it was walked in.
    test.skip(browserName !== "chromium", "only Chromium can stand in for a touch screen");
    const context = await browser.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true, isMobile: true });
    const touch = await context.newPage();
    await touch.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(touch, 7)).toBeVisible();
    await expect(spread(touch)).toHaveCount(0);
    await context.close();
  });

  test("puts the lower page number on the right", async ({ page }) => {
    // The mus'haf reads right to left. Page 7 pairs with 8 — the print opens
    // each spread on the odd page — so 7 is the earlier leaf and sits on the
    // right and 8 sits to its *left*. Measured in viewport coordinates against
    // the real RTL flow, because that is the step DOM-order assertions cannot
    // make: the right leaf is written first in the DOM and only becomes the
    // right leaf once an RTL flow has run over it.
    //
    // Both sides are scripture now. Until 4b the left of this pair was the well
    // for the page we did not have, which measured the same and proved less —
    // an empty box is placed by the same flow whether or not the layout can
    // hold a real leaf.
    await page.goto("/#/hafs-kfqc/p7");
    await expect(spread(page)).toBeVisible();

    const live = await boxOf(pageSvg(page, 7));
    const facing = await boxOf(pageSvg(page, 8));

    expect(live.x, "the earlier page is not on the right").toBeGreaterThan(facing.x + facing.width);

    // And both leaves are inside the spread, side by side rather than stacked —
    // a wrap would satisfy the test above and still be two pages on top of each
    // other.
    const vertical = Math.abs(facing.y - live.y);
    expect(vertical, "the leaves are not on the same line").toBeLessThan(facing.height);
  });

  test("closes the book: equal leaves, paper meeting at the spine, nothing clipped", async ({
    page,
  }) => {
    // The three halves of one defect. Each leaf used to take half the *window*
    // while the page inside it was sized from the height the chrome left and then
    // centred in that half, so a 1440×900 window put ~131 px of empty field
    // between each page and the spine — a gap down the middle of a book, which is
    // the one place a book has no gap at all.
    await page.goto("/#/hafs-kfqc/p7");
    await expect(spread(page)).toBeVisible();
    await expect(pageSvg(page, 7)).toBeVisible();

    const open = await boxOf(book(page));
    const live = await boxOf(pageSvg(page, 7));

    // The two leaf boxes, read in one pass off the book's own children. The
    // leaves are what has to be equal — measuring the page inside one against
    // the well inside the other would compare a box that gives up 14 px to a
    // border and a fore-edge stack against one that does not.
    const leaves = await book(page).evaluate((el) =>
      Array.from(el.children)
        .slice(0, 2)
        .map((k) => {
          const r = k.getBoundingClientRect();
          return { x: r.x, width: r.width };
        }),
    );

    // Equal, and the seam is where the gutter is drawn. `flex: 1 1 0` floors the
    // *content* box at zero, so the absent leaf's padding was added on top of its
    // share and it came out 32 px wider than the live one — and the gutter, drawn
    // at the container's 50%, then missed the real seam by half of that.
    expect(leaves).toHaveLength(2);
    expect(leaves[1]!.width, "the two leaves are not the same width").toBeCloseTo(
      leaves[0]!.width,
      0,
    );
    // Right leaf first in DOM order, so the seam is where the second one ends.
    const seam = leaves[1]!.x + leaves[1]!.width;
    // The gutter is drawn on the paper, a half on each leaf, so its darkest
    // column is read off the screen: one row across the band, a third of the
    // way down the page.
    const row = await pixelsAt(page, { x: Math.round(seam) - 20, y: Math.round(live.y + live.height / 3), width: 40, height: 1 });
    const darkest = row.reduce((best, px, i) => (lum(px) < lum(row[best]!) ? i : best), 0);
    expect(Math.abs(Math.round(seam) - 20 + darkest - seam), "the gutter is not drawn where the leaves meet").toBeLessThanOrEqual(3);

    // The scripture reaches the spine. Not `=== seam`: the page host carries a
    // border, so a page flush against the binding still starts a pixel or two
    // off it. The failure this guards against is a hundred, not a couple.
    expect(live.x - seam, "the page floats off the spine").toBeLessThan(4);

    // And the foot of the page is on the paper. `--spread-chrome: 220px` was an
    // estimate of the chrome above and below, the real figure is 252 px, and the
    // stage is `overflow: hidden` — so the cap drew a page 29 px taller than the
    // box holding it and cut the last line off every desktop page. There is
    // nothing to estimate: the browser knows the box's height.
    expect(live.y, "the page is clipped at the head").toBeGreaterThanOrEqual(open.y - 1);
    expect(live.y + live.height, "the page is clipped at the foot").toBeLessThanOrEqual(
      open.y + open.height + 1,
    );
  });

  test("the desk is one surface, painted once", async ({ page }) => {
    // The field used to be painted by each `PageStage`, and only the live leaf
    // has a stage — so the half of the desk under the page had the radial
    // gradient and the other half was flat `--paper`, with a seam down the
    // middle where they met. Two highlights on one desk is a picture of two
    // desks. The spread paints the same gradient once, across the whole width,
    // and `--stage-field` tells the stage inside to stop painting its own.
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();

    const [deskField, stageField] = await page.evaluate(() => {
      const image = (sel: string) =>
        getComputedStyle(document.querySelector(sel)!).backgroundImage;
      return [image("[data-testid='page-spread']"), image("[data-leaf]")];
    });
    expect(deskField, "the desk has no field of its own").toContain("gradient");
    expect(stageField, "the leaf is still painting a second field").toBe("none");
  });

  test("announces the missing facing page instead of showing blank paper", async ({ browser }) => {
    // The one row here that runs against a corpus this build does not ship.
    //
    // 4b vendored all 604, so page 7 faces a real page 8 and there is no hole
    // left to photograph. The surface is not obsolete — it is what an edition
    // looks like on the day it arrives partial, which is what `hafs-kfqc` was
    // for six loops and what the next riwayah will be. Deleting the row because
    // today's corpus is complete would leave `desktop.md` §4 promising a
    // sentence with nothing behind it, so the scarcity is manufactured instead:
    // `contextWithout` trims page 8 out of the manifest on the wire, and the
    // app is told nothing.
    const { context, page } = await contextWithout(browser, [8]);
    try {
      await page.goto("/#/hafs-kfqc/p7");
      const absent = page.getByRole("region", { name: "الصفحة المقابلة" });
      await expect(absent).toBeVisible();

      // It says which page, and how much of the mus'haf is actually here — the
      // same sentence the page bar carries, from the same string. 603 of 604 is
      // the fixture's arithmetic, and asserting it is what proves the fixture
      // reached the app rather than being quietly bypassed.
      await expect(absent).toContainText("صفحة ٨ ليست في هذه النسخة");
      await expect(absent).toContainText("المتوفّر ٦٠٣ من ٦٠٤ صفحة");

      // The claim that it is not blank paper, made against the pixels rather
      // than the markup: the hole is a recessed well, so its background must
      // differ from the raised paper the real leaf sits on. A future restyle
      // that quietly sets both to `--paper` fails here.
      //
      // Wait for the live leaf first. The hole is rendered by the spread and is
      // there immediately; the page beside it arrives over the network, and the
      // comparison below reads both. Without this the row flakes on a null SVG
      // — an error, not a failure, which is a worse thing for a comparison to
      // do.
      await expect(pageSvg(page, 7)).toBeVisible();
      const [wellBg, paperBg] = await page.evaluate(() => {
        const region = document.querySelector("section[aria-label]")!;
        const well = region.firstElementChild!;
        const host = document.querySelector("svg[aria-labelledby^='page-label-']")!.parentElement!;
        const bg = (el: Element) => getComputedStyle(el).backgroundColor;
        return [bg(well), bg(host)];
      });
      expect(wellBg, "the hole is painted like paper").not.toBe(paperBg);

      // And nothing was pushed through the live region for it. The announcer
      // already speaks on every page turn; appending "…and the facing page is
      // missing" to all of them is how a reader learns to stop listening. A
      // permanent condition belongs in the document, which is where it is.
      const live = page.locator("[aria-live]");
      if (await live.count()) {
        await expect(live.first()).not.toContainText("ليست في هذه النسخة");
      }
    } finally {
      await context.close();
    }
  });

  test("gives the header the controls the phone had to hide", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");

    // On a phone the language switch is two levels deep, inside the colophon
    // sheet behind the wordmark, because `chrome-fit.spec.ts` holds the header
    // inside 320px with seventeen pixels of slack and a sixth control does not
    // fit in seventeen pixels. Desktop has the room, so it stops hiding it.
    const langs = page.getByRole("radiogroup", { name: "اللغة" });
    await expect(langs).toBeVisible();
    await expect(langs.getByRole("radio")).toHaveCount(2);

    // And the keyboard legend, whose mobile constraint is stronger than room:
    // a phone has no keys to name. `aria-hidden`, so it is located by tag —
    // `kbd` appears nowhere else in the app. The tablet block below is the
    // other half of this claim and would be meaningless without it.
    await expect(page.locator("kbd")).toHaveCount(3);
    await expect(page.locator("kbd").first()).toBeVisible();

    // It is *added*, not moved: the sheet keeps its copy. A control that
    // relocates as the window resizes is a control the reader has to re-find.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(langs).toBeHidden();
    await page.getByRole("button", { name: /عن حِفظ/ }).click();
    // The language pair only: the sheet has other radio groups (the turn style).
    await expect(
      page.getByRole("dialog").locator('[aria-labelledby="colophon-lang"]').getByRole("radio"),
    ).toHaveCount(2);
  });

  test("still turns pages with the arrow keys the header advertises", async ({ page }) => {
    // The hint is a promise. ← is drawn first, on the right of the RTL row, and
    // it turns forward — the next page of a mus'haf is the one to the left.
    //
    // With two pages open one press turns the opening: 7 → 9, never 8, which
    // is already open beside it (owner, 2026-09-28 — the press that moved to 8
    // looked dead; `desktop.md` §8 ①, reversed). The earlier page of the new
    // opening is still the one on the right, which is exactly what a
    // `row-reverse` "fix" would invert.
    await page.goto("/#/hafs-kfqc/p7");
    await expect(spread(page)).toBeVisible();
    const before = await boxOf(pageSvg(page, 7));

    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(spread(page)).toBeVisible();

    const after = await restingBox(page, 10);
    const earlier = await restingBox(page, 9);
    expect(earlier.x, "the earlier page stopped being on the right").toBeGreaterThan(
      after.x + after.width,
    );
    expect(after.width, "the leaf changed size on a page turn").toBeCloseTo(before.width, 0);

    await page.keyboard.press("ArrowRight");
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));
  });

  test("a turn moves your place: the URL follows the page, and the highlight lets go", async ({
    page,
  }) => {
    // Turning a leaf is moving your place, not browsing away from it (settled
    // with the owner, against the older "paging does not touch the selection").
    // So a landed turn drops the highlighted ayah, empties the hop trail, and
    // lets the address fall back from the ayah form to the page's own anchor —
    // the whole point being that a link copied after a turn points at the page
    // the reader is looking at, not the ayah they left three leaves ago.
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    // The place is held: the verse's drawer is up and the URL is the ayah.
    await expect(page.getByRole("region", { name: /البقرة، ٢:٤٨/ })).toBeVisible();
    await expect.poll(() => new URL(page.url()).hash).toBe("#/hafs-kfqc/2:48");

    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));

    // The leaf landed, so the place let go: no drawer, and the address is the page.
    await expect(page.getByRole("region", { name: /البقرة، ٢:٤٨/ })).toHaveCount(0);
    await expect.poll(() => new URL(page.url()).hash).toBe("#/hafs-kfqc/p9");
  });

  test("no band is left resting beside the book", async ({ page }) => {
    await watchFolds(page);
    // From 8: this row is about what is left once a turn has finished. An arrow
    // on the open book now plays the corner peel; the band plays only where no
    // page can be shown beneath, and the clip below still keeps it in.
    await page.goto("/#/hafs-kfqc/p8");
    await expect(spread(page)).toBeVisible();
    // The wrapper is in the document before the leaf inside it has finished
    // arriving, and a key pressed in that window is a key the stage has nothing
    // to turn from. Wait for the page itself, as every other row here does.
    await expect(pageSvg(page, 8)).toBeVisible();

    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(page.locator("[data-fold]")).toHaveCount(0);

    // A band at rest sits one width *outside* the book at each end of its
    // sweep, so the clip is the only thing between a finished turn and a strip
    // of fore-edge floating in the desktop field, attached to nothing. Asserted
    // against the computed style because it is a load-bearing declaration that
    // looks like tidiness, and the next person to simplify this stylesheet will
    // read it as tidiness.
    //
    // On the book and not the desk: the desk is the width of the window, so a
    // clip there would let a parked band sit out on the field and still pass.
    const clip = await book(page).evaluate((el) => getComputedStyle(el).overflow);
    expect(clip, "the open book stopped clipping the parked band").toBe("hidden");
  });

  /*
   * The fore-edge grab — turning the page the way a hand does.
   *
   * On the spread the swipe-across-the-middle turn is gone (a desktop reader
   * pans and selects through the text), and the page turns by its outer edge
   * instead. Three claims, and they are exactly the sentence the reader wrote:
   * hovering the edge shows a hand; a drag that begins on it turns the page; a
   * drag that begins anywhere else does not. While held, the corner lifts with
   * the hand and the next opening shows beneath (#189); let go past the
   * threshold and it goes over, short of it and it falls back. The left edge
   * pulls forward into the book, so it is driven from page 8, where forward
   * (8 → 9) leaves the opening.
   */
  const grabRail = (page: Page, side: "left" | "right"): Locator =>
    page.getByTestId(`edge-grab-${side}`);

  test("a verse wears the plain pointing hand, not a target", async ({ page }) => {
    // Owner, 2026-09-28: the brackets-and-dot pointer read as a target sight.
    await page.goto("/#/hafs-kfqc/p8");
    await expect(pageSvg(page, 8)).toBeVisible();
    const verse = pageSvg(page, 8).locator('[id^="verse-"]').first();
    expect(await verse.evaluate((el) => getComputedStyle(el).cursor)).toBe("pointer");
  });

  test("the line under the page tells a mouse to click, in both languages", async ({ page }) => {
    // It said "Tap an ayah" to a visitor at a desk with a mouse. The pitch's own
    // line had learnt to say click; the public one had not.
    // This file runs in Arabic, the suite's language; English is asked for after.
    // The line is a setting since 2026-12-31: each tool says its help once instead.
    await page.addInitScript((key) => localStorage.setItem(key, "line"), TOOL_HELP_KEY);
    await page.goto("/#/hafs-kfqc/p8");
    await expect(pageSvg(page, 8)).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.getByText("انقر آية على الصفحة لتحديدها")).toBeVisible();
    await expect(page.getByText("المس آية على الصفحة لتحديدها")).toHaveCount(0);

    await page.evaluate(() => localStorage.setItem("hifth.lang.v1", "en"));
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByText("Click an ayah on the page to select it")).toBeVisible();
    await expect(page.getByText("Tap an ayah on the page to select it")).toHaveCount(0);
  });

  test("the fore-edge wears a hand, and a grab from it turns the page", async ({ page }) => {
    await watchFolds(page);
    await page.goto("/#/hafs-kfqc/p8");
    await expect(spread(page)).toBeVisible();
    await expect(pageSvg(page, 8)).toBeVisible();

    // The affordance the reader was promised: the outer edge is a thing you can
    // pick up. Asserted on the computed cursor, because that *is* the promise —
    // there is nothing else on screen that says "grab here".
    const cursor = await grabRail(page, "left").evaluate((el) => getComputedStyle(el).cursor);
    expect(cursor, "the fore-edge did not offer a hand").toBe("grab");

    // Grab the left edge near its top corner — the widest part of the strip, and
    // the corner a hand reaches for — and sweep it across into the book. The
    // press is close to the outer edge, where the grab region exists at every
    // height; the middle of the fore-edge is deliberately left to the page.
    const rail = await boxOf(grabRail(page, "left"));
    const y = rail.y + rail.height * 0.2;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    // Past a quarter of the leaf, so the commit rule keeps the turn. Several
    // steps because it is a drag, not a teleport; the corner follows the hand
    // the whole way (the test below owns what it shows).
    for (let i = 1; i <= 8; i += 1) await page.mouse.move(rail.x + 6 + i * 45, y);
    await page.mouse.up();

    // It turned — through the one stage that owns turning — and no band swept
    // the book after it: the reader has just watched the leaf go over by hand,
    // and a second sweep would play the same turn twice. The lifted leaf is
    // gone once the new opening is down.
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    expect(await foldsSeen(page), "a band played the turn again after the peel").toEqual([]);
    await expect(page.getByTestId("edge-peel")).toHaveCount(0);
  });

  test("a grab that stops short of the threshold turns nothing, and creeps no band", async ({
    page,
  }) => {
    await watchFolds(page);
    await page.goto("/#/hafs-kfqc/p8");
    await expect(spread(page)).toBeVisible();
    await expect(pageSvg(page, 8)).toBeVisible();

    // Grab the left fore-edge and pull it a little — past the few pixels of slop
    // that tell a click from a drag, but nowhere near the quarter-leaf the commit
    // rule wants. This is the reader who picks the edge up, thinks better of it,
    // and puts it down.
    const rail = await boxOf(grabRail(page, "left"));
    const y = rail.y + rail.height * 0.2;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 6; i += 1) await page.mouse.move(rail.x + 6 + i * 12, y);

    // Mid-drag, the corner is up a little — and no band creeps across the book.
    // A band here would sit part-way over a spread whose pages have not changed,
    // the "vertical bar on the same page" the peel replaced.
    await expect(page.getByTestId("edge-peel")).toBeVisible();
    expect(await foldsSeen(page), "a band crept across the book during the drag").toEqual([]);

    await page.mouse.up();

    // And releasing short commits nothing: the corner falls back, still on 8,
    // and no band ever drawn.
    await expect(page.getByTestId("edge-peel")).toHaveCount(0);
    await expect(page.locator(NUM)).toHaveText(pageNumber(8));
    expect(await foldsSeen(page), "a short grab still turned the page").toEqual([]);
  });

  test("a drag that does not start at the fore-edge does not turn the page", async ({ page }) => {
    await watchFolds(page);
    await page.goto("/#/hafs-kfqc/p8");
    await expect(spread(page)).toBeVisible();
    await expect(pageSvg(page, 8)).toBeVisible();

    // The same long horizontal sweep, but begun in the middle of the page rather
    // than on its edge. This is the half of the reader's sentence that the old
    // swipe-to-turn would have failed: it turned from anywhere, and the point of
    // the edge grab is that the text is now free to be dragged without turning.
    const leaf = await boxOf(pageSvg(page, 8));
    const cy = leaf.y + leaf.height / 2;
    await page.mouse.move(leaf.x + leaf.width / 2, cy);
    await page.mouse.down();
    for (let i = 1; i <= 8; i += 1) await page.mouse.move(leaf.x + leaf.width / 2 + i * 40, cy);
    await page.mouse.up();

    // Still on 8, and no band was ever inserted — the drag through the text was
    // not a turn at all.
    await expect(page.locator(NUM)).toHaveText(pageNumber(8));
    expect(await foldsSeen(page), "a mid-page drag turned the page").toEqual([]);
  });
});

/*
 * The revision map on a wide window — `desktop.md` §8 ⑤.
 *
 * Every other sheet in the app narrows on a wide window: seven of them carry a
 * `@media (min-width: 900px)` rule that turns the phone's full-bleed bottom
 * sheet into a 420–440px card. The map shipped without one, and the question
 * "where does the revision map sit at desktop?" turned out to have the answer
 * "wherever a phone put it, because nobody wrote the rule".
 *
 * It is the one sheet where the convention cannot be copied verbatim, and that
 * is why it needs its own row rather than the missing at-rule. The other seven
 * hold a *column of controls*, which is unreadable at 1440px. This one holds a
 * grid whose entire job is to be a picture of the whole book — narrowing it to
 * a 440px column would be the same mistake pointing the other way.
 *
 * What actually breaks is the grid, not the card. `.grid` is
 * `repeat(auto-fill, minmax(min(--cell, 12vw), 1fr))`, so the wider the sheet
 * the more tracks it lays down — and at the coarse scopes there are not many
 * cells to lay. 30 juz across 1440px is *one row*. A single line of squares is
 * not a map: nothing about it says where in the book you are, which is the only
 * thing a hafiz opens it to see.
 */
test.describe("Hifth · the revision map at desktop", () => {
  test("stays a map instead of stretching into a strip", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(spread(page)).toBeVisible();

    await page.getByRole("button", { name: /ما فتحتَه من المصحف/ }).click();
    const sheet = page.getByRole("dialog", { name: "ما فتحتَه من المصحف" });
    await expect(sheet).toBeVisible();

    await sheet.getByRole("radio", { name: "الخريطة" }).click();

    // The card first. It is bounded and centred rather than full-bleed, which is
    // the half this shares with the other seven sheets.
    const card = await boxOf(sheet);
    const vw = page.viewportSize()!.width;
    expect(card.width, "the map is still full-bleed on a wide window").toBeLessThan(vw - 100);
    expect(
      Math.abs(card.x + card.width / 2 - vw / 2),
      "the map is bounded but not centred",
    ).toBeLessThan(2);

    // And the grid, which is what the width exists to serve. Rows are counted
    // off the cells' own `y` rather than from the column count, so the assertion
    // reads what the browser laid out instead of restating the CSS back at
    // itself — a `repeat(6, …)` that overflows its card is still a broken map.
    const rowsAt = async (): Promise<number> => {
      const ys = await sheet
        .getByRole("list", { name: "خريطة المصحف" })
        .getByRole("listitem")
        .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().y)));
      return new Set(ys).size;
    };

    // Juz is the scope that failed hardest — 30 cells is the fewest the map ever
    // draws, so it was the first to fit on one line. It was 1 row; it is now 5.
    await sheet.getByRole("radio", { name: "جزء" }).click();
    expect(await rowsAt(), "30 juz laid out as a strip").toBeGreaterThan(3);

    // Hizb is 60, and reached the same failure a little later: 2 rows, now 8.
    await sheet.getByRole("radio", { name: "حزب" }).click();
    expect(await rowsAt(), "60 hizb laid out in a line or two").toBeGreaterThan(5);

    // And the page scope, the one that always had rows to spare, to catch the
    // opposite regression — a card that got narrow enough to fix juz by making
    // the whole book unreadable.
    await sheet.getByRole("radio", { name: "صفحة" }).click();
    expect(await rowsAt(), "604 pages stacked too deep to read").toBeLessThan(32);
    // Its squares are 25px, under a thumb's width on purpose; each keeps to its
    // own place rather than spilling over its neighbours.
    expect(
      (await oversizeSquares(sheet.getByRole("list", { name: "خريطة المصحف" }))).slice(0, 5),
      "page squares bigger than their place",
    ).toEqual([]);

    // The card's width does not move as the scope does. This is the reason the
    // grid is centred inside a fixed card rather than the card being sized to
    // its contents: three scopes are three widths, and a sheet that resizes
    // under the cursor makes the radio you just pressed jump away from it.
    expect((await boxOf(sheet)).width, "the sheet resizes when the scope does").toBe(card.width);
  });

  test("covers the page bar whole or not at all, never half a line of it", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(spread(page)).toBeVisible();
    await page.getByRole("button", { name: /ما فتحتَه من المصحف/ }).click();
    const sheet = page.getByRole("dialog", { name: "ما فتحتَه من المصحف" });
    await expect(sheet).toBeVisible();
    await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await sheet.getByRole("radio", { name: "الخريطة" }).click();
    // The page scope is the tallest map, so the sheet reaches its full height.
    await sheet.getByRole("radio", { name: "صفحة" }).click();
    expect(await linesCutBy(sheet), "a line beside the sheet is cut in half by its edge").toEqual([]);
  });
});

/*
 * The page bar on a wide window — `desktop.md` §8 ⑤, the same shape of defect the
 * revision map had and one row up.
 *
 * The bar is the app's bottom chrome, so its hairline and paper are meant to run
 * the full width of the window — that is what says "this is the floor of the app"
 * rather than "this is a widget floating in a field". But the control inside it is
 * a native `<input type=range>`, and a native range track takes every pixel its
 * box is given: with the bar full-bleed and nothing holding the track in, a
 * 1440px window drew the slider as a hairline the whole width of the screen, a
 * thumb travelling four feet to cross seven pages. The fix holds the *controls* to
 * `--controls-max` (60rem, the width the desktop mocks drew the book at) by
 * growing the bar's side padding, and leaves the border and background full-bleed.
 *
 * So the claim is two-sided and both sides matter: the bar spans the window, and
 * the track does not. A cap on the whole bar would pass the second half and lose
 * the first — a centred pill with a moat of desk on either side, which is the
 * opposite mistake and the reason the padding grows instead of a max-width being
 * set. Measured against the real layout engine because the native track's
 * greediness is exactly what jsdom does not model.
 */
test.describe("Hifth · the page bar at desktop", () => {
  test("holds the slider to the book's width while the bar stays full-bleed", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(spread(page)).toBeVisible();

    const bar = page.getByRole("navigation", { name: "شريط الصفحات" });
    await expect(bar).toBeVisible();
    const barBox = await boxOf(bar);
    const slider = await boxOf(page.getByRole("slider"));
    const vw = page.viewportSize()!.width;

    // The bar is the floor: its box runs the whole window. Not `=== vw` — a
    // scrollbar or a sub-pixel rounding is not the regression. A bar capped to
    // the controls would come back ~960 here, less than two-thirds of the window.
    expect(barBox.width, "the bar stopped spanning the window").toBeGreaterThan(vw - 20);

    // The track does not. 60rem is 960px; the slider is the middle column inside
    // that, minus the two edge buttons, so it lands comfortably under the cap and
    // nowhere near the window. The failure this guards — a full-width native
    // track — comes back ~1400 here, so the threshold has a wide margin either
    // side of both the pass (~860) and the fail (~1400).
    expect(slider.width, "the slider stretched to the full window width").toBeLessThan(960);
    expect(
      slider.width,
      `the slider is ${Math.round(slider.width)}px of a ${vw}px window — the track was not held in`,
    ).toBeLessThan(vw * 0.75);

    // And it is centred in the window, not shoved to one side — the padding grows
    // equally on both edges, so the book above and the controls below share an
    // axis. A one-sided cap would satisfy the width assertions and still sit the
    // slider against the left of the desk.
    expect(
      Math.abs(slider.x + slider.width / 2 - vw / 2),
      "the slider is bounded but not centred under the book",
    ).toBeLessThan(barBox.width * 0.1);
  });

  test("the knob moves with the magnifier, and holds still under the mouse", async ({ page }) => {
    // The magnifier spreads the marks near the mouse; the knob and the page mark
    // used to stay put, so near the knob they sat off the marks around them.
    await page.goto("/#/hafs-kfqc/p106");
    await expect(spread(page)).toBeVisible();
    const knob = page.getByTestId("page-handle");
    const here = page.getByTestId("page-here");
    const centre = async (l: typeof knob) => {
      const b = await boxOf(l);
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };
    const rest = await centre(knob);
    const restHere = (await centre(here)).x;

    // Right on the knob: the magnifier leaves the point under the mouse alone.
    await page.mouse.move(rest.x, rest.y);
    expect(Math.abs((await centre(knob)).x - rest.x), "the knob ran from the mouse").toBeLessThan(1);

    // Beside it: the knob is pushed away, and the page mark goes with it.
    await page.mouse.move(rest.x + 6, rest.y);
    const moved = (await centre(knob)).x - rest.x;
    expect(moved, "the knob stayed put while the marks around it spread").toBeLessThan(-10);
    expect(Math.abs((await centre(here)).x - restHere - moved), "the knob left its page mark").toBeLessThan(1);
  });

  test("the juz under the mouse is drawn thicker, and only while the mouse is there", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p106");
    await expect(spread(page)).toBeVisible();
    const band = page.getByTestId("juz-hover");
    await expect(band, "the juz was thick before the mouse came").toBeHidden();

    // Midway along the bar is juz 14 at this width (page 272, as the page tag says).
    const track = await boxOf(page.getByRole("slider"));
    const x = track.x + track.width * 0.55;
    const y = track.y + track.height / 2;
    await page.mouse.move(x, y);
    await expect(band).toBeVisible();
    const juz = Number(await band.getAttribute("data-juz"));
    const b = await boxOf(band);
    expect(b.height, "the hovered juz is no thicker than the track").toBeGreaterThan(6);

    // That juz only: it runs from its own opening cut to the next juz's, and the
    // mouse is inside it.
    expect(x).toBeGreaterThan(b.x);
    expect(x).toBeLessThan(b.x + b.width);
    const cuts = page.getByTestId("juz-cut");
    const cutXs: number[] = [];
    for (let i = 0; i < (await cuts.count()); i++) {
      const c = await boxOf(cuts.nth(i));
      cutXs.push(c.x + c.width / 2);
    }
    const nearEdge = (edge: number) => cutXs.some((cx) => Math.abs(cx - edge) < 2);
    expect(nearEdge(b.x) && nearEdge(b.x + b.width), `juz ${juz} is not bounded by its own two cuts`).toBe(true);

    // Leaving puts it back.
    await page.mouse.move(x, track.y - 200);
    await expect(band, "the juz stayed thick after the mouse left").toBeHidden();

    // And a drag never meets it: pressing the knob clears it.
    const knob = await boxOf(page.getByTestId("page-handle"));
    await page.mouse.move(knob.x + knob.width / 2, knob.y + knob.height / 2);
    await page.mouse.down();
    await expect(band, "the juz stayed thick under a drag").toBeHidden();
    await page.mouse.up();
  });
});

/*
 * A tablet in landscape — `desktop.md` §8 ③.
 *
 * The question that opened this was whether `min-width` is the right gate for
 * the keyboard hints, and it said to revisit "if anyone reports the hints on a
 * device that cannot use them". No report was needed. iPad Pro 11 landscape is
 * 1194×834 and iPad gen 7 landscape is 1080×810; both clear the 1024×775
 * breakpoint on *both* axes, so both were being shown a legend for keys they do
 * not have. This block is that device.
 *
 * `hasTouch` alone is what flips it, measured rather than assumed: under
 * Chromium emulation a touch context reports `any-hover: none` regardless of
 * viewport, so no `isMobile` is needed here — which is welcome, since
 * `isMobile` brings meta-viewport emulation and a layout viewport distinct from
 * the visual one, and this file measures boxes elsewhere.
 *
 * One honest limit, worth naming rather than discovering later: emulation
 * *replaces* the pointer instead of adding one, so a real touchscreen laptop —
 * trackpad and touchscreen together, `any-hover: hover`, hints correctly shown —
 * is not reachable from here. It reports exactly what this tablet does. So this
 * row proves the tablet is now silent; it cannot prove the laptop still speaks,
 * and the row above at 1440×900 is what carries that half.
 */
test.describe("Hifth · a tablet in landscape", () => {
  test.use({ viewport: { width: 1194, height: 834 }, hasTouch: true });

  test("has the room for the desktop chrome but is not offered a keyboard", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");

    // The premise: this viewport really is above the breakpoint. Without it the
    // test would pass on a phone-sized window for the wrong reason, which is the
    // failure mode a negative assertion is least able to notice.
    await expect(spread(page)).toBeVisible();
    const langs = page.getByRole("radiogroup", { name: "اللغة" });
    await expect(langs).toBeVisible();

    // The claim. Room and a keyboard are two different premises, and only the
    // legend needs the second one. It is still rendered — `display: none` is
    // enough, since these are three spans with no fetch behind them and the row
    // is already `aria-hidden` — so the assertion is about being seen, not about
    // being built.
    await expect(page.locator("kbd")).toHaveCount(3);
    await expect(page.locator("kbd").first()).toBeHidden();
  });
});

/*
 * The wheel — `page-turning.md` §7 ③.
 *
 * Here rather than on the phone projects because a wheel is a desktop input:
 * `desktop.md` §6 documents the keyboard and the pointer, and this is the third
 * thing that surface has. (Mobile WebKit cannot be sent a wheel at all —
 * `stage-fit.spec.ts` says so where it skips for the same reason.)
 *
 * Two claims, and they are separate on purpose. That a wheel *turns* is one line
 * of wiring; that it turns **once per gesture** is the rule, and the rule is
 * `nextWheelTurn` in @hifth/core, unit-tested there against flicks, tails and
 * notches. What these rows prove is the half a unit test cannot: that the
 * listener is on the stage, and that its verdict reaches the same `stepPage` the
 * arrow keys end in.
 *
 * The wheel navigates and nothing else now. It used to zoom under `ctrl`, and
 * that binding is gone rather than moved: on macOS a trackpad **pinch is encoded
 * as `ctrl`+wheel** by the OS, so anything bound there fires on a gesture the
 * reader believes is a pinch. Magnification is a stepper in the chrome, and the
 * modifier a wheel does answer to is `Shift`, which jumps a juz.
 */
test.describe("Hifth · the wheel", () => {
  /** Open on page 7 with the pointer resting on the leaf, where a wheel lands. */
  async function overTheLeaf(page: Page): Promise<void> {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    const leaf = await boxOf(pageSvg(page, 7));
    await page.mouse.move(leaf.x + leaf.width / 2, leaf.y + leaf.height / 2);
  }

  test("scrolling turns the page, and down is forward", async ({ page }) => {
    await overTheLeaf(page);

    // Down goes onward — the direction a reader's hand means by it on every
    // other surface. Note this is *not* the RTL question the arrow keys had to
    // settle: down is down in both directions of script, which is much of why
    // the vertical axis is the one bound here.
    // With the book open a turn is a whole opening, 7 → 9.
    await page.mouse.wheel(0, 120);
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));

    // A pause, then the other way. The pause is the gesture boundary — 100 ms of
    // quiet is what tells a mouse's second notch from a trackpad's next frame,
    // and there is no other signal in a wheel event that could.
    await page.waitForTimeout(200);
    await page.mouse.wheel(0, -120);
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));

    // Drift is not a gesture. A hand resting on a trackpad emits a few pixels;
    // a page that turned on them would turn while nobody was asking.
    await page.waitForTimeout(200);
    await page.mouse.wheel(0, 10);
    await page.waitForTimeout(300);
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));
  });

  test("a flick and its momentum tail turn exactly one page", async ({ page }) => {
    await overTheLeaf(page);

    // Dispatched in the page rather than through `mouse.wheel`, and the reason
    // is the thing under test. A trackpad flick is ~50 events a few milliseconds
    // apart, including the tail the OS keeps sending after the fingers have
    // lifted; driving that over CDP would put a round-trip between each event
    // and turn one gesture into fifty, which is precisely the bug this asserts
    // the absence of. The trade is that these events are untrusted — the
    // listener does not care, and the real-input path is covered by the row
    // above.
    await page.evaluate(() => {
      const stage = document
        .querySelector('svg[aria-labelledby="page-label-7"]')
        ?.closest("[data-leaf]");
      if (!stage) throw new Error("no stage under the visible page");
      // 15 frames of a push, then a decaying tail — 40 more events that the
      // hand is no longer driving. Total travel is over 400 px: eleven turns if
      // the rule were per-event, one if it is per gesture. Eleven turns is now
      // a page eleven leaves on rather than a run off the end of the inventory,
      // which is a *weaker* failure to see — hence the second read below.
      for (let i = 0; i < 15; i += 1) {
        stage.dispatchEvent(new WheelEvent("wheel", { deltaY: 12, bubbles: true, cancelable: true }));
      }
      for (let i = 0; i < 40; i += 1) {
        stage.dispatchEvent(
          new WheelEvent("wheel", { deltaY: 12 * Math.exp(-i / 12), bubbles: true, cancelable: true }),
        );
      }
    });

    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    // …and it stays there. A tail that spent a second turn would land on 11.
    await page.waitForTimeout(400);
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
  });

  test("ctrl+wheel does nothing at all — it is somebody else's pinch", async ({ page }) => {
    // The row this replaces asserted that ctrl+wheel zoomed by a calibrated
    // step. It did, correctly, and the binding was still wrong: **a macOS
    // trackpad pinch arrives as a ctrl+wheel**, synthesised by the OS, and no
    // browser exposes the difference. So every two-finger pinch on a laptop was
    // firing a binding the reader had not chosen, and — once ctrl+wheel was
    // proposed for the juz jump — would have teleported them twenty pages.
    //
    // Swallowed rather than passed through: `preventDefault` and no action. The
    // alternative is the browser's own page zoom, which changes CSS pixels and
    // would bounce the desktop breakpoint under the reader's hands. "I don't
    // want zoom driven by scrolling" covers the browser's zoom too.
    await overTheLeaf(page);
    expect(await scaleOf(page, 7)).toBeCloseTo(1, 2);

    await page.keyboard.down("Control");
    for (let i = 0; i < 4; i += 1) await page.mouse.wheel(0, -100);
    await page.keyboard.up("Control");

    // Nothing moved, and both halves are asserted because the two ways to get
    // this wrong are opposite: leave the zoom wired and the paper grows; drop
    // the modifier check and four notches turn four pages.
    await page.waitForTimeout(300);
    expect(await scaleOf(page, 7), "ctrl+wheel still zooms").toBeCloseTo(1, 2);
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));
  });

  // Owner's page comment of 2026-11-07: "why doesn't pinch zooming zoom?" A
  // trackpad pinch reaches the page as a stream of small, fractional ctrl+wheel
  // steps; a mouse wheel with ctrl held sends whole notches of 100. The pinch
  // magnifies both pages of the open book together; the notch (the row above)
  // still does nothing. Dispatched in the page so the steps arrive as a pinch
  // does, many and close together.
  for (const on of [7, 8]) {
    test(`a trackpad pinch magnifies both pages of the open book together (pinching page ${on})`, async ({
      page,
    }) => {
      await overTheLeaf(page);
      await expect(pageSvg(page, 8)).toBeVisible();
      const pinch = (dy: number) =>
        page.evaluate(
          ([n, d]) => {
            const leaf = document.querySelector(`svg[aria-labelledby="page-label-${n}"]`)?.closest("[data-leaf]");
            if (!leaf) throw new Error("no leaf under the page");
            for (let i = 0; i < 25; i += 1) {
              leaf.dispatchEvent(
                new WheelEvent("wheel", { deltaY: d, ctrlKey: true, bubbles: true, cancelable: true }),
              );
            }
          },
          [on, dy] as const,
        );

      await pinch(-2.5);
      await expect.poll(() => scaleOf(page, 7), "the pinch magnified the page").toBeGreaterThan(1.2);
      await expect.poll(async () => Math.abs((await scaleOf(page, 7)) - (await scaleOf(page, 8)))).toBeLessThan(0.01);
      await expect(page.locator(NUM), "a pinch is not a turn").toHaveText(pageNumber(7));

      // And pinching in brings it back down, both pages together.
      await pinch(4);
      await expect.poll(() => scaleOf(page, 7), "the pinch made the page smaller").toBeLessThan(1);
      await expect.poll(async () => Math.abs((await scaleOf(page, 7)) - (await scaleOf(page, 8)))).toBeLessThan(0.01);
    });
  }

  test("shift+wheel jumps a juz, and says which one", async ({ page }) => {
    // The modifier a wheel *does* answer to. Asked in pages rather than in juz
    // numbers — the nearest juz *opening* strictly past the current page in the
    // direction of travel — which disposes of three special cases at once: a
    // straddling leaf (page 22 is juz 1's last and juz 2's first), a juz absent
    // from a partial build, and "back" from the middle of a juz, which lands on
    // that juz's own opening the way a media player's ⏮ does.
    await overTheLeaf(page);
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));

    // Down is forward here for the same reason it is forward unmodified: down
    // is down in both directions of script.
    await page.keyboard.down("Shift");
    await page.mouse.wheel(0, 120);
    await page.keyboard.up("Shift");

    // Juz 2 opens on 22 — not 8, which is what a plain wheel would have done.
    await expect(page.locator(NUM)).toHaveText(pageNumber(22));
    await expect(page.locator("[aria-live='polite']")).toHaveText("الجزء ٢، صفحة ٢٢");

    // And back, over the boundary rather than to the top of the leaf we are on.
    await page.waitForTimeout(200);
    await page.keyboard.down("Shift");
    await page.mouse.wheel(0, -120);
    await page.keyboard.up("Shift");
    await expect(page.locator(NUM)).toHaveText(pageNumber(1));
  });

  test("the juz axis and the page axis do not spend each other's travel", async ({ page }) => {
    // Two independent `WheelTurnState` refs, and this is what one shared ref
    // would break: travel accumulated toward a page turn must not arrive as a
    // juz jump when the reader presses Shift halfway through, or the other way
    // round. Sub-threshold on each axis, so a shared accumulator would cross.
    await overTheLeaf(page);

    await page.mouse.wheel(0, 30);
    await page.keyboard.down("Shift");
    await page.mouse.wheel(0, 30);
    await page.keyboard.up("Shift");
    await page.waitForTimeout(300);

    // Neither threshold reached, so nothing moved at all.
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));
  });
});

/*
 * The book closes when the reader says so — `desktop.md` §8 ②, second answer.
 *
 * The toggle stands on its own: a reader who wants one page and the whole desk
 * for it says so, and the facing leaf goes to zero. What is gone is the
 * *mechanism* that used to decide the mode *for* them — zoom past fit and the
 * book closed itself — and three separate desyncs came out of that one
 * derivation:
 *
 *   ① the facing leaf had its own wheel listener and could be zoomed alone, so
 *      the two leaves sat at different scales with the book still open;
 *   ② the mode survived a breakpoint crossing and the zoom did not, leaving a
 *      book closed onto one leaf that was sitting at fit with nothing to explain
 *      it — unrecoverable without zooming in and back out;
 *   ③ `atFit` was `z <= 1` and MIN_ZOOM is 0.8, so zooming *out* re-opened the
 *      book at a size it had never been closed at.
 *
 * A state with no gesture behind it cannot drift from a gesture. So the reader
 * is asked: a radiogroup in the chrome, and the zoom is a stepper beside it.
 * These rows are the same three claims, re-put to the controls that replaced the
 * derivation — ② by construction, and it has its own row because a resize is the
 * one input nothing in the stage reports.
 *
 * The stepper works with the book open now, and grows both leaves together — a
 * later reversal of §8 ②'s finding, made on the reader's own call. The two
 * leaves are kept at one magnification by construction, not by a shared view:
 * the live stage owns the level, and the facing leaf is told to match whatever
 * the live one lands at, so there is still only one number and nothing to desync.
 */
test.describe("Hifth · one page or two, and how big", () => {
  const soloOf = (page: Page): Promise<string | null> => book(page).getAttribute("data-solo");

  /**
   * The level as the eye reads it, scoped to the stepper rather than to the page.
   *
   * A bare `getByText("١٢٥٪")` matches twice, and the second match is the point:
   * the announcer says «التكبير ١٢٥٪», so the readout and the announcement carry
   * the same digits by design — one for the eye and one for the ear. Scoping to
   * the group says which of the two each assertion is about, and keeps this file
   * from being the thing that breaks when the announcement is reworded.
   */
  const readout = (page: Page): Locator =>
    page.getByRole("group", { name: "التكبير" }).locator("span");

  test("the public build reads today's roots and never asks for our own table's draft, even when the device once picked it", async ({ page }) => {
    test.skip(!ROOTS, ROOTS_OFF);
    // own-root-table step 5: the draft lives in the private folder that public
    // builds drop, and only the dev server and the pitch build look for it. A
    // device that picked the draft elsewhere still gets today's roots here.
    await page.addInitScript(() => localStorage.setItem("hifth.roots.source.v1", "draft"));
    const asked: string[] = [];
    page.on("request", (r) => asked.push(new URL(r.url()).pathname));
    await page.goto("/#/hafs-kfqc/2:255?open=roots");
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => asked.some((p) => /\/assets\/roots\/[^/]+\/root\//.test(p))).toBe(true);
    expect(asked.filter((p) => p.includes("/assets/private/")), "no request into the private folder").toEqual([]);
    await expect(page.getByRole("link", { name: "Quranic Arabic Corpus" })).toBeVisible();
  });

  test("a list in the corner beside one page keeps its height, and leaves the page bright", async ({ page }) => {
    test.skip(!ROOTS, ROOTS_OFF);
    // 2026-10-09: the lists were made short wherever they are not beside a
    // spread, for the iPad held upright, where they lie across the page. Closed
    // to one page on a laptop the card stands in the corner beside the page,
    // covering none of it, and cut to a third of the screen it showed two rows.
    await page.goto("/#/hafs-kfqc/2:255?open=roots");
    const list = page.getByRole("dialog");
    await expect(list).toBeVisible({ timeout: 20_000 });
    await modeBtn(page, "one").click();
    await expect.poll(() => soloOf(page)).toBe("true");
    await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    // The page by its own picture: the first page holder in the open leaf can
    // be the hidden half of the spread, which has no box at one page.
    const paper = await stillBoxOf(pageSvg(page, 42));
    const card = await boxOf(list);
    expect(card.x >= paper.x + paper.width || card.x + card.width <= paper.x, "the card is beside the page").toBe(
      true,
    );
    const tall = await page.evaluate(() => window.innerHeight);
    expect(card.height, "a long list keeps more than half the screen").toBeGreaterThan(tall / 2);
    const onTop = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.closest("svg") !== null,
      [paper.x + paper.width / 2, paper.y + paper.height / 2],
    );
    expect(onTop, "the page, not a veil, is under its middle").toBe(true);
  });

  test("the toggle closes the book and opens it again", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });

    // At rest the book is open and both pages are readable.
    expect(await soloOf(page)).toBeNull();
    await expect(pageSvg(page, 8)).toBeVisible();

    await modeBtn(page, "one").click();
    await expect.poll(() => soloOf(page)).toBe("true");

    // Gone from the eye *and* from the reading order. A zero-width leaf a screen
    // reader still walks into is a page the reader was told is not on screen,
    // read out anyway.
    await expect(pageSvg(page, 8)).toBeHidden();
    await expect(book(page).locator('[data-live="false"]')).toHaveAttribute("aria-hidden", "true");

    // The gain, and it is the viewport rather than the page: the live leaf now
    // has the whole book to be seen through instead of half of it.
    const leafBox = await boxOf(book(page).locator('[data-live="true"]'));
    const bookBox = await boxOf(book(page));
    expect(leafBox.width, "the live leaf takes the desk").toBeGreaterThan(bookBox.width * 0.9);

    // And back. No tween in the way now — this is what defect ③ was: the old
    // reopen was a comparison against a scale still settling through a RAF tween,
    // and 0.8 was on the wrong side of it.
    await modeBtn(page, "two").click();
    await expect.poll(() => soloOf(page)).toBeNull();
    await expect(pageSvg(page, 8)).toBeVisible();
  });

  test("the stepper magnifies one leaf alone, and both leaves of a spread together", async ({
    page,
  }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });

    // Two pages open, and the stepper is live: the reader magnifies the whole
    // opening, so one press grows *both* leaves to the same rung. This reverses
    // the older finding that two enlarged pages read as one column — the reader
    // asked for them to grow together, and the record that reversed it says why.
    await expect(spread(page)).toBeVisible();
    await expect(zoomBtn(page, "in")).toBeEnabled();
    const liveFit = await restingBox(page, 7);
    const faceFit = await restingBox(page, 8);

    await zoomBtn(page, "in").click();
    await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(1.25, 2);
    await expect.poll(() => scaleOf(page, 8), "the facing leaf grew with the live one").toBeCloseTo(
      1.25,
      2,
    );
    await expect(readout(page)).toHaveText("١٢٥٪");
    await expect(page.locator("[aria-live='polite']")).toHaveText("التكبير ١٢٥٪");

    // Both leaves grew, and each by about the rung rather than to the desk.
    const liveBig = await restingBox(page, 7);
    const faceBig = await restingBox(page, 8);
    expect(liveBig.width, "the live leaf stretched past its step").toBeGreaterThan(
      liveFit.width * 1.15,
    );
    expect(faceBig.width, "the facing leaf stretched past its step").toBeGreaterThan(
      faceFit.width * 1.15,
    );

    // The opening grew as one sheet, not two swelling blobs: the fold held and the
    // pages opened *outward* into the desk. This is the reader's report — a magnify
    // that used to crush the middle and run the outer margins off the screen,
    // because each leaf grew from its own centre. Now each leaf is pinned at its
    // gutter edge, so the two inner edges that meet at the fold stay put while the
    // two outer edges move apart. The live leaf is the right-hand page: its left
    // edge is the fold, its right edge is the outer margin.
    const fold = (b: { x: number; width: number }) => b.x; // right leaf: inner edge is its left
    const faceFold = (b: { x: number; width: number }) => b.x + b.width; // left leaf: inner is its right
    // Held to within a couple of pixels — the anchor is exact, the slack is
    // sub-pixel rounding in the rendered box, not the leaf drifting off the fold.
    expect(
      Math.abs(fold(liveBig) - fold(liveFit)),
      "the fold under the live leaf held",
    ).toBeLessThan(3);
    expect(
      Math.abs(faceFold(faceBig) - faceFold(faceFit)),
      "the fold under the facing leaf held",
    ).toBeLessThan(3);
    expect(liveBig.x + liveBig.width, "the live leaf grew outward, away from the fold").toBeGreaterThan(
      liveFit.x + liveFit.width,
    );
    expect(faceBig.x, "the facing leaf grew outward, away from the fold").toBeLessThan(faceFit.x);
    // And at this rung the outward growth is still inside the desk — nothing is
    // clipped by the viewport. (The desk margin is ~325 px a side at fit; a step to
    // 125% spends ~100 of it.) The two leaves stay level about the fold, so the
    // opening reads as one book and not a torn one.
    const vw = page.viewportSize()!.width;
    expect(liveBig.x + liveBig.width, "the live leaf's outer margin is still on screen").toBeLessThan(
      vw,
    );
    expect(faceBig.x, "the facing leaf's outer margin is still on screen").toBeGreaterThan(0);

    // Close to one leaf. The live page takes the whole desk and keeps the level
    // it had in the spread — closing changes how much of the book is shown, not
    // how big it is — and the stepper keeps working on the one page that is left.
    await modeBtn(page, "one").click();
    await expect.poll(() => soloOf(page)).toBe("true");
    await expect(readout(page)).toHaveText("١٢٥٪");
    await zoomBtn(page, "in").click();
    await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(1.5, 2);
    await expect(readout(page)).toHaveText("١٥٠٪");

    // Re-open the book: it starts at fit, so the two leaves agree from the first
    // frame rather than opening at two different sizes.
    await modeBtn(page, "two").click();
    await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(1, 2);
    await expect.poll(() => scaleOf(page, 8)).toBeCloseTo(1, 2);
    await expect(readout(page)).toHaveText("١٠٠٪");
  });

  // Owner's page comment of 2026-11-07: dragging one page of a magnified open
  // book moved that page alone, so the two pages slid out of line with each
  // other. Both pages are one sheet; a drag on either moves both.
  for (const grab of [7, 8]) {
    test(`a drag on one page of a magnified spread moves the facing page with it (grabbing page ${grab})`, async ({
      page,
    }) => {
      await page.goto("/#/hafs-kfqc/p7");
      await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
      await expect(pageSvg(page, 8)).toBeVisible();
      await zoomBtn(page, "in").click();
      await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(1.25, 2);
      await expect.poll(() => scaleOf(page, 8)).toBeCloseTo(1.25, 2);

      const live0 = await restingBox(page, 7);
      const face0 = await restingBox(page, 8);
      const from = grab === 7 ? live0 : face0;
      const x = from.x + from.width / 2;
      const y = Math.max(from.y, 0) + 150;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + 60, { steps: 10 });
      await page.mouse.up();

      const live1 = await restingBox(page, 7);
      const face1 = await restingBox(page, 8);
      const moved = grab === 7 ? live1.y - live0.y : face1.y - face0.y;
      expect(Math.abs(moved), "the grabbed page moved").toBeGreaterThan(20);
      expect(Math.abs(live1.y - face1.y), "the two pages are still level").toBeLessThan(2);
    });
  }

  // Owner's report of 2026-11-07, "on zoom, page animation glitchy": the turn
  // that peels the corner over is drawn for the book at its normal size, so on
  // a magnified book it crossed as a small page over the big ones, its back
  // blank. Magnified, the turn now goes without the peel and keeps the zoom.
  test("on a magnified open book, a turn draws no normal-size peel over the big pages", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    await expect(pageSvg(page, 8)).toBeVisible();
    await page.evaluate(() => {
      const w = window as unknown as { peeled: number };
      w.peeled = 0;
      new MutationObserver(() => {
        if (document.querySelector('[data-testid="edge-peel"]')) w.peeled += 1;
      }).observe(document.body, { childList: true, subtree: true });
    });
    const peeled = () => page.evaluate(() => (window as unknown as { peeled: number }).peeled);
    const next = page.getByRole("button", { name: "الصفحة التالية" }).first();

    // At its normal size the turn peels, as it always has.
    await next.click();
    await expect(pageSvg(page, 9)).toBeVisible();
    await expect.poll(peeled, "at normal size the corner peels over").toBeGreaterThan(0);

    await zoomBtn(page, "in").click();
    await expect.poll(() => scaleOf(page, 9)).toBeCloseTo(1.25, 2);
    await page.evaluate(() => ((window as unknown as { peeled: number }).peeled = 0));
    await next.click();
    await expect(pageSvg(page, 11)).toBeVisible();
    await expect.poll(() => scaleOf(page, 11), "the turn kept the zoom").toBeCloseTo(1.25, 2);
    expect(await peeled(), "a normal-size peel crossed the magnified book").toBe(0);
  });

  /*
   * #148: at 150% the two pages of an opening were drawn over each other. The
   * row above only ever opened at page 7, where the live leaf is the right-hand
   * page — and the stage was told "the live leaf pins at its left edge", which is
   * only true there. On an even page the live leaf is the left-hand one, so both
   * leaves grew *into* the fold and each was cut off at it: the reader saw the
   * inner halves of two pages side by side, reading as one garbled line. Both
   * parities, then, and a zoom past the point where a leaf is wider than its box.
   */
  for (const at of [106, 105]) {
    test(`at 150% the two pages meet at the fold and do not overlap (opened at ${at})`, async ({
      page,
    }) => {
      await page.goto(`/#/hafs-kfqc/p${at}`);
      await expect(pageSvg(page, 105)).toBeVisible({ timeout: 20_000 });
      await expect(pageSvg(page, 106)).toBeVisible();
      // Each page's inner edge at fit is its side of the fold (the two sit a few
      // pixels apart there, across the gutter's core).
      const rightFold = (await restingBox(page, 105)).x;
      const leftFit = await restingBox(page, 106);
      const leftFold = leftFit.x + leftFit.width;

      await zoomBtn(page, "in").click();
      await zoomBtn(page, "in").click();
      await expect.poll(() => scaleOf(page, 105)).toBeCloseTo(1.5, 2);
      await expect.poll(() => scaleOf(page, 106)).toBeCloseTo(1.5, 2);

      const right = await restingBox(page, 105);
      const left = await restingBox(page, 106);
      expect(Math.abs(right.x - rightFold), "the right-hand page starts at the fold").toBeLessThan(3);
      expect(Math.abs(left.x + left.width - leftFold), "the left-hand page ends at the fold").toBeLessThan(3);

      // And the part hanging over the desk is drawn, not cut at the leaf's box:
      // a point just inside each page's outer edge is that page.
      const hits = await page.evaluate(
        ([rx, lx, y]) =>
          [rx, lx].map((x) => document.elementFromPoint(x, y)?.closest("svg")?.getAttribute("aria-labelledby")),
        [right.x + right.width - 20, left.x + 20, right.y + right.height / 2] as const,
      );
      expect(hits).toEqual(["page-label-105", "page-label-106"]);
      // The desk stops the page at the window, with no sideways scroll.
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        page.viewportSize()!.width,
      );
    });
  }

  test("the ends of the ladder are stated, not discovered by clicking", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    await modeBtn(page, "one").click();

    // MIN_ZOOM is 0.8 and fit is 1, so exactly one press is available downward.
    await zoomBtn(page, "out").click();
    await expect(readout(page)).toHaveText("٨٠٪");
    await expect(zoomBtn(page, "out")).toBeDisabled();
    await expect(zoomBtn(page, "in")).toBeEnabled();
  });

  test("crossing the breakpoint leaves the two leaves agreeing", async ({ page }) => {
    // Defect ②, and the only one of the three that needs a resize to reproduce.
    // The mode is React state and survives; the stage's `view` is a ref on a
    // component the breakpoint unmounts, so the zoom did not. The old build came
    // back to 1440 with `data-solo="true"` over a leaf at scale(1) — a closed
    // book with nothing to explain why — and no gesture could undo it except
    // zooming in and back out.
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    await modeBtn(page, "one").click();
    await zoomBtn(page, "in").click();
    await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(1.25, 2);

    // Down below the breakpoint: one leaf, no spread, no chrome.
    await page.setViewportSize({ width: 800, height: 900 });
    await expect(spread(page)).toHaveCount(0);
    await expect(pageSvg(page, 7)).toBeVisible();

    // …and back up. Both halves of the question are asserted, because the bug
    // was precisely that they disagreed: the paper is at fit, and the readout
    // says so too.
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(spread(page)).toBeVisible();
    await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(1, 2);
    await expect(readout(page)).toHaveText("١٠٠٪");
  });

  test("a hop link lands on the ayah without magnifying one half of the book", async ({ page }) => {
    // A hop frames its target at DEFAULT_HOP_ZOOM — 1.55. Under the old rule
    // that counted as "past fit", so a shared link closed the book on arrival.
    // Page mode is the reader's now, so the book stays open — and *because* it
    // stays open, the framing drops to fit: 1.55 on the live leaf beside 1 on the
    // facing one is two pages at different scales with the book open, which is
    // the original complaint reached down a different path.
    //
    // The landing itself is unaffected. `frameBboxToView` still centres the ayah;
    // only the magnification is withheld.
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    expect(await soloOf(page)).toBeNull();
    await expect(pageSvg(page, 8)).toBeVisible();
    await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(1, 2);
    await expect(readout(page)).toHaveText("١٠٠٪");

    // Close the book and the same link's magnification is available again — the
    // toggle is the gateway, exactly as it is for the stepper.
    await modeBtn(page, "one").click();
    await zoomBtn(page, "in").click();
    await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(1.25, 2);
  });

  test("with two pages open and magnified, a turn grows both of the next two pages", async ({ page }) => {
    // 2026-10-10, walking the live site on a laptop: magnify the opening, press
    // the arrow, and the new right-hand page came up at 125% while the page
    // facing it stayed at 100%, a big page and a small one either side of a
    // broken fold, turn after turn.
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    await expect(spread(page)).toBeVisible();
    await zoomBtn(page, "in").click();
    await expect.poll(() => scaleOf(page, 8)).toBeCloseTo(1.25, 2);

    for (const [live, facing] of [
      [9, 10],
      [11, 12],
    ] as const) {
      await page.keyboard.press("ArrowLeft");
      await expect(page.locator(NUM)).toHaveText(pageNumber(live));
      await expect.poll(() => scaleOf(page, live)).toBeCloseTo(1.25, 2);
      await expect
        .poll(() => scaleOf(page, facing), "the facing page stayed at its normal size")
        .toBeCloseTo(1.25, 2);
    }
    // And back the other way.
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect.poll(() => scaleOf(page, 10), "the facing page after a turn back").toBeCloseTo(1.25, 2);
    await expect(readout(page)).toHaveText("١٢٥٪");
  });

  test("a turn keeps the reader's magnification; a hop reframes it", async ({ page }) => {
    // §4.5 of the page-turning design: turning a page is continuing to read the
    // same book, so a reader who has magnified to study one line lands on the next
    // page at the same size — the pages are the same shape, so the line is waiting
    // where the eye already is. A hop is the opposite: it is asking to be taken
    // somewhere else, so it frames its target afresh. This test holds the two
    // apart, because the easy mistake is to make everything reset (the old turn) or
    // to make everything carry (a refactor that forgets the hop still frames).
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });

    // One leaf, so the turn is a real leaf turn rather than a within-opening flip.
    await modeBtn(page, "one").click();
    await expect.poll(() => soloOf(page)).toBe("true");

    // Magnify to 200% — a rung well clear of the 155% a hop would frame at, so a
    // later reading of the scale says "carried" or "reframed" with no ambiguity.
    await zoomBtn(page, "in").click(); // 125
    await zoomBtn(page, "in").click(); // 150
    await zoomBtn(page, "in").click(); // 200
    await expect.poll(() => scaleOf(page, 7)).toBeCloseTo(2, 2);
    await expect(readout(page)).toHaveText("٢٠٠٪");

    // Turn to the next page. The magnification comes with the reader.
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(8));
    await expect.poll(
      () => scaleOf(page, 8),
      "the turn reset the zoom instead of carrying it",
    ).toBeCloseTo(2, 2);
    await expect(readout(page)).toHaveText("٢٠٠٪");

    // And it keeps carrying, turn after turn — this is reading, not one lucky hop.
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect.poll(() => scaleOf(page, 9)).toBeCloseTo(2, 2);

    // Now a hop — the jumper, to an ayah on another page. This is not reading on;
    // it is being taken somewhere, so the magnification is dropped and the target
    // is framed afresh, well below the 200% we were carrying.
    await page.keyboard.press("/");
    const jumper = page.getByRole("dialog", { name: "اذهب إلى" });
    await expect(jumper).toBeVisible();
    await jumper.getByRole("combobox").fill("2:120");
    await expect(jumper.getByRole("option").first()).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(jumper).toHaveCount(0);

    const landedPage = readPageNumber(await page.locator(NUM).textContent());
    await expect.poll(
      () => scaleOf(page, landedPage),
      "the hop carried the turn's magnification instead of reframing its target",
    ).toBeLessThan(1.9);
  });
});

/*
 * The trail bar holds its height — selecting an ayah must not move the page.
 *
 * The bar at the foot of the app is quiet until you pick an ayah, and then it
 * fills with a row of touch-sized controls: the bead you are on, the roots
 * trigger, the share button. Each is `--touch-min` tall, and a bar sized only
 * to `min-height: --touch-min` was 44px empty and 61px full — the controls, the
 * bar's own block padding and its top hairline outgrew the box the moment they
 * appeared. The stage above is `flex: 1` and centres the page in whatever height
 * is left, so those 17px came straight off the stage and the whole mus'haf
 * jumped upward on the first tap of a reading session. A reader aiming at a
 * second ayah found the page had walked out from under the finger.
 *
 * This is the single-page layout's claim, so the window is sized below the
 * spread's gate before it is made — on the spread the ayah's controls move onto
 * the facing leaf instead (see the scripture-floor test above, which is the
 * reason the bar is *not* padded taller when two leaves are open). 390×844 is a
 * phone-shaped window; the desktop project reaches it by resizing, because it is
 * the one project with a mouse to click an ayah where a phone would tap.
 *
 * So the claim is two heights, read before and after a selection, each the same
 * number: the bar itself, and the stage above it. The stage is the outcome — it
 * is the height the growing bar used to eat — while the bar is the mechanism, so
 * a future layout that holds the stage still by some other means still passes.
 * The page's own position is deliberately *not* asserted: selecting an ayah pans
 * the view to centre it, which moves the page on purpose, and that pan is a
 * different thing from the bar shoving the whole stage upward.
 */
test.describe("Hifth · the trail bar holds its height", () => {
  test("selecting an ayah does not resize the bar or shove the page up", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/hafs-kfqc/p7");
    await expect(spread(page)).toHaveCount(0);
    await expect(pageSvg(page, 7)).toBeVisible();

    const bar = page.getByRole("contentinfo");
    const stage = page.getByRole("main");
    await expect(bar).toBeVisible();

    // Nothing is selected yet: the bar shows only its hint, and no bead exists.
    const bead = page.getByRole("button", { name: /الآية الحالية/ });
    await expect(bead).toHaveCount(0);

    const barEmpty = await boxOf(bar);
    const stageEmpty = await boxOf(stage);

    // Pick an ayah with a plain click where a finger would land (see ./ayah).
    const { x, y } = await ayahTarget(page, "#verse-55");
    await page.mouse.click(x, y);

    // The selection landed — the bar is now populated with the current bead.
    await expect(bead).toBeVisible();

    const barFull = await boxOf(bar);
    expect(barFull.height, "the trail bar grew when an ayah was selected").toBe(barEmpty.height);
    expect(
      (await boxOf(stage)).height,
      "the growing bar ate into the stage the page reads on",
    ).toBe(stageEmpty.height);
  });
});

/*
 * The ayah's sheets rise over the facing leaf.
 *
 * All three sheets an ayah can raise — the hop list a rail chip opens, the
 * highlighted passage's menu, the root lens — are *about* one ayah, and on a
 * wide screen each is a card pinned to a bottom corner. Which corner used to
 * follow the chrome's direction (inline-end: the right in English, the left in
 * Arabic). On a spread that is the wrong axis: the ayah sits on a physical side
 * of the gutter whatever language the chrome reads in, so a corner chosen by
 * language could land the card on top of the verse it is about. So the app names
 * the side — and the drawer decision (docs/design/ayah-drawer.md, decided D)
 * puts it on the *facing* leaf, opposite the ayah, so the pressed verse stays
 * fully visible with its tools across the gutter. (The same-leaf placement,
 * Option C, was tried live and covered a leaf-filling surah's own lines.)
 *
 * Asserted in both languages, because the corner used to be chosen by the
 * chrome's direction and the side must not be; and on geometry against the open
 * book rather than on the attribute alone, since the attribute is only a claim
 * about where the stylesheet will put the card.
 */
test.describe("Hifth · the ayah's sheets rise over the facing leaf", () => {
  /** Any rail chip; the hop list it opens is the sheet under test. */
  const chip = (page: Page): Locator => page.locator("button[data-direction]").first();
  const sheet = (page: Page): Locator => page.getByRole("dialog");

  /** Which side of the gutter a box's centre falls on. */
  async function sideOf(page: Page, target: Locator): Promise<"left" | "right"> {
    const open = await boxOf(book(page));
    const box = await boxOf(target);
    return box.x + box.width / 2 < open.x + open.width / 2 ? "left" : "right";
  }

  for (const lang of ["ar", "en"] as const) {
    test(`the hop list lands opposite the ayah, with the chrome in ${lang}`, async ({ page }) => {
      // 2:48 is the last ayah of page 7 — the right-hand leaf of the opening (7, 8).
      // `?lang=` sets the chrome for this visit; the test is about the sheet, not the switch.
      await page.goto(`/?lang=${lang}#/hafs-kfqc/2:48`);
      await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
      await chip(page).click();
      await expect(sheet(page)).toBeVisible();
      expect(
        await sideOf(page, sheet(page)),
        "an ayah on the right leaf raises its sheet over the facing (left) leaf",
      ).toBe("left");
      expect(await sheet(page).getAttribute("data-side")).toBe("left");
      await page.keyboard.press("Escape");
      await expect(sheet(page)).toHaveCount(0);

      // 2:49 opens page 8 — the left-hand leaf of the same opening.
      await page.goto("/#/hafs-kfqc/2:49");
      await expect(pageSvg(page, 8)).toBeVisible({ timeout: 20_000 });
      await expect(page.locator(NUM)).toHaveText(pageNumber(8));
      await chip(page).click();
      await expect(sheet(page)).toBeVisible();
      expect(
        await sideOf(page, sheet(page)),
        "an ayah on the left leaf raises its sheet over the facing (right) leaf",
      ).toBe("right");
      expect(await sheet(page).getAttribute("data-side")).toBe("right");
    });

    test(`the passage's menu lands opposite the passage, with the chrome in ${lang}`, async ({
      page,
    }) => {
      // A range link opens the menu on arrival (range.spec.ts), so no drag is needed.
      await page.goto(`/?lang=${lang}#/hafs-kfqc/2:47-2:48`);
      await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
      await expect(sheet(page)).toBeVisible();
      expect(await sideOf(page, sheet(page)), "a passage on the right leaf").toBe("left");

      await page.goto("/#/hafs-kfqc/2:52-2:53");
      await expect(page.locator(NUM)).toHaveText(pageNumber(8));
      await expect(sheet(page)).toBeVisible();
      expect(await sideOf(page, sheet(page)), "a passage on the left leaf").toBe("right");
    });
  }

  test("raising a sheet moves neither leaf", async ({ page }) => {
    // The card is fixed, not in flow, so the paper under it must not shift by a
    // pixel when it rises — on either leaf, since the facing stage is a second
    // layout the card could just as well have pushed.
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    const live = await restingBox(page, 7);
    const facing = await restingBox(page, 8);
    await chip(page).click();
    await expect(sheet(page)).toBeVisible();
    // "Not by a pixel", measured as that: a sub-pixel rounding change in layout
    // (seen at 0.0025px) is not a leaf moving.
    const within = (b: { x: number; y: number; width: number; height: number }) => ({
      x: expect.closeTo(b.x, 1),
      y: expect.closeTo(b.y, 1),
      width: expect.closeTo(b.width, 1),
      height: expect.closeTo(b.height, 1),
    });
    expect(await restingBox(page, 7), "the live leaf moved when the sheet rose").toEqual(within(live));
    expect(await restingBox(page, 8), "the facing leaf moved when the sheet rose").toEqual(within(facing));
  });

  test("with one leaf, or on a phone, no side is named and the default stands", async ({
    page,
  }) => {
    // Closed to one leaf there is no other leaf to land on; the card keeps the
    // chrome-direction corner it always had (Arabic chrome here: the left).
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    await modeBtn(page, "one").click();
    await expect(pageSvg(page, 8)).toHaveCount(0);
    await chip(page).click();
    await expect(sheet(page)).toBeVisible();
    expect(await sheet(page).getAttribute("data-side")).toBeNull();
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toHaveCount(0);

    // Below the breakpoint the sheet is the phone's full-bleed bottom sheet,
    // and a side would be a claim about a book that is not there.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(spread(page)).toHaveCount(0);
    await chip(page).click();
    await expect(sheet(page)).toBeVisible();
    expect(await sheet(page).getAttribute("data-side")).toBeNull();
    const box = await boxOf(sheet(page));
    expect(box.x, "the phone sheet is full-bleed").toBe(0);
    expect(box.width).toBe(390);
  });

  /*
   * A sheet on the facing leaf leaves the verse's own leaf clear and live — no
   * dimming over the page it is about, and the same card size for every sheet.
   * The note already stood this way; the look-alike list, the roots and the
   * passage menu still dimmed the whole screen and stood narrower (380 against
   * 460), so opening one after the other made the page flicker dark and the card
   * jump size. Checked by what is actually on top at the middle of the verse's
   * leaf, not by the absence of a class name.
   */
  test("a sheet on the facing leaf leaves the verse's leaf clear, at one card size", async ({
    page,
  }) => {
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    const leaf = await boxOf(pageSvg(page, 7));
    const onTop = (): Promise<boolean> =>
      page.evaluate(
        (p) => !!document.elementFromPoint(p.x, p.y)?.closest('[data-testid="page-book"]'),
        { x: leaf.x + leaf.width / 2, y: leaf.y + leaf.height / 2 },
      );
    const opens: Array<[string, () => Promise<void>]> = [
      ["the look-alike list", () => chip(page).click()],
      // Only in a build with the same-root panel (roots-in-build.ts).
      ...(ROOTS ? ([["the roots", () => page.getByRole("button", { name: /الجذور نفسها، / }).click()]] as Array<[string, () => Promise<void>]>) : []),
    ];
    for (const [name, open] of opens) {
      await open();
      await expect(sheet(page)).toBeVisible();
      expect(await onTop(), `${name} dims or covers the verse's own leaf`).toBe(true);
      expect((await boxOf(sheet(page))).width, `${name} is not the note's width`).toBeCloseTo(460, 0);
      await page.keyboard.press("Escape");
      await expect(sheet(page)).toHaveCount(0);
    }

    // A range link opens the passage menu on arrival.
    await page.goto("/#/hafs-kfqc/2:47-2:48");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    expect(await onTop(), "the passage menu dims the passage's own leaf").toBe(true);
    // Opened by the link, nobody reached for a control: focus sits in the menu
    // but no ring is drawn round its first button.
    const ringed = await page.evaluate(() => {
      const el = document.activeElement;
      return el && getComputedStyle(el).outlineStyle !== "none" ? el.outerHTML.slice(0, 80) : null;
    });
    expect(ringed, "a menu opened by a link wears a focus ring").toBeNull();
    expect(await sheet(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
    expect((await boxOf(sheet(page))).width, "the passage menu is not the note's width").toBeCloseTo(460, 0);
  });
});

/*
 * A juz jump lands the two leaves level — with no flash of one sitting high.
 *
 * A jump to another juz is not a page turn: the live leaf relocates across many
 * openings at once, and the facing leaf remounts to the new opening's other
 * page. The live leaf's relocation reveals its incoming page and *then* frames
 * it, and the framing runs a frame later — so for one paint the incoming page
 * wore no position and sat at the top-left of its leaf, one centring-offset
 * above the facing page beside it. On a fast machine that is a single frame; on
 * a real one the incoming ~170 KB page's parse stalls the correcting frame long
 * enough to see and screenshot, which is how this arrived — "sometimes things
 * aren't aligned after a juz jump", with a picture of two leaves at different
 * heights.
 *
 * So the claim is not a resting measurement — both leaves settle level with or
 * without the fix — but that they are level *at every frame* of the jump. This
 * watches the two visible pages across the settle and fails if any single frame
 * caught them more than a pixel apart. The offset it guards against is a whole
 * centring gap (~9px), so the threshold is loose enough to ignore the sub-pixel
 * rounding a live layout carries and still catch the flash.
 */
test("a juz jump keeps the two leaves level through every frame", async ({ page }) => {
  await watchFolds(page);
  await page.goto("/#/hafs-kfqc/p8");
  await expect(pageSvg(page, 8)).toBeVisible();
  await expect(spread(page)).toBeVisible();
  // A cursor over the book, so the wheel's juz jump has somewhere to land.
  await page.mouse.move(400, 450);

  // Sample both visible leaves' top edges every frame while the jump settles.
  const poll = page.evaluate<{ pair: boolean; gap: number }[]>(
    () =>
      new Promise((resolve) => {
        const frames: { pair: boolean; gap: number }[] = [];
        const start = performance.now();
        const tick = () => {
          const ys = Array.from(
            document.querySelectorAll('svg[aria-labelledby^="page-label-"]'),
          )
            .filter((n) => (n as SVGElement).getClientRects().length > 0)
            .map((n) => n.getBoundingClientRect().top);
          frames.push({
            pair: ys.length === 2,
            gap: ys.length === 2 ? Math.abs(ys[0]! - ys[1]!) : 0,
          });
          if (performance.now() - start < 700) requestAnimationFrame(tick);
          else resolve(frames);
        };
        requestAnimationFrame(tick);
      }),
  );

  // Jump forward one juz (Shift + wheel is the desktop juz control).
  await page.keyboard.down("Shift");
  await page.mouse.wheel(0, 120);
  await page.keyboard.up("Shift");

  const frames = await poll;
  // The jump actually happened — a second leaf was on screen at some point.
  expect(frames.some((f) => f.pair), "the jump never drew a second leaf").toBe(true);
  const worst = Math.max(...frames.filter((f) => f.pair).map((f) => f.gap));
  expect(worst, "the two leaves flashed misaligned during the juz jump").toBeLessThan(1.5);
  // And the jump was a relocation, not a turn: no fold band crosses on a hop.
  expect((await foldsSeen(page)).length, "a juz jump drew a fold band").toBe(0);
});

/*
 * A page turn lands the two leaves level too — the jump's sibling claim.
 *
 * Turning a leaf crosses into the next opening and remounts the facing page, the
 * same remount the juz jump above watches: the incoming leaf could paint for one
 * frame at its layer's top-left, one centring-offset above the page beside it,
 * before the landing frame corrects it. The centring on the turn's landing is
 * what forecloses that, and this is the guard on it — reported against the back
 * of the book ("misalignment after flipping pages", a picture of At-Takwir riding
 * high over Abasa), so the turn is taken there rather than in Al-Baqarah where a
 * cold page's parse cost is a different number.
 *
 * Same shape as the jump's guard: not a resting measurement — both leaves settle
 * level regardless — but every frame of the turn, failing if any single one
 * caught them more than a pixel apart. Unlike the jump, a turn *does* draw a fold,
 * so that is asserted rather than its absence — the two claims are otherwise the
 * same claim from the two verbs.
 */
test("a page turn keeps the two leaves level through every frame", async ({ page }) => {
  await watchFolds(page);
  // Start one opening back, so the forward turn crosses *into* At-Takwir facing
  // Abasa (the opening the report pictured). The arrow plays the corner peel
  // over the open book, and both leaves must sit level once it lands.
  await page.goto("/#/hafs-kfqc/p584");
  await expect(pageSvg(page, 584)).toBeVisible({ timeout: 20_000 });
  await expect(spread(page)).toBeVisible();
  // A cursor over the book, so a wheel would have somewhere to land — the arrow
  // does not need it, but it keeps the rig identical to the jump's above.
  await page.mouse.move(400, 450);

  const poll = page.evaluate<{ pair: boolean; gap: number; peel: boolean }[]>(
    () =>
      new Promise((resolve) => {
        const frames: { pair: boolean; gap: number; peel: boolean }[] = [];
        const start = performance.now();
        const tick = () => {
          const ys = Array.from(
            document.querySelectorAll('svg[aria-labelledby^="page-label-"]'),
          )
            .filter((n) => (n as SVGElement).getClientRects().length > 0)
            .map((n) => n.getBoundingClientRect().top);
          frames.push({
            pair: ys.length === 2,
            gap: ys.length === 2 ? Math.abs(ys[0]! - ys[1]!) : 0,
            peel: document.querySelector('[data-testid="edge-peel"]') !== null,
          });
          if (performance.now() - start < 700) requestAnimationFrame(tick);
          else resolve(frames);
        };
        requestAnimationFrame(tick);
      }),
  );

  // ← turns forward, into the next opening.
  await page.keyboard.press("ArrowLeft");

  const frames = await poll;
  expect(frames.some((f) => f.pair), "the turn never drew a second leaf").toBe(true);
  const worst = Math.max(...frames.filter((f) => f.pair).map((f) => f.gap));
  expect(worst, "the two leaves flashed misaligned during the page turn").toBeLessThan(1.5);
  // And this one *is* a turn: the leaf went over.
  expect(frames.some((f) => f.peel), "the arrow turn never lifted the leaf").toBe(true);
});

/*
 * The live bead in the trail bar hides the string it hangs on.
 *
 * The footer's beads thread along a hairline "string" drawn behind them, and the
 * live bead — the ayah you are on — glows amber to echo the on-page selection.
 * That amber is deliberately translucent, the same wash the selection multiplies
 * over scripture; drawn as the bead's only fill it let the string show straight
 * through the label, a hairline struck through the current ayah's text. Every
 * other bead hides the string because its paper is opaque, so the fix composites
 * the wash over that same opaque paper.
 *
 * Occlusion is a fact about paint, which jsdom cannot see and a screenshot would
 * assert too bluntly. What a real layout engine *can* answer, and what the fix
 * turns on, is whether the bead carries an opaque layer at all: the wash alone
 * computes to a see-through fill colour with no image behind it, while the fix
 * leaves a fully opaque paper colour under a gradient. So the claim is the live
 * bead's own background is opaque — the string cannot reach the glyph through it.
 *
 * Phone-shaped window and a mouse, the same rig as the trail-bar test above: the
 * bead only appears once an ayah is picked, and the desktop project is the one
 * with a pointer to pick it.
 */
test("the live trail bead is opaque, so the string cannot show through its label", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/hafs-kfqc/p7");
  await expect(spread(page)).toHaveCount(0);
  await expect(pageSvg(page, 7)).toBeVisible();

  const { x, y } = await ayahTarget(page, "#verse-55");
  await page.mouse.click(x, y);

  const bead = page.locator('[class*="beadCurrent"]');
  await expect(bead).toBeVisible();

  // The alpha of the bead's own resting background colour. The wash-only bug left
  // this translucent; the fix's opaque paper layer computes to alpha 1.
  const alpha = await bead.evaluate((el) => {
    const bg = getComputedStyle(el).backgroundColor; // rgb(...) or rgba(...)
    const m = bg.match(/rgba?\(([^)]+)\)/);
    if (!m) return 1;
    const parts = m[1]!.split(",").map((s) => parseFloat(s.trim()));
    return parts.length < 4 ? 1 : parts[3]!;
  });
  expect(alpha, "the live bead's background is translucent — the string shows through it").toBe(1);
});

/*
 * Every road onto a page lands the two leaves level — the invariant, not a verb.
 *
 * The jump's guard and the turn's guard above each watch one road, and that is
 * how the thread they came from went: four leaf-placement defects (a juz jump, a
 * turn, a tap, a zoom), each one road that had dropped or reordered the same
 * settle step, each found by eye and fixed on its own road, none of the fixes
 * reaching the next. The stage now runs every road through one step, and this
 * is the guard on *that*: every road there is, driven through one measurement —
 * through every frame the two leaves on screen sit at the same height, and at
 * rest they meet at the spine — so the day a road stops settling, the row for
 * that road fails, not a reader.
 *
 * Taken at the back of the book, where the report that started the thread was
 * pictured (At-Takwir riding high over Abasa).
 */
test.describe("every road onto a page lands the leaves level", () => {
  type Road = { name: string; drive: (page: Page) => Promise<void>; lands: number };
  const roads: Road[] = [
    // The cold mount. Nothing to drive: its frames are the resting frames.
    { name: "a cold open", lands: 584, drive: async () => {} },
    {
      name: "a deep link to another page",
      lands: 300,
      drive: (page) =>
        page.evaluate(() => {
          location.hash = "#/hafs-kfqc/p300";
        }),
    },
    {
      name: "the page bar",
      lands: 300,
      drive: (page) => page.getByRole("slider").fill("300"),
    },
    {
      name: "a page turn",
      lands: 585,
      drive: (page) => page.keyboard.press("ArrowLeft"),
    },
    {
      // Back from the middle of juz 30 lands on its own opening, 582 — the ⏮ rule.
      name: "a juz jump",
      lands: 582,
      drive: async (page) => {
        await page.keyboard.down("Shift");
        await page.mouse.wheel(0, -120);
        await page.keyboard.up("Shift");
      },
    },
    {
      name: "a zoom step in and back out",
      lands: 584,
      drive: async (page) => {
        await zoomBtn(page, "in").click();
        await expect.poll(() => scaleOf(page, 584)).toBeCloseTo(1.25, 2);
        await zoomBtn(page, "out").click();
        await expect.poll(() => scaleOf(page, 584)).toBeCloseTo(1, 2);
      },
    },
    {
      name: "closing the book and opening it again",
      lands: 584,
      drive: async (page) => {
        await modeBtn(page, "one").click();
        await expect(pageSvg(page, 583)).toHaveCount(0);
        await modeBtn(page, "two").click();
      },
    },
    {
      name: "a resize across the breakpoint and back",
      lands: 584,
      drive: async (page) => {
        await page.setViewportSize({ width: 800, height: 900 });
        await expect(spread(page)).toHaveCount(0);
        await page.setViewportSize({ width: 1440, height: 900 });
      },
    },
  ];

  /**
   * Both painted leaves, every frame for `ms`: are there two, and how far apart
   * are their heads.
   *
   * Read *after* each paint, not inside the animation frame the way the two
   * guards above do. Reopening the book taught the difference: the frame in
   * which the spread's layout comes back has both leaves still wearing their
   * one-leaf transforms when an animation-frame callback measures them, 313 px
   * apart — and the stage's resize observer then corrects both before that
   * frame is ever painted. A reader never sees it. A rig that read there would
   * fail a road that is right, so it reads in the task after the frame, which
   * is the first moment a reader could have. A flash that survives a paint (the
   * jump's and the turn's, before their fixes) is still a painted frame, and is
   * still caught. Zero-sized leaves are not leaves: the closed book keeps the
   * facing host in the tree at no width.
   */
  const framesOf = (page: Page, ms: number) =>
    page.evaluate<{ pair: boolean; gap: number }[], number>(
      (ms) =>
        new Promise((resolve) => {
          const frames: { pair: boolean; gap: number }[] = [];
          const start = performance.now();
          const tick = () =>
            requestAnimationFrame(() =>
              setTimeout(() => {
                const ys = Array.from(
                  document.querySelectorAll('svg[aria-labelledby^="page-label-"]'),
                )
                  .map((n) => n.getBoundingClientRect())
                  .filter((r) => r.width > 0 && r.height > 0)
                  .map((r) => r.top);
                frames.push({
                  pair: ys.length === 2,
                  gap: ys.length === 2 ? Math.abs(ys[0]! - ys[1]!) : 0,
                });
                if (performance.now() - start < ms) tick();
                else resolve(frames);
              }, 0),
            );
          tick();
        }),
      ms,
    );

  /** The opening at rest: how many leaves, how level, and the width of the seam between them. */
  const atRest = (page: Page) =>
    page.evaluate(() => {
      const rs = Array.from(document.querySelectorAll('svg[aria-labelledby^="page-label-"]'))
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0)
        .sort((a, b) => a.x - b.x);
      const two = rs.length === 2;
      return {
        leaves: rs.length,
        gap: two ? Math.abs(rs[0]!.top - rs[1]!.top) : NaN,
        seam: two ? rs[1]!.left - rs[0]!.right : NaN,
        height: two ? Math.abs(rs[0]!.height - rs[1]!.height) : NaN,
      };
    });

  for (const road of roads) {
    test(road.name, async ({ page }) => {
      await page.goto("/#/hafs-kfqc/p584");
      await expect(pageSvg(page, 584)).toBeVisible({ timeout: 20_000 });
      await expect(spread(page)).toBeVisible();
      await page.mouse.move(400, 450);

      const poll = framesOf(page, 700);
      await road.drive(page);
      const frames = await poll;

      expect(frames.some((f) => f.pair), `${road.name} never showed two leaves`).toBe(true);
      const worst = Math.max(...frames.filter((f) => f.pair).map((f) => f.gap));
      expect(worst, `${road.name}: the two leaves flashed misaligned`).toBeLessThan(1.5);

      // And at rest, once the road has landed where it said it would.
      await expect(pageSvg(page, road.lands)).toBeVisible({ timeout: 20_000 });
      await expect.poll(async () => (await atRest(page)).leaves).toBe(2);
      const rest = await atRest(page);
      expect(rest.gap, `${road.name}: the leaves came to rest at different heights`).toBeLessThan(1.5);
      expect(rest.height, `${road.name}: the leaves came to rest at different sizes`).toBeLessThan(
        1.5,
      );
      // Two 1px leaf borders sit between the papers; a hundred did, once.
      expect(rest.seam, `${road.name}: the leaves came to rest apart at the spine`).toBeLessThan(8);
    });
  }
});

/*
 * The page tools bar, step 1 of docs/design/page-toolbar-plan.md: select,
 * highlight and bookmark on a bar above the book, with V, H and B, and Escape
 * to put a tool down. English, so the names read as the plan writes them.
 */
test.describe("Hifth · the page tools bar", () => {
  test.use({ locale: "en-US" });

  const bar = (page: Page): Locator => page.getByRole("toolbar", { name: "Page tools" });
  const toolBtn = (page: Page, name: string): Locator =>
    bar(page).getByRole("radio", { name, exact: true });

  test("the letters pick a tool, the bar names it, and Escape puts it down", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p8");
    await expect(pageSvg(page, 8)).toBeVisible();
    await expect(toolBtn(page, "Select")).toHaveAttribute("aria-checked", "true");
    // Select and Highlight say what they do, like every other tool; they used
    // to say only "Select tool" and "Highlight tool" (2026-11-11).
    await expect(page.locator("[data-tool-tip]")).toContainText("Click a verse to open the verses like it, or drag across a passage");

    await page.keyboard.press("KeyH");
    await expect(toolBtn(page, "Highlight")).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("[data-tool-tip]")).toContainText("Drag across a passage to colour it");
    // The pointer says it too, on the page itself.
    const cursor = await page
      .locator('[data-tool="highlight"][data-page="8"]')
      .evaluate((el) => getComputedStyle(el).cursor);
    expect(cursor).toContain("cell");

    await page.keyboard.press("Escape");
    await expect(toolBtn(page, "Select")).toHaveAttribute("aria-checked", "true");

    // Clicking the tool that is on puts it down, too.
    await toolBtn(page, "Highlight").click();
    await toolBtn(page, "Highlight").click();
    await expect(toolBtn(page, "Select")).toHaveAttribute("aria-checked", "true");
  });

  // A box drawn inside a shadow root (the local page-comment box is one) looked to
  // the app like a plain div, so every letter typed into it switched the tool and
  // F went full screen. Found on 2026-11-07, typing a comment on the page.
  test("letters typed into a box inside a shadow root stay in the box", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p8");
    await expect(pageSvg(page, 8)).toBeVisible();
    await page.evaluate(() => {
      const host = document.createElement("div");
      host.id = "shadow-box-host";
      document.body.append(host);
      const box = document.createElement("textarea");
      host.attachShadow({ mode: "open" }).append(box);
      box.focus();
    });
    await page.keyboard.type("hbfv");
    expect(
      await page.evaluate(
        () => document.getElementById("shadow-box-host")?.shadowRoot?.querySelector("textarea")?.value,
      ),
    ).toBe("hbfv");
    await expect(toolBtn(page, "Select")).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("[data-full]")).toHaveCount(0);
  });

  test("each tool's line on the bar tells a mouse to click, never to tap", async ({ page }) => {
    // The bar said "Tap a page to drop a bookmark" to a visitor holding a mouse.
    await page.goto("/#/hafs-kfqc/p8");
    await expect(pageSvg(page, 8)).toBeVisible();
    for (const [key, words] of [
      ["KeyB", "Click a page to drop a bookmark"],
      ["KeyN", "Click a word to pin a note"],
      ["KeyM", "Click a word to mark a mistake"],
      ["KeyW", "Click a word to open it into its parts"],
      ["KeyK", "Point at a vowel-sign, click to note it"],
    ] as const) {
      await page.keyboard.press(key);
      await expect(bar(page), key).toContainText(words);
      await expect(bar(page), key).not.toContainText(/\btap/i);
      await page.keyboard.press("Escape");
    }
  });

  test("the verse you are on is named as a click away from clearing", async ({ page }) => {
    // Its bead's spoken name said "tap to clear" to a mouse.
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();
    // Shown where one page is up, or once a hop has started a trail: with two
    // pages open the drawer names the verse, and the row stays empty.
    await page.getByRole("radio", { name: "One page", exact: true }).click();
    const at = await ayahTarget(page, "#verse-46");
    await page.mouse.click(at.x, at.y);
    await expect(page.getByRole("button", { name: /^Current ayah .*, click to clear$/ })).toBeVisible();
  });

  test("the first tips tell a mouse to click", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p8?open=tips");
    const tips = page.getByRole("region", { name: "How to navigate" });
    await expect(tips.getByText("Click an ayah", { exact: true })).toBeVisible();
    await tips.getByRole("button", { name: "Next" }).click();
    await tips.getByRole("button", { name: "Next" }).click();
    await expect(tips.getByText("Click a chip", { exact: true })).toBeVisible();
    await expect(tips).not.toContainText(/\btap/i);
  });

  // selection-drawer = D: a Read mode where a stray tap opens nothing, and the
  // verse and word modes each wear their own pointer.
  test("in Read mode a tap selects nothing; Verse and Word each have their own pointer", async ({
    page,
  }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();
    const at = await ayahTarget(page, "#verse-46");

    await page.keyboard.press("KeyR");
    await expect(toolBtn(page, "Read")).toHaveAttribute("aria-checked", "true");
    // With a mouse it speaks of clicks; the footer says the same.
    await expect(page.locator("[data-tool-tip]")).toContainText("Clicks do nothing");
    await expect(page.locator("[data-tool-tip]")).not.toContainText("Taps do nothing");
    // The line under the page must not still invite a tap, or (with a mouse,
    // as here) a click.
    await expect(page.getByText("Tap an ayah on the page to select it")).toHaveCount(0);
    await expect(page.getByText("Click an ayah on the page to select it")).toHaveCount(0);
    await page.mouse.click(at.x, at.y);
    await expect(page.locator("#hifth-overlay .hl-sel")).toHaveCount(0);

    // Measured on the verse itself, where the pointer is when a tap lands.
    const cursorOn = async (tool: string) =>
      page
        .locator(`[data-tool="${tool}"][data-page="7"] #verse-46`)
        .first()
        .evaluate((el) => getComputedStyle(el).cursor);
    expect(await cursorOn("read")).toBe("default");
    await page.keyboard.press("KeyW");
    expect(await cursorOn("word")).toContain("data:image/svg+xml");
    // The default tool is the verse tool: the plain pointing hand, and a tap selects the verse.
    await page.keyboard.press("Escape");
    expect(await cursorOn("select")).toBe("pointer");
    await page.mouse.click(at.x, at.y);
    await expect(page.locator("#hifth-overlay .hl-sel")).not.toHaveCount(0);
  });

  // selection-drawer = D: a verse tap opens one drawer of the verse's tools,
  // each named in words. 2:48 (#verse-55, counted from the book's start) is
  // the last verse on the page, so a drawer that rose over the page would
  // cover the very verse it is about.
  test("a verse tap opens the verse's drawer below the page; Escape closes it", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();
    const at = await ayahTarget(page, "#verse-55");
    await page.mouse.click(at.x, at.y);

    const drawer = page.getByRole("region", { name: /2:48/ });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("button", { name: /^Listen to / })).toContainText("Listen");
    await expect(drawer.getByRole("button", { name: /Share/ })).toBeVisible();
    await expect(drawer.getByRole("button", { name: /Bookmark/ })).toBeVisible();
    // The QUL link is a developer's tool, so a real build has none (qul.spec.ts).
    await expect(drawer.getByRole("link", { name: /on QUL/ })).toHaveCount(0);
    // The tools live in the drawer, not also in the bar under the page.
    await expect(page.locator("footer").getByRole("button", { name: /^Listen to / })).toHaveCount(0);

    const box = (await drawer.boundingBox())!;
    const lit = await page.locator("#hifth-overlay .hl-sel").evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().bottom),
    );
    expect(lit.length).toBeGreaterThan(0);
    for (const bottom of lit) expect(bottom, "the drawer covers the verse").toBeLessThanOrEqual(box.y + 1);

    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    // Closing the drawer keeps the verse lit; only its tools step away.
    await expect(page.locator("#hifth-overlay .hl-sel")).not.toHaveCount(0);
  });

  test("one stop on the keyboard, and the arrows walk along it", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p8");
    await expect(pageSvg(page, 8)).toBeVisible();
    await toolBtn(page, "Select").focus();
    // Only the tool that is on takes a tab stop.
    await expect(bar(page).locator('[tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press("ArrowRight");
    await expect(toolBtn(page, "Highlight")).toBeFocused();
    await expect(toolBtn(page, "Highlight")).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("End");
    await expect(toolBtn(page, "Eraser")).toHaveAttribute("aria-checked", "true");
  });

  test("with the highlighter, a plain drag paints — no hold first", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();
    const first = await ayahTarget(page, "#verse-46");
    const second = await ayahTarget(page, "#verse-47");

    await page.keyboard.press("KeyH");
    await page.mouse.move(first.x, first.y);
    await page.mouse.down();
    await page.mouse.move(second.x, second.y, { steps: 10 });
    await expect(page.locator("#hifth-overlay rect.hl-marquee")).toHaveCount(1);
    await page.mouse.up();
    await expect(page.locator("#hifth-overlay .hl-hlt")).not.toHaveCount(0);
    // It stays on for the next stroke.
    await expect(toolBtn(page, "Highlight")).toHaveAttribute("aria-checked", "true");
  });

  test("with the bookmark tool, a tap drops a ribbon there, and the tool goes back", async ({
    page,
  }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 7)).toBeVisible();
    await page.keyboard.press("KeyB");
    await expect(page.locator("[data-tool-tip]")).toContainText("Click a page to drop a bookmark");
    await tapAyahAt(page, "#verse-46");

    const drawer = page.getByRole("dialog", { name: "Bookmark" });
    await expect(drawer).toBeVisible();
    await expect(toolBtn(page, "Select")).toHaveAttribute("aria-checked", "true");
    await drawer.getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("button", { name: /^Bookmark:/ })).toHaveCount(1);
  });
});

test.describe("Hifth · the red seam lies on the fold", () => {
  test.use({ locale: "en-US" });

  test("on an open book the seam is centred on the crease, half on each page", async ({ page }) => {
    // Drawn inside one leaf, it once sat wholly on that leaf, flush with its
    // inner edge: a ribbon beside the fold rather than down it.
    test.slow();
    await page.goto("/#/hafs-kfqc/p106");
    const seam = page.getByRole("img", { name: "Where you left off" });
    await expect(seam).toHaveCount(1, { timeout: 12_000 });
    const at = await page.evaluate(() => {
      const s = document.querySelector("[data-bookmark-seam]")!.getBoundingClientRect();
      const leaves = [...document.querySelectorAll<HTMLElement>("[data-bound][data-page]")].map((e) =>
        e.getBoundingClientRect(),
      );
      return { centre: (s.left + s.right) / 2, width: s.width, leaves: leaves.length, crease: Math.min(...leaves.map((r) => r.right)) };
    });
    expect(at.leaves, "not an open book").toBe(2);
    expect(Math.abs(at.centre - at.crease), "the seam is off the crease").toBeLessThan(1.5);
    expect(at.width).toBeGreaterThan(4);
  });

  test("the page bar keeps the plain drag and its magnifier: no thumb pad, no strip of marks", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    const slider = page.getByRole("slider");
    await expect(slider).toBeVisible();
    await expect(page.getByTestId("scrub-pad")).toHaveCount(0);
    const box = (await slider.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 60, box.y - 160, { steps: 6 });
    await expect(page.getByTestId("scrub-strip")).toHaveCount(0);
    await page.mouse.up();
  });
});

async function tapAyahAt(page: Page, selector: string): Promise<void> {
  const at = await ayahTarget(page, selector);
  await page.mouse.click(at.x, at.y);
}

test.describe("Hifth · the look-alike chips sit beside their page", () => {
  /*
   * The chips that lead to similar verses used to float in the window's top
   * corner. On a phone that corner is the page's corner; on a wide screen it is
   * out on the desk, ~270 px from the book, so the buttons for a verse sat a
   * long way from the verse. They now sit in the desk just outside the outer
   * edge of the page the verse is on — on the right of the book for a
   * right-hand page, on the left for a left-hand one.
   */
  // Found by what is in it, not by its name: these runs read in either language.
  const rail = (page: Page): Locator =>
    page.getByRole("group").filter({ has: page.locator("button[data-direction]") });

  for (const { at, pageNo, side } of [
    { at: "2:48", pageNo: 7, side: "right" },
    { at: "2:49", pageNo: 8, side: "left" },
  ] as const) {
    test(`a verse on the ${side} page has its chips just outside that page's edge`, async ({ page }) => {
      await page.goto(`/#/hafs-kfqc/${at}`);
      await expect(pageSvg(page, pageNo)).toBeVisible({ timeout: 20_000 });
      await expect(rail(page)).toBeVisible();
      const open = await boxOf(book(page));
      const chips = await boxOf(rail(page));
      const gap = side === "right" ? chips.x - (open.x + open.width) : open.x - (chips.x + chips.width);
      expect(gap, `the chips ${JSON.stringify(chips)} beside the book ${JSON.stringify(open)}`).toBeGreaterThanOrEqual(4);
      expect(gap).toBeLessThanOrEqual(32);
      // Level with the top of the page, not floating off above it.
      expect(Math.abs(chips.y - open.y)).toBeLessThanOrEqual(32);
    });
  }

  for (const { at, pageNo, side } of [
    { at: "2:48", pageNo: 7, side: "right" },
    { at: "2:49", pageNo: 8, side: "left" },
  ] as const) {
    test(`closed to one page, a verse on a ${side}-hand page keeps its chips just outside the page`, async ({ page }) => {
      // One page in a laptop window leaves wide empty space either side of it,
      // but the book box runs the window's width there, so the space beside it
      // measured nothing. The chips went to the bottom row (and before that,
      // out to the window's far corner) though there was room by the page.
      // A link lands magnified, so this is the magnified page's edge.
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/#/hafs-kfqc/${at}?view=one`);
      const paper = pageSvg(page, pageNo);
      await expect(paper).toBeVisible({ timeout: 20_000 });
      await expect(rail(page)).toHaveAttribute("data-beside", side);
      await expect(rail(page)).not.toHaveAttribute("data-home", /.*/);
      // Measured once both stop moving: the page is still growing to its
      // magnified size when the chips first appear, and a measure taken then
      // read gaps of 35 to 76 (one run in five, ten tests at once, 2026-11-18).
      const open = await stillBoxOf(paper);
      const chips = await stillBoxOf(rail(page));
      const gap = side === "right" ? chips.x - (open.x + open.width) : open.x - (chips.x + chips.width);
      expect(gap, `the chips ${JSON.stringify(chips)} beside the page ${JSON.stringify(open)}`).toBeGreaterThanOrEqual(4);
      expect(gap).toBeLessThanOrEqual(32);
    });

    test(`closed to one page, the roots list leaves a ${side}-hand page's chips in sight`, async ({ page }) => {
      test.skip(!ROOTS, ROOTS_OFF);
      // The roots list stands tall in the corner at the chrome's end, and with
      // one page there is no facing leaf for it to rise over: it stood on the
      // chips beside a page on that side. They cross to the other side of the
      // page while it is up.
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/#/hafs-kfqc/${at}?view=one&open=roots`);
      const list = page.getByRole("dialog");
      await expect(list).toBeVisible({ timeout: 20_000 });
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      await expect(rail(page)).toBeVisible();
      const open = await stillBoxOf(pageSvg(page, pageNo));
      const card = await boxOf(list);
      const chips = await stillBoxOf(rail(page));
      const overlaps =
        chips.x < card.x + card.width && card.x < chips.x + chips.width &&
        chips.y < card.y + card.height && card.y < chips.y + chips.height;
      expect(overlaps, `the chips ${JSON.stringify(chips)} under the list ${JSON.stringify(card)}`).toBe(false);
      const gap = Math.max(chips.x - (open.x + open.width), open.x - (chips.x + chips.width));
      expect(gap, "the chips still stand just outside the page").toBeGreaterThanOrEqual(4);
      expect(gap).toBeLessThanOrEqual(32);
    });

    test(`closed to one page, the roots list stands clear of a ${side}-hand page, which comes back to the middle once it closes`, async ({ page }) => {
      test.skip(!ROOTS, ROOTS_OFF);
      // The page stayed in the middle of the window whatever stood beside it,
      // so at the size a link lands at the list hid the ends of its lines —
      // where an Arabic line begins, on the list's side in English. The page
      // now moves into the middle of what the list leaves (look-alike rows ⑩).
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/#/hafs-kfqc/${at}?view=one&open=roots`);
      const list = page.getByRole("dialog");
      await expect(list).toBeVisible({ timeout: 20_000 });
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const paper = pageSvg(page, pageNo);
      const card = await boxOf(list);
      await expect
        .poll(async () => {
          const open = await boxOf(paper);
          return Math.min(open.x + open.width, card.x + card.width) - Math.max(open.x, card.x);
        }, { message: "how far the list stands over the page, across" })
        .toBeLessThanOrEqual(0);
      await page.keyboard.press("Escape");
      await expect(list).toBeHidden();
      // The whole leaf, not its picture: the picture sits to one side of the
      // leaf, since only one edge of a page is its fore-edge.
      const leaf = page.locator(`[data-live="true"] [data-host-page="${pageNo}"]`);
      await expect
        .poll(async () => {
          const open = await boxOf(leaf);
          return Math.abs(open.x + open.width / 2 - 640);
        }, { message: "how far the page's middle is from the window's" })
        .toBeLessThan(2);
    });

    for (const lang of ["en", "ar"])
      test(`closed to one page, in ${lang}, the reader's other way keeps a ${side}-hand page in the middle, drawn smaller, clear of the roots list, and back to its own size once it closes`, async ({ page }) => {
        test.skip(!ROOTS, ROOTS_OFF);
        // The slide aside of ⑩ moves the page some 240px each way. The other
        // way, kept as a setting, leaves the page where the eye already is and
        // draws it smaller until it clears the list (look-alike rows ⑪).
        await page.addInitScript(
          ([roomKey, langKey, l]) => {
            localStorage.setItem(roomKey, "smaller");
            localStorage.setItem(langKey, l);
          },
          [CARD_ROOM_KEY, LANG_STORAGE_KEY, lang] as const,
        );
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(`/#/hafs-kfqc/${at}?view=one`);
        const leaf = page.locator(`[data-live="true"] [data-host-page="${pageNo}"]`);
        await expect(pageSvg(page, pageNo)).toBeVisible({ timeout: 20_000 });
        const own = (await stillBoxOf(leaf)).width;
        // A link opened afresh, as the first one was, so it lands at the same
        // size. Not a change of the address's end and a reload: the app tidies
        // the list's word out of the address once it opens it, so the reload
        // could land without it.
        await page.goto("about:blank");
        await page.goto(`/#/hafs-kfqc/${at}?view=one&open=roots`);
        const list = page.getByRole("dialog");
        await expect(list).toBeVisible({ timeout: 20_000 });
        await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        const card = await boxOf(list);
        await expect
          .poll(async () => {
            const open = await boxOf(leaf);
            return Math.abs(open.x + open.width / 2 - 640);
          }, { message: "how far the page's middle is from the window's, with the list up" })
          .toBeLessThan(2);
        await expect
          .poll(async () => {
            const open = await boxOf(pageSvg(page, pageNo));
            return Math.min(open.x + open.width, card.x + card.width) - Math.max(open.x, card.x);
          }, { message: "how far the list stands over the page, across" })
          .toBeLessThanOrEqual(0);
        expect((await stillBoxOf(leaf)).width, "drawn smaller than the reader's own size").toBeLessThan(own - 50);
        // The chips still stand just outside the page, out from under the list.
        const chips = await stillBoxOf(rail(page));
        const open = await stillBoxOf(pageSvg(page, pageNo));
        const under = chips.x < card.x + card.width && card.x < chips.x + chips.width;
        expect(under, `the chips ${JSON.stringify(chips)} under the list ${JSON.stringify(card)}`).toBe(false);
        const gap = Math.max(chips.x - (open.x + open.width), open.x - (chips.x + chips.width));
        expect(gap, "the chips still stand just outside the page").toBeGreaterThanOrEqual(4);
        expect(gap).toBeLessThanOrEqual(32);
        await page.keyboard.press("Escape");
        await expect(list).toBeHidden();
        await expect
          .poll(async () => Math.abs((await boxOf(leaf)).width - own), { message: "how far the page is from the reader's own size" })
          .toBeLessThan(2);
        await expect
          .poll(async () => {
            const back = await boxOf(leaf);
            return Math.abs(back.x + back.width / 2 - 640);
          }, { message: "how far the page's middle is from the window's, once the list is gone" })
          .toBeLessThan(2);
      });

    test(`on a window where keeping a ${side}-hand page in the middle would draw it tiny, the reader's other way slides it aside instead`, async ({ browser, browserName }) => {
      test.skip(!ROOTS, ROOTS_OFF);
      // An iPad mini on its side: the list takes 460 of 1133 pixels, and
      // kept in the middle clear of it the page came out a quarter of its
      // width, too small to read (look-alike rows ⑪). Below half its size the
      // page slides aside as the default does. A touch screen, as the iPad
      // is: with a mouse, a window this short opens the book (PLAN 115).
      test.skip(browserName !== "chromium", "only Chromium can stand in for a touch screen");
      const context = await browser.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      const svg = pageSvg(page, pageNo);
      const widthBeside = async (room: string): Promise<number> => {
        await page.evaluate(([key, r]) => localStorage.setItem(key, r), [CARD_ROOM_KEY, room] as const);
        await page.goto("about:blank");
        await page.goto(`/#/hafs-kfqc/${at}?view=one&open=roots`);
        const list = page.getByRole("dialog");
        await expect(list).toBeVisible({ timeout: 20_000 });
        await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        // Both ways end with the page beside the list. On a busy laptop the page
        // can sit still for a moment before its slide starts, and a still box
        // read then was the whole page (491 pixels off, a push run of 2026-11-12).
        const taken = await stillBoxOf(list);
        await expect
          .poll(async () => {
            const b = await svg.boundingBox();
            return b !== null && (b.x + b.width <= taken.x + 1 || b.x >= taken.x + taken.width - 1);
          }, { message: "the page is beside the list, not under it", timeout: 10_000 })
          .toBe(true);
        return (await stillBoxOf(svg)).width;
      };
      await page.goto(`/#/hafs-kfqc/${at}?view=one`);
      await expect(svg).toBeVisible({ timeout: 20_000 });
      const aside = await widthBeside("aside");
      expect(Math.abs((await widthBeside("smaller")) - aside), "the page's width beside the list, against the default's").toBeLessThan(2);
      await context.close();
    });

    test(`with a mouse, on a short window closed to one page, a ${side}-hand page kept in the middle that would come out tiny slides aside`, async ({ page }) => {
      test.skip(!ROOTS, ROOTS_OFF);
      // A laptop window this short opens the book since PLAN 115, and picked
      // down to one page the list took 484 of its 1133 pixels. The check read
      // the page's size while the link's glide was leaving from the whole
      // page, not arriving at the verse, and let the page be drawn a third of
      // its width (PLAN 116).
      await page.setViewportSize({ width: 1133, height: 744 });
      const svg = pageSvg(page, pageNo);
      const widthBeside = async (room: string): Promise<number> => {
        await page.evaluate(([key, r]) => localStorage.setItem(key, r), [CARD_ROOM_KEY, room] as const);
        await page.goto("about:blank");
        await page.goto(`/#/hafs-kfqc/${at}?view=one`);
        await expect(svg).toBeVisible({ timeout: 20_000 });
        await page.goto(`/#/hafs-kfqc/${at}?view=one&open=roots`);
        const list = page.getByRole("dialog");
        await expect(list).toBeVisible({ timeout: 20_000 });
        await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        return (await stillBoxOf(svg)).width;
      };
      await page.goto(`/#/hafs-kfqc/${at}?view=one`);
      await expect(svg).toBeVisible({ timeout: 20_000 });
      const aside = await widthBeside("aside");
      expect(Math.abs((await widthBeside("smaller")) - aside), "the page's width beside the list, against the default's").toBeLessThan(2);
    });

    test(`a ${side}-hand page that comes in after the roots list has opened lands where it would have`, async ({ browser }) => {
      test.skip(!ROOTS, ROOTS_OFF);
      // On a busy machine the list could open and say how much room it takes
      // before its page had come in. The page's glide to the verse then made
      // room only for a note below it, never for a card beside it, and landed
      // 8 pixels off the size it has when the list arrives mid-glide — one
      // push in many, and never alone. Here the page is held back on purpose.
      const widthAt = async (late: boolean): Promise<number> => {
        const context = await browser.newContext({ viewport: { width: 1133, height: 744 }, serviceWorkers: "block" });
        const page = await context.newPage();
        if (late)
          await page.route(`**/assets/pages/hafs-kfqc/${pageNo}.svg`, async (route) => {
            await new Promise((r) => setTimeout(r, 1500));
            await route.continue();
          });
        await page.goto(`/#/hafs-kfqc/${at}?view=one&open=roots`);
        const list = page.getByRole("dialog");
        await expect(list).toBeVisible({ timeout: 20_000 });
        const svg = pageSvg(page, pageNo);
        await expect(svg).toBeVisible({ timeout: 20_000 });
        await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        const width = (await stillBoxOf(svg)).width;
        await context.close();
        return width;
      };
      const onTime = await widthAt(false);
      expect(Math.abs((await widthAt(true)) - onTime), "the page's width beside the list, late against on time").toBeLessThan(2);
    });

    test(`closed to one page, the share card stands clear of a ${side}-hand page`, async ({ page }) => {
      // The share card opens in the same corner as the roots list, but only
      // said where its top stood, for a phone: the page did not move aside for
      // it, and it covered the start of the page's last three lines, the
      // shared verse's own among them (look-alike rows ⑫).
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/#/hafs-kfqc/${at}?view=one`);
      const paper = pageSvg(page, pageNo);
      await expect(paper).toBeVisible({ timeout: 20_000 });
      // The size the pitch lands at, where the page's edge reaches the card's;
      // a public link lands a step smaller and just misses it.
      for (let i = 0; i < 8 && (await boxOf(paper)).width <= 480; i++) {
        const was = (await boxOf(paper)).width;
        await page.getByRole("button", { name: /^(تكبير|Zoom in)$/ }).click();
        await expect.poll(async () => (await boxOf(paper)).width).toBeGreaterThan(was + 1);
      }
      expect((await boxOf(paper)).width, "the page at the size a pitch link lands at").toBeGreaterThan(480);
      await page.getByRole("button", { name: /^(شارك هذه الآية كرابط|Share this ayah as a link)$/ }).click();
      const card = page.getByRole("dialog");
      await expect(card).toBeVisible();
      await card.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const at2 = await boxOf(card);
      await expect
        .poll(async () => {
          const open = await boxOf(paper);
          return Math.min(open.x + open.width, at2.x + at2.width) - Math.max(open.x, at2.x);
        }, { message: "how far the share card stands over the page, across" })
        .toBeLessThanOrEqual(0);
    });

    for (const [what, tool, named] of [
      ["share card", /^(شارك هذه الآية كرابط|Share this ayah as a link)$/, undefined],
      ["tajweed key", /^(مفتاح ألوان التجويد|Tajweed colour key)$/, /^(مفتاح ألوان التجويد|Tajweed colour key)$/],
    ] as const) {
      test(`closed to one page, the reader's other way keeps a ${side}-hand page in the middle beside the ${what}, opened from its button`, async ({ page }) => {
        // The roots list is not the only card docked beside one page: the
        // setting keeps the page in the middle for each (look-alike rows ⑪).
        // At the size a link lands; a step larger, the room left in the middle
        // beside the share card is under half the page, and it slides aside.
        await page.addInitScript(([key]) => localStorage.setItem(key, "smaller"), [CARD_ROOM_KEY] as const);
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(`/#/hafs-kfqc/${at}?view=one`);
        const paper = pageSvg(page, pageNo);
        const leaf = page.locator(`[data-live="true"] [data-host-page="${pageNo}"]`);
        await expect(paper).toBeVisible({ timeout: 20_000 });
        const own = (await stillBoxOf(leaf)).width;
        await page.getByRole("button", { name: tool }).click();
        const card = named ? page.getByRole("dialog", { name: named }) : page.getByRole("dialog");
        await expect(card).toBeVisible();
        await card.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        const at2 = await boxOf(card);
        await expect
          .poll(async () => {
            const open = await boxOf(leaf);
            return Math.abs(open.x + open.width / 2 - 640);
          }, { message: `how far the page's middle is from the window's, with the ${what} up` })
          .toBeLessThan(2);
        await expect
          .poll(async () => {
            const open = await boxOf(paper);
            return Math.min(open.x + open.width, at2.x + at2.width) - Math.max(open.x, at2.x);
          }, { message: `how far the ${what} stands over the page, across` })
          .toBeLessThanOrEqual(0);
        expect((await stillBoxOf(leaf)).width, "drawn smaller than the reader's own size").toBeLessThan(own - 50);
        await page.keyboard.press("Escape");
        await expect(card).toBeHidden();
        await expect
          .poll(async () => Math.abs((await boxOf(leaf)).width - own), { message: "how far the page is from the reader's own size" })
          .toBeLessThan(2);
      });
    }

    test(`closed to one page, the tajweed key stands clear of a ${side}-hand page`, async ({ page }) => {
      // The key counts the colours on this page, so a reader holds it up
      // against the page; in its corner it covered where the lines begin, and
      // ran down over the tool row (look-alike rows ⑬).
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/#/hafs-kfqc/${at}?view=one`);
      const paper = pageSvg(page, pageNo);
      await expect(paper).toBeVisible({ timeout: 20_000 });
      for (let i = 0; i < 8 && (await boxOf(paper)).width <= 480; i++) {
        const was = (await boxOf(paper)).width;
        await page.getByRole("button", { name: /^(تكبير|Zoom in)$/ }).click();
        await expect.poll(async () => (await boxOf(paper)).width).toBeGreaterThan(was + 1);
      }
      const from = await boxOf(page.getByRole("button", { name: /^(شارك هذه الآية كرابط|Share this ayah as a link)$/ }));
      // Zooming in leaves the page panned a little off the middle; it comes
      // back to where it stood.
      const stood = await boxOf(paper);
      await page.getByRole("button", { name: /^(مفتاح ألوان التجويد|Tajweed colour key)$/ }).click();
      const card = page.getByRole("dialog", { name: /^(مفتاح ألوان التجويد|Tajweed colour key)$/ });
      await expect(card).toBeVisible();
      await card.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const key = await boxOf(card);
      expect(key.y + key.height, `the key ${JSON.stringify(key)} above the tool row ${JSON.stringify(from)}`).toBeLessThanOrEqual(from.y);
      await expect
        .poll(async () => {
          const open = await boxOf(paper);
          return Math.min(open.x + open.width, key.x + key.width) - Math.max(open.x, key.x);
        }, { message: "how far the key stands over the page, across" })
        .toBeLessThanOrEqual(0);
      await page.keyboard.press("Escape");
      await expect(card).toBeHidden();
      await expect
        .poll(async () => {
          const open = await boxOf(paper);
          return Math.abs(open.x - stood.x);
        }, { message: "how far the page is from where it stood before the key" })
        .toBeLessThan(2);
    });

  }

  test("on a laptop, the share card stands above the row of tools it opens from", async ({ page }) => {
    // The share card sat a fixed gap off the window's foot, over the tool row
    // and the page bar, where every other card stands in the page's room above
    // them: it hid the row's last tool (look-alike rows ⑫).
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#/hafs-kfqc/2:48?view=one");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    const share = page.getByRole("button", { name: /^(شارك هذه الآية كرابط|Share this ayah as a link)$/ });
    await share.click();
    const card = page.getByRole("dialog");
    await expect(card).toBeVisible();
    await card.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const at = await boxOf(card);
    const from = await boxOf(share);
    expect(at.y + at.height, `the card ${JSON.stringify(at)} above the share button ${JSON.stringify(from)}`).toBeLessThanOrEqual(from.y);
  });

  for (const { at, pageNo } of [
    { at: "2:48", pageNo: 7 },
    { at: "2:49", pageNo: 8 },
  ] as const) {
    test(`on a spread, the share card lies over the facing page, not the one ${at} is on`, async ({ page }) => {
      // The share card kept its corner on a spread, where the roots list and
      // the note lie over the facing page: in the corner it covered the very
      // verse being shared (look-alike rows ⑫).
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/#/hafs-kfqc/${at}`);
      const paper = pageSvg(page, pageNo);
      await expect(paper).toBeVisible({ timeout: 20_000 });
      await page.getByRole("button", { name: /^(شارك هذه الآية كرابط|Share this ayah as a link)$/ }).click();
      const card = page.getByRole("dialog");
      await expect(card).toBeVisible();
      await card.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const box = await boxOf(card);
      const open = await boxOf(paper);
      const across = Math.min(open.x + open.width, box.x + box.width) - Math.max(open.x, box.x);
      expect(across, `the card ${JSON.stringify(box)} over the verse's page ${JSON.stringify(open)}`).toBeLessThanOrEqual(0);
    });

    test(`on a spread, the tajweed key lies over the facing page, not the one ${at} is on`, async ({ page }) => {
      // The key kept its corner on a spread, over the page whose colours it
      // names when the verse stood on that side (look-alike rows ⑭).
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/#/hafs-kfqc/${at}`);
      const paper = pageSvg(page, pageNo);
      await expect(paper).toBeVisible({ timeout: 20_000 });
      await page.getByRole("button", { name: /^(مفتاح ألوان التجويد|Tajweed colour key)$/ }).click();
      const key = page.getByRole("dialog", { name: /^(مفتاح ألوان التجويد|Tajweed colour key)$/ });
      await expect(key).toBeVisible();
      await key.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const box = await boxOf(key);
      const open = await boxOf(paper);
      const across = Math.min(open.x + open.width, box.x + box.width) - Math.max(open.x, box.x);
      expect(across, `the key ${JSON.stringify(box)} over the verse's page ${JSON.stringify(open)}`).toBeLessThanOrEqual(0);
    });
  }

  // In both languages: the list stands on the left in Arabic, and on the right
  // in English, over the end of each line where it begins. 2:45 begins a line,
  // so its first word is at that end, where the list stands in English. The
  // pitch suite holds the case where only the check across the page moves it.
  for (const locale of ["ar", "en-US"]) {
    test.describe(locale, () => {
      test.use({ locale });
      verseStartInSight("2:45", 7, 820, true);
      verseStartInSight("2:45", 7, 1150, false);
    });
  }

  /**
   * Zoomed past the room beside the list, the page cannot stand clear of it,
   * but the verse it is open at begins outside it: at its first line's
   * right-hand end, where an Arabic line begins (look-alike rows ⑩). A verse
   * only a little wider than the room is drawn a little smaller so the whole
   * of it fits (plan item 92); one much wider keeps the reader's size, and
   * only its start is kept in sight.
   */
  function verseStartInSight(at: string, pageNo: number, past: number, shrinks: boolean): void {
    test(`closed to one page and zoomed ${shrinks ? "a little" : "far"} wider than the room the roots list leaves, the start of a verse that begins a line stays in sight${shrinks ? ", the page drawn a little smaller" : " at the reader's own size"}`, async ({ page }) => {
      test.skip(!ROOTS, ROOTS_OFF);
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/#/hafs-kfqc/${at}?view=one`);
      const paper = pageSvg(page, pageNo);
      await expect(paper).toBeVisible({ timeout: 20_000 });
      // Step up until the page is wider than the 796px the list leaves.
      for (let i = 0; i < 12 && (await boxOf(paper)).width <= past; i++) {
        const was = (await boxOf(paper)).width;
        await page.getByRole("button", { name: /^(تكبير|Zoom in)$/ }).click();
        await expect.poll(async () => (await boxOf(paper)).width).toBeGreaterThan(was + 1);
      }
      const zoomed = (await boxOf(paper)).width;
      expect(zoomed, "the page grown wider than the room").toBeGreaterThan(past);
      await page.getByRole("button", { name: /^(الجذور نفسها، |Same roots · )/ }).click();
      const list = page.getByRole("dialog");
      await expect(list).toBeVisible();
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const card = await boxOf(list);
      // Drawn smaller by at most a fifth, or not at all.
      await expect
        .poll(async () => (await stillBoxOf(paper)).width / zoomed, { message: "the page's size beside the list, against the reader's own" })
        .toBeGreaterThan(shrinks ? 0.8 : 0.995);
      if (shrinks) expect((await boxOf(paper)).width / zoomed, "the page drawn a little smaller").toBeLessThan(0.99);
      else expect((await boxOf(paper)).width / zoomed, "the page kept at the reader's size").toBeLessThan(1.005);
      const wash = page.locator(`[data-live="true"] [data-host-page="${pageNo}"] #hifth-overlay [data-hl-group='selection']`);
      await expect
        .poll(async () => {
          // The verse begins at the right-hand end of its first (topmost) line.
          // The wash may come in more than one piece per line, so it is the
          // furthest right of every piece on the topmost line.
          const start = await wash.evaluateAll((els) => {
            const boxes = els.map((el) => el.getBoundingClientRect());
            const top = Math.min(...boxes.map((b) => b.top));
            const first = boxes.filter((b) => b.top < top + b.height / 2);
            return first.length ? Math.max(...first.map((b) => b.right)) : Number.POSITIVE_INFINITY;
          });
          // How far inside the list, or past the window's edge, that stands.
          return Math.max(0, start - 1280, Math.min(start - card.x, card.x + card.width - start));
        }, { message: "how far the verse's start stands under the list or off the window" })
        .toBe(0);
      // Closed again, the page is back at the size the reader chose: the list
      // moved the page, not the reader (it had stayed drawn smaller).
      await list.getByRole("button", { name: /^(إغلاق|Close)$/ }).click();
      await expect(list).toBeHidden();
      await expect
        .poll(async () => (await stillBoxOf(paper)).width / zoomed, { message: "the page's size once the list has closed, against the reader's own" })
        .toBeCloseTo(1, 2);
    });
  }

  for (const { home, row } of [
    // Tall enough that the verse's drawer would cut the bar's far end, so it
    // covers the whole bar (plan item 94): the bottom row's chips ride its head.
    { home: "bar", row: (page: Page) => page.locator("section[data-whole]") },
    { home: "tools", row: (page: Page) => page.getByRole("toolbar") },
  ] as const) {
    test(`with no desk either side of the book, the chips go to the ${home === "bar" ? "bottom" : "tool"} row, off the page`, async ({ page }) => {
      // Tall and narrow: the page fills the width, so there is no desk to sit
      // in. The chips used to reach in over the paper and stand on the top
      // line's first letters; they now leave the page for a row of their own,
      // the one the reader chose in the info panel (the bottom row unless they
      // chose otherwise).
      if (home === "tools") await page.addInitScript(() => localStorage.setItem("hifth.rail.home.v1", "tools"));
      await page.setViewportSize({ width: 1024, height: 1366 });
      await page.goto("/#/hafs-kfqc/2:49");
      await expect(pageSvg(page, 8)).toBeVisible({ timeout: 20_000 });
      await expect(row(page).locator("button[data-direction]").first()).toBeVisible();
      const chips = await boxOf(rail(page));
      const open = await boxOf(book(page));
      expect(chips.x).toBeGreaterThanOrEqual(0);
      expect(chips.x + chips.width).toBeLessThanOrEqual(1024);
      const overlaps =
        chips.x < open.x + open.width && open.x < chips.x + chips.width &&
        chips.y < open.y + open.height && open.y < chips.y + chips.height;
      expect(overlaps, `the chips ${JSON.stringify(chips)} on the book ${JSON.stringify(open)}`).toBe(false);
    });
  }

  // The look-alike file of surah 2, as the app asks for it.
  const LOOKALIKES_OF_2 = /\/assets\/adj\/[^/]+\/2\.json(\?.*)?$/;
  // Waits until a count has stopped moving for 700 ms, and gives it back.
  const settled = async (read: () => number): Promise<number> => {
    let last = -1;
    await expect
      .poll(() => {
        const now = read();
        const same = now === last;
        last = now;
        return same;
      }, { intervals: [700], timeout: 15_000, message: "the count stops moving" })
      .toBe(true);
    return last;
  };
  // Another verse of the same surah, then back: what a reader does next.
  const chooseAnotherVerseAndComeBack = async (page: Page) => {
    await page.evaluate(() => (location.hash = "#/hafs-kfqc/2:50"));
    await page.waitForTimeout(150);
    await page.evaluate(() => (location.hash = "#/hafs-kfqc/2:49"));
    await page.waitForTimeout(150);
  };

  test("a look-alike file that does not arrive once is asked for again, and its chips then show", async ({ browser }) => {
    // The app asked for a surah's look-alike file once a session and counted a
    // request that got no answer as asked for, so one dropped request left
    // every verse of that surah without its look-alike chips until the page
    // was loaded again (found 2026-12-23 by reading the app, after three tests
    // of this group had each once waited ten seconds for chips that never
    // showed; whether the file failed to arrive in those runs was not seen).
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, serviceWorkers: "block" });
    const page = await context.newPage();
    let asked = 0;
    await page.route(LOOKALIKES_OF_2, async (route) => {
      asked += 1;
      if (asked === 1) await route.abort("failed");
      else await route.continue();
    });
    await page.goto("/#/hafs-kfqc/2:49");
    await expect(pageSvg(page, 8)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => asked, { message: "the look-alike file is asked for" }).toBeGreaterThanOrEqual(1);
    // Tried again until it shows: the first try can reach the page before it
    // has heard that the request failed.
    await expect(async () => {
      await chooseAnotherVerseAndComeBack(page);
      expect(asked, "times the look-alike file was asked for").toBeGreaterThanOrEqual(2);
    }).toPass({ timeout: 15_000 });
    await expect(page.locator("button[data-direction]").first()).toBeVisible();
    await context.close();
  });

  test("a look-alike file that keeps failing is asked for when the reader does something, never in a loop", async ({ browser }) => {
    // The other half of asking again: with the network down, a re-ask that set
    // off its own next ask would hammer the site for as long as the page is
    // open. A dropped request fails at once here, so a loop would ask
    // hundreds of times in the two seconds watched.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, serviceWorkers: "block" });
    const page = await context.newPage();
    let asked = 0;
    await page.route(LOOKALIKES_OF_2, async (route) => {
      asked += 1;
      await route.abort("failed");
    });
    await page.goto("/#/hafs-kfqc/2:49");
    await expect(pageSvg(page, 8)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => asked, { message: "the look-alike file is asked for" }).toBeGreaterThanOrEqual(1);
    const resting = await settled(() => asked);
    // Left alone for two seconds. A page that is drawn late may ask once more.
    await page.waitForTimeout(2000);
    expect(asked - resting, "asks while the reader does nothing").toBeLessThanOrEqual(2);
    // One more verse chosen and back: a few more asks at most, then quiet.
    const before = await settled(() => asked);
    await chooseAnotherVerseAndComeBack(page);
    const after = await settled(() => asked);
    expect(after - before, "asks for one more verse chosen, and back").toBeLessThanOrEqual(6);
    await context.close();
  });

  test("a look-alike file answered with a page in its place is asked for once only", async ({ browser }) => {
    // How a file the site does not have can look: a page, with status 200.
    // That is an answer, and asking again would get the same one.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, serviceWorkers: "block" });
    const page = await context.newPage();
    let asked = 0;
    await page.route(LOOKALIKES_OF_2, async (route) => {
      asked += 1;
      await route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>made-up page</title>" });
    });
    await page.goto("/#/hafs-kfqc/2:49");
    await expect(pageSvg(page, 8)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => asked, { message: "the look-alike file is asked for" }).toBeGreaterThanOrEqual(1);
    await settled(() => asked);
    await chooseAnotherVerseAndComeBack(page);
    await chooseAnotherVerseAndComeBack(page);
    expect(await settled(() => asked), "times the look-alike file was asked for").toBe(1);
    await context.close();
  });

  test("a drawer that grows after it opens still takes the chips it then covers", async ({ page }) => {
    // Once in a full run the drawer measured itself while still short, decided
    // it covered no bar button, and never measured again: the chips stayed in
    // the bar, half under it (push of 2026-11-12). Hold it short while it
    // opens, then let it grow.
    await page.addInitScript(() => {
      const style = document.createElement("style");
      style.id = "short-drawer";
      style.textContent = "section[data-verse-drawer] > :not(header) { display: none !important; }";
      document.addEventListener("DOMContentLoaded", () => document.head.append(style));
    });
    await page.setViewportSize({ width: 1024, height: 1366 });
    await page.goto("/#/hafs-kfqc/2:49");
    await expect(pageSvg(page, 8)).toBeVisible({ timeout: 20_000 });
    const drawer = page.locator("section[data-verse-drawer]");
    await expect(drawer).toBeVisible();
    await expect(page.locator("footer").locator("button[data-direction]").first()).toBeVisible();
    await page.evaluate(() => document.getElementById("short-drawer")?.remove());
    await expect(drawer.locator("button[data-direction]").first()).toBeVisible();
    await expect(drawer).toHaveAttribute("data-whole");
    await expect(page.locator("footer").locator("button[data-direction]")).toHaveCount(0);
  });

  test("the info panel moves the chips between the two rows at once, and remembers the choice", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 1366 });
    await page.goto("/#/hafs-kfqc/2:49");
    await expect(pageSvg(page, 8)).toBeVisible({ timeout: 20_000 });
    // The bottom row, which the verse's drawer covers here, so on its head.
    const drawer = page.locator("section[data-whole]");
    await expect(drawer.locator("button[data-direction]").first()).toBeVisible();
    await page.getByRole("button", { name: /عن حِفظ/ }).click();
    const choices = page.getByRole("dialog").locator('[aria-labelledby="colophon-rail-home"]').getByRole("radio");
    await expect(choices).toHaveCount(2);
    await choices.and(page.locator('[data-rail-home-choice="tools"]')).click();
    await expect(choices.and(page.locator('[data-rail-home-choice="tools"]'))).toHaveAttribute("aria-checked", "true");
    expect(await page.evaluate(() => localStorage.getItem("hifth.rail.home.v1"))).toBe("tools");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("toolbar").locator("button[data-direction]").first()).toBeVisible();
    await expect(page.locator("footer").locator("button[data-direction]")).toHaveCount(0);
    await expect(drawer.locator("button[data-direction]")).toHaveCount(0);
  });
});
