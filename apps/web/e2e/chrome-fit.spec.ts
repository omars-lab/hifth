import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test, expect, type Page } from "@playwright/test";
import { pageNumber } from "./page-number";
import { NEW_LAYOUT_KEY } from "../src/new-layout";
import { SETTINGS_AT_KEY } from "../src/settings-at";
import { APP_PAGES_KEY } from "../src/app-pages";

/*
 * The chrome fits the phone — at every width a phone actually has.
 *
 * This exists because for six loops it did not. `.chrome` is a flex row with no
 * wrap: anything that does not fit is not clipped, it is pushed off the *start*
 * edge — in RTL, off the left — and the document grows a horizontal scrollbar.
 * The intrinsic width was a flat 430 CSS px, so on a 390 px iPhone the ⓘ was
 * half off screen, the mushaf could be panned sideways by accident, and taps
 * inside sheets landed on the wrong element because the page was offset.
 *
 * Two assertions, and the second is the one that is easy to lose:
 *
 *   1. Nothing overflows, at 320 → 430. 320 is the narrowest phone still in the
 *      wild (SE 1st gen); 430 is the widest (15 Pro Max). Both the header itself
 *      and the document are checked — a row can fit its own box while pushing
 *      the <html> element wider, and only the document check catches that.
 *   2. The header's *height* is the same at every one of those widths. The
 *      stage gets whatever height the chrome leaves it, and the golden
 *      baselines are element shots of the stage. A responsive rule that fixes
 *      the width by letting something wrap costs the reader a strip of mushaf
 *      and re-photographs all ten baselines — silently, since no width
 *      assertion here would notice.
 *
 * Widths are set with `setViewportSize` on the project's own device, so this
 * runs once in WebKit and once in Chromium. That is deliberate: fitting is
 * decided by text metrics, and the two engines do not measure Arabic
 * identically — a change can fit on one and overflow on the other.
 */

/** Phone widths, narrowest first. */
const WIDTHS = [320, 360, 375, 390, 412, 430] as const;

/**
 * English adds 340: the width an iPad's split view gives an app on the
 * narrow side (launch item 41). The narrowest is 320, which is already here.
 */
const WIDTHS_EN = [320, 340, 360, 375, 390, 412, 430] as const;

/** Header box + the document's own overflow, in one round trip. */
async function measure(page: Page) {
  return page.evaluate(() => {
    const header = document.querySelector("header")!;
    return {
      // `window.innerWidth` is not usable here: under mobile emulation it
      // reports the *visual* viewport, which an overflowing document widens.
      // `clientWidth` on a block-level header tracks the layout viewport.
      headerScroll: header.scrollWidth,
      headerClient: header.clientWidth,
      headerHeight: Math.round(header.getBoundingClientRect().height),
      docScroll: document.documentElement.scrollWidth,
      docClient: document.documentElement.clientWidth,
    };
  });
}

/** Every phone width: no sideways spill, and one header height throughout. */
async function fitsAtEveryWidth(page: Page, lang: "ar" | "en") {
    await page.goto(`/?lang=${lang}#/hafs-kfqc/2:47`);
    await expect(page.locator("main svg[role='group']").first()).toBeVisible();

    const heights = new Map<number, number>();

    for (const width of lang === "en" ? WIDTHS_EN : WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      // One frame for the media queries to apply before measuring.
      await expect
        .poll(async () => (await measure(page)).headerClient, { timeout: 5_000 })
        .toBe(width);

      const m = await measure(page);
      expect(m.headerScroll, `header overflows its own box at ${width}px`).toBeLessThanOrEqual(
        m.headerClient,
      );
      expect(m.docScroll, `the document scrolls sideways at ${width}px`).toBeLessThanOrEqual(
        m.docClient,
      );
      heights.set(width, m.headerHeight);
    }

    // Every width, one height. Reported as a map so a failure names the width
    // that moved rather than just "expected 69, got 82".
    const distinct = new Set(heights.values());
    expect(Object.fromEntries(heights), "header height varies by viewport width").toEqual(
      Object.fromEntries([...heights.keys()].map((w) => [w, [...distinct][0]])),
    );
}

test.describe("Hifth · the chrome fits a phone", () => {
  // The title stays as it always was: a use case names it (docs/use-cases.json).
  test("no horizontal overflow, and a constant header height, from 320 to 430", async ({
    page,
  }) => {
    await fitsAtEveryWidth(page, "ar");
  });

  // This ran in Arabic only until 2026-11-17, when a walk of the store build found
  // the English top bar 82 px tall from 320 to 375 px (69 px wider than that) and
  // spilling 13 to 17 px off the side at 320: the English name line, "Navigation
  // for huffaz", wrapped onto a second line once the bar squeezed it. Now, on a
  // narrow screen in English, the name line goes and so does the mus'haf button
  // (the next test is its way back). Backlog: english-top-bar-320.
  test("the same, with the buttons in English", async ({ page }) => {
    await fitsAtEveryWidth(page, "en");
  });

  // The two settings that change what sits in the top bar: the settings behind
  // one button, and the new layout that moves Go to and the page size onto the
  // bottom bar. Each must fit in English as well as the default does
  // (launch item 41, checked again 2026-11-17).
  for (const [name, saved] of [
    ["the settings behind one button", { [SETTINGS_AT_KEY]: "drawer" }],
    ["the new layout", { [NEW_LAYOUT_KEY]: "bar" }],
    ["both of those", { [SETTINGS_AT_KEY]: "drawer", [NEW_LAYOUT_KEY]: "bar" }],
  ] as const) {
    test(`in English with ${name}`, async ({ page }) => {
      await page.addInitScript((pairs: Record<string, string>) => {
        for (const [k, v] of Object.entries(pairs)) localStorage.setItem(k, v);
      }, saved as Record<string, string>);
      await fitsAtEveryWidth(page, "en");
      // The setting really took: a pass with the default bar proves nothing.
      const header = page.locator("header");
      const drawer = SETTINGS_AT_KEY in saved;
      const onBar = NEW_LAYOUT_KEY in saved;
      await expect(header.getByRole("button", { name: "Reading settings" })).toHaveCount(drawer ? 1 : 0);
      await expect(header.getByRole("button", { name: /^Go to/ })).toHaveCount(onBar ? 0 : 1);
    });
  }

  // Where the mus'haf button steps aside, the picker is still one step away: the
  // info panel, opened from the name, has "Choose the mus'haf".
  test("in English at 320 px, the mus'haf picker opens from the info panel", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/?lang=en#/hafs-kfqc/p7");
    await expect(page.locator("main svg[role='group']").first()).toBeVisible();
    // The bar's own button is out of the way here, not merely squeezed.
    await expect(page.getByRole("button", { name: "Mus'haf", exact: true })).toBeHidden();

    await page.locator("header button[aria-haspopup='dialog']").first().click();
    await page.getByRole("button", { name: "Choose the mus'haf" }).click();
    await expect(page.getByRole("dialog", { name: "Mus'haf" })).toBeVisible();
  });

  test("still fits with the widest page number the mushaf has", async ({ page }) => {
    // Page 604 is the last page of the mus'haf and the widest that field ever
    // gets. This row used to reach it by writing "604" into the span, because
    // the build carried three pages and no navigation could put three digits in
    // the header — which meant it measured a string the app had never rendered,
    // and would have gone on passing if the header stopped showing the page at
    // all. Loop 4b vendored the page, so the number now arrives the way a
    // reader's does: by going there.
    //
    // Named by its label, not `main svg[role='group']` first: the app boots on
    // page 7 and the deep link mounts 604 beside it — under the DOM budget both
    // stay, and only one of them is displayed. `.first()` is DOM order, so it
    // resolves to page 7's hidden host about a third of the time and the row
    // fails saying the page never arrived when it had.
    await page.goto("/#/hafs-kfqc/p604");
    await expect(page.locator("main svg[aria-labelledby='page-label-604']")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.locator("header span.numeric")).toHaveText(pageNumber(604));

    await page.setViewportSize({ width: 320, height: 844 });
    await expect.poll(async () => (await measure(page)).headerClient, { timeout: 5_000 }).toBe(320);

    const m = await measure(page);
    expect(m.headerScroll, "page 604 overflows the header at 320px").toBeLessThanOrEqual(
      m.headerClient,
    );
    expect(m.docScroll, "page 604 makes the document scroll at 320px").toBeLessThanOrEqual(
      m.docClient,
    );
  });
});

/*
 * The top bar keeps clear of iPadOS's own window buttons.
 *
 * From iPadOS 26 an app's window that does not fill the screen carries three
 * buttons (close, minimise, full screen) drawn by iPadOS over its top-left
 * corner. Seen 2026-12-23 in the iPad simulator on 26.5: they sat on the app's
 * name in English and on the mus'haf button in Arabic, in the smallest window
 * (375 by 486), on half the screen (511 wide) and in Slide Over. The page
 * cannot see them by itself (its safe areas say 0 on that side), so the app
 * measures the corner and sets three lengths on the page's root
 * (Bridge.windowButtonsScript in the app). These tests run that very script,
 * read out of the app's source, so the two sides cannot drift apart.
 *
 * The sizes are the ones the simulator gave; 66 by 53 is what Apple's kit
 * reported for the corner at every one of them.
 */
/** The script the app runs to tell the page about the buttons, from the app's own source. */
function windowButtonsScript(): string {
  const swift = readFileSync(
    fileURLToPath(new URL("../../../native/Hifth/Web/Bridge.swift", import.meta.url)),
    "utf8",
  );
  const found = /static let windowButtonsScript = """\n([\s\S]*?)\n\s*"""/.exec(swift);
  if (!found) throw new Error("Bridge.swift no longer holds windowButtonsScript");
  return found[1]!;
}

/** Hand the page the room the buttons take, exactly as the app does. */
async function tellThePage(page: Page, left: number, right: number) {
  await page.evaluate(
    ([script, l, r]) => {
      new Function("left", "right", script as string)(l, r);
    },
    [windowButtonsScript(), left, right] as const,
  );
}

test.describe("Hifth · the top bar and iPadOS's window buttons", () => {
  // An iPadOS 26 window can be any width from 375 points up, so every width is
  // tried, not the three the simulator's menu offers. The first version of
  // these tests pinned 375 and 511 and passed while the bar grew a line at 426
  // to 437 (Arabic) and 522 to 536 (English), just past each rule's end. And
  // the buttons are tried on the right as well: the app sends that when the
  // iPad itself reads right to left.
  for (const lang of ["ar", "en"] as const) {
    for (const side of ["left", "right"] as const) {
      test(`nothing in the bar sits under the buttons at any width, in ${lang}, buttons on the ${side}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 375, height: 800 });
        await page.goto(`/?lang=${lang}#/hafs-kfqc/p604`);
        await expect(page.locator("main svg[aria-labelledby='page-label-604']")).toBeVisible({
          timeout: 20_000,
        });
        const before = await measure(page);
        const edges = () =>
          page.evaluate(() => {
            const boxes = [...document.querySelectorAll("header button, header a, header input, header select")]
              .map((el) => el.getBoundingClientRect())
              .filter((box) => box.width > 0 && box.height > 0);
            return {
              controls: boxes.length,
              left: Math.round(Math.min(...boxes.map((box) => box.left))),
              right: Math.round(Math.max(...boxes.map((box) => box.right))),
            };
          });
        // Before the app speaks, the bar's end control starts inside the buttons' 66 points.
        const bare = await edges();
        expect(side === "left" ? bare.left : 375 - bare.right, "the bar already keeps clear").toBeLessThan(66);

        await tellThePage(page, side === "left" ? 66 : 0, side === "right" ? 66 : 0);
        const wrong: string[] = [];
        // Every point to 640, where a 13-inch iPad's half screen and the wide
        // rules are well behind; then every fifth to 760.
        for (let width = 375; width <= 760; width += width < 640 ? 1 : 5) {
          await page.setViewportSize({ width, height: 800 });
          await page.waitForFunction((w) => document.querySelector("header")!.clientWidth === w, width);
          const m = await measure(page);
          const at = await edges();
          const clear = side === "left" ? at.left >= 66 : at.right <= width - 66;
          if (at.controls === 0) wrong.push(`${width}: no controls found`);
          if (!clear) wrong.push(`${width}: a control under the buttons`);
          if (m.headerScroll > m.headerClient) wrong.push(`${width}: the bar spills ${m.headerScroll - m.headerClient}`);
          if (m.docScroll > m.docClient) wrong.push(`${width}: the page scrolls sideways`);
          if (m.headerHeight !== before.headerHeight) wrong.push(`${width}: the bar is ${m.headerHeight} tall`);
        }
        expect(wrong, "widths where the windowed bar is wrong").toEqual([]);
      });
    }
  }

  // The smallest window iPadOS allows is 375 by 486: shorter than any phone
  // held upright. The page keeps a size a reader can read, so its lower lines
  // start under the bottom bars (seen in the simulator, 2026-12-23), and the
  // reader drags it up, as on a phone on its side. A guard: it passed when
  // written. Touch is sent through Chrome's own tools, so it runs there only.
  test("in the smallest window a finger drags the page up to its last line", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "touch is sent through Chrome's tools");
    await page.setViewportSize({ width: 375, height: 486 });
    await page.goto("/?lang=en#/hafs-kfqc/p7");
    await expect(page.locator("main svg[aria-labelledby='page-label-7']")).toBeVisible({ timeout: 20_000 });
    const foot = () =>
      page.evaluate(() => {
        const leaf = document.querySelector("main svg[aria-labelledby='page-label-7']")!.getBoundingClientRect();
        const room = document.querySelector("main")!.getBoundingClientRect();
        return Math.round(leaf.bottom - room.bottom);
      });
    await expect.poll(foot, { timeout: 5_000 }).toBeGreaterThan(50);

    const chrome = await page.context().newCDPSession(page);
    for (let pass = 0; pass < 2; pass++) {
      await chrome.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 190, y: 320 }] });
      for (let y = 310; y >= 110; y -= 10) {
        await chrome.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 190, y }] });
        await page.waitForTimeout(16);
      }
      await chrome.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(400);
    }
    // The page's foot is inside the room the bars leave, and the place did not change.
    await expect.poll(foot, { timeout: 5_000 }).toBeLessThanOrEqual(2);
    expect(page.url()).toContain("#/hafs-kfqc/p7");
  });

  // Settings as a page of their own (the row of page icons, off unless
  // chosen) cover the top bar, so the bar's room for the buttons did not help
  // them: in the iPad simulator on 2026-12-23 the buttons sat on the page's
  // heading, in the smallest window. Every width again, both sides.
  for (const lang of ["ar", "en"] as const) {
    for (const side of ["left", "right"] as const) {
      test(`settings as a page keep their heading clear of the buttons at any width, in ${lang}, buttons on the ${side}`, async ({
        page,
      }) => {
        await page.addInitScript((key) => localStorage.setItem(key, "row"), APP_PAGES_KEY);
        await page.setViewportSize({ width: 375, height: 800 });
        await page.goto(`/?lang=${lang}#/hafs-kfqc/p604`);
        await expect(page.locator("main svg[aria-labelledby='page-label-604']")).toBeVisible({
          timeout: 20_000,
        });
        await page.locator("nav [data-app-page='settings']").click();
        const heading = page.locator("[data-as='page'] > header");
        await expect(heading.locator("h2")).toBeVisible();
        // What a reader sees in the heading's row: the mark and the words, not the row's empty end.
        const edges = () =>
          heading.evaluate((row) => {
            const boxes = [...row.children].flatMap((child) => {
              const range = document.createRange();
              range.selectNodeContents(child);
              return [...range.getClientRects()].filter((box) => box.width > 0 && box.height > 0);
            });
            const column = row.parentElement!.querySelector("section, [role='region']")?.getBoundingClientRect();
            return {
              found: boxes.length,
              left: Math.round(Math.min(...boxes.map((box) => box.left))),
              right: Math.round(Math.max(...boxes.map((box) => box.right))),
              top: Math.round(Math.min(...boxes.map((box) => box.top))),
              below: column ? Math.round(column.top) : -1,
              sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            };
          });
        // Before the app speaks, the heading starts inside the buttons' corner (66 wide, 53 tall).
        const bare = await edges();
        expect(bare.found, "the heading's parts").toBeGreaterThan(0);
        expect(bare.top, "the heading is level with the buttons").toBeLessThan(53);
        // The heading starts on the left in English and on the right in Arabic.
        // When the buttons are on its side it starts under them; on the other
        // side only the row's empty end is there, and that case is a guard.
        const headingOnTheButtonsSide = (lang === "en") === (side === "left");
        if (headingOnTheButtonsSide) {
          expect(side === "left" ? bare.left : 375 - bare.right, "the heading already keeps clear").toBeLessThan(66);
        }

        await tellThePage(page, side === "left" ? 66 : 0, side === "right" ? 66 : 0);
        const wrong: string[] = [];
        for (let width = 375; width <= 760; width += width < 640 ? 1 : 5) {
          await page.setViewportSize({ width, height: 800 });
          await page.waitForFunction((w) => document.documentElement.clientWidth === w, width);
          const at = await edges();
          const clear = side === "left" ? at.left >= 66 : at.right <= width - 66;
          if (at.found === 0) wrong.push(`${width}: no heading found`);
          if (!clear) wrong.push(`${width}: the heading is under the buttons`);
          if (at.below !== -1 && at.below < 53) wrong.push(`${width}: the first setting starts at ${at.below}, level with the buttons`);
          if (at.sideways > 0) wrong.push(`${width}: the page scrolls sideways`);
        }
        expect(wrong, "widths where the windowed settings page is wrong").toEqual([]);
      });
    }
  }

  test("with no window buttons the bar is where it always was", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 844 });
    await page.goto("/?lang=en#/hafs-kfqc/p604");
    await expect(page.locator("main svg[aria-labelledby='page-label-604']")).toBeVisible({ timeout: 20_000 });
    const left = () =>
      page.evaluate(() => Math.round(document.querySelector("header button")!.getBoundingClientRect().left));
    const bare = await left();
    // The app sends zeros to a window that fills the screen.
    await tellThePage(page, 0, 0);
    expect(await left()).toBe(bare);
  });
});
