import { readFileSync } from "node:fs";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { ROOTS, ROOTS_OFF } from "./roots-in-build";

// A link can open a panel on arrival (`?open=`), so a test, a checks-guide
// step or a teacher can land in the revision record or the go-to sheet without
// clicking their way there. Owner, 2026-09-28: "there should be anchors and url
// params to enter app in certain mode, on certain page … our tests should use
// this too". The names are the ones in docs/query-params.md.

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

const PANELS: Record<string, (page: Page) => Locator> = {
  jump: (p) => p.getByRole("dialog", { name: "اذهب إلى" }),
  about: (p) => p.getByRole("dialog", { name: "عن حِفظ" }),
  record: (p) => p.getByRole("dialog", { name: "ما فتحتَه من المصحف" }),
  key: (p) => p.getByRole("dialog", { name: "مفتاح ألوان التجويد" }),
  editions: (p) => p.getByRole("dialog", { name: "المصحف" }),
  tips: (p) => p.getByRole("region", { name: "كيف تتنقّل" }),
};

test.describe("Hifth · a link that opens a panel", () => {
  for (const [name, panel] of Object.entries(PANELS)) {
    test(`?open=${name} opens it on arrival, on the page the link names`, async ({ page }) => {
      await page.goto(`/#/hafs-kfqc/p19?open=${name}`);
      await expect(panel(page)).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('svg[aria-labelledby="page-label-19"]:visible')).toBeVisible();
    });
  }

  test("?open=shelf opens the record at juz scope, where the offline shelf is", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p1?open=shelf");
    const sheet = PANELS.record!(page);
    await expect(sheet).toBeVisible({ timeout: 20_000 });
    await expect(sheet.getByRole("radio", { name: "جزء" })).toBeChecked();
  });

  // The verse's own sheets wait for the verse: its look-alikes and roots load
  // after it is selected, and selecting a verse closes whatever roots sheet was
  // up. The screen-reader check in the guide opens its look-alike list this way.
  test("?open=lookalikes opens the verse's look-alike list once it has loaded", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:48?open=lookalikes");
    await expect(page.getByRole("dialog", { name: /^متشابهات/ })).toBeVisible({ timeout: 20_000 });
    await expect(page).toHaveURL(/#\/hafs-kfqc\/2:48$/);
  });

  // Nothing was pressed, so nothing wears a focus ring: not the close button
  // (walking a phone held sideways, 2026-10-09), and not the list itself.
  test("?open=lookalikes draws no focus ring", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:48?open=lookalikes");
    const list = page.getByRole("dialog", { name: /^متشابهات/ });
    await expect(list).toBeVisible({ timeout: 20_000 });
    await expect(list).toBeFocused();
    await expect(list).toHaveCSS("outline-style", "none");
  });

  // The look-alike list rose over the foot of the page and the verse it is
  // about stayed under it, on an iPad held upright and on a phone; a note on
  // the same screen slid its verse up clear (walking the iPad app, 2026-10-08).
  for (const [held, size] of [
    ["an iPad held upright", { width: 1024, height: 1366 }],
    ["a phone", { width: 390, height: 844 }],
  ] as const) {
    test(`?open=lookalikes on ${held} leaves the verse above the list`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/#/hafs-kfqc/2:48?open=lookalikes");
      const list = page.getByRole("dialog", { name: /^متشابهات/ });
      await expect(list).toBeVisible({ timeout: 20_000 });
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const lines = page.locator("#hifth-overlay .hl-sel");
      await settle(lines.first());
      const top = (await list.boundingBox())!.y;
      const bottoms = await lines.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().bottom));
      expect(bottoms.length).toBeGreaterThan(0);
      for (const bottom of bottoms) expect(bottom, "a line of the verse is under the list").toBeLessThanOrEqual(top);
    });
  }

  // The same for every panel a link opens: the roots list's close button wore
  // a ring when its link opened it (walking a phone held sideways, 2026-10-10),
  // a day after the look-alike list's was taken off. Not the go-to box: it is
  // there to be typed in, so it takes the cursor and shows it has it.
  for (const [name, at, panel] of [
    ...Object.entries(PANELS)
      .filter(([n]) => n !== "tips" && n !== "jump")
      .map(([n, p]) => [n, "p19", p] as const),
    // Only in a build with the same-root panel (roots-in-build.ts).
    ...(ROOTS ? [["roots", "2:48", (p: Page) => p.getByRole("dialog", { name: /^الجذور، / })] as const] : []),
  ]) {
    test(`?open=${name} draws no focus ring, and holds focus inside`, async ({ page }) => {
      await page.goto(`/#/hafs-kfqc/${at}?open=${name}`);
      await expect(panel(page)).toBeVisible({ timeout: 20_000 });
      // What is drawn, not the browser's own flag: the focused element's outline.
      const ringed = await page.evaluate(() => {
        const el = document.activeElement;
        return el && getComputedStyle(el).outlineStyle !== "none" ? el.outerHTML.slice(0, 80) : null;
      });
      expect(ringed, "something wears a focus ring on arrival").toBeNull();
      expect(await panel(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
    });
  }

  test("?open=roots opens the verse's roots", async ({ page }) => {
    test.skip(!ROOTS, ROOTS_OFF);
    await page.goto("/#/hafs-kfqc/2:48?open=roots");
    await expect(page.getByRole("dialog", { name: /^الجذور، / })).toBeVisible({ timeout: 20_000 });
  });

  for (const order of ["first asked lands last", "last asked lands last"] as const) {
    test(`the open root stays open while the others are still arriving: ${order}`, async ({ browser }) => {
      test.skip(!ROOTS, ROOTS_OFF);
      // A full run of the checks (2026-10-10): the list opens the nearest root
      // it has so far, and each root's data arrives on its own. A nearer root
      // landing late shut the open one and opened itself, so the row under a
      // reader's thumb could vanish as they reached for it.
      // Own the context: the service worker answers these fetches itself,
      // where `page.route` cannot slow them.
      const context = await browser.newContext({ serviceWorkers: "block" });
      const page = await context.newPage();
      let asked = 0;
      let landed = 0;
      await page.route("**/assets/roots/*/root/*.json", async (route) => {
        const n = asked++;
        await new Promise((r) => setTimeout(r, order === "first asked lands last" ? 1600 - n * 300 : 200 + n * 300));
        await route.continue();
        landed++;
      });
      await page.addInitScript(() => {
        const seen: string[] = [];
        (window as unknown as { __openRoots: string[] }).__openRoots = seen;
        new MutationObserver(() => {
          const head = document.querySelector('[role="dialog"] [aria-expanded="true"] [lang="ar"]');
          const root = head?.textContent ?? "";
          if (root && seen.at(-1) !== root) seen.push(root);
        }).observe(document, { childList: true, subtree: true, attributes: true });
      });
      await page.goto("/#/hafs-kfqc/2:255?open=roots");
      await expect(page.getByRole("dialog")).toBeVisible({ timeout: 20_000 });
      await expect.poll(() => asked, { timeout: 10_000 }).toBeGreaterThan(1);
      await expect.poll(() => landed === asked, { timeout: 10_000 }).toBe(true);
      // Wait for the open root rather than a fixed pause: on a busy laptop the list
      // can open its root later than 300 ms after the last file lands (seen on the
      // Android run, 2026-12-13, with Docker running beside the checks).
      const openRoots = () => page.evaluate(() => (window as unknown as { __openRoots: string[] }).__openRoots);
      await expect
        .poll(async () => (await openRoots()).length, { message: "a root was opened for the reader", timeout: 10_000 })
        .toBeGreaterThan(0);
      await page.waitForTimeout(300);
      expect(await openRoots(), "the open root never changed by itself").toHaveLength(1);
      await context.close();
    });
  }

  // A build without the same-root panel (owner, 2026-12-15): a link asking for
  // it opens its verse and nothing more, and asks for no root file.
  test("?open=roots, in a build without the panel, opens the verse alone and fetches no root file", async ({ page }) => {
    test.skip(ROOTS, "this build has the same-root panel");
    const asked: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("/roots/")) asked.push(r.url());
    });
    await page.goto("/#/hafs-kfqc/2:255?open=roots");
    await expect(page.locator('svg[aria-labelledby^="page-label-"]:visible').first()).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(500);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^(الجذور نفسها|Same roots)/ })).toHaveCount(0);
    expect(asked, "no root file was asked for").toEqual([]);
  });

  test("a verse sheet on a link with no verse opens nothing", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p19?open=lookalikes");
    await expect(page.locator('svg[aria-labelledby="page-label-19"]:visible')).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("the address lets go of the panel once it is open", async ({ page }) => {
    // Sharing the page after closing the panel must not send the next person
    // a panel they did not ask for.
    await page.goto("/#/hafs-kfqc/2:48?open=about");
    await expect(PANELS.about!(page)).toBeVisible({ timeout: 20_000 });
    await expect(page).toHaveURL(/#\/hafs-kfqc\/2:48$/);
  });

  // The features-page check (walk-app's feature-check) asks the iPad app what
  // is open and can only read the app's own markers, never a label: so each
  // panel a link opens says its name, the name in the link. Before this, six
  // panels read alike as a bare dialog and the check could not tell them apart.
  test.describe("each panel says which it is", () => {
    const contract = JSON.parse(readFileSync(new URL("../../../docs/design/app-url-scheme.openapi.json", import.meta.url), "utf8"));
    const names: string[] = contract.paths["/x-callback-url/open"].get.parameters.find((p: { name: string }) => p.name === "open").schema.enum;
    // Commentary and context are drawn only in the private pitch build.
    const PITCH_ONLY = new Set(["commentary", "context"]);
    const VERSE_PANELS = new Set(["lookalikes", "roots"]);
    for (const name of names.filter((n) => !PITCH_ONLY.has(n) && (ROOTS || n !== "roots"))) {
      test(`?open=${name} is marked ${name}, and nothing else is`, async ({ page }) => {
        await page.goto(`/#/hafs-kfqc/${VERSE_PANELS.has(name) ? "2:48" : "p19"}?open=${name}`);
        await expect(page.locator(`[data-panel="${name}"]`)).toBeVisible({ timeout: 20_000 });
        await expect(page.locator("[data-panel]")).toHaveCount(1);
      });
    }
  });

  test.describe("?tool=", () => {
    test.use({ locale: "en-US" });

    // The tool that is on, said where each layout says it: the computer's bar
    // checks its radio, the phone's closed bar names it on its button.
    const toolOn = (page: Page, isMobile: boolean, name: string): Locator =>
      isMobile
        ? page.locator('[data-phone-bar="c"]').getByRole("button", { name: `Page tools · ${name} is on` })
        : // The bar's own button, not the row of Note, Harakat and Word that waits beside the one button.
          page.getByRole("toolbar", { name: "Page tools" }).getByRole("radio", { name, exact: true, checked: true }).and(page.locator(":not([data-aim])"));

    test("puts the tool in hand on arrival, named by its button's word", async ({ page, isMobile }) => {
      await page.goto("/#/hafs-kfqc/2:48?tool=harakat");
      await expect(toolOn(page, isMobile, "Harakat")).toBeVisible({ timeout: 20_000 });
      // The address lets go of it, as it does of a panel.
      await expect(page).toHaveURL(/#\/hafs-kfqc\/2:48$/);
    });

    test("a tool the app does not have leaves Select in hand", async ({ page, isMobile }) => {
      await page.goto("/#/hafs-kfqc/p7?tool=sign");
      await expect(page.locator('svg[aria-labelledby="page-label-7"]:visible')).toBeVisible({ timeout: 20_000 });
      await expect(toolOn(page, isMobile, "Select")).toBeVisible();
    });
  });

  test("?view=one closes the book to one page on a computer", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone always shows one page; there is nothing to choose");
    await page.goto("/#/hafs-kfqc/p7?view=one");
    await expect(page.getByRole("radio", { name: "صفحة واحدة" })).toHaveAttribute("aria-checked", "true", {
      timeout: 20_000,
    });
    await expect(page.locator('svg[aria-labelledby="page-label-7"]:visible')).toBeVisible();
    await expect(page.locator('svg[aria-labelledby="page-label-6"]:visible')).toHaveCount(0);
    await expect(page).toHaveURL(/#\/hafs-kfqc\/p7$/);
  });

  test("a panel the app does not have still opens the verse", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p19?open=nope");
    await expect(page.locator('svg[aria-labelledby="page-label-19"]:visible')).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

// The picker lists mus'hafs the site cannot show yet, and a link can name one
// of them, or a name nobody knows. The site has no caller to answer with a
// refusal, as the Mac and iPad app does, so it shows the mus'haf it ships and
// makes the address say so: a link passed on from here stops lying.
test.describe("Hifth · a link naming a mus'haf the site does not have", () => {
  // Page 1 on purpose: it is the page the app opens on, so nothing moves the
  // view for this link, and the address used to keep the name the link gave.
  test("a page opens in the mus'haf the site ships, and the address says which", async ({ page }) => {
    await page.goto("/#/warsh-libya/p1");
    await expect(page.locator('svg[aria-labelledby="page-label-1"]:visible')).toBeVisible({
      timeout: 20_000,
    });
    await expect(page).toHaveURL(/#\/hafs-kfqc\/p1$/);
  });

  test("a verse in an unknown mus'haf is selected in the one it ships", async ({ page }) => {
    await page.goto("/#/nope/2:255");
    await expect(page.locator('svg[aria-labelledby="page-label-42"]:visible')).toBeVisible({
      timeout: 20_000,
    });
    await expect(page).toHaveURL(/#\/hafs-kfqc\/2:255$/);
  });
});

// Backlog app-link-it-cannot-place. A link the app can read no place from (a
// typo, a verse past the end of its surah, a page past the last) used to do
// nothing at all: the reader tapped it and stayed where they were, with no
// word why. Now one short line says the link does not point to a page or verse.
// The Mac and iPad app hands such a link on as `#/nowhere`, so the line is the
// same for both doors. The line never repeats the link's own words.
test.describe("Hifth · a link that points nowhere", () => {
  test.use({ locale: "en-US" });
  const line = (page: Page) => page.getByRole("status").filter({ hasText: "This link does not point to a page or verse" });

  for (const hash of ["#/x", "#/nowhere", "#/hafs-kfqc/999:999", "#/hafs-kfqc/2:999", "#/hafs-kfqc/2:999-2:1000", "#/hafs-kfqc/p9999"]) {
    test(`${hash} says so in one line, and the reader stays on a page`, async ({ page }) => {
      await page.goto(`/${hash}`);
      await expect(line(page)).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('svg[aria-labelledby^="page-label-"]:visible').first()).toBeVisible();
      await expect(page.getByRole("alert").filter({ hasText: "Could not load" })).toHaveCount(0);
    });
  }

  test("a good link, an empty address and the moved-site hand-over say nothing", async ({ page }) => {
    for (const hash of ["", "#/hafs-kfqc/p19", "#/carry"]) {
      await page.goto(`/${hash}`);
      await expect(page.locator('svg[aria-labelledby^="page-label-"]:visible').first()).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(500);
      await expect(line(page)).toHaveCount(0);
    }
  });

  test("Hide takes the line away, and the same bad link again brings it back", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p19");
    await expect(page.locator('svg[aria-labelledby="page-label-19"]:visible')).toBeVisible({ timeout: 20_000 });
    await page.evaluate(() => (location.hash = "#/hafs-kfqc/2:999"));
    await expect(line(page)).toBeVisible();
    // The reader is still on the page they were on, and the address says so.
    await expect(page).toHaveURL(/#\/hafs-kfqc\/p19$/);
    await line(page).getByRole("button", { name: "Hide this notice" }).click();
    await expect(line(page)).toHaveCount(0);
    await page.evaluate(() => (location.hash = "#/hafs-kfqc/2:999"));
    await expect(line(page)).toBeVisible();
  });

  // Drawn in the offline strip's styles, which stack Hide under the words on a
  // phone: for one sentence that doubled the strip's height for nothing.
  test("on a phone the sentence and Hide sit on one row", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/x");
    await expect(line(page)).toBeVisible({ timeout: 20_000 });
    const words = await line(page).getByText("This link does not point to a page or verse").boundingBox();
    const hide = await line(page).getByRole("button", { name: "Hide this notice" }).boundingBox();
    const middle = (b: { y: number; height: number }) => b.y + b.height / 2;
    expect(Math.abs(middle(words!) - middle(hide!))).toBeLessThan(4);
  });

  test("a good link after a bad one clears the line", async ({ page }) => {
    await page.goto("/#/x");
    await expect(line(page)).toBeVisible({ timeout: 20_000 });
    await page.evaluate(() => (location.hash = "#/hafs-kfqc/p19"));
    await expect(page.locator('svg[aria-labelledby="page-label-19"]:visible')).toBeVisible();
    await expect(line(page)).toHaveCount(0);
  });
});

test("Hifth · a link that points nowhere says so in Arabic too", async ({ page }) => {
  await page.goto("/#/x");
  await expect(page.getByRole("status").filter({ hasText: "هذا الرابط لا يشير إلى صفحة أو آية" })).toBeVisible({
    timeout: 20_000,
  });
});
