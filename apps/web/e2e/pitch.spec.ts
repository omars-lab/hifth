import { test, expect, type Locator, type Page } from "@playwright/test";
import { LONG_VERSE_KEY } from "../src/long-verse";
import { LOOKALIKE_PLACE_KEY } from "../src/lookalike-place";
import { NOTE_SIDEWAYS_KEY } from "../src/phone-note";
import { ZOOM_ANCHOR_KEY } from "../src/zoom-anchor";
import { ayahTarget } from "./ayah";
import { fakePlayer } from "./player";
import { ROOTS, ROOTS_OFF } from "./roots-in-build";

/*
 * The pitch build's held commentary — the one screen no public test can touch.
 *
 * `make e2e` builds the PUBLIC bundle, and the public bundle drops the pitch
 * layer entirely (the private code is dead-code-eliminated), so nothing in the
 * ordinary suite ever mounts the commentary sheet. This spec is the exception,
 * and it can only run where two things the public build lacks are both present:
 * the pitch bundle (VITE_PITCH=1) and the private note file, which is gitignored
 * and lives on one laptop. So it runs only under the `pitch` project, which
 * `make pitch-e2e` builds and serves; a bare `playwright test` skips it, the
 * same way `make golden` is honest about running only where its baseline is.
 *
 * What it guards, from the "no drawer on tap" report:
 *   1. Tapping a verse that HAS a Study Quran note opens the note on that tap —
 *      not on a second click of a footer button (the two-click bug).
 *   2. The note lands on the FACING leaf, opposite the verse (Option D,
 *      docs/design/ayah-drawer.md), so it never covers the verse it is about —
 *      checked on both leaves: al-Fātiḥah on the right, al-Baqarah on the left.
 *   3. The coverage is the whole Qur'an, not just al-Fātiḥah: a verse in a later
 *      surah, on the other leaf, opens its own note too.
 */

// Skip loudly rather than fail if this file is run outside `make pitch-e2e`
// (against a public build, where the sheet is not in the bundle at all).
test.skip(
  process.env.HIFTH_PITCH !== "1",
  "pitch-only: run `make pitch-e2e` (needs VITE_PITCH=1 and the private note file)",
);

const book = (page: Page): Locator => page.getByTestId("page-book");
const sheet = (page: Page): Locator => page.getByRole("dialog");

/** The visible page's SVG — the only host not `display: none` (PageStage). */
const pageSvg = (page: Page, pageNo: number): Locator =>
  page.locator(`svg[aria-labelledby="page-label-${pageNo}"]:visible`);

// An ayah polygon, scoped to the one visible copy of its leaf: several pages are
// mounted at once (PLAN §4 DOM budget), so `#verse-1` is not unique document-wide.
const verse = (page: Page, leaf: number, ordinal: number): Locator =>
  pageSvg(page, leaf).locator(`#verse-${ordinal}`);

/** Which side of the gutter a box's centre falls on. */
async function sideOf(page: Page, target: Locator): Promise<"left" | "right"> {
  const open = (await book(page).boundingBox())!;
  const box = (await target.boundingBox())!;
  return box.x + box.width / 2 < open.x + open.width / 2 ? "left" : "right";
}

/** Wait until a thing on the page stops moving: two consecutive identical boxes. */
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

/**
 * Press a link inside the note. Playwright scrolls a button into view before it
 * presses it, and a scroll inside a short note grows it to the full height, so
 * the press could go down on the link and come up on the words that slid under
 * it (docs/issues/note-link-press-lost-mid-grow.md). Scroll first, wait for the
 * note to stop moving, then press, as a reader taps a link that is still.
 */
async function pressInNote(target: Locator): Promise<void> {
  await target.scrollIntoViewIfNeeded();
  await settle(target);
  await target.click();
}

type Box = { x: number; y: number; width: number; height: number };

/**
 * The boxes of a highlighted verse's lines, in window px, topmost first. The
 * wash is one filled band per line of the verse, so each band's own box is the
 * ink it lays down.
 */
async function litLineBoxes(page: Page): Promise<Box[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll<SVGGraphicsElement>("#hifth-overlay .hl-sel")]
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      })
      .sort((a, b) => a.y - b.y),
  );
}

const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

// A pointer and a window whose width crosses the spread breakpoint: the note is
// a floating card here, not a phone bottom sheet, so it can land on a side.
test.use({ locale: "en-US", viewport: { width: 1440, height: 900 } });

test.describe("Hifth · the pitch build's Study Quran commentary", () => {
  test("the first screen says a click opens The Study Quran's note", async ({ page }) => {
    // The tips open only from settings, so this one line is the whole of what
    // a first visit is told. The public build's hint says only "select it",
    // which leaves a visitor to the demo not knowing the notes exist. With a
    // mouse it says click: it said tap to a visitor at a desk.
    await page.goto("/");
    await expect(page.getByText("Click a verse to read its Study Quran note")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("Tap a verse to read its Study Quran note")).toHaveCount(0);
  });

  test("while the tips are up, the foot line does not repeat the first one", async ({ page }) => {
    // The first tip teaches the same tap the foot line does, so with both up
    // the screen said it twice. One teacher at a time: the line comes back
    // when the tips are put away.
    await page.goto("/#/hafs-kfqc/p1?open=tips");
    // A mouse, as here, is told to click.
    await expect(page.getByText("Click an ayah", { exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("Click a verse to read its Study Quran note")).toHaveCount(0);
    await page.getByRole("button", { name: "Skip" }).click();
    await expect(page.getByText("Click a verse to read its Study Quran note")).toBeVisible();
  });

  test("tapping an al-Fātiḥah verse opens its note on the facing leaf", async ({ page }) => {
    // The page-1 spread, nothing selected — the demo's opening screen.
    await page.goto("/#/hafs-kfqc/p1");
    await expect(pageSvg(page, 1)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page), "no selection, so no note yet").toHaveCount(0);

    // Tap the first ayah of al-Fātiḥah (the 1st ayah overall = 1:1).
    await verse(page, 1, 1).click();

    // The note opens on this tap — the whole point of the fix.
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page)).toContainText("Study Quran");
    // al-Fātiḥah sits on the right leaf, so its note rises over the LEFT one.
    expect(await sheet(page).getAttribute("data-side")).toBe("left");
    expect(await sideOf(page, sheet(page))).toBe("left");
  });

  test("a later surah's verse opens its note on the facing leaf", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p1");
    await expect(pageSvg(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page), "no selection, so no note yet").toHaveCount(0);

    // 2:3 is the 10th ayah overall (al-Fātiḥah's 7, then 2:1, 2:2, 2:3) and sits
    // on the left leaf. Its surah's notes load on the tap; the note then opens.
    await verse(page, 2, 10).click();

    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page)).toContainText("Study Quran");
    // A left-leaf verse raises its note over the RIGHT leaf — the other side
    // from al-Fātiḥah above, so the two tests pin both halves of Option D.
    expect(await sheet(page).getAttribute("data-side")).toBe("right");
    expect(await sideOf(page, sheet(page))).toBe("right");
  });

  for (const screen of [
    { name: "a laptop", width: 1440, height: 900 },
    { name: "an iPad on its side", width: 1366, height: 1024 },
  ]) {
    test(`a note opened from the facing page leaves its look-alike chips in sight on ${screen.name}`, async ({
      browser,
    }) => {
      // The chips stood beside the page the reader was on, not beside the
      // verse they are about. Tapping a verse on the facing page laid its note
      // over the page the chips stood beside, and the card, a little wider than
      // the page, reached over them: on the iPad the chip was half hidden.
      const context = await browser.newContext({ viewport: { width: screen.width, height: screen.height } });
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
      const page = await context.newPage();
      await page.goto("/#/hafs-kfqc/p440");
      await expect(pageSvg(page, 439)).toBeVisible({ timeout: 20_000 });
      // 35:40 is the 3700th verse, on page 439, the right-hand page; it has a
      // look-alike, so a chip comes up for it.
      await verse(page, 439, 3700).click();
      await expect(sheet(page)).toBeVisible();
      expect(await sheet(page).getAttribute("data-side")).toBe("left");
      const chip = page.getByRole("group", { name: "Links from this ayah" }).getByRole("button").first();
      await expect(chip).toBeVisible();
      await settle(sheet(page));
      await settle(chip);
      const card = (await sheet(page).boundingBox())!;
      const pill = (await chip.boundingBox())!;
      expect(overlaps(card, pill), "the note covers the look-alike chip").toBe(false);
      expect(await sideOf(page, chip), "the chip stands by its verse's page").toBe("right");
      await context.close();
    });
  }

  for (const [where, hash, side] of [
    ["al-Fātiḥah, on the right leaf", "#/hafs-kfqc/1:2", "left"],
    ["Āyat al-Kursī, on the left leaf", "#/hafs-kfqc/2:255", "right"],
  ] as const) {
    test(`the note lies over the whole facing page, with no strip of cut-off words beside it: ${where}`, async ({
      page,
    }) => {
      // The card stood a fixed width in from the window's edge, so it hid most
      // of the facing page and left a strip of it showing, the words cut off
      // mid-line at the card's edge. Over the whole page, from the fold to the
      // outer edge, it reads as a page of commentary laid on the book.
      await page.goto(`/${hash}`);
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      expect(await sheet(page).getAttribute("data-side")).toBe(side);
      await settle(sheet(page));
      const open = (await book(page).boundingBox())!;
      const card = (await sheet(page).boundingBox())!;
      const fold = open.x + open.width / 2;
      const [inner, outer] = side === "right" ? [card.x, card.x + card.width] : [card.x + card.width, card.x];
      expect(Math.abs(inner - fold), "the card starts at the fold").toBeLessThanOrEqual(8);
      if (side === "right") expect(outer, "and reaches the page's outer edge").toBeGreaterThanOrEqual(open.x + open.width);
      else expect(outer, "and reaches the page's outer edge").toBeLessThanOrEqual(open.x);
      expect(card.y, "from the page's top").toBeLessThanOrEqual(open.y + 1);
      expect(card.y + card.height, "to its foot").toBeGreaterThanOrEqual(open.y + open.height - 1);
    });
  }

  // ㉖: the note covered the page's outer edge, the strip a hand grabs to turn
  // the page, so on a spread only the arrows and keys turned it with a note
  // open. Two ways round it are built as a setting; the owner chose grabbing
  // through the card as the default on 2026-10-23, and no choice means that one.
  const withEdge = async (page: Page, choice: string | null): Promise<void> => {
    if (choice) await page.addInitScript((c) => localStorage.setItem("hifth.cards.edge.v1", c), choice);
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    expect(await sheet(page).getAttribute("data-side")).toBe("right");
    await settle(sheet(page));
  };
  /** A point low on the right page's outer edge, where the grab strip is widest. */
  const edgeFoot = async (page: Page): Promise<{ x: number; y: number }> => {
    const rail = (await page.getByTestId("edge-grab-right").boundingBox())!;
    return { x: rail.x + rail.width - 8, y: rail.y + rail.height - 24 };
  };
  const onTop = (page: Page, at: { x: number; y: number }): Promise<string | null> =>
    page.evaluate(
      ({ x, y }) => {
        const el = document.elementFromPoint(x, y);
        return el?.closest('[role="dialog"]') ? "card" : (el?.closest("[data-testid]")?.getAttribute("data-testid") ?? null);
      },
      at,
    );

  test("kept free, the note stops short of the page's outer edge, so the edge can be grabbed", async ({ page }) => {
    await withEdge(page, "clear");
    const card = (await sheet(page).boundingBox())!;
    const rail = (await page.getByTestId("edge-grab-right").boundingBox())!;
    expect(card.x + card.width, "the card ends before the grab strip").toBeLessThanOrEqual(rail.x + 1);
    expect(await onTop(page, await edgeFoot(page)), "the edge, not the card, is under the hand").toBe("edge-grab-right");
  });

  test("set to arrows and keys, the note covers the edge, and a drag there does not turn", async ({ page }) => {
    await withEdge(page, "covers");
    const at = await edgeFoot(page);
    expect(await onTop(page, at)).toBe("card");
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x - 200, at.y, { steps: 8 });
    await page.mouse.up();
    await expect(pageSvg(page, 42), "still on page 42").toBeVisible();
  });

  test("by default, a drag at the edge through the note closes it and turns the page", async ({ page }) => {
    await withEdge(page, null);
    const at = await edgeFoot(page);
    expect(await onTop(page, at), "the card is still drawn over the edge").toBe("card");
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x - 400, at.y, { steps: 12 });
    await page.mouse.up();
    await expect(sheet(page), "the note closed for the turn").toHaveCount(0);
    await expect(pageSvg(page, 42), "the opening turned").toHaveCount(0);
  });

  test("the arrow keys still turn the page while a note sits beside it", async ({ page }) => {
    // The note card beside the spread leaves the page usable — no veil, verses
    // still tap — but the keyboard took any open panel for one that owns the
    // keys, so the arrows did nothing until the note was closed.
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page)).toHaveAttribute("aria-modal", "false");
    await expect(pageSvg(page, 42)).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(pageSvg(page, 42), "the next opening replaced page 42").toHaveCount(0);
  });

  test("the verse stays bright beside its note, and a tap on the next verse turns the note to it", async ({
    page,
  }) => {
    await page.goto("/#/hafs-kfqc/p1");
    await expect(pageSvg(page, 1)).toBeVisible({ timeout: 20_000 });
    await verse(page, 1, 2).click();
    await expect(page.getByRole("dialog", { name: /1:2/ })).toBeVisible();

    // No veil over the page: what sits under the next verse's middle is the page itself.
    const next = (await verse(page, 1, 3).boundingBox())!;
    const onTop = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.closest("svg") !== null,
      [next.x + next.width / 2, next.y + next.height / 2],
    );
    expect(onTop, "the page, not a veil, is under the pointer").toBe(true);

    // So reading on is one tap: the note follows the verse.
    await verse(page, 1, 3).click();
    await expect(page.getByRole("dialog", { name: /1:3/ })).toBeVisible();
    await expect(sheet(page)).toHaveCount(1);
  });

  test("outside al-Fātiḥah each related verse says what is there, not one line for all", async ({ page }) => {
    // 6:153 takes The Study Quran's own cross-references, not hand-written roads.
    await page.goto("/#/hafs-kfqc/6:153");
    await expect(page.getByRole("dialog", { name: /6:153/ })).toBeVisible({ timeout: 20_000 });
    const cards = sheet(page).getByRole("button", { name: /Hop to/ });
    await expect(cards.first()).toBeVisible();
    const texts = await cards.allInnerTexts();
    expect(texts.length).toBeGreaterThan(1);
    // Each card opens the target's own translation, so no two read the same.
    expect(new Set(texts).size).toBe(texts.length);
    for (const text of texts) expect(text).not.toContain("cross-references from here");
  });

  test("the similar-verse buttons hold only look-alikes; the book's cross-references stay in the note", async ({
    page,
  }) => {
    // 2:48 reads almost word for word like 2:122 and 2:123; the book also
    // cross-references it to 2:255 and 2:184 by meaning, and to 82:19, which
    // the app already links with its own line.
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(page.getByRole("dialog", { name: /2:48/ })).toBeVisible({ timeout: 20_000 });
    const roads = sheet(page).getByRole("button", { name: /Hop to/ });
    await expect(roads.first()).toBeVisible();
    const names = await roads.evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""));
    expect(names.some((n) => /2:255\b/.test(n)), "the book's cross-reference is in the note").toBe(true);
    expect(names.filter((n) => /82:19\b/.test(n)), "82:19 is listed once").toHaveLength(1);

    await page.locator('button[data-direction="loop"]').click();
    const list = page.getByRole("dialog", { name: /this surah/i });
    await expect(list).toBeVisible();
    const rows = await list.getByRole("listitem").allInnerTexts();
    expect(rows.join(" | ")).toMatch(/2:122/);
    expect(rows.join(" | ")).toMatch(/2:123/);
    expect(rows.join(" | ")).not.toMatch(/2:255|2:184/);
  });

  // The day's third ring counts a verse whose commentary was kept open for ten
  // seconds. A list that takes the note's place is not reading its meaning.
  test("time with a list over the note does not count as reading its meaning", async ({ page }) => {
    const meant = () =>
      page.evaluate(
        () =>
          new Promise<number>((done, fail) => {
            const open = indexedDB.open("hifth.revision.v1");
            open.onerror = () => fail(open.error);
            open.onsuccess = () => {
              const all = open.result.transaction("days").objectStore("days").getAll();
              all.onerror = () => fail(all.error);
              all.onsuccess = () => done(JSON.stringify(all.result).split('"meaning"').length - 1);
            };
          }),
      );
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(page.getByRole("dialog", { name: /2:48/ })).toBeVisible({ timeout: 20_000 });
    await page.locator('button[data-direction="loop"]').click();
    await expect(page.getByRole("dialog", { name: /this surah/i })).toBeVisible();
    await page.waitForTimeout(12_000);
    expect(await meant(), "the note was counted while a list covered it").toBe(0);
    await page.keyboard.press("Escape");
    // The record panel covers the page and the note with it.
    await page.getByRole("button", { name: /^Page \d+/ }).first().click();
    await expect(page.locator('[role="dialog"][aria-modal="true"]')).toBeVisible();
    await page.waitForTimeout(12_000);
    expect(await meant(), "the note was counted while the record covered it").toBe(0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /2:48/ })).toBeVisible();
    await expect.poll(meant, { timeout: 20_000, message: "the note, back in sight, was never counted" }).toBe(1);
  });

  test("a note on the right leaves the look-alike chips in sight and in reach", async ({ page }) => {
    // 2:49 sits on the left leaf, so its note lands on the right — the same
    // side the look-alike chips live on. They used to peek out from under it.
    await page.goto("/#/hafs-kfqc/2:49");
    await expect(page.getByRole("dialog", { name: /2:49/ })).toBeVisible({ timeout: 20_000 });
    expect(await sheet(page).getAttribute("data-side")).toBe("right");

    // Measure the note at rest, not mid-way through its slide in.
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const note = (await sheet(page).boundingBox())!;
    const chips = page.getByRole("group").getByRole("button", { name: /Similar verses/ });
    expect(await chips.count()).toBeGreaterThan(0);
    for (const box of await chips.evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect),
    )) {
      const overlaps =
        box.left < note.x + note.width && box.right > note.x &&
        box.top < note.y + note.height && box.bottom > note.y;
      expect(overlaps, "a look-alike chip is under the note").toBe(false);
    }
  });

  for (const [where, width, height, on] of [
    ["a wide laptop", 1663, 865, "desk"],
    ["an iPad on its side", 1366, 1024, "page"],
    ["an upright iPad", 1024, 1366, "page"],
  ] as const) {
    test(`with the card picked, a note and the look-alikes are both in reach on ${where}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript((key) => localStorage.setItem(key, "card"), LOOKALIKE_PLACE_KEY);
      await page.goto("/#/hafs-kfqc/2:40");
      await expect(page.getByRole("dialog", { name: /2:40/ })).toBeVisible({ timeout: 20_000 });
      await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));

      // The card where there is room for it, the buttons where there is not:
      // never neither, and never a card half under the note.
      const card = page.locator("[data-verse-card]:visible");
      const chips = page.getByRole("group").getByRole("button", { name: /Similar verses/ });
      if (on === "desk") await expect(card).toHaveAttribute("data-verse-card", "desk");
      // Judged as one look, and again until it holds: while the note slides in,
      // the card may show first and then give way to the buttons.
      await expect(async () => {
        await expect(card.or(chips).first()).toBeVisible({ timeout: 500 });
        const [c, n] = [await card.boundingBox({ timeout: 300 }).catch(() => null), (await sheet(page).boundingBox())!];
        if (!c) return expect(await card.count(), "a card that is there can be measured").toBe(0);
        const meets = c.x < n.x + n.width && c.x + c.width > n.x && c.y < n.y + n.height && c.y + c.height > n.y;
        expect(meets, "the card and the note overlap").toBe(false);
      }).toPass({ timeout: 10_000 });
    });
  }

  test("a verse the commentary cites is a link that goes there", async ({ page }) => {
    // 6:153's note says "See also 5:15–16" in its running prose. That citation
    // is the book's own road; a tap on it goes to 5:15 and opens its note.
    await page.goto("/#/hafs-kfqc/6:153");
    const note = page.getByRole("dialog", { name: /6:153/ });
    await expect(note).toBeVisible({ timeout: 20_000 });
    const cited = page
      .getByRole("region", { name: "Commentary" })
      .getByRole("button", { name: /5:15/ });
    await expect(cited).toBeVisible();
    await cited.click();
    await expect(page.getByRole("dialog", { name: /5:15/ })).toBeVisible();

    // 5:15's note lists "2:42, 140, …" — the bare 140 is 2:140, and a link too.
    await page
      .getByRole("region", { name: "Commentary" })
      .getByRole("button", { name: /2:140\b/ })
      .click();
    await expect(page.getByRole("dialog", { name: /2:140/ })).toBeVisible();
  });

  test("a verse number the capture misread is put back, so it is a link again", async ({ page }) => {
    // 28:88's note cites 14:48, but the capture read its last digit as a letter,
    // so the reference was plain words. The hand-read misreads put it right.
    await page.goto("/#/hafs-kfqc/28:88");
    await expect(page.getByRole("dialog", { name: /28:88/ })).toBeVisible({ timeout: 20_000 });
    const cited = page
      .getByRole("region", { name: "Commentary" })
      .getByRole("button", { name: /14:48/ });
    await expect(cited).toBeVisible();
    await cited.click();
    await expect(page.getByRole("dialog", { name: /14:48/ })).toBeVisible();
  });

  test("the commentary prints the book's curly quotes, not the straight ones the capture gave", async ({ page }) => {
    // The book sets curly quotes and an en dash between two numbers. The capture
    // sometimes flattened them; one rule sets them back across every note.
    await page.goto("/#/hafs-kfqc/28:88");
    const notes = page.getByRole("region", { name: "Commentary" });
    await expect(notes).toBeVisible({ timeout: 20_000 });
    const text = await notes.innerText();
    expect(text.length).toBeGreaterThan(200);
    // Counts, so a failure never prints the note's words.
    expect(text.match(/["']/g)?.length ?? 0, "straight quotes").toBe(0);
    expect(text.match(/\d-\d/g)?.length ?? 0, "hyphens between numbers").toBe(0);
  });

  test("the commentary closes up a space the capture left before a semicolon or a closing stop", async ({ page }) => {
    // Found scanning every note, 2026-10-15: a space before a semicolon, and one
    // before a note's last full stop. The book's own space after an ellipsis stays.
    for (const verse of ["4:176", "5:75"]) {
      await page.goto(`/#/hafs-kfqc/${verse}`);
      const notes = page.getByRole("region", { name: "Commentary" });
      await expect(notes).toBeVisible({ timeout: 20_000 });
      const text = await notes.innerText();
      expect(text.length).toBeGreaterThan(100);
      // Counts, so a failure never prints the note's words.
      expect(text.match(/[^\s.…] +[,;]/gu)?.length ?? 0, `spaces before a comma or semicolon in ${verse}`).toBe(0);
      expect(text.match(/[^\s.…] +\.\s*$/gmu)?.length ?? 0, `spaces before a closing stop in ${verse}`).toBe(0);
    }
  });

  test("a reference the capture wrote with a semicolon for its colon, or a space after it, is a link again", async ({ page }) => {
    // Found scanning every note, 2026-10-15: five notes had "24;24" for 24:24,
    // or a semicolon run into the next reference with no space after it.
    const cites: [string, string][] = [["17:36", "24:24"], ["33:33", "24:56"], ["40:23", "51:38"], ["86:15", "77:"], ["54:24", "23:24"]];
    for (const [verse, cited] of cites) {
      await page.goto(`/#/hafs-kfqc/${verse}`);
      const notes = page.getByRole("region", { name: "Commentary" });
      await expect(notes).toBeVisible({ timeout: 20_000 });
      await expect(notes.getByRole("button", { name: new RegExp(`Go to.*\\b${cited}`) }).first()).toBeVisible();
      // Counts, so a failure never prints the note's words. The note's own text,
      // since Firefox's reading of it drops the space between two reference buttons.
      const text = (await notes.textContent()) ?? "";
      expect(text.match(/\d;\d/g)?.length ?? 0, `semicolons between two numbers in ${verse}'s note`).toBe(0);
    }
  });

  test("a reference written after v. opens the verse it names, not that verse of this surah", async ({ page }) => {
    // Found checking the notes' links against the book's own, 2026-10-15: 4:94's
    // note writes "v." before a full reference, and the app opened 4:4 for 4:86.
    await page.goto("/#/hafs-kfqc/4:94");
    const notes = page.getByRole("region", { name: "Commentary" });
    await expect(notes).toBeVisible({ timeout: 20_000 });
    await expect(notes.getByRole("button", { name: /Go to.*\b4:86\b/ }).first()).toBeVisible();
    expect(await notes.getByRole("button", { name: /Go to.*\b4:4\b/ }).count(), "links to 4:4 in 4:94's note").toBe(0);
  });

  test("a Bible reference in a note is not a link to the Qur'an verse of the same numbers", async ({ page }) => {
    // Found scanning every note, 2026-10-15: "Genesis 2:7" was a button that
    // opened the Qur'an's 2:7, in 364 places. These two notes cite the Bible
    // and the Qur'an both, so the Qur'an's own references must still link.
    for (const verse of ["2:37", "2:54"]) {
      await page.goto(`/#/hafs-kfqc/${verse}`);
      const notes = page.getByRole("region", { name: "Commentary" });
      await expect(notes).toBeVisible({ timeout: 20_000 });
      // Counts, so a failure never prints the note's words.
      const found = await notes.evaluate((el) => {
        const book = /\b(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Luke|Matthew|Mark|John)\s+$/;
        let bible = 0;
        let quran = 0;
        for (const go of el.querySelectorAll('button[aria-label^="Go to"]')) {
          const before = document.createRange();
          before.setStart(el, 0);
          before.setEndBefore(go);
          if (book.test(before.toString().slice(-20))) bible++;
          else quran++;
        }
        const named = el.textContent?.match(/\b(?:Genesis|Exodus|Luke) \d{1,2}:\d/g)?.length ?? 0;
        return { bible, quran, named };
      });
      expect(found.named, `Bible references written in ${verse}'s note`).toBeGreaterThan(0);
      expect(found.bible, `Bible references drawn as links in ${verse}'s note`).toBe(0);
      expect(found.quran, `Qur'an references drawn as links in ${verse}'s note`).toBeGreaterThan(0);
    }
  });

  test("a note's related verses do not send the reader to a verse the note names only as the Bible's", async ({ page }) => {
    // The book's own list read "Genesis 2:7" as the Qur'an's 2:7, so 323 rows
    // across the book opened a verse the note never cites; 2:60 had seven.
    for (const verse of ["2:37", "2:60"]) {
      await page.goto(`/#/hafs-kfqc/${verse}?open=commentary`);
      const list = sheet(page).getByRole("region", { name: "Related verses" });
      await expect(list.getByRole("listitem").first()).toBeVisible({ timeout: 20_000 });
      // Verse numbers and counts only, never the note's words.
      const found = await sheet(page).evaluate((el) => {
        const text = el.querySelector('[aria-label="Commentary"]')?.textContent ?? "";
        const books = "Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Judges|Samuel|Kings|Isaiah|Jeremiah|Matthew|Mark|Luke|John";
        const list = new RegExp(`\\b(?:${books})\\s+\\d{1,3}:\\d{1,3}(?:[–-]\\d{1,3})?(?:\\s*[,;]\\s*(?:and\\s+)?\\d{1,3}:\\d{1,3}(?:[–-]\\d{1,3})?)*`, "g");
        const bible = new Set<string>();
        for (const m of text.matchAll(list))
          for (const [, c, a, b] of m[0].matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g))
            for (let v = Number(a); v <= Number(b ?? a); v++) bible.add(`${c}:${v}`);
        const quran = new Set(
          [...el.querySelectorAll('button[aria-label^="Go to"]')].map((b) => /(\d+:\d+)\s*$/.exec(b.getAttribute("aria-label") ?? "")?.[1]),
        );
        const rows = [...el.querySelectorAll('[aria-label="Related verses"] button[aria-label^="Hop to"]')].map(
          (b) => /(\d+:\d+)/.exec(b.getAttribute("aria-label") ?? "")?.[1] ?? "",
        );
        return { bible: bible.size, rows: rows.length, wrong: rows.filter((k) => bible.has(k) && !quran.has(k)).length };
      });
      expect(found.bible, `Bible verses named in ${verse}'s note`).toBeGreaterThan(0);
      expect(found.rows, `related verses under ${verse}'s note`).toBeGreaterThan(0);
      expect(found.wrong, `related verses under ${verse}'s note that are the Bible's numbers`).toBe(0);
    }
  });

  test("in English the drawer reads left to right, though it lies on the right-to-left page", async ({ page }) => {
    // It inherited the mus'haf's direction, so the line under the credit read
    // ".Shown privately, …" — its full stop in front — and sat against the
    // right edge, and the close button sat at the left end.
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    const note = sheet(page);
    await expect(note).toBeVisible({ timeout: 20_000 });
    expect(await note.evaluate((el) => getComputedStyle(el).direction)).toBe("ltr");

    const close = (await note.getByRole("button", { name: "Close" }).boundingBox())!;
    const title = (await note.getByRole("heading", { level: 2 }).boundingBox())!;
    expect(close.x).toBeGreaterThan(title.x);

    const line = note.locator("footer").getByText("Shown privately", { exact: false });
    const gap = await line.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getClientRects()[0]!.left - el.getBoundingClientRect().left;
    });
    expect(gap).toBeLessThan(2);
  });

  // A note is longer than its card, and the card cut its last line through the
  // middle of the letters with nothing to say the note goes on (found walking
  // the pitch, 2026-10-09). The tajweed key fades at its foot for the same
  // reason; the note now does too, and the fade goes once the end is reached.
  test("a note longer than its card fades at its foot, until the end is reached", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    const note = sheet(page);
    await expect(note).toBeVisible({ timeout: 20_000 });
    await expect(note).toHaveAttribute("data-more", "below");
    await note.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    await expect(note).not.toHaveAttribute("data-more", "below");
    await expect(note.locator("footer")).toBeInViewport();
  });

  // A wide screen's note is a card clear of the screen's foot, so it keeps no
  // room for an iPad's home bar under its last line, and its fade still sits on
  // the card's edge (walked in the iPad app on its side, 2026-10-13). Chromium
  // can be told there is a home bar; the other engines report none.
  test("on a wide screen the note keeps no home-bar room under its last line, and fades at its edge", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "only Chromium can be told there is a home bar");
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    const note = sheet(page);
    await expect(note).toBeVisible({ timeout: 20_000 });
    await expect(note).toHaveAttribute("data-more", "below");
    await settle(note);
    const foot = () =>
      note.evaluate((el): [number, number] => [
        parseFloat(getComputedStyle(el).paddingBlockEnd),
        parseFloat(getComputedStyle(el, "::after").insetBlockEnd),
      ]);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: 0, bottomMax: 0 } });
    const [none] = await foot();
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: 20, bottomMax: 20 } });
    const [bar, fade] = await foot();
    expect(bar, "the note's room under its last line grew by the home bar's").toBe(none);
    expect(fade, "the fade sits on the card's edge, below the room").toBe(-bar);
  });

  test("on a phone the short note fades too, and still does once it has grown", async ({ browser }) => {
    // Scrolling the short note grows it to the full height, which moves its
    // foot: the fade has to follow the card's new size, not the one it opened at.
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    const note = sheet(page);
    await expect(note).toBeVisible({ timeout: 20_000 });
    await expect(note).toHaveAttribute("data-more", "below");
    await note.evaluate((el) => el.scrollTo({ top: 40 }));
    await expect(note).toHaveAttribute("data-tall", "true");
    await settle(note);
    await expect(note).toHaveAttribute("data-more", "below");
    await expect
      .poll(async () => {
        await note.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
        return note.getAttribute("data-more");
      })
      .toBeNull();
    await context.close();
  });

  for (const screen of [
    { name: "a phone held upright", width: 402, height: 874, standing: false },
    { name: "a phone on its side", width: 874, height: 402, standing: true },
    { name: "a large phone on its side", width: 956, height: 440, standing: true },
  ]) {
    test(`on ${screen.name}, the short note shows the commentary and leaves the verse in sight`, async ({
      browser,
    }) => {
      // Measured on 2:255, the longest verse on the pitch's path: the short
      // note on an iPhone held its title and the whole translation and not one
      // line of the commentary, upright or on its side, and on its side it lay
      // across the verse (docs/design/iphone-app.md, item 3). Now the
      // translation is cut to two lines, and on its side the note stands
      // beside the page. Numbers only: no word of the note is read.
      const context = await browser.newContext({
        viewport: { width: screen.width, height: screen.height },
        hasTouch: true,
      });
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
      const page = await context.newPage();
      await page.goto("/#/hafs-kfqc/2:255?open=commentary");
      const note = sheet(page);
      await expect(note).toBeVisible({ timeout: 20_000 });
      await settle(note);
      await expect(note, "the note opens short, not grown").not.toHaveAttribute("data-tall", "true");
      if (screen.standing) await expect(note).toHaveAttribute("data-standing", "true");
      else await expect(note).not.toHaveAttribute("data-standing", "true");

      const linesInSight = await note.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const commentary = el.querySelector('section[aria-label="Commentary"]');
        const para = commentary?.querySelector("p");
        if (!commentary || !para) return 0;
        const line = parseFloat(getComputedStyle(para).lineHeight);
        const c = commentary.getBoundingClientRect();
        const shown = Math.min(box.bottom, innerHeight, c.bottom) - Math.max(box.top, c.top);
        return Math.max(0, Math.floor(shown / line));
      });
      expect(linesInSight, "lines of the commentary in sight before any scroll").toBeGreaterThanOrEqual(2);

      const card = (await note.boundingBox())!;
      const header = (await page.locator("header").first().boundingBox())!;
      await expect
        .poll(
          async () => {
            const lines = await litLineBoxes(page);
            return (
              lines.length > 0 &&
              lines.every(
                (line) =>
                  !overlaps(line, card) && line.y >= header.y + header.height - 1 && line.y + line.height <= screen.height,
              )
            );
          },
          { timeout: 5_000, message: "every line of the verse is in sight, clear of the note and the header" },
        )
        .toBe(true);
      await context.close();
    });
  }

  test("with one page showing, a note in the corner beside it leaves the page where it was", async ({ page }) => {
    // The note reported itself as covering the foot of the window whenever it
    // was not on a facing leaf, so the page slid up about 300px under the
    // toolbar to clear a card that sat well off to its side.
    await page.goto("/#/hafs-kfqc/p42");
    await expect(pageSvg(page, 42)).toBeVisible({ timeout: 20_000 });
    await page.getByRole("radio", { name: "One page" }).click();
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const paper = page.locator('[data-live="true"] [data-host-page]:visible');
    await settle(paper);
    const before = (await paper.boundingBox())!;

    // A tap, not a link: a link frames its verse magnified, which moves the
    // page for its own reason.
    await verse(page, 42, 263).click();
    await expect(sheet(page)).toBeVisible();
    await settle(sheet(page));
    const card = (await sheet(page).boundingBox())!;
    expect(card.x).toBeGreaterThan(before.x + before.width);
    await settle(paper);
    const after = (await paper.boundingBox())!;
    expect(Math.abs(after.y - before.y)).toBeLessThan(2);
  });

  for (const screen of [
    { name: "a laptop", width: 1440, height: 900 },
    { name: "an iPad held upright", width: 1024, height: 1366 },
  ]) {
    test(`with one page showing on ${screen.name}, the note ends above the page bar`, async ({ browser }) => {
      // The corner card stood a fixed gap off the window's foot, so with one
      // page open it ran down over the full-screen button, the verse's chip and
      // the page bar: the reader could not move to another page without
      // closing the note first.
      const context = await browser.newContext({ viewport: { width: screen.width, height: screen.height } });
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
      const page = await context.newPage();
      await page.goto("/#/hafs-kfqc/36:12?view=one");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
      await settle(sheet(page));
      const card = (await sheet(page).boundingBox())!;
      const bar = (await page.getByRole("navigation", { name: "Page bar" }).boundingBox())!;
      expect(card.y + card.height).toBeLessThanOrEqual(bar.y);
      // On a desktop full screen is an icon in the tool bar at the top; where it
      // is still a word in the bottom line, the note ends above it too.
      const footFull = page.locator("footer").getByRole("button", { name: "Full screen" });
      if (await footFull.count()) expect(card.y + card.height).toBeLessThanOrEqual((await footFull.boundingBox())!.y);
      // And it is still a card worth reading, not squeezed to a strip.
      expect(card.height).toBeGreaterThan(screen.height / 4);
      // Standing higher, it must still leave the verse it is about in sight.
      // The page can hold still a moment before it rises clear of the card, so
      // a single reading once it stops can catch it not yet risen: wait for
      // what the reader ends up seeing.
      await expect
        .poll(async () => {
          const lines = await litLineBoxes(page);
          return lines.length > 0 && lines.every((line) => !overlaps(line, card));
        }, { timeout: 5_000 })
        .toBe(true);
      await context.close();
    });
  }

  test("an iPad held upright lays the note and its lists across the page, not in a corner beside nothing", async ({
    browser,
  }) => {
    // Upright, the one page fills the screen's width, so there is nothing for
    // a card to sit beside: the note stood in the bottom right corner, a
    // narrow card, with an empty brown block to its left (found walking the
    // pitch in the iPad app, 2026-10-08). Across the page, it reads as the
    // page's own note; its lines stay a comfortable length all the same.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/35:44?view=one");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));
    const across = async (what: string) => {
      const card = (await sheet(page).boundingBox())!;
      expect(card.x, `${what} starts at the page's near edge`).toBeLessThan(40);
      expect(card.x + card.width, `${what} reaches the page's far edge`).toBeGreaterThan(1024 - 40);
    };
    await across("the note");
    const para = (await sheet(page).locator("p").first().boundingBox())!;
    expect(para.width, "a line of the note stays a comfortable length").toBeLessThan(760);
    await sheet(page).getByRole("button", { name: "Close" }).click();
    const tools = page.getByRole("region", { name: "Tools for Fatir · 35:44" });
    await expect(tools).toBeVisible();
    if (ROOTS) {
      await tools.getByRole("button", { name: /^Same roots/ }).click();
      await expect(sheet(page)).toHaveCount(1);
      await settle(sheet(page));
      await across("the roots list");
    } else {
      await expect(tools.getByRole("button", { name: /^Same roots/ })).toHaveCount(0);
    }
    await context.close();
  });

  test("with one page showing, a note that opens before its page arrives still leaves its verse in sight", async ({ browser }) => {
    // The page slid up out from under the note only when the note arrived, and
    // the note can arrive first: then there was no page to slide yet, and once
    // the page came nothing slid it. A cold link to 36:12 lost that race about
    // one time in four; holding the page back makes it lose every time.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    await context.route("**/assets/pages/**/440.svg", async (route) => {
      await new Promise((done) => setTimeout(done, 1_500));
      await route.continue();
    });
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/36:12?view=one");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));
    const card = (await sheet(page).boundingBox())!;
    await expect
      .poll(async () => {
        const lines = await litLineBoxes(page);
        return lines.length > 0 && lines.every((line) => !overlaps(line, card));
      }, { timeout: 8_000 })
      .toBe(true);
    await context.close();
  });

  test("with one page grown wider than the room the roots list leaves, the verse's first word comes out from under the list", async ({ page }) => {
    test.skip(!ROOTS, ROOTS_OFF);
    // Here the verse is in sight top to bottom once the list opens, so only
    // a check across the page moves it: without one, 2:45's first word stood
    // under the list's left edge (look-alike rows ⑩). The public build cannot
    // show this, since there the verse also sits under the list from above
    // and is moved for that.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#/hafs-kfqc/2:45?view=one");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));
    await sheet(page).getByRole("button", { name: "Close" }).click();
    await expect(sheet(page)).toHaveCount(0);
    const paper = pageSvg(page, 7);
    await settle(paper);
    for (let i = 0; i < 8 && (await paper.boundingBox())!.width <= 820; i++) {
      const was = (await paper.boundingBox())!.width;
      await page.getByRole("button", { name: "Zoom in" }).click();
      await expect.poll(async () => (await paper.boundingBox())!.width).toBeGreaterThan(was + 1);
      await settle(paper);
    }
    expect((await paper.boundingBox())!.width, "the page grown wider than the room").toBeGreaterThan(820);
    await page.getByRole("button", { name: /^Same roots · / }).click();
    await expect(sheet(page)).toBeVisible();
    await settle(sheet(page));
    const card = (await sheet(page).boundingBox())!;
    await expect
      .poll(async () => {
        // The verse begins at the right-hand end of its topmost line.
        const lines = (await litLineBoxes(page)).filter((line) => line.width > 0);
        if (!lines.length) return Number.POSITIVE_INFINITY;
        const first = lines.filter((line) => line.y < lines[0]!.y + line.height / 2);
        return Math.max(...first.map((line) => line.x + line.width)) - card.x;
      }, { message: "how far the verse's first word stands under the list", timeout: 8_000 })
      .toBeLessThanOrEqual(0);
  });

  test("an iPad held upright keeps the verse being recited above the open note", async ({ browser }) => {
    // Walking the pitch in the iPad app, 2026-10-10: a run started from a verse
    // with its note open across the foot of the page, and as the recitation
    // moved down the page the light went on under the note, out of the room's
    // sight. The page lifted only the verse the note was about.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    await page.goto("/#/hafs-kfqc/2:46?view=one");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));
    const at = await ayahTarget(page, "#verse-53");
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu", { name: /^More for / }).getByRole("menuitem", { name: "Play to" }).click();
    // The run's last verse lies under the note, where no finger reaches it, so
    // it is picked from the keyboard.
    await verse(page, 7, 55).focus();
    await page.keyboard.press("Enter");
    await expect.poll(player.files).toEqual(["002046.mp3"]);
    await player.end();
    await player.end();
    await expect.poll(player.files).toEqual(["002046.mp3", "002047.mp3", "002048.mp3"]);
    // The light has moved down to the verse being recited before it is measured.
    await expect
      .poll(() =>
        page
          .locator("#hifth-overlay [data-hl-group='selection']")
          .evaluateAll((els) => [...new Set(els.map((el) => (el.getAttribute("data-hl-key") ?? "?").split("/").pop()))]),
      )
      .toEqual(["2:48"]);
    await expect(sheet(page)).toBeVisible();
    // The note stood aside while the run's end was picked and slides back as
    // the run starts, and the page moves for it: measure once both are still.
    let last = "";
    await expect
      .poll(async () => {
        const card = (await sheet(page).boundingBox())!;
        const lines = await litLineBoxes(page);
        const now = JSON.stringify([card, lines]);
        const still = now === last;
        last = now;
        return still && lines.length > 0 && lines.every((line) => !overlaps(line, card));
      }, { message: "the verse being recited is clear of the note", intervals: [150, 150, 200, 300], timeout: 8_000 })
      .toBe(true);
    await context.close();
  });

  test("an iPad held upright, closing the note glides the page back down rather than jumping", async ({ browser }) => {
    // Walking the hand-off, 2026-10-11: with the note up over the page's foot,
    // the page may sit higher than the screen otherwise allows, so a verse low
    // on it shows above the note. Closing the note took that room away, and the
    // page fell some 400 px in one frame, the verse with it (docs/PLAN.md,
    // item 71). It glides down now. The note goes at once, so for the glide the
    // strip it covered shows the desk; never more than that strip.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:46?view=one");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));
    await settle(pageSvg(page, 7));
    const noteTop = (await sheet(page).boundingBox())!.y;
    // Each frame from the press on: the top and the foot of the leaf the page
    // is drawn on, and the frame's own time. It records until told to stop, not
    // for a set number of frames: on a busy laptop frames come late, and a set
    // number once ended before the page had landed (2026-12-22).
    type Step = { top: number; foot: number; at: number };
    await page.evaluate(() => {
      const w = window as unknown as { __trail: { top: number; foot: number; at: number }[]; __trailOn: boolean };
      w.__trail = [];
      w.__trailOn = true;
      const leaf = document.querySelector('svg[aria-labelledby="page-label-7"]')!.parentElement!;
      const step = (at: number) => {
        const b = leaf.getBoundingClientRect();
        w.__trail.push({ top: b.top, foot: b.bottom, at });
        if (w.__trailOn && w.__trail.length < 3_000) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    await sheet(page).getByRole("button", { name: /^Close/ }).first().click();
    await expect(sheet(page)).toHaveCount(0);
    // Down, and still for ten frames: the glide is over.
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const trail = (window as unknown as { __trail: { top: number }[] }).__trail;
            const last = trail.slice(-10);
            return last.length === 10 && last[0]!.top > trail[0]!.top + 1 && last.every((s) => Math.abs(s.top - last[0]!.top) < 0.01);
          }),
        { message: "the page comes down and stands still", timeout: 15_000 },
      )
      .toBe(true);
    const { trail, glideMs } = await page.evaluate(() => {
      const w = window as unknown as { __trail: { top: number; foot: number; at: number }[]; __trailOn: boolean };
      w.__trailOn = false;
      const raw = getComputedStyle(document.documentElement).getPropertyValue("--dur-hop").trim();
      return { trail: w.__trail, glideMs: raw.endsWith("ms") ? parseFloat(raw) : parseFloat(raw) * 1000 };
    }) as { trail: Step[]; glideMs: number };
    const frame = await pageSvg(page, 7).evaluate((svg) => svg.closest("[aria-busy]")!.getBoundingClientRect().bottom);
    const tops = trail.map((t) => t.top);
    const fell = tops.at(-1)! - tops[0]!;
    const steps = tops.slice(1).map((top, i) => top - tops[i]!);
    const path = tops.map(Math.round).filter((top, i, all) => i === 0 || top !== all[i - 1]).join(" ");
    // A glide is seen part of the way down; a jump is at the top in one frame
    // and at the foot in the next. This holds however late the frames come. The
    // test once counted the most the page moved in one frame, which a busy
    // laptop fails with a true glide: one late frame carried 58 px of 82.
    const partWay = trail.filter((t) => t.top > tops[0]! + 1 && t.top < tops.at(-1)! - 1).length;
    expect(partWay, `frames that show the page part of the way down, of ${Math.round(fell)} px: ${path}`).toBeGreaterThanOrEqual(3);
    // And it starts slowly, measured against time, not frames: a quarter of the
    // glide's time after it first moves, the page is under half way. (An eased
    // glide is under a fifth of the way by then; a jump is all the way.)
    expect(glideMs, "the glide's own time, from the page").toBeGreaterThan(100);
    const moved = trail.findIndex((t) => t.top > tops[0]! + 0.5);
    const from = trail[Math.max(0, moved - 1)]!.at;
    const early = trail.filter((t) => t.at > from && t.at - from <= glideMs / 4);
    expect(
      Math.max(0, ...early.map((t) => t.top - tops[0]!)),
      `how far the page is ${Math.round(glideMs / 4)} ms after it first moves, of ${Math.round(fell)} px: ${path}`,
    ).toBeLessThan(fell * 0.5);
    expect(Math.min(...steps), `always down, never back up: ${path}`).toBeGreaterThan(-1);
    expect(tops.at(-1)!, "and ends lower than it began").toBeGreaterThan(tops[0]!);
    expect(Math.min(...trail.map((t) => t.foot)), "the page's foot uncovers no more than the note's strip").toBeGreaterThanOrEqual(noteTop - 1);
    expect(Math.abs(trail.at(-1)!.foot - frame), "and lands with its foot on the frame's foot").toBeLessThanOrEqual(1);
    await context.close();
  });

  test("an iPad held upright, closing the note slides it away with the page, so the desk never shows", async ({ browser }) => {
    // Walking the hand-off, 2026-10-11: the page glides back down when the
    // note closes, but the note went in one frame, so for half a second the
    // strip it covered showed the bare desk under the page, some 370 px of it
    // (docs/PLAN.md, item 72). A copy of the note slides down off the screen
    // now, as the page comes down after it.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:46?view=one");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));
    await settle(pageSvg(page, 7));
    const note = (await sheet(page).boundingBox())!;
    // Each frame from the press on: how many pixels, down the middle of the
    // screen from the leaf's foot to the frame's, show the desk itself rather
    // than the page or anything over it. The copy of the note that leaves
    // takes no press, so a press's own test looks through it: its box is read.
    // It records until told to stop, with how many copies of the note are up:
    // a set number of frames can run out before the press lands on a busy
    // laptop, and the check below would then pass with nothing watched.
    await page.evaluate(() => {
      const w = window as unknown as { __bare: { bare: number; copies: number }[]; __bareOn: boolean };
      w.__bare = [];
      w.__bareOn = true;
      const svg = document.querySelector('svg[aria-labelledby="page-label-7"]')!;
      const frame = svg.closest("[aria-busy]")!;
      const x = innerWidth / 2;
      const step = () => {
        const foot = svg.parentElement!.getBoundingClientRect().bottom;
        const end = frame.getBoundingClientRect().bottom;
        const over = [...document.querySelectorAll("[data-note-leaving]")].map((e) => e.getBoundingClientRect());
        let bare = 0;
        for (let y = Math.ceil(foot); y < end; y += 2) {
          if (over.some((b) => y >= b.top && y < b.bottom && x >= b.left && x < b.right)) continue;
          const el = document.elementFromPoint(x, y);
          if (el && (el.contains(frame) || (frame.contains(el) && !el.closest("svg")))) bare += 2;
        }
        w.__bare.push({ bare, copies: over.length });
        if (w.__bareOn && w.__bare.length < 3_000) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    await sheet(page).getByRole("button", { name: /^Close/ }).first().click();
    await expect(sheet(page)).toHaveCount(0);
    // The copy is gone once the page is down: nothing is left over it, and the
    // motion is over.
    await expect(page.locator("[data-note-leaving]")).toHaveCount(0);
    const frames = await page.evaluate(() => {
      const w = window as unknown as { __bare: { bare: number; copies: number }[]; __bareOn: boolean };
      w.__bareOn = false;
      return w.__bare;
    });
    expect(frames.filter((f) => f.copies > 0).length, "frames that watched the note leaving").toBeGreaterThanOrEqual(3);
    const bare = frames.map((f) => f.bare);
    expect(Math.max(...bare), `the most desk that shows in a frame, against a note ${Math.round(note.height)} px tall: ${bare.filter((b, i) => i === 0 || b !== bare[i - 1]).join(" ")}`)
      .toBeLessThan(note.height * 0.15);
    await context.close();
  });

  test("on a laptop, the note in the corner beside one page goes at once: nothing slides down there", async ({ browser }) => {
    // Building item 72, 2026-10-11: a copy slid down from the card in the
    // corner too, where the page moves sideways, not down, and the copy ended
    // half off the screen over the bar at its foot before it vanished. Only
    // the note across the page's foot leaves that way.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:46?view=one");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await settle(sheet(page));
    // Each frame from the press on: whether a copy of the note is up, and
    // whether the note itself still is. It records until told to stop: a set
    // number of frames can run out before the press lands on a busy laptop, and
    // "no copy in any frame" would then pass with nothing watched.
    type Frame = { copies: number; up: boolean };
    await page.evaluate(() => {
      const w = window as unknown as { __copies: { copies: number; up: boolean }[]; __copiesOn: boolean };
      w.__copies = [];
      w.__copiesOn = true;
      const step = () => {
        w.__copies.push({ copies: document.querySelectorAll("[data-note-leaving]").length, up: !!document.querySelector("[role=dialog]") });
        if (w.__copiesOn && w.__copies.length < 3_000) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    await sheet(page).getByRole("button", { name: /^Close/ }).first().click();
    await expect(sheet(page)).toHaveCount(0);
    // Twenty frames with the note gone: a copy that slid down would be in them.
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __copies: { up: boolean }[] }).__copies.filter((f) => !f.up).length))
      .toBeGreaterThanOrEqual(20);
    const copies = (await page.evaluate(() => {
      const w = window as unknown as { __copies: unknown; __copiesOn: boolean };
      w.__copiesOn = false;
      return w.__copies;
    })) as Frame[];
    expect(copies.some((f) => f.up), "the recording began while the note was up").toBe(true);
    expect(Math.max(...copies.map((f) => f.copies)), "no copy of the card in any frame").toBe(0);
    await context.close();
  });

  test("an iPad held upright, a look-alike list taking the note's place rises over the note sliding away, not under it", async ({ browser }) => {
    // Walking the hand-offs, 2026-10-11: the list rose into its place while
    // the copy of the note was still sliding down over it, two drawers stacked
    // for a moment, the look one drawer at a time had put an end to
    // (docs/PLAN.md, item 74). The note slides away beneath what replaces it.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:49?view=one");
    await expect(page.getByRole("dialog", { name: /2:49/ })).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));
    // Each frame from the press on, while both are up: whether the copy of the
    // note stands on a lower layer than the list.
    await page.evaluate(() => {
      const w = window as unknown as { __under: string[]; __frames: number; __framesOn: boolean };
      w.__under = [];
      w.__frames = 0;
      w.__framesOn = true;
      const step = () => {
        const copy = document.querySelector("[data-note-leaving]");
        const list = [...document.querySelectorAll("[role=dialog]")].find((e) => e.getBoundingClientRect().height > 0);
        if (copy && list) {
          const z = (e: Element) => Number(getComputedStyle(e).zIndex) || 0;
          w.__under.push(z(copy) < z(list) ? "under" : `over:${z(copy)}/${z(list)}`);
        }
        if (w.__framesOn && ++w.__frames < 3_000) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    await page.locator('button[data-direction="later"]').click();
    await expect(page.getByRole("dialog", { name: /later/i })).toBeVisible();
    // It records until the copy of the note is gone, not for a set number of
    // frames: on a busy laptop those can run out before the two are up together.
    await expect(page.locator("[data-note-leaving]")).toHaveCount(0);
    const under = await page.evaluate(() => {
      const w = window as unknown as { __under: string[]; __framesOn: boolean };
      w.__framesOn = false;
      return w.__under;
    });
    expect(under.length, "frames with both the copy and the list up").toBeGreaterThan(0);
    expect(under.filter((u) => u !== "under"), "frames with the copy over the list").toEqual([]);
    await context.close();
  });

  test("an iPad held upright, a long press with the note up keeps its menu beside the verse as the page comes down", async ({ browser }) => {
    // Walking the hand-offs, 2026-10-11: the note gives way to a long press's
    // menu, so the page glides some 400 px down to fill the screen, and the
    // menu stayed where it opened, over a verse two lines up, not the one it
    // is for (docs/PLAN.md, item 73).
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:46?view=one");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));
    await settle(pageSvg(page, 7));
    const note = (await sheet(page).boundingBox())!;
    // The held verse's line that shows above the note.
    const lines = async () =>
      (await verse(page, 7, 53).evaluateAll((els) =>
        els.map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0).map((b) => ({ top: b.top, bottom: b.bottom })),
      ));
    const at = (await lines()).find((b) => b.bottom < note.y)!;
    expect(at, "a line of the verse in sight above the note").toBeTruthy();
    await page.mouse.move(512, (at.top + at.bottom) / 2);
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.mouse.up();
    const small = page.getByRole("menu", { name: /^More for .*2:46/ });
    await expect(small).toBeVisible();
    await expect(sheet(page)).toHaveCount(0);
    await settle(pageSvg(page, 7));
    await page.waitForTimeout(300);
    const m = (await small.boundingBox())!;
    const gaps = (await lines()).map((b) => Math.max(b.top - (m.y + m.height), m.y - b.bottom, 0));
    expect(Math.min(...gaps), `pixels between the menu and the nearest line of its verse: ${gaps.map(Math.round).join(" ")}`)
      .toBeLessThan(40);
    await context.close();
  });

  test("a run that took the page along ends with its verse's tools up, not its note", async ({ browser }) => {
    // Walking the pitch in the iPad app, 2026-10-10: a surah played from its
    // corner went to the surah's start, turned with the recitation, and at the
    // end lit the last verse, which here opens that verse's note: a note the
    // presenter never asked for, over the page, with no Play in reach. The end
    // lights the verse with its tools up; the note is one tap away.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    await page.goto("/#/hafs-kfqc/p563?view=one");
    await expect(pageSvg(page, 563)).toBeVisible({ timeout: 20_000 });
    const head = (await page.locator('[data-host-page="563"] [data-running-head="surah"]').boundingBox())!;
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu").getByRole("menuitem", { name: "Play", exact: true }).click();
    await expect.poll(player.files).toEqual(["067001.mp3"]);
    for (let n = 2; n <= 30; n++) await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("067030.mp3");
    await page.waitForTimeout(400);
    await player.end();
    await expect
      .poll(() =>
        page
          .locator("#hifth-overlay [data-hl-group='selection']")
          .evaluateAll((els) => [...new Set(els.map((el) => (el.getAttribute("data-hl-key") ?? "?").split("/").pop()))]),
      )
      .toEqual(["67:30"]);
    const tools = page.getByRole("region", { name: /^Tools for / });
    await expect(tools.getByRole("button", { name: /^Listen to .*67:30$/ })).toBeVisible();
    await expect(sheet(page)).toHaveCount(0);
    // Shut, but a press away: its button is on the verse's tools.
    const note = tools.getByRole("button", { name: / commentary$/ });
    await expect(note).toBeVisible();
    await expect(note).toHaveAttribute("aria-expanded", "false");
    await context.close();
  });

  test("the number of the verse being recited opens its note without stopping the recitation", async ({ browser }) => {
    // Walking a note opened mid-run, 2026-10-11: a presenter plays a surah from
    // its corner and, while a verse is heard, taps that verse's number to show
    // the room its note. The sound stopped at the tap, before the menu was even
    // up, because choosing a verse stopped whatever was playing, even the verse
    // being played (docs/PLAN.md, item 76). A tap on any other verse still ends it.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    const playing = () => page.evaluate(() => !(window as unknown as { __player: HTMLMediaElement }).__player.paused);
    await page.goto("/#/hafs-kfqc/p2?view=one");
    await expect(pageSvg(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const head = (await page.locator('[data-host-page="2"] [data-running-head="surah"]').boundingBox())!;
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu").getByRole("menuitem", { name: "Play", exact: true }).click();
    await expect.poll(player.files).toEqual(["002001.mp3"]);
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3"]);
    await expect.poll(playing).toBe(true);

    const number = pageSvg(page, 2).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:2"]');
    await settle(number);
    const at = (await number.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await page.getByRole("menu", { name: /2:2/ }).getByRole("menuitem", { name: /Commentary/ }).click();
    await expect(sheet(page)).toBeVisible();
    expect(await playing(), "the verse is still being heard").toBe(true);
    expect(await player.files()).toEqual(["002001.mp3", "002002.mp3"]);
    // And the run goes on to the next verse, with the note up.
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3", "002003.mp3"]);
    await expect.poll(playing).toBe(true);
    await expect(sheet(page)).toBeVisible();

    // Another verse's number still ends the run.
    const other = pageSvg(page, 2).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:1"]');
    await settle(other);
    const there = (await other.boundingBox())!;
    await page.mouse.click(there.x + there.width / 2, there.y + there.height / 2);
    await expect.poll(playing).toBe(false);
    await context.close();
  });

  test("with the note up over a recitation, the note's own Pause stops the sound and keeps the note", async ({
    browser,
  }) => {
    // Found with item 76, 2026-10-11: the note takes the place of the verse's
    // tools, where Pause lives, so the one way left to stop the sound was the
    // verse's number, and tapping it closed the note the presenter was showing
    // (docs/PLAN.md, item 77). The note carries the recitation's Pause while a
    // run plays.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    const playing = () => page.evaluate(() => !(window as unknown as { __player: HTMLMediaElement }).__player.paused);
    await page.goto("/#/hafs-kfqc/p2?view=one");
    await expect(pageSvg(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const head = (await page.locator('[data-host-page="2"] [data-running-head="surah"]').boundingBox())!;
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu").getByRole("menuitem", { name: "Play", exact: true }).click();
    await expect.poll(player.files).toEqual(["002001.mp3"]);
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3"]);
    const number = pageSvg(page, 2).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:2"]');
    await settle(number);
    const at = (await number.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await page.getByRole("menu", { name: /2:2/ }).getByRole("menuitem", { name: /Commentary/ }).click();
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page)).toHaveAttribute("aria-label", /2:2\b/);
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3", "002003.mp3"]);

    // Named for the verse being heard, not the note's.
    const pause = sheet(page).getByRole("button", { name: /^Pause .*2:3$/ });
    await expect(pause).toBeVisible();
    await pause.click();
    await expect.poll(playing).toBe(false);
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page)).toHaveAttribute("aria-label", /2:2\b/);
    // And it picks the run up again from where it stopped.
    await sheet(page).getByRole("button", { name: /^Listen to .*2:3$/ }).click();
    await expect.poll(playing).toBe(true);
    await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("002004.mp3");
    await context.close();
  });

  test("with the note up, the recitation turning the page leaves the note up, with a way back to its verse", async ({
    browser,
  }) => {
    // Walking a run past a page turn in the iPad app, 2026-10-11: a presenter
    // reading a note to the room had it closed, perhaps mid-sentence, when the
    // recitation reached the next page and took the page along. The presenter
    // did not turn, so the note stays up, names its verse, and offers the way
    // back to it (docs/PLAN.md, item 78; owner, 2026-10-11).
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    const playing = () => page.evaluate(() => !(window as unknown as { __player: HTMLMediaElement }).__player.paused);
    await page.goto("/#/hafs-kfqc/p2?view=one");
    await expect(pageSvg(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const head = (await page.locator('[data-host-page="2"] [data-running-head="surah"]').boundingBox())!;
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu").getByRole("menuitem", { name: "Play", exact: true }).click();
    await expect.poll(player.files).toEqual(["002001.mp3"]);
    // The note opens on a verse early on the page, as the iPad walk did, so
    // the recitation goes on under it before it reaches the turn.
    for (let n = 2; n <= 3; n++) await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("002003.mp3");
    const number = pageSvg(page, 2).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:3"]');
    await settle(number);
    const at = (await number.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await page.getByRole("menu", { name: /2:3/ }).getByRole("menuitem", { name: /Commentary/ }).click();
    await expect(sheet(page)).toHaveAttribute("aria-label", /2:3\b/);
    for (let n = 4; n <= 5; n++) await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("002005.mp3");
    // The page rises to keep 2:5 clear of the note, as it would with a person
    // listening, before the recitation reaches the turn.
    const noteTop = (await sheet(page).boundingBox())!.y;
    await expect
      .poll(() =>
        pageSvg(page, 2)
          .locator("[data-hl-group='selection']")
          .evaluateAll((els) => Math.max(...els.map((el) => el.getBoundingClientRect().bottom))),
      )
      .toBeLessThanOrEqual(noteTop);
    await settle(pageSvg(page, 2).locator("[data-hl-group='selection']").first());

    // The recitation goes on to the next page, and takes the page with it.
    await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("002006.mp3");
    await expect(pageSvg(page, 3)).toBeVisible();
    await page.waitForTimeout(600);
    expect(await playing(), "the recitation plays on").toBe(true);
    await expect(sheet(page), "the note the presenter was reading stays up").toBeVisible();
    await expect(sheet(page)).toHaveAttribute("aria-label", /2:3\b/);
    // And the verse now being recited is lit, and in sight, on the page it
    // turned to. The page had been raised to keep the note's verse clear of
    // the note, and the turn carried that over: the first verse of the new
    // page sat lit above the top of the screen until the next verse began
    // (the iPad app, 2026-10-11).
    await expect
      .poll(() =>
        pageSvg(page, 3)
          .locator("[data-hl-group='selection']")
          .evaluateAll((els) =>
            [
              ...new Set(
                els
                  .filter((el) => {
                    const r = el.getBoundingClientRect();
                    return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight;
                  })
                  .map((el) => (el.getAttribute("data-hl-key") ?? "?").split("/").pop()),
              ),
            ],
          ),
      )
      .toEqual(["2:6"]);

    // Its verse is off the page now; the note offers the way back to it.
    const back = sheet(page).getByRole("button", { name: /^Back to .*2:3$/ });
    await expect(back).toBeVisible();
    // A picture for whoever walks it next; test-results is not committed.
    await page.screenshot({ path: test.info().outputPath("note-kept-after-run-turn.png") });
    await back.click();
    await expect(pageSvg(page, 2)).toBeVisible();
    await expect(sheet(page)).toHaveAttribute("aria-label", /2:3\b/);
    await expect(back, "on its verse's page the way back has nothing left to do").toHaveCount(0);
    await context.close();
  });

  test("a note kept up over a recitation, closed once the page has moved on, lets its verse go", async ({
    browser,
  }) => {
    // Rehearsing the pitch in the iPad app from a fresh install, 2026-10-13: a
    // note kept up as the recitation took the page along (item 78), then
    // closed, left its verse chosen though it was off the page shown, so the
    // app went on saying the reader was at that verse (the Mac's window title
    // reads it) while the room watched another page, and the next move had
    // nothing chosen on the page to act from. Closed there, the note lets its
    // verse go, as a turn by hand does.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    const playing = () => page.evaluate(() => !(window as unknown as { __player: HTMLMediaElement }).__player.paused);
    await page.goto("/#/hafs-kfqc/p2?view=one");
    await expect(pageSvg(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const head = (await page.locator('[data-host-page="2"] [data-running-head="surah"]').boundingBox())!;
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu").getByRole("menuitem", { name: "Play", exact: true }).click();
    await expect.poll(player.files).toEqual(["002001.mp3"]);
    for (let n = 2; n <= 3; n++) await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("002003.mp3");
    const number = pageSvg(page, 2).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:3"]');
    await settle(number);
    const at = (await number.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await page.getByRole("menu", { name: /2:3/ }).getByRole("menuitem", { name: /Commentary/ }).click();
    await expect(sheet(page)).toHaveAttribute("aria-label", /2:3\b/);
    for (let n = 4; n <= 6; n++) await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("002006.mp3");
    await expect(pageSvg(page, 3)).toBeVisible();
    await expect(sheet(page), "the note is kept up over the turn").toBeVisible();
    await expect.poll(() => page.evaluate(() => location.hash)).toMatch(/\/2:3\b/);

    // The note may still be finding its place after the turn; a press while it
    // moves can miss its Close (once in Firefox, under the full suite's load).
    await settle(sheet(page));
    await sheet(page).getByRole("button", { name: "Close" }).click();
    await expect(sheet(page)).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => location.hash), { message: "the app says where the reader is: the page shown" })
      .toMatch(/\/p3\b/);
    expect(await playing(), "the recitation plays on").toBe(true);
    // Nothing of the closed note's verse is left in hand on a page it is not on.
    await expect(page.getByRole("region", { name: /^Tools for .*2:3$/ })).toHaveCount(0);
    await context.close();
  });

  for (const locale of ["en-US", "ar"]) {
    test(`the first screen's hint stands clear of the Mark up button on an iPad on its side (${locale})`, async ({ browser }) => {
      // In English the hint ran into the button with no space between them:
      // the row is laid out right to left for the mus'haf, and the button's
      // space was on the side its own language ends, the screen's edge.
      const context = await browser.newContext({ viewport: { width: 1376, height: 1032 }, hasTouch: true, locale });
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
      const page = await context.newPage();
      await page.goto("/");
      const hint = page.locator("footer").getByText(locale === "ar" ? /\u0644\u062a\u0642\u0631\u0623/ : /to read its/);
      await expect(hint).toBeVisible({ timeout: 20_000 });
      const markUp = page.locator("[data-pen-home='bottom'] button[aria-expanded]");
      // Once in 243 runs the button was not there for 10 seconds with the hint in sight
      // (2026-12-23), and the failure said only "not found". Now it says where the tools
      // are instead and whether the page thinks a finger is the pointer: a strip means the
      // app read this screen as a computer's.
      await expect
        .poll(
          async () => {
            if (await markUp.isVisible()) return "there";
            return page.evaluate(() => {
              const homes = [...document.querySelectorAll<HTMLElement>("[data-pen-home]")].map((el) => el.dataset.penHome);
              // {saw: …} is what the history of second tries keeps (scripts/second-tries.mjs).
              return `{saw: not there; tools at [${homes.join(", ")}]; finger pointer: ${matchMedia("(pointer: coarse)").matches}; window ${innerWidth}x${innerHeight}}`;
            });
          },
          { message: "the Mark up button in the bottom row", timeout: 10_000 },
        )
        .toBe("there");
      const [h, m] = [(await hint.boundingBox())!, (await markUp.boundingBox())!];
      // The button stands at the row's right, the hint to its left.
      expect(m.x - (h.x + h.width), "space between the hint and the button").toBeGreaterThanOrEqual(8);
      await context.close();
    });
  }

  for (const locale of ["en-US", "ar"]) {
    test(`on its side, a note kept up over a recitation on other pages lies clear of the verse being recited (${locale})`, async ({
      browser,
    }) => {
      // Walking the visit in the iPad app in Arabic, 2026-10-12: a surah
      // played from its corner with a note open took the book to the surah's
      // first pages, and the note, kept up, fell back to the side the chrome
      // reads from. In Arabic that is the left page, the one being recited, and
      // the card hid most of the lit verse. In English it happened to lie over
      // the other page.
      const context = await browser.newContext({ viewport: { width: 1366, height: 1024 }, hasTouch: true, locale });
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
      const page = await context.newPage();
      const player = await fakePlayer(page);
      await page.goto("/#/hafs-kfqc/2:48");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await settle(sheet(page));
      const note = (await sheet(page).boundingBox())!;
      const heads = page.locator('[data-host-page] [data-running-head="surah"]:visible');
      let head: Box | null = null;
      for (const h of await heads.all()) {
        const b = await h.boundingBox();
        if (b && b.width > 0 && !overlaps(b, note)) head = b;
      }
      expect(head, "a surah's corner is in sight beside the note").not.toBeNull();
      await page.mouse.move(head!.x + head!.width / 2, head!.y + head!.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(600);
      await page.mouse.up();
      const play = locale === "ar" ? "\u062a\u0644\u0627\u0648\u0629" : "Play";
      await page.getByRole("menu").getByRole("menuitem", { name: play, exact: true }).click();
      await expect.poll(player.files).toEqual(["002001.mp3"]);
      await expect(pageSvg(page, 2)).toBeVisible();
      await expect(sheet(page), "the note stays up").toBeVisible();
      // On down the page, where the card would reach it from either corner.
      for (let n = 2; n <= 5; n++) await player.end();
      await expect.poll(async () => (await player.files()).at(-1)).toBe("002005.mp3");
      await settle(sheet(page));
      expect(await sideOf(page, sheet(page)), "the note lies over the other page").not.toBe(
        await sideOf(page, pageSvg(page, 2)),
      );
      await expect
        .poll(async () => {
          const card = (await sheet(page).boundingBox())!;
          const lit = await litLineBoxes(page);
          if (!lit.length) return "nothing lit";
          return lit.some((b) => overlaps(b, card)) ? "under the note" : "clear";
        })
        .toBe("clear");
      await context.close();
    });
  }

  for (const locale of ["en-US", "ar"]) {
    test(`on an iPad mini on its side, a note read to its end leaves its verse in sight (${locale})`, async ({ browser }) => {
      // Walking the visit in the iPad app on the mini held sideways,
      // 2026-10-12: the screen is too short for the laptop layout, so the note
      // stands as a card in a corner, clear of its verse. Read to its end, the
      // card grew to the full height of its corner and lay over the verse: a
      // quarter of it in English, half in Arabic, where the card is on the left.
      const context = await browser.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true, locale });
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
      const page = await context.newPage();
      await page.goto("/#/hafs-kfqc/2:48");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await settle(sheet(page));
      const under = async () => {
        const card = (await sheet(page).boundingBox())!;
        const lit = (await litLineBoxes(page)).filter((b) => b.width > 0);
        if (!lit.length) return { lit: 0, firstWordUnder: false, share: 0 };
        const area = (b: Box) => b.width * b.height;
        const cut = (b: Box) =>
          Math.max(0, Math.min(b.x + b.width, card.x + card.width) - Math.max(b.x, card.x)) *
          Math.max(0, Math.min(b.y + b.height, card.y + card.height) - Math.max(b.y, card.y));
        // The verse begins at the right-hand end of its topmost line.
        const top = lit.filter((b) => b.y < lit[0]!.y + b.height / 2);
        const start = Math.max(...top.map((b) => b.x + b.width));
        const startY = top[0]!.y + top[0]!.height / 2;
        const firstWordUnder = start - 1 > card.x && start - 1 < card.x + card.width && startY > card.y && startY < card.y + card.height;
        const share = lit.reduce((s, b) => s + cut(b), 0) / lit.reduce((s, b) => s + area(b), 0);
        return { lit: lit.length, firstWordUnder, share: Math.round(share * 100) };
      };
      // Looked for, not read once. With every core busy, 7 of 80 runs read 7 to 9 percent
      // of the verse under the card straight after the card settled; looked for, 160 of 160
      // found it clear (2026-12-23). What still moves in that moment was not looked at.
      await expect
        .poll(
          async () => {
            const u = await under();
            return u.lit > 0 && !u.firstWordUnder && u.share === 0 ? "clear" : JSON.stringify(u);
          },
          { message: "opened, the card stands clear of its verse", timeout: 10_000 },
        )
        .toBe("clear");
      await sheet(page).evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
      await expect(sheet(page), "read to its end, the card grows").toHaveAttribute("data-tall", "true");
      await settle(sheet(page));
      await expect
        .poll(async () => {
          const u = await under();
          return u.lit > 0 && !u.firstWordUnder && u.share <= 10 ? "in sight" : JSON.stringify(u);
        }, { message: "how much of the verse the grown card covers", timeout: 8_000 })
        .toBe("in sight");
      await context.close();
    });
  }

  for (const locale of ["en-US", "ar"]) {
    test(`on an iPad mini on its side, a freshly opened note on a long verse leaves the verse in sight (${locale})`, async ({ browser }) => {
      // Walking the demo's headline verse on the mini held sideways,
      // 2026-10-12: 2:255 at the zoom its link lands at is too tall to lift
      // above the note's card, which opened over the end of its lines, a
      // quarter of the verse. The page only moved aside once the note was read
      // to its end (plan items 89 and 92).
      const context = await browser.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true, locale });
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
      const page = await context.newPage();
      await page.goto("/#/hafs-kfqc/2:255");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await settle(sheet(page));
      await expect
        .poll(async () => {
          const card = (await sheet(page).boundingBox())!;
          const lit = (await litLineBoxes(page)).filter((b) => b.width > 0);
          if (!lit.length) return "nothing lit";
          const cut = (b: Box) =>
            Math.max(0, Math.min(b.x + b.width, card.x + card.width) - Math.max(b.x, card.x)) *
            Math.max(0, Math.min(b.y + b.height, card.y + card.height) - Math.max(b.y, card.y));
          const share = lit.reduce((s, b) => s + cut(b), 0) / lit.reduce((s, b) => s + b.width * b.height, 0);
          const view = page.viewportSize()!;
          const off = lit.some((b) => b.x < -1 || b.x + b.width > view.width + 1 || b.y < -1 || b.y + b.height > view.height + 1);
          return share === 0 && !off ? "in sight" : `share=${Math.round(share * 100)}% off-screen=${off}`;
        }, { message: "how much of the verse the note covers", timeout: 8_000 })
        .toBe("in sight");
      await context.close();
    });
  }

  for (const locale of ["en-US", "ar"]) {
    test(`on an iPad mini on its side, the look-alike buttons ride the top row of a note the page moved aside for (${locale})`, async ({ browser }) => {
      // The same walk, on a long verse with a look-alike (3:84): with the page
      // moved aside for the freshly opened note, the button stayed in its own
      // corner on the right, over the page in Arabic, where the note stands on
      // the left, and in English 8 pixels past the card's edge (plan item 92).
      const context = await browser.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true, locale });
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
      const page = await context.newPage();
      await page.goto("/#/hafs-kfqc/3:84");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await settle(sheet(page));
      const chips = page.locator("button[data-direction]");
      await expect(chips.first()).toBeVisible();
      await expect
        .poll(async () => {
          const card = (await sheet(page).boundingBox())!;
          const close = (await sheet(page).getByRole("button", { name: locale === "ar" ? "\u0625\u063a\u0644\u0627\u0642" : "Close" }).first().boundingBox())!;
          const paper = (await pageSvg(page, 61).boundingBox())!;
          const meets = (a: Box, b: Box) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
          const out: string[] = [];
          for (const chip of await chips.all()) {
            const c = (await chip.boundingBox())!;
            if (meets(c, paper)) out.push("on the page");
            if (meets(c, close)) out.push("on Close");
            if (c.x < card.x - 0.5 || c.x + c.width > card.x + card.width + 0.5 || c.y < card.y - 0.5) out.push("outside the card");
          }
          if (!out.length) return "on the card";
          // Once in 243 runs a button stayed outside the card for 8 seconds (2026-12-23) and
          // the failure gave no edges. Numbers and the holders' own states only, no words.
          const edges = (b: Box) => `${Math.round(b.x)}..${Math.round(b.x + b.width)} x ${Math.round(b.y)}..${Math.round(b.y + b.height)}`;
          const states = await page.evaluate(() => {
            const of = (el: HTMLElement | null, names: string[]) => (el ? names.map((n) => `${n}=${el.dataset[n] ?? "-"}`).join(" ") : "none");
            const rail = document.querySelector<HTMLElement>("button[data-direction]")?.parentElement ?? null;
            const note = document.querySelector<HTMLElement>("[role=dialog][data-panel]");
            return `buttons' holder: ${of(rail, ["seated", "card", "crossed", "beside", "home", "away"])}; note: ${of(note, ["side", "standing", "tall"])}`;
          });
          const boxes = await Promise.all((await chips.all()).map(async (chip) => edges((await chip.boundingBox())!)));
          // {saw: …} is what the history of second tries keeps (scripts/second-tries.mjs).
          return `{saw: ${out.join(", ")}; buttons ${boxes.join(" | ")}; card ${edges(card)}; ${states}}`;
        }, { message: "where the look-alike buttons stand", timeout: 8_000 })
        .toBe("on the card");
      await context.close();
    });
  }

  test("with the note up over a recitation, turning the page by hand keeps the sound going", async ({ browser }) => {
    // Walking the note's hand-offs with a surah playing, 2026-10-11: with the
    // note open on the verse being heard, a page turned by key or by swipe
    // stopped the recitation. The turn let go of the chosen verse, and letting
    // go of a verse stopped the sound, though a page turned by hand during a
    // recitation is meant to leave it playing (docs/PLAN.md, items 59 and 79).
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    const playing = () => page.evaluate(() => !(window as unknown as { __player: HTMLMediaElement }).__player.paused);
    await page.goto("/#/hafs-kfqc/p2?view=one");
    await expect(pageSvg(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const head = (await page.locator('[data-host-page="2"] [data-running-head="surah"]').boundingBox())!;
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu").getByRole("menuitem", { name: "Play", exact: true }).click();
    await expect.poll(player.files).toEqual(["002001.mp3"]);
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3"]);
    const number = pageSvg(page, 2).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:2"]');
    await settle(number);
    const at = (await number.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await page.getByRole("menu", { name: /2:2/ }).getByRole("menuitem", { name: /Commentary/ }).click();
    await expect(sheet(page)).toBeVisible();
    expect(await playing()).toBe(true);

    await page.keyboard.press("ArrowLeft");
    await expect(pageSvg(page, 3)).toBeVisible();
    await page.waitForTimeout(600);
    expect(await playing(), "the verse is still being heard on the page turned to").toBe(true);
    expect(await player.files()).toEqual(["002001.mp3", "002002.mp3"]);
    // And the run goes on to the next verse from there.
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3", "002003.mp3"]);
    await expect.poll(playing).toBe(true);
    await context.close();
  });

  test("with the note up while the recitation has moved past its verse, turning the page by hand keeps the sound going", async ({
    browser,
  }) => {
    // Found again one verse later, 2026-10-11: the fix for item 79 spared only
    // the verse still being heard, but a presenter reads a note while the
    // recitation goes on, so by the time they turn the page the note's verse is
    // one already heard, and the turn stopped the sound (docs/PLAN.md, item 80).
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    const playing = () => page.evaluate(() => !(window as unknown as { __player: HTMLMediaElement }).__player.paused);
    await page.goto("/#/hafs-kfqc/p2?view=one");
    await expect(pageSvg(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const head = (await page.locator('[data-host-page="2"] [data-running-head="surah"]').boundingBox())!;
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu").getByRole("menuitem", { name: "Play", exact: true }).click();
    await expect.poll(player.files).toEqual(["002001.mp3"]);
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3"]);
    const number = pageSvg(page, 2).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:2"]');
    await settle(number);
    const at = (await number.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await page.getByRole("menu", { name: /2:2/ }).getByRole("menuitem", { name: /Commentary/ }).click();
    await expect(sheet(page)).toBeVisible();
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3", "002003.mp3"]);
    await expect(sheet(page)).toHaveAttribute("aria-label", /2:2\b/);

    await page.keyboard.press("ArrowLeft");
    await expect(pageSvg(page, 3)).toBeVisible();
    await page.waitForTimeout(600);
    expect(await playing(), "the next verse is still being heard on the page turned to").toBe(true);
    await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("002004.mp3");
    await expect.poll(playing).toBe(true);
    await context.close();
  });

  test("with the note up over a recitation, following one of its references to another verse ends the recitation", async ({
    browser,
  }) => {
    // The other side of items 79 and 80: a page turned by hand keeps the sound,
    // but a hop to another verse is choosing that verse, so the recitation
    // stops there, as a tap on another verse's number does (docs/PLAN.md, item 81).
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    const player = await fakePlayer(page);
    const playing = () => page.evaluate(() => !(window as unknown as { __player: HTMLMediaElement }).__player.paused);
    await page.goto("/#/hafs-kfqc/p2?view=one");
    await expect(pageSvg(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const head = (await page.locator('[data-host-page="2"] [data-running-head="surah"]').boundingBox())!;
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menu").getByRole("menuitem", { name: "Play", exact: true }).click();
    await expect.poll(player.files).toEqual(["002001.mp3"]);
    await player.end();
    await player.end();
    await expect.poll(player.files).toEqual(["002001.mp3", "002002.mp3", "002003.mp3"]);
    const number = pageSvg(page, 2).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:3"]');
    await settle(number);
    const at = (await number.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await page.getByRole("menu", { name: /2:3/ }).getByRole("menuitem", { name: /Commentary/ }).click();
    await expect(sheet(page)).toBeVisible();
    await player.end();
    await expect.poll(async () => (await player.files()).at(-1)).toBe("002004.mp3");
    await expect.poll(playing).toBe(true);

    const hop = sheet(page).getByRole("button", { name: /^(Go to|Hop to) / }).first();
    await pressInNote(hop);
    // The hop names the verse it came from; the address already left page 2
    // when 2:3 was chosen, so that alone would not show the hop happened.
    await expect.poll(() => page.evaluate(() => location.hash)).toContain("via=2:3");
    await expect.poll(playing).toBe(false);
    await context.close();
  });

  test("an iPad held upright opens on one page, and turned on its side opens the book", async ({ browser }) => {
    // Upright, two pages side by side were each half the screen wide, with
    // empty space above and below: the mus'haf read small on the very screen
    // it is shown on. One page upright and two on its side is what a reader
    // of a printed mus'haf on an iPad expects.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/p440");
    await expect(pageSvg(page, 440)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await expect(page.getByRole("radio", { name: "One page" })).toBeChecked();

    await page.setViewportSize({ width: 1366, height: 1024 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBeNull();
    await expect(page.getByRole("radio", { name: "Two pages" })).toBeChecked();
    await context.close();
  });

  test("turning an iPad on its side with a note open still shows the note's page", async ({ browser }) => {
    // Found walking the pitch in the iPad app (2026-10-08): with a note open
    // upright, turning the iPad on its side opened the book on two pages but
    // drew neither of them, only the brown desk behind the note.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await settle(sheet(page));

    await page.setViewportSize({ width: 1366, height: 1024 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBeNull();
    await expect(pageSvg(page, 439)).toBeVisible();
    await expect
      .poll(async () => {
        const box = await pageSvg(page, 439).boundingBox();
        if (!box) return "no page";
        const inView = box.x < 1366 && box.x + box.width > 0 && box.y < 1024 && box.y + box.height > 0;
        return inView && box.width > 300 ? "in sight" : `at ${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.width)} wide`;
      })
      .toBe("in sight");
    await context.close();
  });

  test("a note opened on its side stays open, clear of its verse, as the iPad is turned upright and back", async ({
    browser,
  }) => {
    // The hand-off in the room: a note is open on the iPad lying on its side,
    // it is passed across the table, and it turns upright in the new hands,
    // then back. The note should still be open, and its verse in sight and
    // not under it, each way up.
    const context = await browser.newContext({ viewport: { width: 1366, height: 1024 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBeNull();
    const clear = async (way: string, width: number, height: number) => {
      await settle(sheet(page));
      await expect.poll(async () => (await litLineBoxes(page)).length, { message: `${way}: the verse is lit` }).toBeGreaterThan(0);
      await expect
        .poll(
          async () => {
            const card = (await sheet(page).boundingBox())!;
            const lines = await litLineBoxes(page);
            const off = lines.filter((b) => b.y < 0 || b.y + b.height > height || b.x < 0 || b.x + b.width > width);
            const under = lines.filter((b) => overlaps(b, card));
            return `${off.length} off the screen, ${under.length} under the note`;
          },
          { message: `${way}: every line of the verse is in sight and clear of the note` },
        )
        .toBe("0 off the screen, 0 under the note");
    };
    await clear("on its side", 1366, 1024);

    await page.setViewportSize({ width: 1024, height: 1366 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await expect(sheet(page), "upright: the note is still open").toBeVisible();
    await clear("upright", 1024, 1366);

    await page.setViewportSize({ width: 1366, height: 1024 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBeNull();
    await expect(sheet(page), "back on its side: the note is still open").toBeVisible();
    await clear("back on its side", 1366, 1024);

    // Zoomed in to read, then handed across and turned: the two were each
    // checked alone, and the room does them one after the other.
    const zoom = page.getByRole("group", { name: "Zoom" });
    // 150%: further in, the right-hand page's line starts leave the screen's
    // edge, which is the owner's open question (docs/PLAN.md, item 67).
    for (let i = 0; i < 2; i++) await zoom.getByRole("button", { name: "Zoom in" }).click();
    await expect(zoom).toContainText("150%");
    await clear("zoomed in on its side", 1366, 1024);
    await page.setViewportSize({ width: 1024, height: 1366 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    await expect(sheet(page), "zoomed, then turned upright: the note is still open").toBeVisible();
    await clear("zoomed, then turned upright", 1024, 1366);
    await context.close();
  });

  test("zoomed in with a note over the left-hand page, each verse tapped on the right-hand page stays clear of it", async ({
    browser,
  }) => {
    // The book slides only as far as the chosen verse's own lines need. Worked
    // out for the first verse and kept for the next, it left the ends of a
    // longer verse's lines under the note (found by the review, 2026-12-31).
    const context = await browser.newContext({ viewport: { width: 1366, height: 1024 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/86:1");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await settle(sheet(page));
    const zoom = page.getByRole("group", { name: "Zoom" });
    for (let i = 0; i < 2; i++) await zoom.getByRole("button", { name: "Zoom in" }).click();
    await expect(zoom).toContainText("150%");
    // 86:1 is the 5,932nd verse. From a short one to one that runs whole lines, and back.
    for (const n of [5933, 5934, 5935, 5936, 5937, 5938]) {
      const at = verse(page, 591, n);
      const box = (await at.boundingBox())!;
      if (box.y < 80 || box.y + box.height > 1000) continue;
      await at.click();
      await expect(sheet(page)).toBeVisible();
      await settle(sheet(page));
      await expect
        .poll(
          async () => {
            const card = (await sheet(page).boundingBox())!;
            const lines = await litLineBoxes(page);
            return lines.length ? `${lines.filter((b) => overlaps(b, card)).length} under the note` : "no lit lines";
          },
          { message: `verse ${n}: every line is clear of the note` },
        )
        .toBe("0 under the note");
    }
    await context.close();
  });

  test("a Mac window with a note up, made too small for the open book and back, keeps the note and its verse in sight", async ({
    browser,
  }) => {
    // The Mac app opens at 1280 by 828; a window dragged smaller than 1024 wide
    // or 740 high shows one page instead of two. In the room the window gets
    // moved about mid-sentence, the note should not close or cover its verse.
    const context = await browser.newContext({ viewport: { width: 1280, height: 828 } });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    for (const [width, height] of [[1280, 828], [1000, 828], [1280, 700], [1280, 828]] as const) {
      const way = `at ${width} by ${height}`;
      await page.setViewportSize({ width, height });
      await expect(sheet(page), `${way}: the note is still open`).toBeVisible();
      await settle(sheet(page));
      await expect
        .poll(
          async () => {
            const card = (await sheet(page).boundingBox())!;
            const lines = await litLineBoxes(page);
            if (!lines.length) return "no lit lines";
            const off = lines.filter((b) => b.y < 0 || b.y + b.height > height || b.x < 0 || b.x + b.width > width);
            const under = lines.filter((b) => overlaps(b, card));
            return `${off.length} off the screen, ${under.length} under the note`;
          },
          { message: `${way}: every line of the verse is in sight and clear of the note` },
        )
        .toBe("0 off the screen, 0 under the note");
    }
    await context.close();
  });

  test("zoomed in with the buttons, a chosen verse low on the page stays on the screen, and the two pages stay level", async ({
    browser,
  }) => {
    // Found walking the hand-off (docs/PLAN.md, item 66): with a note open on an
    // iPad on its side, three presses of + left the verse the note is about
    // wholly below the screen, because the buttons grew the page from the middle
    // of its height. A laptop in the room zooms with these buttons.
    const context = await browser.newContext({ viewport: { width: 1366, height: 1024 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBeNull();
    await settle(sheet(page));
    const zoomIn = page.getByRole("group", { name: "Zoom" }).getByRole("button", { name: "Zoom in" });
    for (let i = 0; i < 3; i++) await zoomIn.click();
    await expect(page.getByRole("group", { name: "Zoom" })).toContainText("200%");
    await expect
      .poll(
        async () => {
          const lines = await litLineBoxes(page);
          if (!lines.length) return "no lit lines";
          const below = lines.filter((b) => b.y + b.height > 1024).length;
          const above = lines.filter((b) => b.y < 0).length;
          return `${above} above the screen, ${below} below it`;
        },
        { message: "every line of the chosen verse stays on the screen, top to bottom" },
      )
      .toBe("0 above the screen, 0 below it");
    // Both leaves of the opening, whichever pages they are.
    const tops = await page
      .locator("svg[aria-labelledby^='page-label-']:visible")
      .evaluateAll((svgs) => svgs.map((s) => Math.round(s.getBoundingClientRect().top)));
    expect(tops, "both pages of the opening are up").toHaveLength(2);
    expect(Math.abs(tops[0]! - tops[1]!), "the two pages stay level at the fold").toBeLessThan(2);
    // And back down to the whole opening, still level.
    const zoomOut = page.getByRole("group", { name: "Zoom" }).getByRole("button", { name: "Zoom out" });
    for (let i = 0; i < 3; i++) await zoomOut.click();
    await expect(page.getByRole("group", { name: "Zoom" })).toContainText("100%");
    await expect
      .poll(async () => {
        const back = await page
          .locator("svg[aria-labelledby^='page-label-']:visible")
          .evaluateAll((svgs) => svgs.map((s) => Math.round(s.getBoundingClientRect().top)));
        return back.length === 2 && Math.abs(back[0]! - back[1]!) < 2 ? "level" : back.join(" and ");
      }, { message: "zoomed back out, the two pages are still level at the fold" })
      .toBe("level");
    await context.close();
  });

  test("upright with a note open, the zoom buttons keep the chosen verse above the note", async ({ browser }) => {
    // Found the same day (docs/PLAN.md, item 68): held upright, the note lies
    // across the page's foot, and growing from the verse's middle carried its
    // last line under the note by the second press. The height now moves just
    // enough to keep the grown verse above the note; once the verse is taller
    // than the space left, its first line stays at the top, where reading starts.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await settle(sheet(page));
    const zoom = page.getByRole("group", { name: "Zoom" });
    const zoomIn = zoom.getByRole("button", { name: "Zoom in" });
    const where = async () => {
      const card = (await sheet(page).boundingBox())!;
      const lines = await litLineBoxes(page);
      if (!lines.length) return "no lit lines";
      const off = lines.filter((b) => b.y < 0 || b.y + b.height > 1366).length;
      const under = lines.filter((b) => overlaps(b, card)).length;
      return `${off} off the screen, ${under} under the note`;
    };
    // The page opens at a level of its own upright, so press until each level.
    const level = async () => Number((await zoom.textContent())?.replace(/[^0-9]/g, "") || 0);
    const pressTo = async (want: number) => {
      for (let i = 0; i < 8 && (await level()) < want; i++) {
        const was = await level();
        await zoomIn.click();
        await expect.poll(level).toBeGreaterThan(was);
      }
      expect(await level()).toBe(want);
    };
    for (const want of [200, 250]) {
      await pressTo(want);
      await expect
        .poll(where, { message: `at ${want}%, every line of the verse is on the screen top to bottom and clear of the note` })
        .toBe("0 off the screen, 0 under the note");
    }
    await pressTo(300);
    await expect
      .poll(async () => (await where()).startsWith("0 off the screen"), {
        message: "at 300%, too tall for the space above the note, the verse still starts on the screen",
      })
      .toBe(true);
    // And it starts at the top of the page's frame, where a hafiz starts reading.
    const firstLineGap = () =>
      page.evaluate(() => {
        const lines = [...document.querySelectorAll("#hifth-overlay .hl-sel")]
          .map((e) => e.getBoundingClientRect())
          .filter((b) => b.height);
        const frame = document.querySelector("#hifth-overlay")!.closest("[aria-busy]")!.getBoundingClientRect();
        return Math.round(Math.abs(Math.min(...lines.map((b) => b.top)) - frame.top));
      });
    await expect
      .poll(firstLineGap, { message: "at 300%, the verse's first line sits at the top of the page's frame" })
      .toBeLessThan(4);
    await context.close();
  });

  test("upright with a note open, tapping the verse above brings that verse into sight", async ({ browser }) => {
    // Found 2026-10-11 (docs/PLAN.md, item 70): held upright at the level the
    // page opens at, a tap on the end of the verse above switched the note to
    // it but left the page still, so that verse's first line was hidden above
    // the page's frame while its note was open beneath. The page now moves just
    // enough to show the whole of the newly chosen verse, as it does when a note
    // first opens; a verse already in sight does not move.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await settle(sheet(page));
    // And the page has come to rest with the chosen verse lit: a tap while the
    // opening glide is still under way is carried by that glide, and would pass
    // without the fix.
    let last = "";
    await expect
      .poll(async () => {
        const now = JSON.stringify(await litLineBoxes(page));
        const still = now === last && now !== "[]";
        last = now;
        return still;
      })
      .toBe(true);
    // The point a finger would press: on the verse above, in sight and clear of
    // the note, nearest the chosen verse.
    const above = await page.evaluate(() => {
      const card = [...document.querySelectorAll("[role=dialog]")].map((e) => e.getBoundingClientRect()).find((b) => b.height)!;
      const lit = [...document.querySelectorAll("#hifth-overlay .hl-sel")].map((e) => e.getBoundingClientRect());
      const litTop = Math.min(...lit.map((b) => b.top));
      const frame = document.querySelector("#hifth-overlay")!.closest("[aria-busy]")!.getBoundingClientRect();
      let best: { x: number; y: number; d: number } | null = null;
      for (const el of document.querySelectorAll("[id^='verse-']")) {
        const r = el.getBoundingClientRect();
        if (!r.height || r.top + r.height / 2 >= litTop) continue;
        for (const fy of [0.5, 0.35, 0.65]) for (const fx of [0.5, 0.35, 0.65, 0.2, 0.8]) {
          const x = r.x + r.width * fx, y = r.y + r.height * fy;
          if (x < 0 || x > innerWidth || y < frame.top || y > card.top || document.elementFromPoint(x, y) !== el) continue;
          if (!best || litTop - y < best.d) best = { x, y, d: litTop - y };
        }
      }
      return best;
    });
    expect(above, "a verse above the chosen one is in sight to tap").not.toBeNull();
    const before = JSON.stringify(await litLineBoxes(page));
    await page.touchscreen.tap(above!.x, above!.y);
    await expect.poll(async () => JSON.stringify(await litLineBoxes(page))).not.toBe(before);
    await expect(sheet(page)).toBeVisible();
    const placed = async () => {
      const card = (await sheet(page).boundingBox())!;
      const frameTop = await page.evaluate(
        () => document.querySelector("#hifth-overlay")!.closest("[aria-busy]")!.getBoundingClientRect().top,
      );
      const lines = await litLineBoxes(page);
      const hidden = lines.filter((b) => b.y < frameTop - 2).length;
      const under = lines.filter((b) => overlaps(b, card)).length;
      return `${lines.length ? "lit" : "nothing lit"}, ${hidden} above the frame, ${under} under the note`;
    };
    await expect
      .poll(placed, { message: "the verse tapped is in sight, every line of it, and clear of the note" })
      .toBe("lit, 0 above the frame, 0 under the note");
    await context.close();
  });

  test("set to grow from the middle, the zoom buttons keep the page's middle still, as before", async ({ browser }) => {
    // The old way, kept as a setting (docs/PLAN.md, item 66): the same three
    // presses carry the verse low on the page down past the screen's bottom.
    const context = await browser.newContext({ viewport: { width: 1366, height: 1024 }, hasTouch: true });
    await context.addInitScript((key) => {
      localStorage.setItem("hifth.coach.v1", "1");
      localStorage.setItem(key, "middle");
    }, ZOOM_ANCHOR_KEY);
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => book(page).getAttribute("data-solo")).toBeNull();
    await settle(sheet(page));
    const zoomIn = page.getByRole("group", { name: "Zoom" }).getByRole("button", { name: "Zoom in" });
    for (let i = 0; i < 3; i++) await zoomIn.click();
    await expect(page.getByRole("group", { name: "Zoom" })).toContainText("200%");
    await expect
      .poll(async () => (await litLineBoxes(page)).filter((b) => b.y + b.height > 1024).length, {
        message: "the verse's lower lines go below the screen, as they did",
      })
      .toBeGreaterThan(0);
    await context.close();
  });

  test("once the reader picks two pages upright, turning the iPad does not undo it", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/p440");
    await expect.poll(() => book(page).getAttribute("data-solo"), { timeout: 20_000 }).toBe("true");
    await page.getByRole("radio", { name: "Two pages" }).click();
    await expect.poll(() => book(page).getAttribute("data-solo")).toBeNull();

    await page.setViewportSize({ width: 1366, height: 1024 });
    await page.setViewportSize({ width: 1024, height: 1366 });
    await page.waitForTimeout(300);
    expect(await book(page).getAttribute("data-solo")).toBeNull();
    await context.close();
  });

  test("switching to one page with a note open leaves the page where it was", async ({ page }) => {
    // The note on the facing leaf moves to the corner card when the book closes
    // to one page. It worked out what it covered at once, while the book was
    // still two pages wide, and never looked again, so the page stayed slid up
    // under the toolbar for a card that sat off to its side. 2:28 sits near
    // the foot of its page, where a note claiming the foot lifts it.
    await page.goto("/#/hafs-kfqc/2:28");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await settle(sheet(page));
    await page.getByRole("radio", { name: "One page" }).click();
    await expect.poll(() => book(page).getAttribute("data-solo")).toBe("true");
    const paper = page.locator('[data-live="true"] [data-host-page]:visible');
    await settle(sheet(page));
    await settle(paper);
    const open = (await paper.boundingBox())!;

    await sheet(page).getByRole("button", { name: "Close" }).click();
    await expect(sheet(page)).toHaveCount(0);
    await settle(paper);
    const closed = (await paper.boundingBox())!;
    expect(Math.abs(open.y - closed.y)).toBeLessThan(2);
  });

  test("the line over a note's related verses tells a mouse to click", async ({ page }) => {
    // It said "Tap one to go there" to a scholar at a laptop.
    await page.goto("/#/hafs-kfqc/1:1");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    const finger = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
    await expect(sheet(page)).toContainText(finger ? "Tap one to go there." : "Click one to go there.");
    await expect(sheet(page)).not.toContainText(finger ? "Click one" : "Tap one");
  });

  test("a note ends on its words, not on the book's section-break stars", async ({ page }) => {
    // 573 notes closed with the print's "* * *" divider, copied in as text.
    await page.goto("/#/hafs-kfqc/1:1");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    await expect(sheet(page)).not.toContainText("* * *");
  });

  test("the demo's notes set the book's italics, and nothing shows of the marks that carry them", async ({ page }) => {
    // The slanted words are read off the page pictures by hand for the demo's
    // verses; 2:255 and the shared note on 18:60–82 carry dozens of them. The
    // 2:48 note and the one 15:30 shares with 15:31 were left upright at first,
    // so every demo verse is checked; 15:31 shows a shared note keeps its slant.
    // 18:65's own note, which the 18:60 note links to, was all upright too.
    // The notes a demo note links to were read the same way (84 of them); a
    // few of the densest stand for the rest, as counted in the private data.
    // Then the notes two taps out that two or more one-tap notes lead to (68),
    // and then the rest of the notes two taps out.
    const slanted = [["2:255", 5], ["18:70", 5], ["2:48", 15], ["15:31", 3], ["18:65", 15]] as const;
    const oneTapAway = [["7:156", 15], ["2:143", 15], ["18:50", 5], ["7:11", 5]] as const;
    const twoTapsAway = [["2:106", 30], ["54:49", 25], ["6:80", 15], ["13:28", 10]] as const;
    const restTwoTapsAway = [["4:171", 25], ["1:3", 25], ["4:24", 30], ["5:54", 20]] as const;
    // The last 38 of those, read once the owner let the reader open the note
    // files (2026-10-12).
    const lastTwoTapsAway = [["39:23", 15], ["41:53", 15]] as const;
    // Paragraphs moved into a shared note are read for slant on the page they
    // were printed on, not only the page the note starts on (9:37's, 2026-10-10).
    const movedIn = [["9:37", 8]] as const;
    // The unread notes on the pages the demo shows, and 18:62–82, read by eye
    // at full size (2026-11-14). These two gain the most slanted words.
    const demoPages = [["17:110", 17], ["19:54", 9]] as const;
    // Each goto only changes the link's hash, so the last verse's note is
    // still up, "Related verses" and all, while the next one loads: counted
    // then, a note read as having no slant at all (6:80 in Firefox, after
    // 54:49). So wait for the note itself to have changed.
    let was = "";
    for (const [verse, least] of [...slanted, ...oneTapAway, ...twoTapsAway, ...restTwoTapsAway, ...lastTwoTapsAway, ...movedIn, ...demoPages]) {
      await page.goto(`/#/hafs-kfqc/${verse}?open=commentary`);
      await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
      await expect
        .poll(async () => {
          // Changed, and whole again: a note still loading has changed too.
          const now = (await sheet(page).textContent()) ?? "";
          return now !== was && now.includes("Related verses");
        }, { message: `${verse}'s note in place of the last one`, timeout: 20_000 })
        .toBe(true);
      was = (await sheet(page).textContent()) ?? "";
      expect(await sheet(page).locator("em").count(), verse).toBeGreaterThan(least);
      expect(await sheet(page).textContent()).not.toMatch(/[\uE000\uE001]/);
    }
  });

  test("a note nobody read by hand slants the Arabic terms the book writes with marks", async ({ page }) => {
    // 3:63's note is far from the demo, so no hand-read row slants it. Its
    // transliterated words, written with long-vowel marks, are slanted by a
    // rule that finds them by their marks
    // (docs/issues/italics-from-transliteration-marks.md). This was 2:37 until
    // 2:37, on a page the demo shows, was read by hand (2026-11-14).
    await page.goto("/#/hafs-kfqc/3:63?open=commentary");
    const note = sheet(page).getByRole("region", { name: "Commentary" });
    await expect(note).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => note.locator("em").count(), { timeout: 20_000 }).toBeGreaterThanOrEqual(2);
    expect(await note.textContent()).not.toMatch(/[\uE000\uE001]/);
  });

  test("a note nobody read by hand slants the phrases its printed page slants", async ({ page }) => {
    // 5:64 and 35:32 are far from the demo; no hand-read row slants them, and
    // the transliteration rule slants single words. The slant read off the page
    // pictures each block was captured from sets whole phrases apart, as the
    // print does (docs/issues/italics-from-page-pictures.md). Each goto only
    // changes the hash, so the last note is still up while the next loads:
    // wait for it to have changed before counting.
    let was = "";
    for (const verse of ["5:64", "35:32"]) {
      await page.goto(`/#/hafs-kfqc/${verse}?open=commentary`);
      const note = sheet(page).getByRole("region", { name: "Commentary" });
      await expect(note).toBeVisible({ timeout: 20_000 });
      await expect
        .poll(async () => {
          const now = (await note.textContent()) ?? "";
          return now !== "" && now !== was;
        }, { message: `${verse}'s note in place of the last one`, timeout: 20_000 })
        .toBe(true);
      was = (await note.textContent()) ?? "";
      await expect
        .poll(
          () => note.locator("em").evaluateAll((ems) => ems.filter((em) => (em.textContent ?? "").trim().split(/\s+/).length >= 2).length),
          { message: verse, timeout: 20_000 },
        )
        .toBeGreaterThanOrEqual(10);
      expect(await note.textContent()).not.toMatch(/[\uE000\uE001]/);
    }
  });

  /**
   * Opens each verse's note in turn and waits for at least `least` slanted runs
   * in it. Counts only, never a note's words. HIFTH_PITCH_LOOK=<a folder outside
   * the repo> also saves a private picture of each note, to set beside the page.
   */
  const expectSlantedRuns = async (page: Page, verses: readonly (readonly [string, number])[]) => {
    let was = "";
    for (const [verse, least] of verses) {
      await page.goto(`/#/hafs-kfqc/${verse}?open=commentary`);
      const note = sheet(page).getByRole("region", { name: "Commentary" });
      await expect(note).toBeVisible({ timeout: 20_000 });
      await expect
        .poll(async () => {
          const now = (await note.textContent()) ?? "";
          return now !== "" && now !== was;
        }, { message: `${verse}'s note in place of the last one`, timeout: 20_000 })
        .toBe(true);
      was = (await note.textContent()) ?? "";
      await expect.poll(() => note.locator("em").count(), { message: verse, timeout: 20_000 }).toBeGreaterThanOrEqual(least);
      expect(await note.textContent()).not.toMatch(/[\uE000\uE001]/);
      const look = process.env.HIFTH_PITCH_LOOK;
      if (look) await note.screenshot({ path: `${look}/note-${verse.replace(":", "-")}.png` });
    }
  };

  test("the best-known notes far from the demo take their slant from the hand reading", async ({ page }) => {
    // Read against the page pictures on 2026-12-23: the look-alike verses the
    // demo's passages list, and the best-known verses a visitor might tap.
    // Whole quoted passages had stayed upright in the short surahs. Each count
    // is the fewest slanted runs the hand reading gives; before the reading
    // these notes showed 3, 6, 3 and 15.
    await expectSlantedRuns(page, [["109:6", 8], ["110:3", 11], ["108:3", 7], ["2:2", 19]]);
  });

  test("the surahs recited most often take their slant from the hand reading", async ({ page }) => {
    // The rest of surahs 36, 55, 56 and 67, read against the full-size page
    // pictures on 2026-12-31 (docs/design/commentary-lettering.md, item 9).
    // Before the reading these notes showed 3, 3, 4 and 5 slanted runs.
    await expectSlantedRuns(page, [["56:78", 5], ["56:31", 5], ["67:12", 5], ["67:29", 6]]);
  });

  test("the last juz takes its slant from the hand reading", async ({ page }) => {
    // Every note of surahs 78 to 114 is read against the full-size page
    // pictures (2026-12-31, docs/design/commentary-lettering.md, item 9).
    // Before the reading these notes showed 3, 23, 1 and 0 slanted runs.
    await expectSlantedRuns(page, [["83:18", 6], ["101:6", 25], ["83:15", 2], ["100:1", 1]]);
  });

  test("a verse is not shown again as its own note", async ({ page }) => {
    // 85:12's translation was read again by hand with a curled apostrophe where
    // the capture has a straight one, so the build took the captured verse for a
    // note filed in its place, and the drawer showed the verse twice
    // (translation.mjs). Compared as a yes or no, so no text is ever printed.
    await page.goto("/#/hafs-kfqc/85:12?open=commentary");
    const note = sheet(page).getByRole("region", { name: "Commentary" });
    await expect(note).toBeVisible({ timeout: 20_000 });
    await expect.poll(async () => ((await note.textContent()) ?? "").length, { timeout: 20_000 }).toBeGreaterThan(80);
    const repeated = await note.evaluate(async (shown) => {
      const surah = await (await fetch("assets/private/study-quran/85.json")).json();
      const plain = (s: string) => s.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
      return plain(shown.textContent ?? "").includes(plain(surah.verses["85:12"].translation));
    });
    expect(repeated).toBe(false);
  });

  test("a note nobody read by hand slants words that measure nearly upright, as the print does", async ({ page }) => {
    // Some letters throw the picture's measure of a word's slant off by the
    // same amount each time, so one line drawn for every word left "they" or
    // "who" upright inside a quotation: these notes showed 1, 1 and 2 slanted
    // runs. Each word is now judged against its own usual lean, learned from
    // the notes read by hand (word-lean.mjs). The counts are the slanted
    // passages the printed pages show, looked up on 2026-12-31.
    await expectSlantedRuns(page, [["23:48", 3], ["23:109", 3], ["59:20", 4]]);
  });

  test("a short surah's note printed across two page pictures takes its slant from both", async ({ page }) => {
    // In surahs 103 to 111 the capture names one picture for a note that runs
    // on to the next, so the words on the second were never found and its
    // quoted passages stayed upright: 0, 0 and 1 slanted runs in these three
    // until 2026-12-23 (picture-slant.mjs, wordsToRead). All three were read by
    // hand on 2026-12-31, so their slant is now the hand reading's; the rule
    // itself is held by picture-slant.test.mjs.
    await expectSlantedRuns(page, [["106:3", 2], ["107:6", 3], ["104:8", 3]]);
  });

  test("a note that runs on to a picture which also repeats a page takes the new part's slant", async ({ page }) => {
    // Part of this note stands on a picture filed under the surah before, and
    // that picture also shows a page already read, so the build left it out
    // whole: 2 slanted runs until 2026-12-23, 7 once the picture gives its new
    // words (picture-slant.mjs, wordsToRead). Read by hand on 2026-12-31, so
    // picture-slant.test.mjs is what holds the rule now.
    await expectSlantedRuns(page, [["87:1", 7]]);
  });

  test("a note on a page that is pictured twice takes its slant", async ({ page }) => {
    // In surahs 27, 45, 46 and 65 the last picture the notes name shows a page
    // already pictured, and a passage that stands in two pictures was set in
    // neither: these notes showed 2, 0, 0 and 0 slanted runs until
    // 2026-12-23. Such a picture now gives its new words only
    // (picture-slant.mjs, wordsToRead). Nobody has read these notes by hand.
    // Each count is the slanted passages the printed page shows (for 27:89,
    // in its first paragraph), so mending a passage the build still splits in
    // two keeps the test green.
    await expectSlantedRuns(page, [["27:89", 7], ["45:31", 2], ["46:33", 3], ["65:10", 2]]);
  });

  test("a note the book prints upright, one tap from a demo note, stays upright", async ({ page }) => {
    // 2:34's note, linked from the note 15:30 shares with 15:31, is a list of
    // references in plain type on its printed page; nothing in it may slant.
    // A note this short has no related-verse list, so wait on the note itself.
    await page.goto("/#/hafs-kfqc/2:34?open=commentary");
    const note = sheet(page).getByRole("region", { name: "Commentary" });
    await expect(note).toContainText("18:50", { timeout: 20_000 });
    await expect(note.locator("em")).toHaveCount(0);
  });

  test("a note shared by a run of verses sets the run apart at its head, as the print does", async ({ page }) => {
    // Walking the notes one tap from the demo, 2026-10-10: the run ran into the
    // first sentence in the prose's own type. 70:11 holds two shared notes, so
    // two heads; 2:255's note is its own and has none.
    const heads = [["15:30", 1], ["18:60", 1], ["70:11", 2], ["2:255", 0]] as const;
    for (const [verse, count] of heads) {
      await page.goto(`/#/hafs-kfqc/${verse}?open=commentary`);
      const note = sheet(page).getByRole("region", { name: "Commentary" });
      await expect(note.locator("p").first()).toBeVisible({ timeout: 20_000 });
      const found = await note.locator("[data-note-range]").evaluateAll((els) =>
        els.map((e) => {
          const p = e.parentElement!;
          return {
            first: p.firstChild === e,
            own: getComputedStyle(e).color !== getComputedStyle(p).color,
            gap: parseFloat(getComputedStyle(e).marginInlineEnd) > 0,
          };
        }),
      );
      expect(found.length, verse).toBe(count);
      for (const head of found) expect(head, verse).toEqual({ first: true, own: true, gap: true });
    }
  });

  test("every row in a demo note's related verses says something under its name", async ({ page }) => {
    // The book writes a line under its own rows; the app's own look-alikes
    // (15:30's passage in surah 38 and its twin, 2:48's passage) came bare
    // until they said why they are listed, as the look-alike lists do.
    for (const verse of ["15:30", "2:48"]) {
      await page.goto(`/#/hafs-kfqc/${verse}?open=commentary`);
      const list = sheet(page).getByRole("region", { name: "Related verses" });
      await expect(list.getByRole("listitem").first()).toBeVisible({ timeout: 20_000 });
      const bare = await list
        .getByRole("listitem")
        .evaluateAll((rows) =>
          rows
            .filter((r) => !r.querySelector("[class*=roadNote], [data-shared-words]"))
            .map((r) => r.textContent),
        );
      expect(bare, verse).toEqual([]);
      // The shared words sit under the captions before them, in the row's
      // text column, not beside a caption in the arrow's place.
      const misplaced = await list.locator("[data-shared-words]").evaluateAll((strips) =>
        strips.flatMap((s) => {
          const top = s.getBoundingClientRect().top;
          const label = s.parentElement!.querySelector("[class*=roadLabel]")!.getBoundingClientRect();
          const above = [...s.parentElement!.querySelectorAll("[class*=roadNote]")].filter(
            (n) => n.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING,
          );
          const under = above.every((n) => n.getBoundingClientRect().bottom <= top + 1);
          const arrow = s.parentElement!.querySelector("[class*=roadArrow]")!.getBoundingClientRect();
          const clear = s.getBoundingClientRect().right <= arrow.left + 1 || s.getBoundingClientRect().left >= arrow.right - 1;
          return under && clear && top >= label.bottom - 1 ? [] : [s.parentElement!.textContent];
        }),
      );
      expect(misplaced, verse).toEqual([]);
    }
  });

  test("a note the book shares across verses breaks into the same paragraphs under each of them", async ({ page }) => {
    // The note on 18:60–82 is filed under every verse it covers. Its printed
    // paragraph breaks were put back under 18:60 only, so the other verses ran
    // its opening paragraphs together as one. Compared by length, not words.
    const opening = async (verse: string) => {
      await page.goto(`/#/hafs-kfqc/${verse}?open=commentary`);
      await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
      const paras = sheet(page).getByRole("region", { name: "Commentary" }).locator("p");
      return (await paras.allTextContents()).slice(0, 3).map((t) => t.length);
    };
    const first = await opening("18:60");
    expect(first.every((n) => n > 100)).toBe(true);
    for (const verse of ["18:61", "18:82"]) expect(await opening(verse), verse).toEqual(first);
  });

  test("the note on the Throne Verse keeps the paragraphs its printed page has", async ({ page }) => {
    // The capture kept the full stop at the end of each paragraph but lost the
    // break after it, so the drawer showed ten printed paragraphs as two. The
    // page sets each paragraph's first line in a little; those set-in lines are
    // where the breaks went back. Counted on the printed page, by paragraph.
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    await expect(sheet(page).getByRole("region", { name: "Commentary" }).locator("p")).toHaveCount(10);
  });

  test("a note two taps from the demo breaks where its page does, not one word early", async ({ page }) => {
    // 27:7's first paragraph lost its last word to the next, which then opened
    // on it; the printed page ends each of its two paragraphs on a stop.
    await page.goto("/#/hafs-kfqc/27:7?open=commentary");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    const paragraphs = await sheet(page).getByRole("region", { name: "Commentary" }).locator("p").allInnerTexts();
    expect(paragraphs).toHaveLength(2);
    for (const p of paragraphs) expect(p.trim()).toMatch(/[.)”]$/);
  });

  test("a note's last paragraphs the capture filed under a later verse are back under their own", async ({ page }) => {
    // 2:185's note runs on to the top of the next page, and the capture filed
    // those two paragraphs under 2:203, whose note then opened on them.
    // Counted on the printed page, by paragraph.
    const paragraphs = (p: typeof page) => sheet(p).getByRole("region", { name: "Commentary" }).locator("p");
    await page.goto("/#/hafs-kfqc/2:185?open=commentary");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    await expect(paragraphs(page)).toHaveCount(5);
    await page.goto("/#/hafs-kfqc/2:203?open=commentary");
    await page.reload();
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    await expect(paragraphs(page)).toHaveCount(2);
  });

  test("a note two verses share shows whole under both, not only its opening under the first", async ({ page }) => {
    const notes = async (ref: string) => {
      await page.goto(`/#/hafs-kfqc/${ref}?open=commentary`);
      await page.reload();
      await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
      const region = sheet(page).getByRole("region", { name: "Commentary" });
      return { count: await region.locator("p").count(), text: await region.locator("p").allInnerTexts() };
    };
    const first = await notes("9:36");
    const second = await notes("9:37");
    expect(first.count).toBe(6);
    expect(first.text).toEqual(second.text);
  });

  test("a verse's own note the capture ran on from a note it shares shows under that verse alone", async ({ page }) => {
    // 6:74–83 share four paragraphs; the capture ran 6:74's own note on from the
    // last of them, label and all, so every verse in the range showed it.
    // Counted on the printed page, by paragraph.
    const notes = async (ref: string) => {
      await page.goto(`/#/hafs-kfqc/${ref}?open=commentary`);
      await page.reload();
      await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
      return sheet(page).getByRole("region", { name: "Commentary" }).locator("p").allInnerTexts();
    };
    const own = await notes("6:74");
    const other = await notes("6:80");
    expect(own).toHaveLength(5);
    expect(other).toHaveLength(5);
    expect(other.slice(0, 4)).toEqual(own.slice(0, 4));
    expect(other).not.toContain(own[4]);
  });

  test("a related verse in the note hops there and opens its own note", async ({ page }) => {
    // 1:6 — the straight-path verse — carries The Study Quran's own
    // cross-references, folded into the note as a "Related verses" list. This is
    // the whole point of the roads-in-the-drawer choice: read and navigate on
    // one surface, no rail buried behind the scrim.
    await page.goto("/#/hafs-kfqc/1:6");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page)).toContainText("Related verses");

    // Tap the road to al-Anʿām 6:153 (a reachable, vendored page). The label is
    // the target's own ayah label, the button its "Hop to …" name.
    await pressInNote(sheet(page).getByRole("button", { name: /Hop to .*6:153/ }));

    // The hop landed and the arrived verse's own note opened in turn: the same
    // dialog now names 6:153 (App re-opens the note on the new selection).
    await expect(page.getByRole("dialog", { name: /6:153/ })).toBeVisible();
    // And it is a real note, not an empty shell — its commentary is present.
    await expect(sheet(page)).toContainText("The Study Quran");
  });

  test("a range the note cites is one related verse, so the note's other references still fit", async ({ page }) => {
    // 18:60's note cites long runs of its own surah and places in other surahs.
    // Each run came through as one card per verse, so the list filled with one
    // run's verses and the other surahs never showed. Checked by shape, so the
    // test names none of the book's references.
    await page.goto("/#/hafs-kfqc/18:60");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    const hops = sheet(page).getByRole("button", { name: /^Hop to / });
    await expect(hops.first()).toBeVisible();
    const names = await hops.evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""));
    const refs = names.map((t) => [...t.matchAll(/(\d+):(\d+)/g)].map((m) => ({ surah: Number(m[1]), ayah: Number(m[2]) })));
    expect(refs.some((r) => r.length === 2), "a run shows as one card naming its ends").toBe(true);
    const firsts = refs.flatMap((r) => r.slice(0, 1));
    expect(new Set(firsts.map((f) => f.surah)).size, "references outside surah 18 fit").toBeGreaterThan(1);
    const nextTo = firsts.some((f) => firsts.some((g) => g.surah === f.surah && g.ayah === f.ayah + 1));
    expect(nextTo, "no two cards for verses side by side").toBe(false);
  });

  test("while the related verses have room, every verse the note links is among them", async ({ page }) => {
    // The captured list keeps only the first of several verses a note cites
    // from one surah by bare number, though the note links them all; 18:65's
    // list had room and still left one out. Checked by shape, so the test names
    // none of the book's references.
    await page.goto("/#/hafs-kfqc/18:65");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    const labels = async (name: RegExp) =>
      (await sheet(page).getByRole("button", { name }).evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? "")))
        .map((t) => [...t.matchAll(/(\d+):(\d+)/g)].map((m) => ({ surah: Number(m[1]), ayah: Number(m[2]) })));
    const cards = await labels(/^Hop to /);
    const linked = (await labels(/^Go to /)).flatMap((r) => r.slice(0, 1));
    expect(cards.length, "the list has room").toBeLessThan(8);
    expect(linked.length, "the note links verses").toBeGreaterThan(0);
    const covered = (v: { surah: number; ayah: number }) =>
      cards.some((r) => {
        const [from, to] = [r.at(0), r.at(-1)];
        return !!from && !!to && from.surah === v.surah && from.ayah <= v.ayah && v.ayah <= to.ayah;
      });
    expect(linked.filter((v) => !covered(v)), "linked verses with no card").toEqual([]);
  });

  test("a verse the book connects to more places than the list shows says how many more, and shows them", async ({ page }) => {
    // 2:255's note is tied to dozens of verses and the list shows its first
    // few. A line under them counts the rest; pressing it adds them, and each
    // one goes where it says, though its page was not kept ready. Checked by
    // count, so the test names none of the book's references.
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    const cards = sheet(page).getByRole("button", { name: /^Hop to / });
    const before = await cards.count();
    const line = sheet(page).getByRole("button", { name: /^Show \d+ more related verses?$/ });
    const more = Number((await line.innerText()).match(/\d+/)?.[0]);
    expect(more, "the line counts the rest").toBeGreaterThan(0);
    await line.click();
    await expect(cards).toHaveCount(before + more);
    await expect(line).toHaveCount(0);
    await expect(cards.nth(before), "the reader is put on the first card added").toBeFocused();
    const last = cards.last();
    const target = (await last.getAttribute("aria-label"))?.match(/(\d+):(\d+)/)?.[0] ?? "";
    expect(target).not.toBe("");
    await last.click();
    await expect(page.getByRole("dialog", { name: new RegExp(`${target}\\b`) })).toBeVisible();
  });

  test("set in the info panel, a note lists every related verse at once, and keeps it so", async ({ page }) => {
    // The line under the first few is the default; the other way is kept as a
    // setting. Counted, so the test names none of the book's references.
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    const cards = sheet(page).getByRole("button", { name: /^Hop to / });
    const line = sheet(page).getByRole("button", { name: /^Show \d+ more related verses?$/ });
    const total = (await cards.count()) + Number((await line.innerText()).match(/\d+/)?.[0]);

    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /About Hifth/ }).click();
    const all = page.locator('[data-related-list="all"]');
    await all.click();
    await expect(all).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape");

    for (const visit of ["after choosing", "after a reload"]) {
      if (visit === "after a reload") await page.reload();
      else {
        // Away and back, so the verse's note opens afresh in the same visit.
        // Back only once the app has left the verse: sent back before page 1
        // landed, it never let go of the verse, so its note had no reason to
        // open again, and the test failed now and then.
        await page.goto("/#/hafs-kfqc/p1");
        await expect(page.getByRole("region", { name: /2:255/ })).toHaveCount(0);
        await page.goto("/#/hafs-kfqc/2:255");
      }
      await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
      await expect(cards, visit).toHaveCount(total);
      await expect(line, visit).toHaveCount(0);
    }
  });

  test("a related verse's note starts at its top, not where the last one was scrolled to", async ({ page }) => {
    // The list of related verses sits at the foot of a note, so reaching it
    // scrolls the note down. Following one turned the note to the new verse
    // but left it scrolled down, so the reader landed in the middle of a note
    // they had not started.
    await page.goto("/#/hafs-kfqc/2:258");
    await expect(sheet(page)).toContainText("Related verses", { timeout: 20_000 });
    await pressInNote(sheet(page).getByRole("button", { name: /Hop to .*2:28/ }));
    await expect(page.getByRole("dialog", { name: /2:28/ })).toBeVisible();
    await expect.poll(() => sheet(page).evaluate((el) => el.scrollTop)).toBe(0);
  });

  for (const [where, pageNo, key] of [
    // A tall word from the line above made 2:41 look as if it had no room left
    // for its number, so it got no button at all.
    ["2:41, under a tall word from the line above", 7, "2:41"],
    // Under a surah's opening the verse outlines split the number down its middle.
    ["3:1, whose number the outlines split in two", 50, "3:1"],
  ] as const) {
    test(`every printed verse number has its button, on the number: ${where}`, async ({ page }) => {
      await page.goto(`/#/hafs-kfqc/p${pageNo}`);
      const svg = pageSvg(page, pageNo);
      const mark = svg.locator(`[data-verse-number][data-verse-key="quran/hafs-kfqc/${key}"]`);
      await expect(mark).toHaveCount(1, { timeout: 20_000 });
      // The printed number nearest the button, in the page's own units, must
      // hold the button's centre on screen.
      const onNumber = await mark.evaluate((el) => {
        const svgEl = (el as SVGGraphicsElement).ownerSVGElement!;
        const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute("transform") ?? "");
        if (!m) return "no position";
        const [cx, cy] = [Number(m[1]), Number(m[2])];
        let best: Element | null = null;
        let bestD = Infinity;
        for (const g of svgEl.querySelectorAll("g")) {
          const x = g.getAttribute("ayah:x");
          const y = g.getAttribute("ayah:y");
          if (x === null || y === null) continue;
          const d = Math.hypot(Number(x) - cx, Number(y) - cy);
          if (d < bestD) [best, bestD] = [g, d];
        }
        if (!best) return "no printed numbers";
        const printed = best.getBoundingClientRect();
        const button = el.getBoundingClientRect();
        const [bx, by] = [button.x + button.width / 2, button.y + button.height / 2];
        return bx >= printed.left && bx <= printed.right && by >= printed.top && by <= printed.bottom
          ? "on"
          : `off by ${bestD.toFixed(1)} units`;
      });
      expect(onNumber).toBe("on");
    });
  }
});

test.describe("Hifth · the way back from a note on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("after following a related verse, the note offers the way back", async ({ page }) => {
    // On a phone the note covers the trail bar, so the bead that leads back was
    // out of reach until the note was closed. The note now carries it itself.
    await page.goto("/#/hafs-kfqc/1:6");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    // Nothing to go back to yet: this is where the reading started.
    await expect(sheet(page).getByRole("button", { name: /^Back to/ })).toHaveCount(0);

    await pressInNote(sheet(page).getByRole("button", { name: /Hop to .*6:153/ }));
    await expect(page.getByRole("dialog", { name: /6:153/ })).toBeVisible();

    // A thumb has to be able to hit it: as tall as every other control.
    const back = sheet(page).getByRole("button", { name: /^Back to .*1:6/ });
    expect((await back.boundingBox())!.height, "the way back is smaller than a thumb").toBeGreaterThanOrEqual(44);
    await back.click();
    await expect(page.getByRole("dialog", { name: /1:6/ })).toBeVisible();
    await expect(sheet(page).getByRole("button", { name: /^Back to/ })).toHaveCount(0);
  });

  test("the way back has a space between its arrow and its words", async ({ page }) => {
    // The space after the arrow was a trailing space inside the button's own
    // row, which the row drops, so the arrow sat glued to the first word.
    await page.goto("/#/hafs-kfqc/1:6");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await pressInNote(sheet(page).getByRole("button", { name: /Hop to .*6:153/ }));
    const back = sheet(page).getByRole("button", { name: /^Back to .*1:6/ });
    await expect(back).toBeVisible();
    const gap = await back.evaluate((el) => {
      const arrow = el.querySelector("[aria-hidden]")!.getBoundingClientRect();
      const words = document.createRange();
      words.selectNodeContents(el.lastChild!);
      return words.getClientRects()[0]!.left - arrow.right;
    });
    expect(gap).toBeGreaterThanOrEqual(3);
  });

  test("in Arabic the way back's arrow bends the way the line reads, clear of its words", async ({ page }) => {
    // The arrow was one glyph for both languages, so in Arabic it pointed
    // away from the start of the line it sat at, and was glued to it there too.
    await page.goto("/?lang=ar#/hafs-kfqc/1:6");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await pressInNote(sheet(page).getByRole("button", { name: /^انتقل إلى .*(6:153|٦:١٥٣)/ }));
    const back = sheet(page).getByRole("button", { name: /^ارجع إلى / });
    await expect(back).toBeVisible();
    await expect(back.locator("[aria-hidden]")).toHaveText("↪\uFE0E");
    const gap = await back.evaluate((el) => {
      const arrow = el.querySelector("[aria-hidden]")!.getBoundingClientRect();
      const words = document.createRange();
      words.selectNodeContents(el.lastChild!);
      return arrow.left - words.getClientRects()[0]!.right;
    });
    expect(gap).toBeGreaterThanOrEqual(3);
  });

  test("a note opened by a link wears no focus box", async ({ page }) => {
    // Nobody pressed a key, so there is no keyboard user to show where focus
    // went; a ring round the close button only reads as a stray box on the demo.
    await page.goto("/#/hafs-kfqc/1:6");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    // What is drawn, not the browser's own flag: the focused element's outline.
    const ringed = await page.evaluate(() => {
      const el = document.activeElement;
      return el && getComputedStyle(el).outlineStyle !== "none" ? el.outerHTML.slice(0, 80) : null;
    });
    expect(ringed, "something wears a focus ring on arrival").toBeNull();
    // Focus is still inside the note, so a screen reader lands there and Tab
    // starts from it.
    expect(await sheet(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
  });
});

test.describe("Hifth · the pitch commentary on a phone", () => {
  // A phone is a single page with no facing leaf to place the note on, so the
  // note is a full-width bottom sheet, not a card pinned to one side. This is
  // the other half of the "no drawer on tap" report: the desktop tests above
  // check the side placement; this one checks the phone path opens at all and
  // does not try to take a side it has no room for.
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("an iPhone's first screen opens on the page, not on an install notice", async ({ browser }) => {
    // Safari on an iPhone was told to install the app before anything else: a
    // strip a fifth of the screen tall, about storage a demo never needs, on
    // the screen a visitor first judges the demo by. The iPhone browser id is
    // what makes the app take the visitor for an iPhone.
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    });
    // The first-visit tips are put away, as they are after the first visit:
    // while they are up the notice waits its turn anyway.
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByText("Tap a verse to read its Study Quran note")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("Install Hifth so it stays with you offline")).toHaveCount(0);
    await context.close();
  });

  test("a link to the book's first verse keeps the opening page's lines on the screen", async ({ page }) => {
    // The first two pages already draw their text larger than every other
    // page's, and a link's usual closer look went on top: 2:1, one word,
    // landed at twice the size of other pages' type with the opening lines
    // running off the screen (plan item 37).
    await page.goto("/#/hafs-kfqc/2:1");
    const svg = pageSvg(page, 2);
    await expect(svg).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("dialog").first()).toBeVisible();
    await page.waitForTimeout(1200);
    const [box, width] = await Promise.all([svg.boundingBox(), page.evaluate(() => innerWidth)]);
    expect(box, "page 2 is drawn").not.toBeNull();
    expect(box!.x, "the lines begin on the screen").toBeGreaterThanOrEqual(-1);
    expect(box!.x + box!.width, "the lines end on the screen").toBeLessThanOrEqual(width + 1);
  });

  for (const open of ["key", "about", "jump", "editions", "shelf", "record"] as const) {
    test(`a panel that dims the page (${open}) stands over the look-alike buttons on the note's edge`, async ({ page }) => {
      // The look-alike buttons ride the top edge of the note on a phone, one
      // layer above every sheet; the tajweed key opened over the note left
      // them bright and pressable on top of it (look-alike rows ⑮).
      await page.goto(`/#/hafs-kfqc/2:49?open=${open}`);
      const rail = page.locator("[data-seated]");
      await expect(rail).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('[role="dialog"][aria-modal="true"]')).toBeVisible();
      const onTop = await rail.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return hit !== null && el.contains(hit);
      });
      expect(onTop, "the look-alike buttons are the top thing where they stand").toBe(false);
    });
  }

  test("the first screen's hint does not leave one word alone on its second line", async ({ page }) => {
    // At a phone's width the line wrapped after "Study Quran", leaving "note"
    // by itself under it — the first thing a visitor reads looked unfinished.
    await page.goto("/");
    const hint = page.getByText("Tap a verse to read its Study Quran note");
    await expect(hint).toBeVisible({ timeout: 20_000 });
    const widths = await hint.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rows = new Map<number, number>();
      for (const r of range.getClientRects()) {
        const top = Math.round(r.top);
        rows.set(top, (rows.get(top) ?? 0) + r.width);
      }
      return [...rows.values()];
    });
    if (widths.length > 1) {
      expect(Math.min(...widths), `line widths ${widths.map(Math.round).join(", ")}`).toBeGreaterThan(
        Math.max(...widths) * 0.5,
      );
    }
  });

  test("deep in a long note, its title and close button stay at the top", async ({ page }) => {
    // The whole sheet scrolled as one, so the handle, the book's name with the
    // verse, and the close button went up with the first lines of the note.
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await sheet(page).evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    await expect(sheet(page)).toHaveAttribute("data-tall", "true");
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await page.waitForTimeout(400);
    await sheet(page).evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    expect(await sheet(page).evaluate((el) => el.scrollTop), "the note scrolled").toBeGreaterThan(500);
    const box = (await sheet(page).boundingBox())!;
    for (const [what, target] of [
      ["the close button", sheet(page).getByRole("button", { name: "Close" })],
      ["the verse's name", sheet(page).getByText("2:255").first()],
      ["the handle", sheet(page).getByRole("button", { name: /^Show less/ })],
    ] as const) {
      const at = (await target.boundingBox())!;
      expect(at.y, `${what} is still inside the sheet`).toBeGreaterThanOrEqual(box.y - 1);
      // And on top, not under the note's text: it is what a tap there reaches.
      const hit = await page.evaluate(
        ([x, y]) => document.elementFromPoint(x!, y!)?.closest("header, button") !== null,
        [at.x + at.width / 2, at.y + at.height / 2],
      );
      expect(hit, `${what} is not covered by the note's text`).toBe(true);
    }
  });

  test("with the note open, a verse's number opens its menu clear of the verse", async ({ page }) => {
    // Pressing the number closes the note, so the page drops back down from
    // where it had been lifted to sit above the note. The menu was placed
    // before the drop and stayed where the page had been: on the verse.
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const number = pageSvg(page, 42).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:255"]');
    await settle(number);
    const at = (await number.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    const menu = page.getByRole("menu", { name: /2:255/ });
    await expect(menu).toBeVisible();
    await settle(verse(page, 42, 262));
    await settle(menu);
    const menuBox = (await menu.boundingBox())!;
    const verseBox = (await verse(page, 42, 262).boundingBox())!;
    expect(overlaps(menuBox, verseBox), `menu ${JSON.stringify(menuBox)} verse ${JSON.stringify(verseBox)}`).toBe(
      false,
    );
  });

  for (const pick of [
    // Only in a build with the same-root panel (roots-in-build.ts).
    ...(ROOTS ? [{ key: "2:255", page: 42, item: /^Same roots/ }] : []),
    { key: "36:31", page: 442, item: /^Similar verses in later surahs/ },
  ]) {
    test(`a list picked from the number keeps its verse in sight, as the note does: ${pick.item.source}`, async ({
      page,
    }) => {
      // The note opens short and the page moves up to show the verse above it.
      // The roots and similar-verses lists rose over most of the screen behind
      // a dimmed page instead, and the verse they are about was under them.
      await page.goto(`/#/hafs-kfqc/${pick.key}`);
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const number = pageSvg(page, pick.page).locator(
        `[data-verse-number][data-verse-key="quran/hafs-kfqc/${pick.key}"]`,
      );
      await settle(number);
      const at = (await number.boundingBox())!;
      await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
      const menu = page.getByRole("menu", { name: new RegExp(pick.key) });
      await settle(menu);
      await menu.getByRole("menuitem", { name: pick.item }).click();
      const list = page.getByRole("dialog");
      await expect(list).toHaveCount(1);
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const lit = page.locator("#hifth-overlay .hl-sel").first();
      await settle(lit);
      const box = (await list.boundingBox())!;
      expect(box.y, "the list opens on the lower part of the screen").toBeGreaterThan(844 * 0.5);
      const lines = await litLineBoxes(page);
      const first = lines[0]!;
      expect(first.y, "the verse's first line is on the screen").toBeGreaterThanOrEqual(0);
      expect(first.y + first.height, "the verse's first line is above the list").toBeLessThanOrEqual(box.y);
      const onTop = await page.evaluate(
        ([x, y]) => document.elementFromPoint(x!, y!)?.closest("svg") !== null,
        [first.x + first.width / 2, first.y + first.height / 2],
      );
      expect(onTop, "the verse, not a veil, is under its first line").toBe(true);
    });
  }

  for (const pick of [
    // Only in a build with the same-root panel (roots-in-build.ts).
    ...(ROOTS ? [{ key: "2:255", page: 42, item: /^Same roots/ }] : []),
    // 35:40's look-alike in a later surah, 46:4, names the words they share, so
    // its row opens to the two verses side by side and the list grows to scroll.
    { key: "35:40", page: 439, item: /^Similar verses in later surahs/ },
  ]) {
    test(`scrolled down a list picked from the number, its title and close button stay at the top: ${pick.item.source}`, async ({
      page,
    }) => {
      // The list scrolled as one, so its title and its close button went up and
      // out of the sheet with the first rows, as the note's once did.
      await page.goto(`/#/hafs-kfqc/${pick.key}`);
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const number = pageSvg(page, pick.page).locator(
        `[data-verse-number][data-verse-key="quran/hafs-kfqc/${pick.key}"]`,
      );
      await settle(number);
      const at = (await number.boundingBox())!;
      await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
      const menu = page.getByRole("menu", { name: new RegExp(pick.key) });
      await settle(menu);
      await menu.getByRole("menuitem", { name: pick.item }).click();
      const list = page.getByRole("dialog");
      await expect(list).toHaveCount(1);
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      // Open the first row's comparison, so even a one-row list is long enough to scroll.
      const caret = list.locator("[aria-expanded=false]").first();
      if ((await caret.count()) > 0) await caret.click();
      await expect
        .poll(() => list.evaluate((el) => el.scrollHeight - el.clientHeight), { timeout: 10_000 })
        .toBeGreaterThan(150);
      await list.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
      expect(await list.evaluate((el) => el.scrollTop), "the list scrolled").toBeGreaterThan(100);
      const box = (await list.boundingBox())!;
      for (const [what, target] of [
        ["the close button", list.getByRole("button", { name: "Close" })],
        ["the title", list.getByRole("heading").first()],
      ] as const) {
        const spot = (await target.boundingBox())!;
        expect(spot.y, `${what} is still inside the sheet`).toBeGreaterThanOrEqual(box.y - 1);
        const hit = await page.evaluate(
          ([x, y]) => document.elementFromPoint(x!, y!)?.closest("header") !== null,
          [spot.x + spot.width / 2, spot.y + spot.height / 2],
        );
        expect(hit, `${what} is not covered by the rows`).toBe(true);
      }
    });
  }

  test("tapping a verse opens a full-width bottom sheet with no side", async ({ page }) => {
    // Deep-linking a verse selects it, which opens the note the same way a tap
    // does (the pitch build opens on selection). 2:255 is Āyat al-Kursī.
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page)).toContainText("Study Quran");

    // No facing leaf on a phone, so the note takes no side: the attribute is
    // absent (App.tsx sheetSide returns null whenever it is not a desktop
    // two-page spread) and the sheet spans nearly the full window width.
    expect(await sheet(page).getAttribute("data-side")).toBeNull();
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const box = (await sheet(page).boundingBox())!;
    expect(box.width).toBeGreaterThan(390 * 0.9);

    // It opens short, so the verse it is about stays in sight above it, bright
    // and not under a veil — it used to rise over five-sixths of the screen.
    expect(box.y, "the note opens on the lower part of the screen").toBeGreaterThan(844 * 0.5);
    const lit = page.locator("#hifth-overlay .hl-sel").first();
    const verseTop = (await lit.boundingBox())!;
    const onTop = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.closest("svg") !== null,
      [verseTop.x + verseTop.width / 2, verseTop.y + verseTop.height / 2],
    );
    expect(onTop, "the verse, not a veil, is under its first line").toBe(true);

    // Reading on grows it: a scroll inside the note takes the whole screen.
    await sheet(page).hover();
    await page.mouse.wheel(0, 200);
    await expect
      .poll(async () => (await sheet(page).boundingBox())!.y, { message: "the note grows" })
      .toBeLessThan(844 * 0.3);

    // The verse's own number was stripped from the front of its note. The
    // note's opening words are read from the private book at run time, never
    // written here: the repository carries none of its text.
    const opening = await page.evaluate(async () => {
      const book = await (await fetch("./assets/private/study-quran/2.json")).json();
      const first = (book.verses["2:255"].commentary as string[])[0]!;
      return first.replace(/^\d+\s+/, "").split(/\s+/).slice(0, 4).join(" ");
    });
    expect(opening.split(" ")).toHaveLength(4);
    await expect(sheet(page)).toContainText(opening);
    await expect(sheet(page)).not.toContainText(`255 ${opening}`);
  });

  test("a look-alike list takes the note's place, and closing it brings the note back", async ({ page }) => {
    // One drawer for a verse at a time. Tapping a look-alike chip while the note
    // was open used to stack the list's sheet on top of the note's, squeezing
    // the page to a sliver with two of seven look-alikes in reach. 2:49 has
    // look-alikes in later surahs (7:141, 14:6).
    await page.goto("/#/hafs-kfqc/2:49");
    const note = page.getByRole("dialog", { name: /2:49/ });
    await expect(note).toBeVisible({ timeout: 20_000 });

    await page.locator('button[data-direction="later"]').click();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(note).toBeHidden();

    await page.getByRole("dialog").getByRole("button", { name: "Close" }).first().click();
    await expect(note).toBeVisible();
  });

  test("the hop chips do not sit on the first line of the verse the note lifted", async ({ page }) => {
    // The note lifts the verse into the part of the screen still showing, and
    // used to put its first line right at the top — under the hop chips that
    // float in the top corner. The reader was shown the verse with its opening
    // words covered by the very buttons that lead away from it (native-shell ⑩).
    // 2:54 is a verse of several lines, mid-page, with look-alikes (so it has
    // chips) and a note that lifts it.
    await page.goto("/#/hafs-kfqc/2:54");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const rail = page.getByRole("group", { name: "Links from this ayah" });
    await expect(rail).toBeVisible();
    // The lift is a movement, so the claim is about where it ends: wait for
    // the verse's outline to stop moving before measuring anything against it.
    const lit = page.locator("#hifth-overlay .hl-sel").first();
    await settle(lit);
    const chips = (await rail.boundingBox())!;
    const lines = await litLineBoxes(page);
    expect(lines.length).toBeGreaterThan(1);
    const covered = lines.filter((line) => overlaps(line, chips));
    expect(covered, `the chips ${JSON.stringify(chips)} sit on ${JSON.stringify(covered)}`).toEqual([]);
    // And the lift still holds: the verse's first line is above the note.
    expect(lines[0]!.y + lines[0]!.height).toBeLessThanOrEqual((await sheet(page).boundingBox())!.y);
  });

  test("with a note up, the look-alike chips sit on the note's top row, off every line of the page", async ({ page }) => {
    // The note slides the page up so its verse shows above it, and the chips
    // stayed where they stand on a page at rest: in the strip above its first
    // line. That strip had slid up out of sight, so the chips sat on the words
    // of an earlier verse instead. 35:44 closes page 439 and has look-alikes
    // both ways, so the slide is long and there are two chips.
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const rail = page.getByRole("group", { name: "Links from this ayah" });
    await expect(rail).toBeVisible();
    await settle(page.locator("#hifth-overlay .hl-sel").first());
    const verses = await pageSvg(page, 439)
      .locator("[id^='verse-']")
      .evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        }),
      );
    expect(verses.length).toBeGreaterThan(3);
    const chips = rail.getByRole("button");
    expect(await chips.count()).toBe(2);
    const onTop = (box: Box) =>
      page.evaluate(
        ([x, y]) => document.elementFromPoint(x!, y!)?.closest("[data-direction]") !== null,
        [box.x + box.width / 2, box.y + box.height / 2],
      );
    for (const chip of await chips.all()) {
      const box = (await chip.boundingBox())!;
      const covered = verses.filter((v) => overlaps(v, box));
      expect(covered, `the chip ${JSON.stringify(box)} sits on ${JSON.stringify(covered)}`).toEqual([]);
      expect(await onTop(box), "the chip is drawn over everything, so a tap reaches it").toBe(true);
    }
    // Grown to the whole note, the note is all the reader is looking at: the
    // chips do not float over its words. Nor are they left behind on the page:
    // dropped back to the strip above its first line, they sat greyed under the
    // dimming on an earlier verse's words, the fault above in a fainter ink
    // (walking 2:48 on a phone, 2026-10-09). The dimming takes taps, so out of
    // sight is all they can be.
    await sheet(page).getByRole("button", { name: "Show all of the note" }).click();
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    for (const chip of await chips.all()) {
      await expect(chip, "a chip is left on the page behind the grown note").toBeHidden();
    }
    // Short again, the chips come back on the note's top row, not stuck out
    // of sight for the rest of the visit.
    await sheet(page).getByRole("button", { name: "Show less" }).click();
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const top = (await sheet(page).boundingBox())!.y;
    for (const chip of await chips.all()) {
      await expect(chip, "a chip stays hidden after the note is short again").toBeVisible();
      const box = (await chip.boundingBox())!;
      expect(box.y, "the chip is back on the note's top row").toBeGreaterThanOrEqual(top);
      expect(await onTop(box), "the chip is drawn over everything, so a tap reaches it").toBe(true);
    }
  });

  test("on a look-alike list, the chips sit above its title and close button, at rest and scrolled", async ({ page }) => {
    // The list takes the note's place and the chips ride its top row the same
    // way, but the list's row was only as tall as its handle, so the chips
    // stood on its close button.
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    const rail = page.getByRole("group", { name: "Links from this ayah" });
    await rail.getByRole("button", { name: /^Similar verses in later surahs/ }).click();
    const list = page.getByRole("dialog");
    await expect(list).toHaveAttribute("aria-label", /later surahs/);
    await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const clear = async (when: string) => {
      const close = (await list.getByRole("button", { name: "Close" }).boundingBox())!;
      const title = (await list.locator("header").getByRole("heading").first().boundingBox())!;
      for (const chip of await rail.getByRole("button").all()) {
        const box = (await chip.boundingBox())!;
        expect(overlaps(box, close), `${when}: a chip is on the close button`).toBe(false);
        expect(overlaps(box, title), `${when}: a chip is on the title`).toBe(false);
      }
    };
    await clear("at rest");
    // Open the first row's comparison so the list is long enough to scroll.
    await list.locator("[aria-expanded=false]").first().click();
    await expect
      .poll(() => list.evaluate((el) => el.scrollHeight - el.clientHeight), { timeout: 10_000 })
      .toBeGreaterThan(100);
    await list.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    await clear("scrolled");
  });

  test("on the share tray in Arabic, the chips sit above its title", async ({ page }) => {
    // The share tray slides the page up like the note, so the chips ride its
    // top edge too; in Arabic its title starts on the right, where the chips
    // stand, and they were drawn on top of it.
    await page.goto("/?lang=ar#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).getByRole("button", { name: "إغلاق" }).first().click();
    await expect(sheet(page)).toHaveCount(0);
    await page.getByRole("button", { name: "شارك", exact: false }).first().click();
    const tray = page.getByRole("dialog");
    await expect(tray).toBeVisible();
    await tray.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const rail = page.getByRole("group").filter({ has: page.locator("button[data-direction]") });
    // The look-alikes load after the page, so a quick reader opens the tray first.
    await expect(rail.getByRole("button")).toHaveCount(2);
    // The tray grows to hold them, and they ride its top edge as it does.
    await expect
      .poll(async () => (await rail.getByRole("button").first().boundingBox())!.y - (await tray.boundingBox())!.y)
      .toBeLessThan(16);
    const chips = await rail.getByRole("button").all();
    const title = (await tray.locator("[class*=sheetTitle]").boundingBox())!;
    for (const chip of chips) {
      const box = (await chip.boundingBox())!;
      expect(overlaps(box, title), `the chip ${JSON.stringify(box)} is on the title ${JSON.stringify(title)}`).toBe(false);
      expect(box.y, "the chip is on the tray, not over the page").toBeGreaterThanOrEqual((await tray.boundingBox())!.y);
    }
  });

  test("a verse low on the page moves up clear of the note, every line of it", async ({ page }) => {
    // 6:157 closes page 149, so its note would open right over it. The page
    // moves up so the whole verse sits in the part of the screen still showing.
    await page.goto("/#/hafs-kfqc/6:157");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const noteTop = async () => (await sheet(page).boundingBox())!.y;
    // The verse's own outline on the page: 6:157 is the 946th verse (al-Fātiḥah
    // 7, al-Baqarah 286, Āl ʿImrān 200, al-Nisāʾ 176, al-Māʾidah 120, then 157).
    const lowest = async () => {
      const box = await verse(page, 149, 946).boundingBox();
      return box ? box.y + box.height : Infinity;
    };
    await expect
      .poll(async () => (await lowest()) <= (await noteTop()), {
        message: "the verse's last line is above the note",
      })
      .toBe(true);
  });
});

test.describe("Hifth · the pitch commentary on a phone held sideways", () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  test.beforeEach(async ({ context }) => {
    await context.addInitScript((key) => localStorage.setItem(key, "foot"), NOTE_SIDEWAYS_KEY);
  });

  test("on a phone held sideways, the look-alike chips lie in a row on the note's top row, clear of its close button", async ({ page }) => {
    // Held sideways the phone is wider than the width the chips lie flat at
    // on a page at rest, so on the note's top row they stood in a column of
    // full-size buttons, and the second one came down onto the note's close
    // button.
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const rail = page.getByRole("group", { name: "Links from this ayah" });
    await expect(rail).toBeVisible();
    const chips = await rail.getByRole("button").all();
    expect(chips.length).toBe(2);
    const close = (await sheet(page).getByRole("button", { name: "Close" }).boundingBox())!;
    const top = (await sheet(page).boundingBox())!.y;
    const boxes = await Promise.all(chips.map(async (c) => (await c.boundingBox())!));
    for (const box of boxes) {
      expect(overlaps(box, close), `the chip ${JSON.stringify(box)} is on the close button ${JSON.stringify(close)}`).toBe(false);
      expect(box.y).toBeGreaterThanOrEqual(top);
      expect(box.y + box.height, "the chip stays above the note's title row").toBeLessThanOrEqual(close.y);
    }
    expect(Math.abs(boxes[0]!.y - boxes[1]!.y), "the two chips share one row").toBeLessThan(2);
  });

  test("turning a phone sideways with a note open lifts the verse above the note again", async ({ page }) => {
    // Upright, the note lifts its verse clear. Turned sideways, the note is
    // shorter but the screen is much shorter still, and the page settled back
    // to where it rests: the note covered all but the verse's first line.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await settle(page.locator("#hifth-overlay .hl-sel").first());
    await page.setViewportSize({ width: 844, height: 390 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const lines = page.locator("#hifth-overlay .hl-sel");
    await settle(lines.first());
    const top = (await sheet(page).boundingBox())!.y;
    const boxes = await lines.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().bottom));
    expect(boxes.length).toBeGreaterThan(1);
    for (const bottom of boxes) expect(bottom, "a line of the verse is under the note").toBeLessThanOrEqual(top);
  });

  for (const way of ["smaller", "shorter"] as const) {
    test(`on a phone held sideways, a six-line verse shows whole above its note, ${way === "smaller" ? "the page drawn smaller" : "set to open the note shorter"}`, async ({ page }) => {
      // Knowledge-graph-commentary item 44. The screen is short this way up, and
      // the note left room for four of 2:255's six lines. The room was measured
      // against the page's own box, short of the margin above it and the strip
      // down to the note, and was further from fitting than a fifth. Here the
      // note lies over the page bar too, so a shorter note gives only the strip
      // above the bar, and the page drawn smaller makes up the rest: either way
      // the verse arrives whole, its number included, below the header.
      if (way === "shorter") await page.addInitScript((key) => localStorage.setItem(key, "shorter"), LONG_VERSE_KEY);
      await page.goto("/#/hafs-kfqc/p1");
      await page.goto("/#/hafs-kfqc/2:255");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const lines = page.locator("#hifth-overlay .hl-sel");
      await settle(lines.first());
      await settle(lines.last());
      await page.waitForTimeout(600);
      const top = (await sheet(page).boundingBox())!.y;
      const boxes = await litLineBoxes(page);
      expect(boxes.length).toBeGreaterThan(4);
      for (const b of boxes) expect(b.y + b.height, "a line of the verse is under the note").toBeLessThanOrEqual(top + 1);
      const header = (await page.locator("header").first().boundingBox())!;
      expect(boxes[0]!.y, "the verse's first line is below the header").toBeGreaterThanOrEqual(header.y + header.height - 1);
      const close = (await sheet(page).getByRole("button", { name: "Close" }).boundingBox())!;
      expect(close.y + close.height, "the note's title row is still on the screen").toBeLessThanOrEqual(390);
      if (way === "shorter") expect(top, "the note opened shorter").toBeGreaterThan(246);
      else expect(top, "the note kept its height").toBeLessThan(246);
    });
  }

  test("on a phone held sideways, sharing a verse once its note is closed shows every line of it", async ({ page }) => {
    // The share card stands in the corner and the page moves aside for it; the
    // look-alike chips leave their column for the card's top row, and the page
    // is placed again once they have. A second report of the card's same span
    // cancelled that second placement, so the verse stayed where the column
    // had put it, with its last line off the page's foot (plan item 38).
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const lines = page.locator("#hifth-overlay .hl-sel");
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toBeHidden();
    await settle(lines.first());
    await page.getByRole("button", { name: "Share this ayah as a link" }).first().click();
    const card = page.getByRole("dialog", { name: "Share this ayah as a link" });
    await expect(card).toBeVisible();
    await card.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    // The wrong move came late, once the page had first shown the verse whole:
    // look only after the page has come to rest.
    await page.waitForTimeout(600);
    await settle(lines.last());
    const { stageFoot, feet } = await page.evaluate(() => ({
      stageFoot: document.querySelector("#hifth-overlay")!.closest("[class*=stage]")!.getBoundingClientRect().bottom,
      feet: [...document.querySelectorAll("#hifth-overlay .hl-sel")].map((el) => el.getBoundingClientRect().bottom),
    }));
    expect(feet.length).toBeGreaterThan(1);
    for (const foot of feet) expect(foot, "a line of the verse runs off the page's foot").toBeLessThanOrEqual(stageFoot + 1);
  });

  test("on a phone held sideways, the share card stands below the top bar and keeps its own buttons in sight", async ({ page }) => {
    // With the commentary among what a link can open, the card is a row
    // taller than in the public app, and standing on the window's foot it ran
    // up over the top bar, cutting the foot of its buttons (plan item 42).
    await page.goto("/#/hafs-kfqc/2:48");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toBeHidden();
    await page.getByRole("button", { name: "Share this ayah as a link" }).first().click();
    const card = page.getByRole("dialog", { name: "Share this ayah as a link" });
    await expect(card).toBeVisible();
    await card.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const seen = await page.evaluate(() => {
      const box = document.querySelector("[role=dialog]")!.getBoundingClientRect();
      const bar = document.querySelector("header[class*=chrome]")!.getBoundingClientRect();
      const own = [...document.querySelectorAll("[role=dialog] button")].map((b) => b.getBoundingClientRect());
      return {
        overTheBar: Math.max(0, Math.round(bar.bottom - box.top)),
        cut: own.filter((b) => b.top < box.top || b.bottom > box.bottom || b.bottom > innerHeight).length,
      };
    });
    expect(seen, "the card is clear of the top bar and none of its own buttons is cut").toEqual({ overTheBar: 0, cut: 0 });
  });

  test("turning a phone sideways the moment a link opens a verse still lights the verse", async ({ page }) => {
    // The page glides to the verse a link names and lights it once it gets
    // there. Turned before it got there, the glide was cut short to fit the
    // new screen, and a glide cut short never said it was done: the verse
    // was never lit.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(() => page.locator("#hifth-overlay .hl-sel").count(), { timeout: 5_000 }).toBeGreaterThan(0);
  });

  test.describe("read upright first", () => {
    // Started upright, as a phone is, and turned; a page that starts sideways
    // and is set upright before it loads does not get there the same way.
    test.use({ viewport: { width: 390, height: 844 } });
    test.beforeEach(async ({ context }) => {
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    });

    for (const open of (ROOTS ? ["roots", "look-alikes"] : ["look-alikes"]) as readonly ("roots" | "look-alikes")[]) {
      test(`turned sideways, a list opened on a verse keeps every line of the verse above it: ${open}`, async ({
        page,
      }) => {
        // Read upright, then turned sideways, the roots and look-alike lists
        // opened where the verse's tools had been and the page was not moved:
        // the list covered the foot of the verse's last line: the page was
        // placed below the chips' column at the side, and when the list opened
        // the chips moved onto its top row without the page being placed again.
        await page.goto("/#/hafs-kfqc/35:44");
        await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
        await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        await settle(page.locator("#hifth-overlay .hl-sel").first());
        await page.setViewportSize({ width: 844, height: 390 });
        await sheet(page).getByRole("button", { name: "Close" }).click();
        const tools = page.getByRole("region", { name: "Tools for Fatir · 35:44" });
        await expect(tools).toBeVisible();
        await tools.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        // The chips have left the note's top row for their column at the side.
        const rail = page.getByRole("group", { name: "Links from this ayah" });
        await expect(rail).not.toHaveAttribute("data-seated");
        await settle(rail);
        // The reader drags the page down a little, so the verse sits lower
        // than the chips' column ends.
        const lines = page.locator("#hifth-overlay .hl-sel");
        const at = (await lines.first().boundingBox())!;
        await page.mouse.move(at.x + at.width / 2, at.y);
        await page.mouse.down();
        await page.mouse.move(at.x + at.width / 2, at.y + 40, { steps: 8 });
        await page.mouse.up();
        await settle(lines.first());
        if (open === "roots") await tools.getByRole("button", { name: /^Same roots/ }).click();
        else await page.getByRole("button", { name: /^Similar verses in later surahs/ }).click();
        const list = page.getByRole("dialog");
        await expect(list).toHaveCount(1);
        await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        await settle(lines.first());
        const top = (await list.boundingBox())!.y;
        const boxes = await lines.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().bottom));
        expect(boxes.length).toBeGreaterThan(1);
        for (const bottom of boxes) expect(bottom, "a line of the verse is under the list").toBeLessThanOrEqual(top);
      });
    }
  });
});

test.describe("Hifth · the pitch commentary on a phone on its side, the note standing beside the page", () => {
  // The default since 2026-11-14 (docs/decisions/phone-note.md): the note stands
  // the full height of the screen beside the page, not across its foot. The
  // group above keeps the same promises for the foot, which stays a setting.
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

  test("the look-alike chips stay in sight, clear of the note's close button", async ({ page }) => {
    // The note standing beside the page is narrower than one lying across the
    // foot, and the chips seated on its top row came down onto its close button.
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page)).toHaveAttribute("data-standing", "true");
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const rail = page.getByRole("group", { name: "Links from this ayah" });
    await expect(rail).toBeVisible();
    await settle(rail);
    const chips = await rail.getByRole("button").all();
    expect(chips.length).toBe(2);
    const close = (await sheet(page).getByRole("button", { name: "Close" }).boundingBox())!;
    for (const chip of chips) {
      const box = (await chip.boundingBox())!;
      expect(overlaps(box, close), `the chip ${JSON.stringify(box)} is on the close button ${JSON.stringify(close)}`).toBe(false);
      expect(box.y, "the chip is below the top of the screen").toBeGreaterThanOrEqual(0);
      expect(box.y + box.height, "the chip is above the foot of the screen").toBeLessThanOrEqual(390);
    }
  });

  test("turning a phone on its side with a note open leaves every line of the verse clear of the note", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await settle(page.locator("#hifth-overlay .hl-sel").first());
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(sheet(page)).toHaveAttribute("data-standing", "true");
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await settle(page.locator("#hifth-overlay .hl-sel").first());
    await page.waitForTimeout(600);
    const note = (await sheet(page).boundingBox())!;
    const boxes = await litLineBoxes(page);
    expect(boxes.length).toBeGreaterThan(1);
    for (const b of boxes) expect(overlaps(b, note), "a line of the verse is under the note").toBe(false);
  });

  for (const size of [
    { name: "a 6.3-inch phone", width: 844, height: 390 },
    { name: "the smallest phone", width: 667, height: 375 },
  ]) {
    test(`on ${size.name} on its side, every line of a six-line verse is in sight beside its note, none under the bars at the foot`, async ({
      page,
    }) => {
      // docs/design/iphone-app.md, item 11. The note stands beside the page, but
      // the bars at the foot of the screen (the line with Full screen, and the
      // page slider) took about the lower 40% of this short screen, and the
      // last lines of 2:255 sat under them: 2 of its 6 on the smallest phone.
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.goto("/#/hafs-kfqc/p1");
      await page.goto("/#/hafs-kfqc/2:255");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await expect(sheet(page)).toHaveAttribute("data-standing", "true");
      await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const lines = page.locator("#hifth-overlay .hl-sel");
      await settle(lines.first());
      await settle(lines.last());
      await page.waitForTimeout(600);
      const note = (await sheet(page).boundingBox())!;
      const boxes = await litLineBoxes(page);
      expect(boxes.length).toBeGreaterThan(4);
      const { bars, pageFoot } = await page.evaluate(() => {
        const main = document.querySelector("main")!;
        const shown = (el: Element) => getComputedStyle(el).display !== "none" && el.getClientRects().length > 0;
        const bars = [...main.parentElement!.children]
          .filter((el) => el.matches("footer, nav, [role='toolbar']") && shown(el))
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, width: r.width, height: r.height };
          });
        return { bars, pageFoot: Math.min(main.getBoundingClientRect().bottom, window.innerHeight) };
      });
      const header = (await page.locator("header").first().boundingBox())!;
      for (const b of boxes) {
        expect(overlaps(b, note), "a line of the verse is under the note").toBe(false);
        for (const bar of bars) expect(overlaps(b, bar), `a line of the verse ${JSON.stringify(b)} is under a bar ${JSON.stringify(bar)}`).toBe(false);
        expect(b.y + b.height, "a line of the verse runs past the foot of the page's room").toBeLessThanOrEqual(pageFoot + 1);
        expect(b.y, "a line of the verse is above the header's foot").toBeGreaterThanOrEqual(header.y + header.height - 1);
      }
    });
  }

  test("closing the standing note brings the bars at the foot back", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/35:44");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page)).toHaveAttribute("data-standing", "true");
    await sheet(page).getByRole("button", { name: "Close" }).click();
    await expect(sheet(page)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Full screen" })).toBeVisible();
  });

  test.describe("read upright first", () => {
    test.use({ viewport: { width: 390, height: 844 } });
    test.beforeEach(async ({ context }) => {
      await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    });

    for (const open of (ROOTS ? ["roots", "look-alikes"] : ["look-alikes"]) as readonly ("roots" | "look-alikes")[]) {
      test(`turned on its side, the note closed and a list opened, no line of the verse is under the list: ${open}`, async ({
        page,
      }) => {
        // The note stood beside the page once the phone was turned, and the page
        // moved aside for it. Closed, and a list opened at the foot, the verse
        // was left under the list.
        await page.goto("/#/hafs-kfqc/35:44");
        await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
        await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        await settle(page.locator("#hifth-overlay .hl-sel").first());
        await page.setViewportSize({ width: 844, height: 390 });
        await expect(sheet(page)).toHaveAttribute("data-standing", "true");
        await sheet(page).getByRole("button", { name: "Close" }).click();
        const tools = page.getByRole("region", { name: "Tools for Fatir · 35:44" });
        await expect(tools).toBeVisible();
        await tools.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        const lines = page.locator("#hifth-overlay .hl-sel");
        await settle(lines.first());
        if (open === "roots") await tools.getByRole("button", { name: /^Same roots/ }).click();
        else await page.getByRole("button", { name: /^Similar verses in later surahs/ }).click();
        const list = page.getByRole("dialog");
        await expect(list).toHaveCount(1);
        await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        await settle(lines.first());
        await page.waitForTimeout(600);
        const box = (await list.boundingBox())!;
        const boxes = await litLineBoxes(page);
        expect(boxes.length).toBeGreaterThan(1);
        for (const b of boxes) expect(overlaps(b, box), "a line of the verse is under the list").toBe(false);
      });
    }
  });
});

test.describe("Hifth · the pitch commentary on an iPad held upright", () => {
  test.use({ viewport: { width: 1024, height: 1366 }, hasTouch: true });

  for (const link of ["2:48?open=lookalikes", ...(ROOTS ? ["2:255?open=roots"] : [])]) {
    test(`a list at the foot of the page leaves its verse bright, as the note does: ${link}`, async ({ page }) => {
      // Walking the iPad app upright (2026-10-09): the look-alike list slid its
      // verse clear above it, but dimmed the whole page and the toolbar behind
      // a veil, where the note in the same place leaves the page bright. The
      // verse is the thing a reader holds the list against.
      await page.goto(`/#/hafs-kfqc/${link}`);
      const list = page.getByRole("dialog");
      await expect(list).toHaveCount(1, { timeout: 20_000 });
      await expect(list).not.toContainText("Study Quran");
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const lit = page.locator("#hifth-overlay .hl-sel").first();
      await settle(lit);
      const first = (await litLineBoxes(page))[0]!;
      expect(first.y + first.height, "the verse's first line is above the list").toBeLessThanOrEqual(
        (await list.boundingBox())!.y,
      );
      const onTop = await page.evaluate(
        ([x, y]) => document.elementFromPoint(x!, y!)?.closest("svg") !== null,
        [first.x + first.width / 2, first.y + first.height / 2],
      );
      expect(onTop, "the verse, not a veil, is under its first line").toBe(true);
    });

    test(`each go-to button in a list at the foot of the page sits near the verse it opens: ${link}`, async ({
      page,
    }) => {
      // Walking upright (2026-10-09): laid across the whole width of the page,
      // a row put its verse's name at one edge and the button that opens it at
      // the other, about 900 points apart, so the eye lost the row between them.
      await page.goto(`/#/hafs-kfqc/${link}`);
      const list = page.getByRole("dialog");
      await expect(list).toHaveCount(1, { timeout: 20_000 });
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const hop = list.getByRole("button", { name: /^Hop to / }).first();
      await expect(hop).toBeVisible();
      const { reach, middle } = await hop.evaluate((btn) => {
        const row = btn.closest("li")!.getBoundingClientRect();
        const b = btn.getBoundingClientRect();
        return { reach: Math.max(b.right - row.left, row.right - b.left), middle: row.left + row.width / 2 };
      });
      expect(reach, "from the row's start to the far side of its button").toBeLessThanOrEqual(720);
      const wide = await page.evaluate(() => window.innerWidth);
      expect(Math.abs(middle - wide / 2), "the rows stand centred, as the note's lines do").toBeLessThan(4);
    });
  }

  test("a verse a little taller than the room above the note is shown whole, the page drawn a little smaller", async ({ page }) => {
    // A link to a verse lands zoomed in, and the note rises over the lower part
    // of the screen. 2:255 runs six lines: at that zoom it was a few dozen
    // pixels taller than the room left above the note, so its last line, with
    // the verse's number, sat under the note. The page now zooms out just
    // enough for the verse to fit, and the zoom readout says the level it is
    // drawn at, not the one the link asked for. In a window a little shorter
    // than the screen: on the whole screen the verse now fits by itself.
    await page.setViewportSize({ width: 1024, height: 1300 });
    await page.goto("/#/hafs-kfqc/p1");
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const lines = page.locator("#hifth-overlay .hl-sel");
    await settle(lines.first());
    await settle(lines.last());
    const top = (await sheet(page).boundingBox())!.y;
    const boxes = await litLineBoxes(page);
    expect(boxes.length).toBeGreaterThan(4);
    for (const b of boxes) expect(b.y + b.height, "a line of the verse is under the note").toBeLessThanOrEqual(top);
    expect(boxes[0]!.y, "the verse's first line is on the screen").toBeGreaterThanOrEqual(0);
    const readout = Number((await page.getByRole("group", { name: "Zoom" }).innerText()).match(/(\d+)%/)![1]);
    expect(readout, "the readout says the smaller level").toBeLessThan(155);
    expect(readout).toBeGreaterThanOrEqual(124);
    expect((await sheet(page).boundingBox())!.height, "the note keeps its height").toBeGreaterThan(1300 * 0.38 - 4);
  });

  test("set to open the note shorter, the same verse shows whole with the page kept at its zoom", async ({ page }) => {
    // The other way of making room, kept as a setting: the note opens a
    // little shorter and the page keeps the level the link asked for. Reached
    // in one move: the page's zoom never changes once it has arrived.
    await page.setViewportSize({ width: 1024, height: 1300 });
    await page.goto("/#/hafs-kfqc/p1");
    await page.getByRole("button", { name: /About Hifth/ }).click();
    const shorter = page.locator('[data-long-verse="shorter"]');
    await shorter.click();
    await expect(shorter).toHaveAttribute("aria-checked", "true");
    expect(await page.evaluate((key) => localStorage.getItem(key), LONG_VERSE_KEY)).toBe("shorter");
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      const w = window as unknown as { __zooms: number[] };
      w.__zooms = [];
      const look = () => {
        const z = document.querySelector<HTMLElement>('[data-host-page="42"]')?.style.transform.match(/scale\(([^)]*)\)/)?.[1];
        if (z) w.__zooms.push(Number(z));
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const lines = page.locator("#hifth-overlay .hl-sel");
    await settle(lines.first());
    await settle(lines.last());
    await page.waitForTimeout(600);
    const box = (await sheet(page).boundingBox())!;
    const boxes = await litLineBoxes(page);
    expect(boxes.length).toBeGreaterThan(4);
    for (const b of boxes) expect(b.y + b.height, "a line of the verse is under the note").toBeLessThanOrEqual(box.y);
    expect(boxes[0]!.y, "the verse's first line is on the screen").toBeGreaterThanOrEqual(0);
    // The level the link asked for: full lines, just inside both edges. Not a
    // percentage, which falls as the page at rest grows.
    const widest = Math.max(...boxes.map((b) => b.width));
    expect(widest, "the page keeps the level the link asked for").toBeGreaterThan(1024 * 0.92);
    expect(box.height, "the note opened shorter than usual").toBeLessThan(1300 * 0.38 - 4);
    expect(box.height, "but by no more than a fifth").toBeGreaterThanOrEqual(1300 * 0.38 * 0.8 - 1);
    const zooms = await page.evaluate(() => (window as unknown as { __zooms: number[] }).__zooms);
    expect(Math.max(...zooms), "the page never went past where it ends").toBeLessThanOrEqual(zooms.at(-1)! + 0.01);
  });

  test("a link to a verse whose note rises with it zooms in once, not in and then back out", async ({ page }) => {
    // The link zoomed the page to its usual level, and only once it had
    // stopped did the page zoom back out so the verse fit above the note: two
    // moves, the second undoing part of the first. The note rises a moment
    // after the page starts moving, so the move now turns toward the smaller
    // level on the way and lands there once.
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await sheet(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await page.goto("/#/hafs-kfqc/p1");
    await expect(sheet(page)).toHaveCount(0);
    await page.evaluate(() => {
      const w = window as unknown as { __zooms: number[] };
      w.__zooms = [];
      // 2:255's page; the page beneath it keeps whatever zoom it was left at.
      const look = () => {
        const z = document.querySelector<HTMLElement>('[data-host-page="42"]')?.style.transform.match(/scale\(([^)]*)\)/)?.[1];
        if (z) w.__zooms.push(Number(z));
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(sheet(page)).toBeVisible();
    const lines = page.locator("#hifth-overlay .hl-sel");
    await settle(lines.first());
    await settle(lines.last());
    await page.waitForTimeout(600);
    const zooms = await page.evaluate(() => (window as unknown as { __zooms: number[] }).__zooms);
    const last = zooms.at(-1)!;
    expect(last, "the page ends zoomed in").toBeGreaterThan(1.2);
    expect(Math.max(...zooms), "the page never went past where it ends").toBeLessThanOrEqual(last + 0.01);
  });

  test("a second link followed while the first is still moving also zooms in once", async ({ browser }) => {
    // The first link's move, cut short by the second, forgot the second was
    // under way, so a note rising during the second move no longer turned it:
    // it zoomed in and then back out. The note's file is held back until the
    // second move has begun. On a busy machine the note can rise only once the
    // move has ended, and the page then rightly fits itself round the late
    // note, which looks like the fault from the zooms alone (2026-10-12, twelve
    // at once: all twelve failed). So the zoom is read against the moment the
    // note rose: from then on the page heads straight to where it ends.
    const context = await browser.newContext({ viewport: { width: 1024, height: 1366 }, hasTouch: true, serviceWorkers: "block" });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    let release!: () => void;
    const held = new Promise<void>((done) => (release = done));
    await context.route("**/assets/private/study-quran/2.json", async (route) => {
      await held;
      await route.continue();
    });
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/p42");
    await expect(pageSvg(page, 42)).toBeVisible({ timeout: 20_000 });
    await page.evaluate(
      () =>
        new Promise<void>((done) => {
          const w = window as unknown as { __zooms: number[]; __noteAt: number };
          w.__zooms = [];
          w.__noteAt = -1;
          // The two verses' page; the page beneath it keeps whatever zoom it was left at.
          const zoom = () =>
            Number(document.querySelector<HTMLElement>('[data-host-page="42"]')?.style.transform.match(/scale\(([^)]*)\)/)?.[1] ?? 1);
          let second = false;
          const look = () => {
            const z = zoom();
            if (second) {
              w.__zooms.push(z);
              if (w.__noteAt < 0 && document.querySelector("[role=dialog]")) w.__noteAt = w.__zooms.length - 1;
            } else if (z > 1.02) {
              // The first move is under way: follow the second link now.
              second = true;
              location.hash = "#/hafs-kfqc/2:255";
              done();
            }
            requestAnimationFrame(look);
          };
          location.hash = "#/hafs-kfqc/2:254";
          requestAnimationFrame(look);
        }),
    );
    release();
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    const lines = page.locator("#hifth-overlay .hl-sel");
    await settle(lines.first());
    await settle(lines.last());
    await page.waitForTimeout(600);
    const { zooms, noteAt } = await page.evaluate(() => {
      const w = window as unknown as { __zooms: number[]; __noteAt: number };
      return { zooms: w.__zooms, noteAt: w.__noteAt };
    });
    const last = zooms.at(-1)!;
    expect(last, "the page ends zoomed in").toBeGreaterThan(1.2);
    expect(noteAt, "the note rose while the zoom was watched").toBeGreaterThanOrEqual(0);
    const afterNote = Math.max(...zooms.slice(noteAt));
    expect(afterNote, "once the note rose, the page never went past where it ends").toBeLessThanOrEqual(Math.max(zooms[noteAt]!, last) + 0.01);
    await context.close();
  });

  test.describe("in Arabic", () => {
    test.use({ locale: "ar" });
    test("the note mirrors and stays whole, held upright and on its side", async ({ page }) => {
      // Walked in the iPad's shape with the app in Arabic (2026-10-09): the
      // note's close button moves to the left of its title, and the card stays
      // inside the window and off its verse, whichever way the iPad is held.
      await page.addInitScript(() => localStorage.setItem("hifth.lang.v1", "ar"));
      await page.goto("/#/hafs-kfqc/18:60?open=commentary");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      for (const size of [{ width: 1024, height: 1366 }, { width: 1366, height: 1024 }]) {
        await page.setViewportSize(size);
        await settle(sheet(page));
        const card = (await sheet(page).boundingBox())!;
        const close = (await sheet(page).getByRole("button", { name: /^(إغلاق|Close)$/ }).first().boundingBox())!;
        const title = (await sheet(page).getByText("The Study Quran").first().boundingBox())!;
        expect(close.x + close.width, `${size.width} wide: close sits left of the title`).toBeLessThan(title.x);
        expect(card.x, `${size.width} wide: the card's left edge is on the screen`).toBeGreaterThanOrEqual(0);
        expect(card.x + card.width, `${size.width} wide: its right edge too`).toBeLessThanOrEqual(size.width);
        const lines = page.locator("#hifth-overlay .hl-sel");
        await settle(lines.last());
        for (const b of await litLineBoxes(page)) expect(overlaps(b, card), "the note covers its verse").toBe(false);
      }
    });
  });
});

test.describe("Hifth · links straight into the commentary", () => {
  // Owner, 2026-09-29: another app should be able to open the note of a verse,
  // or a surah's context, from a link — the same link the native shell's
  // x-callback-url `open` composes from `verse=` and `open=`.
  test("?open=commentary opens the verse's note", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    await expect(page.getByRole("dialog", { name: /2:255/ })).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page)).toContainText("Study Quran");
    // The introduction belongs to the opening verse; a middle verse's note does not carry it.
    await expect(sheet(page).getByRole("region", { name: "Surah introduction" })).toHaveCount(0);
  });

  test("?open=context leads the note with the surah's introduction, on any verse", async ({
    page,
  }) => {
    await page.goto("/#/hafs-kfqc/2:255?open=context");
    await expect(page.getByRole("dialog", { name: /2:255/ })).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page).getByRole("region", { name: "Surah introduction" })).toBeVisible();
    // The address settles on the verse alone: the panel was a way in, not a view.
    await expect.poll(() => page.evaluate(() => location.hash)).toBe("#/hafs-kfqc/2:255");
  });

  test("?open=lookalikes opens the look-alike list even when the note's file arrives first", async ({ browser }) => {
    // The link waited for the verse's surah to load, and in this build it
    // counted the note's own file as that: when the note's file came first,
    // the list was looked for before there was one, and the link opened the
    // note instead (found walking the pitch in the iPad app, 2026-10-08).
    // Holding the look-alikes back makes it lose that race every time.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    await context.route("**/assets/adj/**/2.json", async (route) => {
      await new Promise((done) => setTimeout(done, 1_500));
      await route.continue();
    });
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:48?open=lookalikes");
    await expect(pageSvg(page, 7)).toBeVisible({ timeout: 20_000 });
    const list = page.getByRole("dialog");
    await expect(list).toHaveCount(1, { timeout: 20_000 });
    await expect(list).not.toContainText("Study Quran", { timeout: 8_000 });
    await expect(list).toContainText("2:123");
    await context.close();
  });

  test("?open=lookalikes never shows the note while the look-alike list is on its way", async ({ browser }) => {
    // In this build a verse's note opens when the verse is selected, so a link
    // for the look-alikes showed the note until the list's file came, then
    // swapped it for the list (found 2026-12-21: the pitch demo's step for
    // 2:48 sometimes read the note's rows in that gap). Holding the list's
    // file back makes the gap long enough to see every time.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    await context.addInitScript(() => {
      new MutationObserver(() => {
        if (document.querySelector('[role="dialog"][data-panel="commentary"]')) document.documentElement.dataset.noteWasShown = "yes";
      }).observe(document, { childList: true, subtree: true });
    });
    await context.route("**/assets/adj/**/2.json", async (route) => {
      await new Promise((done) => setTimeout(done, 1_500));
      await route.continue();
    });
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:48?open=lookalikes");
    await expect(page.locator('[role="dialog"][data-panel="lookalikes"]')).toContainText("2:123", { timeout: 20_000 });
    expect(await page.evaluate(() => document.documentElement.dataset.noteWasShown ?? "no")).toBe("no");
    // Closing the list still brings the verse's note back, as it does after a tap.
    await page.locator('[role="dialog"][data-panel="lookalikes"]').getByRole("button", { name: /close/i }).click();
    await expect(page.locator('[role="dialog"][data-panel="commentary"]')).toBeVisible();
    await context.close();
  });

  test("?open=lookalikes still opens the verse's note when the look-alike list's file fails to load", async ({ browser }) => {
    // The note waits for the list. A list that cannot come must not keep the
    // note shut: a file that fails counts as back, and the note opens.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    await context.addInitScript(() => localStorage.setItem("hifth.coach.v1", "1"));
    await context.route("**/assets/adj/**/2.json", (route) => route.abort());
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:48?open=lookalikes");
    await expect(page.locator('[role="dialog"][data-panel="commentary"]')).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[role="dialog"][data-panel="lookalikes"]')).toHaveCount(0);
    await context.close();
  });

  // Every introduction ended on the opening verse's translation, which the
  // print sets under it as the surah's first line. Then 61 surahs had none at
  // all and Al-Kahf's began on "Finally,": the book's capture never read a
  // surah's first page when it sat on the right of a two-page spread, until
  // the introductions were read again one page at a time.
  for (const verse of ["7:1", "18:10", "36:1"]) {
    test(`the introduction at ${verse} is there in full and ends on its own words`, async ({ page }) => {
      await page.goto(`/#/hafs-kfqc/${verse}?open=context`);
      const intro = sheet(page).getByRole("region", { name: "Surah introduction" });
      await expect(intro).toBeVisible({ timeout: 20_000 });
      const paras = (await intro.locator("p").allTextContents()).map((p) => p.trim());
      const opening = await page.evaluate(async () => {
        const book = await (await fetch("./assets/private/study-quran/1.json")).json();
        return (book.verses["1:1"].translation as string).replace(/[.\s]+$/, "");
      });
      expect(opening.length).toBeGreaterThan(0);
      expect(paras.map((p) => p.replace(/[.\s]+$/, ""))).not.toContain(opening);
      expect(paras[0]).not.toMatch(/^…/);
      expect(paras.join(" ").length).toBeGreaterThan(1000);
    });
  }
});

test.describe("Hifth · who the initials in a note stand for", () => {
  // The book cites its commentators by initials in brackets, and says who they
  // are only in a key at the front of the volume. A reader in the app has no
  // front of the volume, so each initial opens its line of the key. The test
  // names no commentator: the key is the book's, and stays out of the code.
  test("tapping an initial says whose commentary it is, and closing it keeps the note", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/18:10?open=commentary");
    await expect(page.getByRole("dialog", { name: /18:10/ })).toBeVisible({ timeout: 20_000 });
    const notes = sheet(page).getByRole("region", { name: "Commentary" });
    const initials = notes.locator("button[data-siglum]");
    expect(await initials.count(), "the note's bracketed initials are buttons").toBeGreaterThan(5);

    const first = initials.first();
    const short = (await first.textContent())!.trim();
    expect(short.length).toBeLessThanOrEqual(3);
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await first.click();
    await expect(first).toHaveAttribute("aria-expanded", "true");
    const card = page.locator(`#${await first.getAttribute("aria-controls")}`);
    await expect(card).toBeVisible();
    // A name, when they died, and the work the book draws on: far more than the initials.
    const said = (await card.textContent())!;
    expect(said).toContain(short);
    expect(said).toMatch(/\bd\. (ca\. )?\d/);
    expect(said.length).toBeGreaterThan(short.length + 30);
    // The card stays on the note's own surface.
    const [c, s] = [await card.boundingBox(), await sheet(page).boundingBox()];
    expect(c!.x).toBeGreaterThanOrEqual(s!.x);
    expect(c!.x + c!.width).toBeLessThanOrEqual(s!.x + s!.width + 0.5);

    // Escape puts the card away, and only the card.
    await page.keyboard.press("Escape");
    await expect(card).toBeHidden();
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await expect(sheet(page)).toBeVisible();

    // A second initial opens its own card, and only one is open at a time.
    await first.click();
    const second = initials.nth(1);
    await second.click();
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await expect(second).toHaveAttribute("aria-expanded", "true");
  });

  test.describe("on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
    // Initials in a bracket are a letter or two each, a comma apart: far
    // narrower than a fingertip, so a tap meant for one lands on its neighbour
    // or between them (found walking the pitch, 2026-10-07). A bracket names
    // commentators who agree, so a tap anywhere on it shows all of them.
    test("a tap on any initial in a bracket, or between two, shows the whole bracket", async ({ page }) => {
      await page.goto("/#/hafs-kfqc/18:60?open=commentary");
      await expect(page.getByRole("dialog", { name: /18:60/ })).toBeVisible({ timeout: 20_000 });
      const notes = sheet(page).getByRole("region", { name: "Commentary" });
      await expect(notes.locator("button[data-siglum]").first()).toBeVisible();
      // The first bracket that names three or more.
      const group = await notes.evaluate((root) => {
        const count = new Map<string, number>();
        for (const b of root.querySelectorAll<HTMLElement>("[data-siglum-group]")) {
          const g = b.dataset.siglumGroup!;
          count.set(g, (count.get(g) ?? 0) + 1);
        }
        return [...count].find(([, n]) => n >= 3)?.[0] ?? null;
      });
      expect(group, "18:60's note has a bracket of three or more initials").not.toBeNull();
      const members = notes.locator(`[data-siglum-group="${group}"]`);
      const names = (await members.allTextContents()).map((t) => t.trim());

      const second = members.nth(1);
      await second.scrollIntoViewIfNeeded();
      await second.tap();
      const card = page.locator(`#${await second.getAttribute("aria-controls")}`);
      await expect(card).toBeVisible();
      const entries = card.locator("[data-key-entry]");
      await expect(entries).toHaveCount(names.length);
      expect((await entries.locator("b").allTextContents()).map((t) => t.trim())).toEqual(names);
      // The one tapped is marked among them.
      await expect(card.locator("[data-key-entry][aria-current='true'] b")).toHaveText(names[1]!);

      // A fingertip landing on the comma between two, or a little above or
      // below the line, is still on an initial. Asked of the page itself, not
      // of a tap, so the browser's own nudging of near-miss taps cannot pass it.
      await page.keyboard.press("Escape");
      await expect(card).toBeHidden();
      // The bracket is brought to the middle of the screen first, and measured and asked
      // about in one look at the page. Without that, one run in three with every core busy
      // had the bracket on the last line of the screen, and "6 pixels below" was off the
      // screen, where the page has nothing to answer with (2026-12-23: 21 of 72 runs, each
      // with the initial at 817 to 844 of an 844-pixel screen). Why the scroll sometimes
      // stops there was not looked at.
      await expect
        .poll(
          () =>
            members.evaluateAll((els) => {
              els[0]!.scrollIntoView({ block: "center" });
              const [a, b] = [els[0]!.getBoundingClientRect(), els[1]!.getBoundingClientRect()];
              const spots: [number, number][] = [
                [(a.right + b.left) / 2, a.top + a.height / 2],
                [a.left + a.width / 2, a.top - 6],
                [a.left + a.width / 2, a.bottom + 6],
              ];
              return spots.map(([x, y]) => !!document.elementFromPoint(x, y)?.closest("[data-siglum]"));
            }),
          { message: "comma, above, below", timeout: 10_000 },
        )
        .toEqual([true, true, true]);
    });

    test.describe("in Arabic", () => {
      test.use({ locale: "ar" });
      test("the tapped initial is marked on the side its entry starts from", async ({ page }) => {
        // The app reads right to left, the key's entries left to right; the
        // mark stood on the right, away from the names it points at.
        await page.addInitScript(() => localStorage.setItem("hifth.lang.v1", "ar"));
        await page.goto("/#/hafs-kfqc/18:60?open=commentary");
        const second = page.locator("[data-siglum-group]").nth(1);
        await expect(second).toBeVisible({ timeout: 20_000 });
        await second.scrollIntoViewIfNeeded();
        await second.tap();
        const marked = page.locator("[data-key-entry][aria-current='true']");
        await expect(marked).toBeVisible();
        const [entry, name] = [await marked.boundingBox(), await marked.locator("b").boundingBox()];
        const left = await marked.evaluate((el) => parseFloat(getComputedStyle(el).borderLeftWidth));
        expect(left, "the mark is on the left, where the names start").toBeGreaterThan(0);
        expect(name!.x - entry!.x).toBeLessThan(24);
      });
    });
  });

  test("every initial that opens the key is one short entry of it, not a word of the prose", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/18:10?open=commentary");
    await expect(page.getByRole("dialog", { name: /18:10/ })).toBeVisible({ timeout: 20_000 });
    const notes = sheet(page).getByRole("region", { name: "Commentary" });
    await expect(notes.locator("button[data-siglum]").first()).toBeVisible();
    // Every button stands for one entry of the key: short, a capital first.
    for (const t of await notes.locator("button[data-siglum]").allTextContents()) {
      expect(t.trim()).toMatch(/^\p{Lu}[\p{L}]{0,2}$/u);
    }
  });
});

test.describe("Hifth · a verse named without its surah is a link too", () => {
  // The book names a verse of the surah it is in as "v. 5" or "vv. 4–7",
  // without the surah. Those are as much its roads as a full citation, and are
  // written thousands of times; they were plain text.
  test("a v. in a verse's note goes to that verse of the same surah", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/18:11?open=commentary");
    await expect(page.getByRole("dialog", { name: /18:11/ })).toBeVisible({ timeout: 20_000 });
    const notes = sheet(page).getByRole("region", { name: "Commentary" });
    await notes.getByRole("button", { name: /18:25\b/ }).first().click();
    await expect(page.getByRole("dialog", { name: /18:25/ })).toBeVisible();
  });

  test("a note naming its own verse draws it as text, not a link that goes nowhere", async ({ page }) => {
    // 18:13's note points to its own verse and to the next one.
    await page.goto("/#/hafs-kfqc/18:13?open=commentary");
    await expect(page.getByRole("dialog", { name: /18:13/ })).toBeVisible({ timeout: 20_000 });
    const notes = sheet(page).getByRole("region", { name: "Commentary" });
    await expect(notes.getByRole("button", { name: /18:14\b/ }).first()).toBeVisible();
    await expect(notes.getByRole("button", { name: /18:13\b/ })).toHaveCount(0);
  });

  test.describe("on a sideways iPad", () => {
    test.use({ viewport: { width: 1366, height: 1024 }, hasTouch: true, isMobile: true });
    test("a note's own verse stays on one line, brackets and all", async ({ page }) => {
      // Drawn as words, the citation could break between "v." and its number,
      // as 18:60's note did at this width (found walking the pitch, 2026-10-06).
      await page.goto("/#/hafs-kfqc/18:60?open=commentary");
      await expect(page.getByRole("dialog", { name: /18:60/ })).toBeVisible({ timeout: 20_000 });
      const notes = sheet(page).getByRole("region", { name: "Commentary" });
      await expect(notes.locator("p").first()).toBeVisible();
      const lines = await notes.evaluate((root) => {
        const nodes: Text[] = [];
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) nodes.push(n as Text);
        const all = nodes.map((n) => n.data).join("");
        const at = (i: number): [Text, number] => {
          for (const n of nodes) { if (i <= n.data.length) return [n, i]; i -= n.data.length; }
          const end = nodes[nodes.length - 1]!;
          return [end, end.data.length];
        };
        const out: boolean[] = [];
        for (const m of all.matchAll(/\(v\. 60\)/g)) {
          const r = document.createRange();
          r.setStart(...at(m.index!));
          r.setEnd(...at(m.index! + m[0].length));
          // One line when every box of it shares some height. Not "one bottom":
          // Firefox gives the word's own box a few pixels taller than its text.
          const boxes = [...r.getClientRects()].filter((b) => b.width > 0);
          out.push(Math.max(...boxes.map((b) => b.top)) < Math.min(...boxes.map((b) => b.bottom)));
        }
        return out;
      });
      expect(lines.length).toBeGreaterThan(0);
      expect(lines.every(Boolean), `on one line, per mention: ${lines}`).toBe(true);
    });
  });

  test("the surah introduction's initials open the key, and its verses are links", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p293");
    const name = pageSvg(page, 293).getByRole("button", { name: /^Surah introduction/ });
    await expect(name).toBeVisible({ timeout: 20_000 });
    await name.click();
    const intro = sheet(page).getByRole("region", { name: "Surah introduction" });
    await expect(intro).toBeVisible();

    const initial = intro.locator("button[data-siglum]").first();
    await initial.click();
    await expect(initial).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(`#${await initial.getAttribute("aria-controls")}`)).toContainText(/\bd\. /);
    await page.keyboard.press("Escape");

    // Its outline names the cave's story by its verses; that is a road to the first of them.
    await intro.getByRole("button", { name: /18:9\b/ }).first().click();
    await expect(page.getByRole("dialog", { name: /18:9\b/ })).toBeVisible();
  });

  test.describe("on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

    test("a bracket never sits alone at a line's end, cut off from the link it opens", async ({ page }) => {
      // A button is one box in the line, so the line could break between "("
      // and the link, leaving the bracket stranded at the end of the line above.
      // The link's box is taller than the text (a finger-sized target), so its top
      // sits a couple of pixels above the bracket's even on one line; the bracket
      // is left behind only when its middle falls outside the link's box.
      await page.goto("/#/hafs-kfqc/p293");
      const name = pageSvg(page, 293).getByRole("button", { name: /^Surah introduction/ });
      await expect(name).toBeVisible({ timeout: 20_000 });
      await name.click();
      const intro = sheet(page).getByRole("region", { name: "Surah introduction" });
      await expect(intro.locator("button").first()).toBeVisible();
      const stranded = await intro.evaluate((root) => {
        const out: string[] = [];
        for (const b of root.querySelectorAll("button")) {
          const before = b.previousSibling;
          if (!(before instanceof Text) || !/[([]$/.test(before.data)) continue;
          const r = document.createRange();
          r.setStart(before, before.data.length - 1);
          r.setEnd(before, before.data.length);
          const bracket = r.getClientRects()[0]!;
          const link = b.getClientRects()[0]!;
          const middle = (bracket.top + bracket.bottom) / 2;
          if (middle < link.top || middle > link.bottom) out.push(b.textContent ?? "");
        }
        return out;
      });
      expect(stranded, "links whose opening bracket was left on the line above").toEqual([]);
    });
  });
});

test.describe("Hifth · a surah's name opens its introduction", () => {
  // The page slides a verse up above its note so the reader still sees what the
  // note is about. An introduction is about the surah's name, and nothing slid:
  // on an upright iPad the card stood over half of Al-Kahf's name and its
  // opening verses (found walking the pitch, 2026-10-06).
  for (const [device, viewport] of [
    ["an upright iPad", { width: 1024, height: 1366 }],
    ["a phone", { width: 390, height: 844 }],
  ] as const) {
    test.describe(`on ${device}`, () => {
      test.use({ viewport, hasTouch: true, isMobile: true });
      test("the name stays in sight above the introduction", async ({ page }) => {
        await page.goto("/#/hafs-kfqc/p293");
        const name = pageSvg(page, 293).getByRole("button", { name: /^Surah introduction/ });
        await expect(name).toBeVisible({ timeout: 20_000 });
        await name.tap();
        const card = sheet(page);
        await expect(card.getByRole("region", { name: "Surah introduction" })).toBeVisible();
        const head = (await page.locator("header").first().boundingBox())!;
        // Read once the card and the page have both stopped moving: the card
        // rises into place, and a reading taken on its way up passes for nothing.
        let last = "";
        await expect
          .poll(async () => {
            const now = JSON.stringify([await name.boundingBox(), await card.boundingBox()]);
            const still = now === last;
            last = now;
            return still;
          }, { intervals: [300] })
          .toBe(true);
        const box = (await name.boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(head.y + head.height);
        expect(box.y + box.height).toBeLessThanOrEqual((await card.boundingBox())!.y);
      });
    });
  }

  for (const [device, viewport, touch] of [
    ["a desktop spread", { width: 1440, height: 900 }, false],
    ["an iPad on its side", { width: 1180, height: 820 }, true],
  ] as const) {
    test.describe(`on ${device}`, () => {
      test.use({ viewport, hasTouch: touch, isMobile: touch });
      test("the introduction lies over the facing page, and the two pages stay level", async ({ page }) => {
        // A verse's note lies over the facing page. The introduction, opened from
        // the name, has no verse picked, so it came up from the foot like a
        // phone's card over its own page and lifted that page alone, its top
        // under the toolbar and out of line with the page beside it (found
        // walking the pitch, 2026-10-07).
        await page.goto("/#/hafs-kfqc/p293");
        const name = pageSvg(page, 293).getByRole("button", { name: /^Surah introduction/ });
        await expect(name).toBeVisible({ timeout: 20_000 });
        await (touch ? name.tap() : name.click());
        await expect(sheet(page).getByRole("region", { name: "Surah introduction" })).toBeVisible();
        expect(await sheet(page).getAttribute("data-side"), "over page 294, across the fold").toBe("left");
        await settle(sheet(page));
        const open = (await book(page).boundingBox())!;
        const card = (await sheet(page).boundingBox())!;
        expect(Math.abs(card.x + card.width - (open.x + open.width / 2)), "the card starts at the fold").toBeLessThanOrEqual(8);
        const [own, facing] = [(await pageSvg(page, 293).boundingBox())!, (await pageSvg(page, 294).boundingBox())!];
        expect(Math.abs(own.y - facing.y), "page 293 is not lifted out of line").toBeLessThanOrEqual(1);
      });

      test("opened from a verse's number far from the surah's start, it still lies over the facing page", async ({
        page,
      }) => {
        // The introduction was placed by the surah's first verse. Opened from
        // 2:255's number on page 42, that verse is pages away, so the card had
        // no side: it floated in the corner past the book's edge, with a drag
        // bar nothing could drag (found walking the iPad on its side, 2026-10-07).
        await page.goto("/#/hafs-kfqc/2:255");
        await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
        await settle(sheet(page));
        const number = pageSvg(page, 42).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:255"]');
        await settle(number);
        const at = (await number.boundingBox())!;
        await (touch ? page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2) : page.mouse.click(at.x + at.width / 2, at.y + at.height / 2));
        const menu = page.getByRole("menu", { name: /2:255/ });
        await expect(menu).toBeVisible();
        await menu.getByRole("menuitem", { name: /^Surah introduction/ }).click();
        await expect(sheet(page).getByRole("region", { name: "Surah introduction" })).toBeVisible();
        expect(await sheet(page).getAttribute("data-side"), "over page 41, across the fold").toBe("right");
        await settle(sheet(page));
        const open = (await book(page).boundingBox())!;
        const card = (await sheet(page).boundingBox())!;
        expect(Math.abs(card.x - (open.x + open.width / 2)), "the card starts at the fold").toBeLessThanOrEqual(8);
        await expect(sheet(page).locator('[class*="grip"]')).toHaveCount(0);
      });
    });
  }

  // Owner, 2026-10-04: the surah's context belongs next to its name, above the
  // basmala, not stacked on top of verse 1's note; and the name itself is the
  // button, washed so it looks pressable, rather than a small ⓘ beside it.
  test("Ya-Sin's name is the button, and it opens the introduction by itself", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p440");
    const name = pageSvg(page, 440).getByRole("button", { name: /^Surah introduction/ });
    await expect(name).toBeVisible({ timeout: 20_000 });
    // The whole name, centred on the page, above the opening verse (36:1 is the 3706th).
    const leaf = (await pageSvg(page, 440).boundingBox())!;
    const opening = (await verse(page, 440, 3706).boundingBox())!;
    const box = (await name.boundingBox())!;
    expect(box.width).toBeGreaterThan(40);
    expect(Math.abs(box.x + box.width / 2 - (leaf.x + leaf.width / 2))).toBeLessThan(6);
    expect(box.y + box.height).toBeLessThanOrEqual(opening.y);
    // No ⓘ drawn on top of it.
    await expect(name.locator("text")).toHaveCount(0);
    await name.click();
    const intro = sheet(page).getByRole("region", { name: "Surah introduction" });
    await expect(intro).toBeVisible();
    expect((await intro.locator("p").allTextContents()).join(" ").length).toBeGreaterThan(1000);
    // Nothing of any verse: no translation, no verse commentary.
    await expect(sheet(page).locator("blockquote")).toHaveCount(0);
    await expect(sheet(page).getByRole("region", { name: "Commentary" })).toHaveCount(0);
  });

  test("the name answers the keyboard too", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p440");
    const name = pageSvg(page, 440).getByRole("button", { name: /^Surah introduction/ });
    await expect(name).toBeVisible({ timeout: 20_000 });
    await name.focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page).getByRole("region", { name: "Surah introduction" })).toBeVisible();
  });

  test("verse 1's own note no longer carries the introduction", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/36:1");
    await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page).getByRole("region", { name: "Commentary" })).toBeVisible();
    await expect(sheet(page).getByRole("region", { name: "Surah introduction" })).toHaveCount(0);
  });

  test("a surah with no basmala, At-Tawbah, has its name as the button too", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p187");
    const name = pageSvg(page, 187).getByRole("button", { name: /^Surah introduction/ });
    await expect(name).toBeVisible({ timeout: 20_000 });
    const opening = (await verse(page, 187, 1236).boundingBox())!;
    const box = (await name.boundingBox())!;
    expect(box.width).toBeGreaterThan(40);
    expect(box.y + box.height).toBeLessThanOrEqual(opening.y);
  });

  // The first two pages draw no line for the surah's name, so there the
  // introduction keeps a small ⓘ beside the basmala.
  for (const [p, surah] of [[1, "Al-Fatihah"], [2, "Al-Baqarah"]] as const) {
    test(`page ${p} has the ⓘ though its print draws no name line, and it opens ${surah}`, async ({ page }) => {
      await page.goto(`/#/hafs-kfqc/p${p}`);
      const badge = pageSvg(page, p).getByRole("button", { name: /^Surah introduction/ });
      await expect(badge).toBeVisible({ timeout: 20_000 });
      await badge.click();
      await expect(sheet(page).getByRole("region", { name: "Surah introduction" })).toBeVisible();
      await expect(sheet(page)).toContainText(surah);
    });
  }
});

test.describe("Hifth · a verse's number opens a menu of what to read on it", () => {
  // Owner, 2026-10-04: a tap on the verse's number picks what to read about
  // it (its note, similar verses, words from the same roots, its recitation,
  // the surah's introduction); a tap on its words still opens the note at once.
  const KEY = "quran/hafs-kfqc/36:12";
  const number = (page: Page) => pageSvg(page, 440).locator(`[data-verse-number][data-verse-key="${KEY}"]`);
  const menu = (page: Page) => page.getByRole("menu", { name: /36:12/ });
  // Pressed where a mouse would press it, not by reaching into the page: 36:12
  // ends the bottom line of a left-hand page, under the corner a reader grabs
  // to turn it, and a click there has to reach the number all the same.
  const press = async (page: Page) => {
    const b = (await number(page).boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };

  test("the number lists what there is, and the note waits to be picked", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p440");
    await expect(number(page)).toBeVisible({ timeout: 20_000 });
    await expect(number(page)).toHaveAccessibleName(/36:12/);
    // On the verse's last line, in the gap left of its last word.
    const ring = (await number(page).boundingBox())!;
    const v = (await verse(page, 440, 3717).boundingBox())!;
    expect(ring.y + ring.height / 2).toBeGreaterThan(v.y);
    expect(ring.y + ring.height / 2).toBeLessThan(v.y + v.height);
    await press(page);
    await expect(menu(page)).toBeVisible();
    const items = menu(page).getByRole("menuitem");
    const item = (name: RegExp) => menu(page).getByRole("menuitem", { name });
    await expect(item(/^Commentary/)).toContainText("Study Quran");
    // 36:12 reads like no other verse, so there is no similar-verses line:
    // the book's cross-references are in its note, not dressed as look-alikes.
    await expect(item(/^Similar verses/)).toHaveCount(0);
    await expect(item(/^Same roots/)).toHaveCount(ROOTS ? 1 : 0);
    await expect(item(/^Listen/)).toHaveCount(1);
    await expect(item(/^Surah introduction/)).toHaveCount(1);
    // Owner, 2026-10-04: every line leads with its icon, the one the app
    // already uses for the same thing in the verse's tools and its rail.
    const icon = (name: RegExp) => item(name).locator("[data-glyph]");
    await expect(icon(/^Commentary/)).toHaveText("✎");
    if (ROOTS) await expect(icon(/^Same roots/)).toHaveText("⬡");
    await expect(icon(/^Listen/)).toHaveText("▶\uFE0E");
    await expect(items.locator("[data-glyph]").filter({ hasText: "▶" })).toHaveCount(1);
    await expect(icon(/^Surah introduction/)).toHaveText("ⓘ");
    // The icons stand in one column, so the words line up after them.
    const iconLefts = await items.locator("[data-glyph]").evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().left)),
    );
    expect(new Set(iconLefts).size).toBe(1);
    const wordLefts = await items.locator("[data-caption]").evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().left)),
    );
    expect(new Set(wordLefts).size).toBe(1);
    // A short list standing by the number, one line under another — not a row
    // of seven stretched across the window.
    const box = (await menu(page).boundingBox())!;
    expect(box.width).toBeLessThan(420);
    const lefts = await items.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
    expect(new Set(lefts).size).toBe(1);
    expect(Math.abs(box.x + box.width / 2 - (ring.x + ring.width / 2))).toBeLessThan(box.width / 2 + 1);
    // The menu is the choice, so the note is not opened behind it.
    await expect(sheet(page).getByRole("region", { name: "Commentary" })).toHaveCount(0);
    // And the verse is now the selected one, its number washed.
    await expect(pageSvg(page, 440).locator("[data-verse-number][data-selected]")).toHaveAttribute("data-verse-key", KEY);
  });

  // One panel for a verse at a time: the number's menu and the verse's tools
  // under the page both answer "what can I do with this verse?", and showing
  // both put two lists of the same things on screen, the lower one over the
  // page bar. The tools wait while the menu is up and come back when it goes.
  test("while the number's menu is up, the verse's tools wait, and come back when it closes", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p440");
    await expect(number(page)).toBeVisible({ timeout: 20_000 });
    await press(page);
    await expect(menu(page)).toBeVisible();
    const tools = page.getByRole("region", { name: /^Tools for .*36:12/ });
    await expect(tools, "the verse's tools show under the number's menu").toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(menu(page)).toHaveCount(0);
    await expect(tools).toBeVisible();
  });

  // The same rule for the menu a long press on the verse itself opens. On a
  // phone the note is a card over the foot of the screen, and both together
  // left the page a strip between them (found walking the pitch, 2026-10-06).
  test.describe("on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    test("a long press on a verse opens its menu alone, and the note comes back after", async ({ page }) => {
      await page.goto("/#/hafs-kfqc/p300");
      const held = verse(page, 300, 2198); // 18:58
      await expect(held).toBeVisible({ timeout: 20_000 });
      const at = (await held.boundingBox())!;
      await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(700);
      await page.mouse.up();
      const small = page.getByRole("menu", { name: /^More for .*18:58/ });
      await expect(small).toBeVisible();
      // The note rises a beat after the press, so one look straight away would
      // pass by being early: it must stay down for as long as the menu is up.
      const note = sheet(page).getByRole("region", { name: "Commentary" });
      for (let i = 0; i < 6; i++) {
        await page.waitForTimeout(250);
        expect(await note.count(), "no note under the menu").toBe(0);
      }
      await expect(small).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(small).toHaveCount(0);
      await expect(page.getByRole("dialog", { name: /18:58/ })).toBeVisible();
    });
  });

  test("picking the note opens it, and the menu goes", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p440");
    await expect(number(page)).toBeVisible({ timeout: 20_000 });
    await press(page);
    await menu(page).getByRole("menuitem", { name: /^Commentary/ }).click();
    await expect(menu(page)).toHaveCount(0);
    await expect(sheet(page).getByRole("region", { name: "Commentary" })).toBeVisible();
  });

  // 36:31, two pages on, reads like verses both before and after it in the
  // mus'haf, so its menu has both similar-verses lines.
  const LOOKS = "quran/hafs-kfqc/36:31";
  const openLooksMenu = async (page: Page) => {
    await page.goto("/#/hafs-kfqc/p442");
    const n = pageSvg(page, 442).locator(`[data-verse-number][data-verse-key="${LOOKS}"]`);
    await expect(n).toBeVisible({ timeout: 20_000 });
    await n.focus();
    await page.keyboard.press("Enter");
    const m = page.getByRole("menu", { name: /36:31/ });
    await expect(m).toBeVisible();
    return m;
  };

  test("similar verses each have a line, with the rail's own icon", async ({ page }) => {
    const m = await openLooksMenu(page);
    const icon = (name: RegExp) => m.getByRole("menuitem", { name }).locator("[data-glyph]");
    // Similar verses wear "looks like" with a small mark for which way, the
    // same as their buttons on the page's edge: a bare arrow said where, not
    // what, and the later one was the very triangle that means listen (owner,
    // 2026-10-04). The arrows follow the book, where later pages lie to the
    // left (owner, 2026-10-12, knowledge-graph-commentary item 8).
    // The sign is drawn, two rings by default (owner, 2026-12-29), so only the
    // arrow is text.
    for (const [name, arrow] of [
      [/^Similar verses in earlier surahs/, "→"],
      [/^Similar verses in later surahs/, "←"],
    ] as const) {
      await expect(icon(name).locator('svg[data-sign="rings"]')).toHaveCount(1);
      await expect(icon(name)).toHaveText(arrow);
    }
  });

  test("picking similar verses opens that list, not the note", async ({ page }) => {
    const m = await openLooksMenu(page);
    await m.getByRole("menuitem", { name: /^Similar verses in later surahs/ }).click();
    await expect(page.getByRole("dialog", { name: /later/i })).toBeVisible();
    await expect(page.getByRole("region", { name: "Commentary" })).toHaveCount(0);
  });

  for (const [line, dialog] of [
    [/^Similar verses in later surahs/, /later/i],
    // Only in a build with the same-root panel (roots-in-build.ts).
    ...(ROOTS ? ([[/^Same roots/, /^Roots/]] as const) : []),
  ] as const) {
    test(`what is picked from the menu lies over the facing page: ${line.source}`, async ({ page }) => {
      // The note lies over the facing page, fitted to the book. The roots and
      // similar-verses lists kept the older card in the window's corner, so on
      // a spread they ran past the book's foot and over the page slider.
      const m = await openLooksMenu(page);
      await m.getByRole("menuitem", { name: line }).click();
      const list = page.getByRole("dialog", { name: dialog });
      await expect(list).toBeVisible();
      await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const open = (await book(page).boundingBox())!;
      const box = (await list.boundingBox())!;
      expect(box.y, "its top is the book's top").toBeGreaterThanOrEqual(open.y - 1);
      expect(box.y + box.height, "its foot is the book's foot").toBeLessThanOrEqual(open.y + open.height + 1);
      // On the page across the fold from the verse, not over it.
      const n = pageSvg(page, 442).locator(`[data-verse-number][data-verse-key="${LOOKS}"]`);
      expect(await sideOf(page, list)).not.toBe(await sideOf(page, n));
      // Beside a page it neither drags nor grows, so it shows no drag bar, as
      // the note there shows none. Walking an iPad on its side (2026-10-07),
      // these lists still wore the phone card's bar over their title.
      await expect(list.locator('[class*="grip"]')).toHaveCount(0);
    });
  }

  test("a short list stands only as tall as what it holds", async ({ page }) => {
    // Laid over the facing page, a list was stretched to the page's full
    // height whatever it held: 36:31's one later look-alike sat at the top of
    // a card as tall as the book, empty below it.
    const m = await openLooksMenu(page);
    await m.getByRole("menuitem", { name: /^Similar verses in later surahs/ }).click();
    const list = page.getByRole("dialog", { name: /later/i });
    await expect(list).toBeVisible();
    await list.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const open = (await book(page).boundingBox())!;
    expect((await list.boundingBox())!.height).toBeLessThan(open.height / 2);
  });

  test("a highlighted passage's menu stands only as tall as what it holds", async ({ page }) => {
    // The same for the menu of a passage marked by a press, a hold and a drag.
    // 36:14 to 36:16 on page 441 is a passage with no links yet, so its menu
    // is a line and two buttons.
    await page.goto("/#/hafs-kfqc/p442");
    const from = verse(page, 441, 3719);
    await expect(from).toBeVisible({ timeout: 20_000 });
    await settle(from);
    const a = (await from.boundingBox())!;
    const b = (await verse(page, 441, 3721).boundingBox())!;
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
    const menu = page.getByRole("dialog", { name: /36:14/ });
    await expect(menu).toBeVisible();
    await menu.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const open = (await book(page).boundingBox())!;
    const box = (await menu.boundingBox())!;
    expect(box.y, "its top is the book's top").toBeGreaterThanOrEqual(open.y - 1);
    expect(box.height).toBeLessThan(open.height / 2);
    // And, beside a page, no drag bar: nothing about it drags there.
    await expect(menu.locator('[class*="grip"]')).toHaveCount(0);
  });

  test("picking the introduction opens it", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p440");
    await expect(number(page)).toBeVisible({ timeout: 20_000 });
    await press(page);
    await menu(page).getByRole("menuitem", { name: /^Surah introduction/ }).click();
    await expect(sheet(page).getByRole("region", { name: "Surah introduction" })).toBeVisible();
    // The verse's tools step aside for it, as they do for the verse's note:
    // walking an iPad on its side (2026-10-07), the tools rose over the page
    // bar under the introduction, two panels about one verse at once.
    const tools = page.getByRole("region", { name: /^Tools for Ya-Sin/ });
    await expect(tools).toHaveCount(0);
    await sheet(page).getByRole("button", { name: /^Close/ }).click();
    await expect(tools).toBeVisible();
  });

  test("the keyboard opens it, and Escape closes it", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p440");
    await expect(number(page)).toBeVisible({ timeout: 20_000 });
    await number(page).focus();
    await page.keyboard.press("Enter");
    await expect(menu(page)).toBeVisible();
    await expect(menu(page).getByRole("menuitem").first()).toBeFocused();
    // The menu fills in as the verse's lists arrive. Wait for the last of them:
    // in Safari's engine the roots line sometimes came in just after Down, and
    // the line the keyboard had moved to was rightly kept but was now third.
    await expect(menu(page).getByRole("menuitem", { name: /Same roots/ })).toHaveCount(ROOTS ? 1 : 0);
    await page.keyboard.press("ArrowDown");
    await expect(menu(page).getByRole("menuitem").nth(1)).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu(page)).toHaveCount(0);
  });

  test("the menu stands clear of the whole verse, not over its first lines", async ({ page }) => {
    // 2:285 runs over three lines of page 49 and its number ends the last one,
    // so a menu placed just above the number stood on the verse's own words.
    await page.goto("/#/hafs-kfqc/p49");
    const n = pageSvg(page, 49).locator(`[data-verse-number][data-verse-key="quran/hafs-kfqc/2:285"]`);
    await expect(n).toBeVisible({ timeout: 20_000 });
    await settle(n);
    const b = (await n.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    const m = page.getByRole("menu", { name: /2:285/ });
    await expect(m).toBeVisible();
    await settle(m);
    const box = (await m.boundingBox())!;
    const v = (await verse(page, 49, 292).boundingBox())!;
    expect(overlaps(box, v), "the menu covers 2:285's own lines").toBe(false);
    // Still beside its number, not thrown across the page.
    expect(Math.abs(box.x + box.width / 2 - (b.x + b.width / 2))).toBeLessThan(box.width / 2 + 1);
  });

  test("a tap on the verse's words still opens its note straight away", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p440");
    await expect(number(page)).toBeVisible({ timeout: 20_000 });
    await verse(page, 440, 3717).click();
    await expect(sheet(page).getByRole("region", { name: "Commentary" })).toBeVisible();
    await expect(menu(page)).toHaveCount(0);
  });
});

test.describe("Hifth · the verse's tools on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("the tools cover the bar beneath them whole, or leave each of its buttons clear, upright and sideways", async ({ page }) => {
    // The tools rise over the bar under the page and its slider. On every
    // phone they stopped a few pixels short of the bar's top, so a sliver of
    // its buttons showed above them; held sideways they are narrower than the
    // screen, and their edge cut the selected verse's button in half.
    for (const size of [
      { width: 390, height: 844 },
      { width: 430, height: 932 },
      { width: 844, height: 390 },
      { width: 667, height: 375 },
    ]) {
      await page.setViewportSize(size);
      // A blank page between, so each size is a fresh load and opens the note.
      await page.goto("about:blank");
      await page.goto("/#/hafs-kfqc/35:44");
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await page.keyboard.press("Escape");
      const tools = page.getByRole("region", { name: "Tools for Fatir · 35:44" });
      await expect(tools).toBeVisible({ timeout: 20_000 });
      await tools.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished.catch(() => undefined))));
      const drawer = (await tools.boundingBox())!;
      const buttons = await page.locator("footer button").evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { name: el.getAttribute("aria-label") ?? el.textContent ?? "", x: r.x, y: r.y, width: r.width, height: r.height };
        }),
      );
      expect(buttons.length).toBeGreaterThan(1);
      for (const b of buttons) {
        const w = Math.max(0, Math.min(b.x + b.width, drawer.x + drawer.width) - Math.max(b.x, drawer.x));
        const h = Math.max(0, Math.min(b.y + b.height, drawer.y + drawer.height) - Math.max(b.y, drawer.y));
        const share = (w * h) / (b.width * b.height);
        expect(share === 0 || share > 0.999, `${size.width}x${size.height}: "${b.name}" is ${Math.round(share * 100)}% under the tools`).toBe(true);
      }
    }
  });

  test("every word under a tool is shown whole, in both languages", async ({ page }) => {
    // The pitch build puts six tools in one row on a phone, and the words under
    // them were cut short with an ellipsis: "Commentary" and "Same roots", and
    // in Arabic «الجذور نفسها» and «شارك المسار».
    for (const lang of ["en", "ar"]) {
      // Come from 2:30, so the share tool offers the trail: its longest name.
      await page.goto(`/?lang=${lang}#/hafs-kfqc/2:44?via=2:30`);
      // The link opens the book's note; the tools come back when it closes.
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await page.keyboard.press("Escape");
      const tools = page.getByRole("region", { name: lang === "ar" ? "أدوات البقرة، ٢:٤٤" : "Tools for Al-Baqarah · 2:44" });
      await expect(tools).toBeVisible({ timeout: 20_000 });
      await tools.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => undefined))));
      // The row of tools, not the drawer's title and close mark above it: in
      // Firefox the close mark's glyph reads a hair wider than its box.
      const cut = await tools
        .locator(":scope > div span")
        .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 0.5).map((el) => el.textContent ?? ""));
      expect(cut, `${lang}: words cut short under a tool`).toEqual([]);
      // Wider cells must still leave the whole row on the screen.
      const row = (await tools.boundingBox())!;
      const last = await tools.locator(":scope > div > :is(button, a, div)").evaluateAll((els) =>
        Math.max(...els.map((el) => el.getBoundingClientRect().right)),
      );
      expect(row.x).toBeGreaterThanOrEqual(0);
      expect(last).toBeLessThanOrEqual(390);
    }
  });

  test("the tools' icons sit in one row, however many lines their words take", async ({ page }) => {
    // Each tool's icon and word were centred up and down in its cell, so a
    // word that wrapped to two lines ("Same roots") pushed its icon above the
    // icons beside it.
    for (const lang of ["en", "ar"]) {
      await page.goto(`/?lang=${lang}#/hafs-kfqc/18:10`);
      await expect(sheet(page)).toBeVisible({ timeout: 20_000 });
      await page.keyboard.press("Escape");
      const tools = page.getByRole("region", { name: lang === "ar" ? /^أدوات الكهف/ : "Tools for Al-Kahf · 18:10" });
      await expect(tools).toBeVisible({ timeout: 20_000 });
      await tools.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => undefined))));
      const icons = await tools.locator(":scope > div > :is(button, a), :scope > div > div button").evaluateAll((els) =>
        els.map((el) => ({ name: el.getAttribute("aria-label") ?? el.textContent ?? "", top: el.firstElementChild!.getBoundingClientRect().top })),
      );
      expect(icons.length).toBeGreaterThan(3);
      const first = icons[0]!.top;
      for (const i of icons) expect(Math.abs(i.top - first), `${lang}: "${i.name}" icon is out of line`).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("Hifth · the commentary drawer with the app in Arabic", () => {
  // The drawer was pinned left to right and spoke only English. In Arabic its
  // own words and layout now follow the app, while The Study Quran's English
  // stays left to right inside it.
  test.use({ locale: "ar" });
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("hifth.lang.v1", "ar"));
  });

  test("the first screen's hint is in Arabic, naming the book", async ({ page }) => {
    // It was one English sentence written straight into the screen, so an
    // Arabic visitor's whole first-visit guidance was in the wrong language.
    await page.goto("/");
    // With a mouse, as here, it says click; a finger is told to touch.
    await expect(page.getByText("انقر آيةً لتقرأ تعليق Study Quran عليها")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("Click a verse to read its Study Quran note")).toHaveCount(0);
  });

  test("the drawer is laid out right to left and speaks Arabic; the book's English still reads left to right", async ({
    page,
  }) => {
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    const note = sheet(page);
    await expect(note).toBeVisible({ timeout: 20_000 });
    await expect(note).toHaveAccessibleName(/^تفسير /);
    expect(await note.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");

    // Its own controls are laid out from the right: close sits at the left end.
    const close = (await note.getByRole("button", { name: "إغلاق" }).boundingBox())!;
    const title = (await note.getByRole("heading", { level: 2 }).boundingBox())!;
    expect(close.x).toBeLessThan(title.x);

    // The book's words: English, left to right, starting at the left edge.
    const prose = note.getByRole("region", { name: "التفسير" });
    await expect(prose).toHaveAttribute("lang", "en");
    expect(await prose.evaluate((el) => getComputedStyle(el).direction)).toBe("ltr");
    // Where the first line's words actually start, not the paragraph's box
    // (which spans the column either way).
    const gap = await prose.locator("p").first().evaluate((p) => {
      const range = document.createRange();
      range.selectNodeContents(p);
      return range.getClientRects()[0]!.left - p.getBoundingClientRect().left;
    });
    expect(gap).toBeLessThan(2);
    await page.screenshot({ path: test.info().outputPath("drawer-ar.png") });
  });

  test("the foot of the note credits the book in English from the left, and says where it is shown in Arabic", async ({
    page,
  }) => {
    // The line about where this is shown was typed in English straight into
    // the app, so in Arabic it came out right to left with its full stop in
    // front, and the book's credit wrapped onto a ragged right edge.
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    const foot = sheet(page).locator("footer");
    await expect(foot).toBeVisible({ timeout: 20_000 });

    const book = foot.locator('[lang="en"]');
    await expect(book).toHaveCount(1);
    expect(await book.evaluate((el) => getComputedStyle(el).direction)).toBe("ltr");
    // A line of its own, starting at the foot's left edge like the prose above it.
    const gap = await book.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getClientRects()[0]!.left - el.parentElement!.getBoundingClientRect().left;
    });
    expect(gap).toBeLessThan(2);

    // Ours: the app's own words, so Arabic, with no English left in it.
    const shown = (await foot.innerText()).replace(await book.innerText(), "").trim();
    expect(shown).toMatch(/[\u0600-\u06FF]/);
    expect(shown).not.toMatch(/[A-Za-z]/);
  });
});

test.describe("Hifth · the pitch build in a room with no internet", () => {
  test("with nothing reachable past this machine, the note still opens and Listen says it is offline", async ({ browser }) => {
    // The room may have no wifi, or a wifi with no internet behind it. The
    // notes ship inside the build, so they must open; the recitation is the one
    // thing fetched from outside, so pressing Listen must say Offline rather
    // than spin. Everything not served from this machine is refused here, the
    // way a dead connection refuses it (plan item 112).
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    const outside: string[] = [];
    await context.route("**/*", (route) => {
      const host = new URL(route.request().url()).hostname;
      if (host === "localhost" || host === "127.0.0.1") return route.continue();
      outside.push(host);
      return route.abort("internetdisconnected");
    });
    const page = await context.newPage();
    await page.goto("/#/hafs-kfqc/2:255?open=commentary");
    await expect(pageSvg(page, 42)).toBeVisible({ timeout: 20_000 });
    await expect(sheet(page)).toBeVisible();
    const words = await sheet(page).evaluate((el) => (el.textContent ?? "").trim().length);
    expect(words, "the note's words are there with no connection").toBeGreaterThan(200);

    // Listen sits on the verse's tools, under the note.
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toHaveCount(0);
    const tools = page.getByRole("region", { name: /^Tools for / });
    const listen = tools.getByRole("button", { name: /^Listen to .*2:255$/ });
    await listen.click();
    // Its name then starts with the word it shows, so it is found again by that.
    const offline = tools.getByRole("button", { name: /^Offline · Listen to .*2:255$/ });
    await expect(offline, "Listen gives up and says why").toHaveAttribute("data-phase", "error", { timeout: 10_000 });
    await expect(offline).toContainText("Offline");
    expect(outside.length, "the only thing asked of the internet was the recitation").toBe(
      outside.filter((h) => h === "verses.quran.com").length,
    );
    await context.close();
  });
});

test.describe("Hifth · the pitch build's library", () => {
  test("the library: get a second book, read it, and go back to The Study Quran", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/1:5");
    const note = page.locator('[role="dialog"][data-panel="commentary"]:not([inert])');
    const library = page.getByRole("dialog", { name: "Library" });
    await expect(note.getByRole("heading", { name: "The Study Quran" })).toBeVisible({ timeout: 20_000 });

    await note.getByRole("button", { name: "Change book" }).click();
    await library.getByRole("button", { name: "Get The Sample Lamp" }).click();
    await page.keyboard.press("Escape");
    await expect(library).toHaveCount(0);
    await expect(note.getByRole("heading", { name: "The Sample Lamp" })).toBeVisible();
    // The Study Quran's own links and credit never stand under another book's name.
    await expect(note.getByText("Related verses")).toHaveCount(0);
    await expect(note).not.toContainText("Study Quran");

    // Kept over a reload, and one press brings the first book back.
    await page.reload();
    await expect(note.getByRole("heading", { name: "The Sample Lamp" })).toBeVisible({ timeout: 20_000 });
    await note.getByRole("button", { name: "Change book" }).click();
    await library.getByRole("button", { name: "Read The Study Quran beside the verse" }).click();
    await page.keyboard.press("Escape");
    await expect(note.getByRole("heading", { name: "The Study Quran" })).toBeVisible();
    await expect(note.getByText("Related verses")).toBeVisible();
  });

  test("the library keeps the page's keys to itself, and gives the keyboard back when it closes", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/1:5");
    const note = page.locator('[role="dialog"][data-panel="commentary"]:not([inert])');
    const library = page.getByRole("dialog", { name: "Library" });
    const change = note.getByRole("button", { name: "Change book" });
    await change.click({ timeout: 20_000 });
    await expect(library).toBeVisible();
    const before = page.url();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("h");
    await library.getByRole("button", { name: "Get The Sample Lamp" }).click();
    await library.getByRole("button", { name: "Close" }).click();
    await expect(library).toHaveCount(0);
    expect(page.url()).toBe(before);
    await expect(note.getByRole("heading", { name: "The Sample Lamp" })).toBeVisible();
    // On the button that opened it, or on the note's own when the new book drew the note again.
    await expect(note.locator(":focus")).toHaveCount(1);
  });

  test("another book takes away the introduction buttons, and its own note opens on a verse picked by its number", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/page/1");
    await expect(page.locator("g[data-intro-badge]").first()).toBeAttached({ timeout: 20_000 });
    await pageSvg(page, 1).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/1:5"]').click();
    await page.keyboard.press("Escape");
    const note = page.locator('[role="dialog"][data-panel="commentary"]:not([inert])');
    await expect(note).toHaveCount(0);
    await page.getByRole("button", { name: /About Hifth/ }).click();
    await page.getByRole("button", { name: "Open the library" }).click();
    const library = page.getByRole("dialog", { name: "Library" });
    await library.getByRole("button", { name: "Get The Sample Lamp" }).click();
    await expect(page.locator("g[data-intro-badge]")).toHaveCount(0);
    await library.getByRole("button", { name: "Close" }).click();
    await page.keyboard.press("Escape");
    await expect(note.getByRole("heading", { name: "The Sample Lamp" })).toBeVisible();
  });

  test("“Discussed in” gives way to the note, and does not come back unasked", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(pageSvg(page, 42)).toBeVisible({ timeout: 20_000 });
    const note = page.locator('[role="dialog"][data-panel="commentary"]:not([inert])');
    const list = page.locator('[data-panel="discussed-in"]');
    const openList = async () => {
      await page.locator("[data-discussed-in]:visible").first().click();
      await expect(list).toBeVisible();
      await expect(note).toHaveCount(0);
    };
    await openList();
    await pageSvg(page, 42).locator('[data-verse-number][data-verse-key="quran/hafs-kfqc/2:255"]').click();
    await page.getByRole("menuitem", { name: /The Study Quran/ }).click();
    await expect(note).toBeVisible();
    await expect(list).toHaveCount(0);

    // Leaving the verse forgets the list: on coming back, the note is what opens.
    await openList();
    await page.goto("/#/hafs-kfqc/2:254");
    await expect(list).toHaveCount(0);
    await page.goto("/#/hafs-kfqc/2:255");
    await expect(note).toBeVisible();
    await expect(list).toHaveCount(0);
  });

  test("with every book put back a verse has no note, and settings still leads to the library", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("hifth.library.demo.v1", '{"open":[],"reading":null}'));
    await page.goto("/#/hafs-kfqc/1:5");
    await expect(pageSvg(page, 1)).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[role="dialog"][data-panel="commentary"]')).toHaveCount(0);
    await page.getByRole("button", { name: /About Hifth/ }).click();
    await page.getByRole("button", { name: "Open the library" }).click();
    const library = page.getByRole("dialog", { name: "Library" });
    await library.getByRole("button", { name: "Get The Study Quran" }).click();
    await expect(library.getByText("Beside your verse")).toBeVisible();
  });
});
