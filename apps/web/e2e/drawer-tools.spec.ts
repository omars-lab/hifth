import { test, expect, type Browser, type Locator, type Page } from "@playwright/test";
import { DRAWER_TOOLS_KEY } from "../src/drawer-tools";
import { ROOTS, ROOTS_OFF } from "./roots-in-build";

/*
 * A verse's tool opening inside its drawer, not as another card (decision
 * selection-drawer, open question ③). The owner asked for it five times on the
 * drawer's page; it is built as a setting, the separate card still the default,
 * so these tests turn the setting on first.
 *
 * Same roots is the first tool moved. Pitch step 6 opens the roots list from a
 * link and expects the card: if the default here ever flips, that step changes
 * with it.
 *
 * Written before the build (2026-11-09) and watched failing: Same roots opened
 * its own card and the drawer stepped aside.
 */

test.use({ locale: "en-US" });

/*
 * The tool these tests open inside the drawer. Same roots when the build has
 * it; Share otherwise, since the roots panel is off unless the build is made
 * with VITE_ROOTS=1 (src/roots-in-build.ts). What is checked about the drawer
 * (it holds the tool, the verse stays clear of it, the tool keeps still) is the
 * same either way; only the roots list's own parts are checked for roots alone.
 */
const TOOL = ROOTS
  ? { name: "Same roots", button: /^Same roots · /, label: "Same roots", region: /^Roots · / }
  : { name: "Share", button: /^Share this ayah as a link$/, label: "Share this ayah as a link", region: /^Share this ayah as a link$/ };

type Box = { x: number; y: number; width: number; height: number };

const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The lit verse's lines, as boxes in window pixels. */
async function litLines(page: Page): Promise<Box[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll<SVGGraphicsElement>("#hifth-overlay .hl-sel")]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0)
      .map((r) => ({ x: r.x, y: r.y, width: r.width, height: r.height })),
  );
}

/** Wait until something stops moving: two identical boxes in a row. */
async function settle(target: Locator): Promise<void> {
  let last = "";
  await expect
    .poll(
      async () => {
        const now = JSON.stringify(await target.boundingBox());
        const stable = now === last;
        last = now;
        return stable;
      },
      { intervals: [100, 100, 100, 150, 200, 300], timeout: 10_000 },
    )
    .toBe(true);
}

const drawer = (page: Page): Locator => page.getByRole("region", { name: /^Tools for / });

for (const size of [
  { name: "a laptop", width: 1440, height: 900 },
  { name: "an iPad on its side", width: 1180, height: 820 },
]) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } });

    test("with the setting on, a tool opens inside the drawer, not as its own card, and the verse stays in sight", async ({ page }) => {
      await opensInTheDrawer(page, "2:45");
    });

    // The page lifts the verse above the drawer, even the last verse on its
    // page (2026-11-13).
    test(`the last verse on its page stays in sight too, with ${TOOL.name} open in the drawer`, async ({ page }) => {
      await opensInTheDrawer(page, "2:48");
    });

    // A verse nine lines long is too tall for the room a full-height list
    // leaves, however high the page lifts it: the list is cut to the verse's
    // height, measured once as it opens (2026-11-13).
    test(`a long verse stays in sight too: the ${TOOL.name} section is cut to leave it room`, async ({ page }) => {
      await opensInTheDrawer(page, "2:102");
    });
  });
}

/** Opens `verse`'s drawer, then the tool inside it; the verse must stay clear of the drawer. */
async function opensInTheDrawer(page: Page, verse: string): Promise<void> {
  await page.addInitScript((key) => localStorage.setItem(key, "drawer"), DRAWER_TOOLS_KEY);
  await page.goto(`/#/hafs-kfqc/${verse}`);
  await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
  await drawer(page).getByRole("button", { name: TOOL.button }).click();

  // The list is a part of the drawer, and no card opened beside it.
  const list = drawer(page).getByRole("region", { name: TOOL.region });
  await expect(list).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // The nearest root opens by itself, its verses ready to go to.
  if (ROOTS) await expect(list.getByRole("button", { name: /^Hop to / }).first()).toBeVisible({ timeout: 10_000 });

  // The drawer grew, and no line of the lit verse is under it.
  await settle(drawer(page));
  await expect.poll(async () => (await litLines(page)).length, { message: "a verse is lit" }).toBeGreaterThan(0);
  // The page slides to keep the verse clear; it may still be moving once the drawer has settled.
  await expect
    .poll(
      async () => {
        const box = (await drawer(page).boundingBox())!;
        return (await litLines(page)).filter((line) => overlaps(line, box)).length;
      },
      { message: "lines of the verse under the drawer" },
    )
    .toBe(0);

  // Pressing the tool again folds it away and leaves the drawer.
  await drawer(page).getByRole("button", { name: TOOL.button }).click();
  await expect(list).toBeHidden();
  await expect(drawer(page)).toBeVisible();
}

test.describe("the tools in the drawer keep still once they have risen", () => {
  // Found 2026-11-13, behind a test that failed now and then. At the
  // iPad-on-its-side size the row of tools came to rest, then jumped up twice:
  // once when the look-alikes list arrived a moment after the drawer and the
  // drawer grew to hold it (336 px), and once 400 ms in, when the drawer
  // measured again after the page had lifted the verse out of its way and let
  // its list grow (about 160 px). A press already on its way to Same roots
  // landed on the list's heading instead, so the roots never opened.
  test.use({ viewport: { width: 1180, height: 820 } });

  async function watched(browser: Browser, hold: Promise<void> | null, holdPicture: Promise<void> | null): Promise<Page> {
    // Own the context: the service worker answers fetches itself, where
    // `page.route` cannot slow them. The drawer slides up as it does for most
    // readers; a reader who asks for less motion has no slide, which is the
    // easier case.
    const context = await browser.newContext({
      serviceWorkers: "block",
      locale: "en-US",
      viewport: { width: 1180, height: 820 },
    });
    const page = await context.newPage();
    if (hold) {
      await page.route("**/assets/adj/*/2.json", async (route) => {
        await hold;
        await route.continue().catch(() => undefined);
      });
    }
    if (holdPicture) {
      // A look-alike's picture of the shared words is cut from its own page,
      // and needs that page's word list: held back, the picture comes late.
      // The two pages open on screen (7 and 8) are let through.
      await page.route("**/assets/words/*/*.json", async (route) => {
        const sheet = Number(/\/(\d+)\.json$/.exec(route.request().url())?.[1]);
        if (sheet < 6 || sheet > 9) await holdPicture;
        await route.continue().catch(() => undefined);
      });
    }
    await page.addInitScript(([key, label]) => {
      localStorage.setItem(key!, "drawer");
      // Where Same roots stands, every frame it moves: a check from the test
      // itself polls too slowly to see a jump between two of its looks. Each
      // look also notes whether the drawer is still sliding up, and how long
      // since the frame before: a busy moment mid-slide can skip 150 ms of
      // frames, and a point on the way up then looks like a resting place.
      const seen: { t: number; y: number; gap: number; sliding: boolean }[] = [];
      (window as unknown as { __rootsAt: typeof seen }).__rootsAt = seen;
      let last = performance.now();
      const look = () => {
        const now = performance.now();
        const b = document.querySelector(`[data-verse-drawer] button[aria-label^="${label}"]`);
        if (b) {
          const y = Math.round(b.getBoundingClientRect().y);
          const d = b.closest("[data-verse-drawer]");
          const sliding = !!d?.getAnimations().some((a) => a.playState === "running");
          if (seen.at(-1)?.y !== y || seen.at(-1)?.sliding !== sliding) seen.push({ t: now, y, gap: Math.round(now - last), sliding });
        }
        last = now;
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    }, [DRAWER_TOOLS_KEY, TOOL.label]);
    return page;
  }

  const later = (): Promise<void> => new Promise<void>((r) => setTimeout(r, 1200));
  const none = (): Promise<void> | null => null;
  for (const when of [
    { name: "with the look-alikes on time", hold: none, picture: none },
    // Long enough for the drawer to finish rising before the list lands, and
    // shorter than the app's own wait for the list.
    { name: "with the look-alikes held back", hold: later, picture: none },
    // Found 2026-11-13, after the fix above: the look-alike's picture of the
    // shared words came up to 340 ms after the drawer had risen, and the row
    // it sits in grew by 28 px, moving the tools up under a press.
    { name: "with the shared words' picture held back", hold: none, picture: later },
  ]) {
    test(`${when.name}, ${TOOL.name} does not move after it first comes to rest, and a press there opens it`, async ({ browser }) => {
      const page = await watched(browser, when.hold(), when.picture());
      await page.goto("/#/hafs-kfqc/2:45");
      await expect(drawer(page).getByRole("region", { name: /^Look-alikes/ })).toBeVisible({ timeout: 20_000 });
      // Past every late measure the app makes, and past the held picture.
      await page.waitForTimeout(1500);
      await expect(drawer(page).locator("[data-shared-words] svg").first()).toBeVisible();
      const seen = await page.evaluate(
        () => (window as unknown as { __rootsAt: { t: number; y: number; gap: number; sliding: boolean }[] }).__rootsAt,
      );
      // Every look as [ms, where, ms since the frame before, S if sliding], for a failure to show.
      const record = JSON.stringify(seen.map((at) => [Math.round(at.t), at.y, at.gap, at.sliding ? "S" : "-"]));
      // At rest: the first look once the drawer has stopped sliding up.
      const rest = seen.findIndex((at) => !at.sliding);
      expect(rest, `the drawer stopped sliding ${record}`).toBeGreaterThanOrEqual(0);
      const restY = seen[rest]!.y;
      expect(seen.slice(rest).map((at) => at.y), `where ${TOOL.name} stood after it first came to rest ${record}`).toEqual([restY]);
      const box = (await drawer(page).getByRole("button", { name: TOOL.button }).boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, restY + box.height / 2);
      await expect(drawer(page).getByRole("region", { name: TOOL.region })).toBeVisible();
      await page.context().close();
    });
  }

  test("a look-alikes list that never comes back still lets the drawer rise", async ({ browser }) => {
    const page = await watched(browser, new Promise(() => undefined), null);
    await page.goto("/#/hafs-kfqc/2:45");
    await expect(drawer(page).getByRole("button", { name: TOOL.button })).toBeVisible({ timeout: 20_000 });
    await page.context().close();
  });
});

test("with the setting on, Escape folds the roots list away first, and a second Escape puts the drawer away", async ({ page }) => {
  // Off, "Listen inside the drawer" below holds the same for the play options.
  test.skip(!ROOTS, ROOTS_OFF);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((key) => localStorage.setItem(key, "drawer"), DRAWER_TOOLS_KEY);
  await page.goto("/#/hafs-kfqc/2:45");
  await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
  await drawer(page).getByRole("button", { name: /^Same roots · / }).click();
  const list = drawer(page).getByRole("region", { name: /^Roots · / });
  await expect(list).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await expect(drawer(page)).toBeVisible();
  // Folding the roots brings back the verse's look-alikes; Escape folds them next.
  await expect(drawer(page).getByRole("region", { name: /^Look-alikes · / })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer(page).getByRole("region", { name: /^Look-alikes · / })).toHaveCount(0);
  await expect(drawer(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toBeHidden();
});

test("the setting is in the info panel, the separate card chosen until the reader picks", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/hafs-kfqc/2:45");
  await page.getByRole("button", { name: /About Hifth/ }).click();
  const group = page.getByRole("dialog", { name: /About Hifth/ }).getByRole("radiogroup", { name: "Where a verse's tools open" });
  await expect(group).toBeVisible();
  await expect(group.getByRole("radio", { name: "In a card of their own" })).toHaveAttribute("aria-checked", "true");
  await group.getByRole("radio", { name: "Inside the verse's drawer" }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key), DRAWER_TOOLS_KEY)).toBe("drawer");
});

/*
 * Share is the second tool moved (2026-11-09). With the setting on, its two
 * links open as a section of the drawer, as Same roots does, and only one tool
 * is open inside the drawer at a time.
 *
 * Written before the build and watched failing: Share opened its own card.
 */
test.describe("Share inside the drawer", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("with the setting on, Share opens its links inside the drawer, not as its own card", async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, "drawer"), DRAWER_TOOLS_KEY);
    await page.goto("/#/hafs-kfqc/2:45");
    await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
    const share = drawer(page).getByRole("button", { name: "Share this ayah as a link" });
    await share.click();

    const links = drawer(page).getByRole("region", { name: "Share this ayah as a link" });
    await expect(links).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(links.getByRole("button", { name: "Share the website link" })).toBeVisible();
    await expect(links.getByRole("button", { name: "Copy the app link" })).toBeVisible();
    await expect(share).toHaveAttribute("aria-expanded", "true");

    // No line of the lit verse is under the grown drawer.
    await settle(drawer(page));
    const box = (await drawer(page).boundingBox())!;
    expect((await litLines(page)).filter((line) => overlaps(line, box)), "lines of the verse under the drawer").toEqual([]);


    // Share again folds the links away and leaves the drawer.
    await share.click();
    await expect(links).toBeHidden();
    await expect(drawer(page)).toBeVisible();
  });

  test("only one tool is open inside the drawer: Share folds the roots list, and Escape folds Share before the drawer", async ({ page }) => {
    // Off, "one tool at a time" under Listen below holds the same with the play options.
    test.skip(!ROOTS, ROOTS_OFF);
    await page.addInitScript((key) => localStorage.setItem(key, "drawer"), DRAWER_TOOLS_KEY);
    await page.goto("/#/hafs-kfqc/2:45");
    await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
    await drawer(page).getByRole("button", { name: /^Same roots · / }).click();
    const roots = drawer(page).getByRole("region", { name: /^Roots · / });
    await expect(roots).toBeVisible();

    await drawer(page).getByRole("button", { name: "Share this ayah as a link" }).click();
    const links = drawer(page).getByRole("region", { name: "Share this ayah as a link" });
    await expect(links).toBeVisible();
    await expect(roots).toBeHidden();

    await page.keyboard.press("Escape");
    await expect(links).toBeHidden();
    await expect(drawer(page)).toBeVisible();
    // The look-alikes come back in its place, and fold on the next Escape.
    await expect(drawer(page).getByRole("region", { name: /^Look-alikes · / })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer(page).getByRole("region", { name: /^Look-alikes · / })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(drawer(page)).toBeHidden();
  });

  test("with the setting off, Share still opens its own card", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:45");
    await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
    await drawer(page).getByRole("button", { name: "Share this ayah as a link" }).click();
    await expect(page.getByRole("dialog", { name: "Share this ayah as a link" })).toBeVisible();
  });
});

/*
 * Inside the drawer a tool's panel is cut to the room left under the lit
 * verse, never shorter than a floor of 10rem (VerseDrawer's fit). A verse low
 * on the page gets only that floor. The preview card and the tall tiles of the
 * share menu (share-look.ts) were taller than it, so on such a verse the links
 * sat below the cut until you scrolled (seen 2026-11-12 on 2:48). Every look
 * now fits inside the floor, so both links are in sight wherever the verse is.
 *
 * Watched failing before the fix: preview 263px and tiles 200px, floor 160px.
 */
test.describe("Share inside the drawer on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const look of ["plain", "preview", "tiles"]) {
    test(`fits inside the shortest the drawer's panel can be (${look})`, async ({ page }) => {
      await page.addInitScript(
        ([key, l]) => {
          localStorage.setItem(key!, "drawer");
          localStorage.setItem("hifth.share.look.v1", l!);
        },
        [DRAWER_TOOLS_KEY, look],
      );
      await page.goto("/#/hafs-kfqc/2:48");
      await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
      await drawer(page).getByRole("button", { name: "Share this ayah as a link" }).click();
      const links = drawer(page).getByRole("region", { name: "Share this ayah as a link" });
      await expect(links.getByRole("button", { name: "Copy the app link" })).toBeVisible();
      await expect(links.getByRole("button", { name: "Share the website link" })).toBeVisible();

      const [height, floor] = await links.evaluate((region) => {
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const most = Math.min(innerHeight * 0.4, 22 * rem);
        return [region.getBoundingClientRect().height, Math.min(most, 10 * rem)];
      });
      expect(height, `the share section's height, against the floor of ${floor}px`).toBeLessThanOrEqual(floor);
    });
  }
});

/*
 * Listen, the third tool moved (owner, 2026-11-07: "clicking play should
 * expand drawer as well with additional play options"). With the setting on, a
 * press plays the verse and opens its play options under the drawer's buttons:
 * play on to a verse, repeat, speed.
 *
 * Written before the build and watched failing: Listen only played.
 */
test.describe("Listen inside the drawer", () => {
  test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });

  test.beforeEach(async ({ page }) => {
    // No recitation over the network: an empty file is enough to press Play.
    await page.route("https://verses.quran.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "audio/mpeg", body: "" }),
    );
  });

  test("with the setting on, Listen opens its play options inside the drawer, and the choice is kept", async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, "drawer"), DRAWER_TOOLS_KEY);
    await page.goto("/#/hafs-kfqc/2:45");
    await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
    const listen = drawer(page).getByRole("button", { name: /^Listen to .*2:45/ });
    await listen.click();

    const options = drawer(page).getByRole("region", { name: /^Play options/ });
    await expect(options).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(options.getByRole("button", { name: /^Play to a verse you pick/ })).toBeVisible();
    const repeat = options.getByRole("radiogroup", { name: "Repeat each verse" });
    const speed = options.getByRole("radiogroup", { name: "Speed" });
    await expect(repeat.getByRole("radio", { name: "Once" })).toBeChecked();
    await expect(speed.getByRole("radio", { name: "As recited" })).toBeChecked();

    await repeat.getByRole("radio", { name: "3 times" }).check();
    await speed.getByRole("radio", { name: "Slower" }).check();

    // No line of the lit verse is under the grown drawer.
    await settle(drawer(page));
    const box = (await drawer(page).boundingBox())!;
    expect((await litLines(page)).filter((line) => overlaps(line, box)), "lines of the verse under the drawer").toEqual([]);

    // Kept on this device: after a reload the same choice is ticked.
    await page.reload();
    await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
    await drawer(page).getByRole("button", { name: /^Listen to .*2:45/ }).click();
    const again = drawer(page).getByRole("region", { name: /^Play options/ });
    await expect(again.getByRole("radio", { name: "3 times" })).toBeChecked();
    await expect(again.getByRole("radio", { name: "Slower" })).toBeChecked();
  });

  test("one tool at a time: Share folds the play options, and Escape folds them before the drawer", async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, "drawer"), DRAWER_TOOLS_KEY);
    await page.goto("/#/hafs-kfqc/2:45");
    await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
    await drawer(page).getByRole("button", { name: /^Listen to .*2:45/ }).click();
    const options = drawer(page).getByRole("region", { name: /^Play options/ });
    await expect(options).toBeVisible();

    await drawer(page).getByRole("button", { name: "Share this ayah as a link" }).click();
    await expect(options).toBeHidden();
    await expect(drawer(page).getByRole("region", { name: "Share this ayah as a link" })).toBeVisible();

    await drawer(page).getByRole("button", { name: /(Listen to|Pause) .*2:45/ }).click();
    await expect(options).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(options).toBeHidden();
    await expect(drawer(page)).toBeVisible();
    // The look-alikes come back in its place, and fold on the next Escape.
    await expect(drawer(page).getByRole("region", { name: /^Look-alikes · / })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer(page).getByRole("region", { name: /^Look-alikes · / })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(drawer(page)).toBeHidden();
  });

  test("with the setting off, Listen only plays", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:45");
    await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
    await drawer(page).getByRole("button", { name: /^Listen to .*2:45/ }).click();
    await expect(page.getByRole("region", { name: /^Play options/ })).toHaveCount(0);
  });
});

/*
 * The second shape the decision names (selection-drawer ③): each tool opened
 * inside the drawer stays open as a tab along the top of its section, so going
 * back to one is a tap on its tab and finds it as it was left. A third choice
 * of the same setting, "As tabs in the verse's drawer".
 *
 * Written before the build (2026-11-14) and watched failing: no tabs, and Share
 * folded the roots list.
 */
test.describe("the verse's tools as tabs in its drawer", () => {
  test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });

  test.beforeEach(async ({ page }) => {
    await page.route("https://verses.quran.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "audio/mpeg", body: "" }),
    );
    await page.addInitScript((key) => localStorage.setItem(key, "tabs"), DRAWER_TOOLS_KEY);
    await page.goto("/#/hafs-kfqc/2:45");
    await expect(drawer(page)).toBeVisible({ timeout: 20_000 });
  });

  const tabs = (page: Page): Locator => drawer(page).getByRole("tablist", { name: "Tools open in this drawer" });
  const rootsButton = (page: Page): Locator => drawer(page).getByRole("button", { name: /^Same roots · / });
  const listenButton = (page: Page): Locator => drawer(page).getByRole("button", { name: /^(Listen to|Pause) .*2:45/ });
  // The tool that is not Share. Same roots when the build has it; Listen
  // otherwise (src/roots-in-build.ts). Listen's own button only ever opens its
  // tab (a press also plays), so the test of a button closing its own tab uses
  // Share as the tool and Listen as the other one.
  const other = ROOTS
    ? { button: rootsButton, tab: "Same roots" }
    : { button: listenButton, tab: "Listen" };
  const shareButton = (page: Page): Locator => drawer(page).getByRole("button", { name: "Share this ayah as a link" });

  test("each tool opened stays as a tab, and its tab brings it back as it was left", async ({ page }) => {
    // The look-alikes are open from the start, as with the drawer choice.
    await expect(tabs(page).getByRole("tab", { name: "Look-alikes" })).toBeVisible();
    await other.button(page).click();
    const otherTab = tabs(page).getByRole("tab", { name: other.tab });
    await expect(otherTab).toHaveAttribute("aria-selected", "true");
    const panel = drawer(page).getByRole("tabpanel", { name: other.tab });
    if (ROOTS) await expect(panel.getByRole("button", { name: /^Hop to / }).first()).toBeVisible({ timeout: 10_000 });
    else await expect(panel).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Scrolled down the roots list, then over to Share and back. The play
    // options are too short to scroll, so with Listen only the coming back is checked.
    let scrolled = 0;
    if (ROOTS) {
      scrolled = await panel.evaluate((el) => {
        el.scrollTop = 80;
        return el.scrollTop;
      });
      expect(scrolled, "the roots list is long enough to scroll").toBeGreaterThan(40);
    }
    await shareButton(page).click();
    await expect(tabs(page).getByRole("tab", { name: "Share" })).toHaveAttribute("aria-selected", "true");
    await expect(drawer(page).getByRole("region", { name: "Share this ayah as a link" })).toBeVisible();
    await expect(panel).toBeHidden();
    await expect(tabs(page).getByRole("tab")).toHaveText(ROOTS ? ["Look-alikes", "Same roots", "Share"] : ["Look-alikes", "Listen", "Share"]);

    await otherTab.click();
    await expect(panel).toBeVisible();
    if (ROOTS) expect(await panel.evaluate((el) => el.scrollTop), "the roots list where it was left").toBe(scrolled);

    // No line of the lit verse is under the grown drawer.
    await settle(drawer(page));
    await expect
      .poll(async () => {
        const box = (await drawer(page).boundingBox())!;
        return (await litLines(page)).filter((line) => overlaps(line, box)).length;
      }, { message: "lines of the verse under the drawer" })
      .toBe(0);
  });

  test("a tool's button brings its tab forward, and pressed on the tab in front closes it", async ({ page }) => {
    // With roots: Same roots is the tool, Share the other. Without: Share is the
    // tool, Listen the other (Listen's button never closes its own tab).
    const tool = ROOTS ? { button: rootsButton, tab: "Same roots" } : { button: shareButton, tab: "Share" };
    const second = ROOTS ? { button: shareButton, tab: "Share" } : { button: listenButton, tab: "Listen" };
    await tool.button(page).click();
    await second.button(page).click();
    // The tool is open behind the other: its button brings it forward, not shut.
    await tool.button(page).click();
    await expect(tabs(page).getByRole("tab", { name: tool.tab })).toHaveAttribute("aria-selected", "true");
    await expect(tool.button(page)).toHaveAttribute("aria-expanded", "true");
    // In front, it closes, and the last tab still open comes forward.
    await tool.button(page).click();
    await expect(tabs(page).getByRole("tab", { name: tool.tab })).toHaveCount(0);
    await expect(tabs(page).getByRole("tab", { name: second.tab })).toHaveAttribute("aria-selected", "true");
  });

  test("a tab's × closes that tool alone, and Escape closes the tab in front, one at a time, then the drawer", async ({ page }) => {
    await drawer(page).getByRole("button", { name: /^Listen to .*2:45/ }).click();
    await expect(drawer(page).getByRole("region", { name: /^Play options/ })).toBeVisible();
    if (ROOTS) await rootsButton(page).click();
    await shareButton(page).click();
    // With roots, Same roots' × closes it alone; without, Listen's.
    await tabs(page).getByRole("button", { name: ROOTS ? "Close Same roots" : "Close Listen" }).click();
    const left = ROOTS ? ["Look-alikes", "Listen", "Share"] : ["Look-alikes", "Share"];
    await expect(tabs(page).getByRole("tab")).toHaveText(left);
    await expect(tabs(page).getByRole("tab", { name: "Share" })).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("Escape");
    await expect(tabs(page).getByRole("tab")).toHaveText(left.slice(0, -1));
    for (let i = 1; i < left.length - 1; i++) await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(tabs(page)).toHaveCount(0);
    await expect(drawer(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer(page)).toBeHidden();
  });

  test("lighting another verse closes the tools opened for the last", async ({ page }) => {
    await other.button(page).click();
    await shareButton(page).click();
    await page.evaluate(() => { location.hash = "#/hafs-kfqc/2:46"; });
    await expect(drawer(page)).toHaveAccessibleName(/2:46/);
    await expect(tabs(page).getByRole("tab", { name: other.tab })).toHaveCount(0);
    await expect(tabs(page).getByRole("tab", { name: "Share" })).toHaveCount(0);
  });

  test("it is the third choice in the info panel", async ({ page }) => {
    await page.getByRole("button", { name: /About Hifth/ }).click();
    const group = page.getByRole("dialog", { name: /About Hifth/ }).getByRole("radiogroup", { name: "Where a verse's tools open" });
    await expect(group.getByRole("radio")).toHaveText(["In a card of their own", "Inside the verse's drawer", "As tabs in the verse's drawer"]);
    await expect(group.getByRole("radio", { name: "As tabs in the verse's drawer" })).toHaveAttribute("aria-checked", "true");
  });
});
