import { test, expect, type Locator, type Page } from "@playwright/test";
import { COACH_STORAGE_KEY } from "../src/coach";

/*
 * Golden-image regression over the highlight geometry (PLAN follow-up ③, moved
 * here from Loop 5).
 *
 * What this covers that nothing else can: the *shape and colour of the paint*.
 * The DOM tests already assert that `.hl-sel` exists, that a range produced
 * `.hl-hlt` marks, that the marquee rect appears and disappears. None of them
 * can see that a swipe lands along the middle of its line, that the breadcrumb's
 * dashed verdigris outline still reads as quieter than the amber selection, or
 * that a mark landed in the overlay's coordinate space rather than 3 px off it.
 *
 * It is also the only gate that can see a *blend*. `mix-blend-mode: multiply` is
 * what makes the amber read as ink over scripture rather than as a slab across
 * it, and the difference between those two is invisible to every assertion that
 * looks at the DOM: same elements, same classes, same computed styles. Only a
 * picture shows whether you can still read the ayah under the mark.
 *
 * Scope of a shot: the **page SVG element only** — mushaf geometry plus the
 * `#hifth-overlay` marks. Deliberately not the chrome: the rail, the sheets
 * and the trail are text, they are asserted by role and name elsewhere, and
 * they would make every baseline hostage to font rendering. The SVG corpus is
 * outlined paths with no `<text>` (the `gate:notext` CI rule guarantees it), so
 * a baseline here is nearly pure geometry.
 *
 * **That paragraph was a statement of intent that the harness did not keep, and
 * the gap cost a loop.** An element screenshot photographs the element's *box on
 * the page*, not the element's own painting: the stage SVG is scaled to fill the
 * window, so the header, the trail and the page bar all sit inside its box and
 * inside every baseline recorded before this comment. Nobody could see that from
 * here, which is exactly how it went wrong — `ef86c0a` changed the page bar's
 * inventory from 604 overlapping opaque ticks to one run bar at `opacity: 0.55`,
 * had no reason to think it had touched a *geometry* baseline, and shipped
 * without re-recording one. The result was not a red gate. It was ~2.3k pixels
 * of permanent difference against a 2 487-pixel budget (`maxDiffPixelRatio:
 * 0.005` over 559×890), i.e. **every shot in this file quietly spending ~94% of
 * its tolerance on a control that this file says it does not photograph** — and
 * then two of them failing on the first small thing that landed on top.
 *
 * So `CHROME` is masked, and the claim above is now true by construction. The
 * masked rects are painted a flat colour before the comparison, so no future
 * change to the header, the trail or the bar can spend the geometry gate's
 * budget again; each of those surfaces is asserted by role and name in its own
 * spec, which is where a change to them should show up. The lesson generalises
 * past this file: a tolerance is only a tolerance while nothing is standing on
 * it, and a gate that is 94% consumed reports "pass" right up until it doesn't.
 *
 * The axes are `SKINS × SHOTS`. Only `plain` exists today; a tajweed skin adds
 * one entry to SKINS and the whole matrix re-generates with new file names —
 * no test is re-authored, and no existing baseline is invalidated.
 */

/**
 * A skin is a stylesheet swap over identical geometry (PLAN §5). The tajweed
 * row is literally `{ id: "tajweed", param: "skin=tajweed" }`: the matrix
 * doubles, the new baselines are new files, and every existing one still holds
 * — which is the point of asserting geometry the skin must not move.
 *
 * Deliberately not added yet, on two conditions that are not about this file:
 *
 *   1. `skin=tajweed` is not a readable link param today, and it must not
 *      become a plain one just to satisfy a test. The skin is opt-in per
 *      session precisely so a beta annotation layer cannot arrive via someone
 *      else's shared link; a production-readable param re-opens that by a
 *      different door. Gate the reader on a test-only flag.
 *   2. The palette is beta pending a hafiz sign-off — the one event most
 *      likely to move hue, wash opacity and dash pattern. Baselines committed
 *      before it would make the gate's first real firing the expected,
 *      ignorable kind, which is how a team learns to reflex-`--update-snapshots`.
 */
const SKINS = [{ id: "plain", param: "" }] as const;

/**
 * The pages this file photographs, with the ayahs each shot drives (see
 * manifest.json). **Five pages, chosen as five geometry classes** — PLAN §Loop 7
 * asks for five, and the number is only worth anything if the fifth page can
 * fail in a way the first four cannot.
 *
 * Pages 7, 9 and 19 were the whole print when this file was written: Loop 0
 * vendored three pages, so "all of them" and "a sample" were the same set. Loop
 * 4b vendored all 604 and turned that into a real sampling decision that nobody
 * had to make yet. Made here, on two facts from `manifest.json` rather than on
 * taste — and both new pages are outside al-Baqarah, where all three originals
 * sit inside the first 3% of the book.
 *
 * What each page is *for*, since a shot that duplicates another's coverage is
 * pure cost (the same reasoning that keeps MARQUEES at one page):
 *
 *   1   — **the page no other check can see.** Two independent reasons, and the
 *         second is the one that earns the shot. First, it is the only viewBox
 *         class in the print besides the default: `manifest.viewBoxOverrides`
 *         has exactly two entries, pages 1 and 2, at `0 0 235 235` against every
 *         other page's `0 0 345 550` — a square page in a tall window, so the
 *         one page whose fit is *width*-bound while every other baseline here is
 *         height-bound and would keep passing if the width branch broke.
 *         Second, and the actual argument: `gate:pages` **skips it by name**
 *         (`scripts/gate-pages.mjs`, `if (entry.page <= 2) continue`) because
 *         the opening spread is two decorated frames rather than a fifteen-line
 *         block, so every line-pitch statement that gate makes is false of it.
 *         That skip is correct and should stay — but it leaves the corpus's most
 *         irregular page as its least-checked one, and a golden diff is the one
 *         instrument that does not care: a picture asserts no pitch, no band
 *         count and no line grid, only that the frame still looks like itself.
 *         One shot, because a wrong fit is wrong for the whole frame — a
 *         breadcrumb and a phrase here would re-photograph the same scale.
 *   7   — 2:38–2:48. 2:40 and 2:47 are a same-page hop pair, so the breadcrumb
 *         and the selection are both visible in one frame.
 *   9   — 2:58–2:61, four big polygons: a mis-scaled clone shows up here first.
 *   19  — 2:120–2:126, the densest of the original three.
 *   604 — the last page, and the only structural class with **surah headers on
 *         it**: 112, 113 and 114 all begin here, so it is 15 ayahs of small
 *         polygons interrupted by three ornamental bands. Pages 7/9/19 are all
 *         mid-surah and contain no band at all, so nothing in this file can
 *         currently see a header swallowed into the ayah polygon beneath it —
 *         which is the exact shape of the defect PLAN 14 found eighteen pages of.
 *
 * No breadcrumb on either new page: the crumb is one dashed outline drawn by one
 * code path, already photographed three times, and what pages 1 and 604 add is
 * geometry, not paint.
 */
const SHOTS = [
  // page 1 — al-Fatiha, the whole surah on a 235×235 page. Width-bound fit.
  { page: 1, state: "selection", link: "1:1" },
  // page 7 — 2:38–2:48. 2:40 and 2:47 are a same-page hop pair, so the
  // breadcrumb and the selection are both visible in one frame.
  { page: 7, state: "selection", link: "2:47" },
  { page: 7, state: "breadcrumb", link: "2:40?via=2:47" },
  { page: 7, state: "phrase", link: "2:47-2:48" },
  // page 9 — 2:58–2:61, the shortest page: four big polygons, so a mis-scaled
  // clone shows up here first.
  { page: 9, state: "selection", link: "2:58" },
  { page: 9, state: "breadcrumb", link: "2:59?via=2:58" },
  { page: 9, state: "phrase", link: "2:58-2:59" },
  // page 19 — 2:120–2:126, the densest of the original three.
  { page: 19, state: "selection", link: "2:122" },
  { page: 19, state: "breadcrumb", link: "2:123?via=2:122" },
  { page: 19, state: "phrase", link: "2:121-2:122" },
  // page 604 — an-Nas 114:1 is the first ayah *under* a surah header, so this
  // shot is the one that can see the band get painted as part of the ayah.
  { page: 604, state: "selection", link: "114:1" },
  // ...and a phrase across three of the page's small polygons. Same surah on
  // both endpoints: a range is same-surah by construction (`router.ts`), so
  // the page's three surah boundaries are not expressible as one wash and this
  // deliberately does not try to invent a link form that says otherwise.
  { page: 604, state: "phrase", link: "114:1-114:3" },
] as const;

/**
 * Adjacent polygon pairs to drag the live marquee across.
 *
 * Page 7 only, and not for lack of ambition: the marquee is a dashed rect in
 * the overlay's coordinate space, so a second page would re-photograph the same
 * code path. The shot needs a page with nothing selected on it, which is what
 * the bare `#/<edition>/p<N>` form gives — it used to update the header and the
 * mounted set without moving the *visible* page, so page 7 was picked because
 * it is the page the app cold-opens on and therefore the one page where the bug
 * did not show. That is fixed (`showPage`, 8b39fa2) and deep-link.spec.ts holds
 * the line, so any page would work now; page 7 stays because a second marquee
 * baseline would cost bytes and catch nothing.
 */
const MARQUEES = [{ page: 7, from: "#verse-46", to: "#verse-47" }] as const;

/**
 * Word runs to photograph (word-C, PLAN 13).
 *
 * This is the one paint in the app where two inks cross. A word band is drawn
 * with the `"run"` style, in its own colour and its own `word` group, on top of
 * an ayah wash that is still lit underneath — and `mix-blend-mode: multiply` is
 * what mixes the two colours where they cross instead of laying a second
 * opaque slab over the first. Every DOM assertion in `word.spec.ts` passes
 * identically in the world where the blend is wrong: same band shapes, same
 * `hl hl-run hl-ink` classes, same recorded ends. Only a picture can tell
 * whether the reader can still see which words they picked.
 *
 * It is also the only shot here whose frame is a *gesture's* result rather than
 * a link's, so unlike the marquee it is taken after the release: a settled
 * state, which is what the reader is left looking at.
 *
 * `sweep` is how far the finger travels, in CSS px, always leftwards: Arabic
 * runs right to left, so the words *after* the one under the finger are to its
 * left. 200 px of a 390 px window is a run long enough to read as a phrase and
 * short enough to leave the line's ends visible on either side of it.
 */
const WORDS = [{ page: 7, link: "2:39", sweep: 200 }] as const;

/**
 * Clears @use-gesture's drag threshold and nothing else.
 *
 * The ladder is consulted from the drag handler, so a press that never moves is
 * never classified — and `filterTaps: true` (PageStage) gives drag a 3 px
 * threshold, so a 1 px nudge produces no frame to classify with. At this stage's
 * scale (~345 viewBox units across 390 CSS px) 6 px is about 5 units, well
 * inside one word, so the hold still lands on the word it was aimed at.
 * `word.spec.ts` carries the same constant for the same reason.
 */
const NUDGE_PX = 6;

/** The visible page's SVG — the only host not `display: none` (PageStage). */
function stage(page: Page, pageNo: number): Locator {
  return page.locator(`svg[aria-labelledby="page-label-${pageNo}"]:visible`);
}

/**
 * The three chrome surfaces that overlap the stage's box, masked out of every
 * shot (see the scope note at the top of this file).
 *
 * Selected by landmark rather than by CSS-module class, because a mask that
 * silently stops matching does not fail — it just puts the chrome back in the
 * baseline, which is the failure mode this exists to end. `header` and `footer`
 * are one element each in the app shell; the bar is the only `nav` holding a
 * range input, and it is a `nav` because it is the second way through the book
 * (PageSlider).
 */
function chrome(page: Page): Locator[] {
  return [
    page.locator("header"),
    page.locator("footer"),
    page.locator("nav:has(input[type='range'])"),
  ];
}

/**
 * Open a link and settle the stage. The sheets are hidden rather than closed:
 * closing a range's menu drops the highlight with it (App.tsx), and the menu's
 * own contents are covered by `range.spec`. `visibility` keeps layout identical
 * whether a sheet is in flow or fixed, so hiding it can never move the stage.
 */
async function open(page: Page, hash: string, pageNo: number): Promise<Locator> {
  // Report the origin as already-persisted so the storage notice stays silent.
  // Not cosmetic: whether it renders depends on a `beforeinstallprompt` that a
  // headless run may or may not fire, and a baseline must not depend on a race.
  // (Its own appearance is asserted in offline.spec.ts.)
  await page.addInitScript((coachKey: string) => {
    Object.defineProperty(navigator, "storage", {
      configurable: true,
      value: {
        persist: async () => true,
        persisted: async () => true,
        estimate: async () => ({ usage: 1_000_000, quota: 40 * 1024 * 1024 * 1024 }),
      },
    });
    // Mark the coach marks seen. A first-run tour on top of the stage is a fine
    // thing to ship and a terrible thing to photograph — it is asserted by role
    // in its own spec.
    try {
      localStorage.setItem(coachKey, "1");
    } catch {
      /* private mode — nothing to seed */
    }
  }, COACH_STORAGE_KEY);
  await page.goto(`/#/hafs-kfqc/${hash}`);
  const svg = stage(page, pageNo);
  // Generous: a deep link to a page other than the cold-open one has to fetch
  // ~160 KB of SVG, and the selection's hop targets queue their own pages behind
  // it. Under parallel workers the default 5s is a coin-flip, and a golden
  // harness that flakes on *arrival* teaches people to re-run it.
  await expect(svg).toBeVisible({ timeout: 20_000 });
  await page.addStyleTag({ content: '[role="dialog"] { visibility: hidden !important; }' });
  // The bookmark ribbons are the reader's, not the page's, and are covered by
  // bookmarks.spec. Removed rather than masked: with the layer in the stage, the
  // element screenshot's scroll-into-view scrolled the stage itself (272 px on
  // page 9 at this size), so these shots photographed a different part of the
  // page. Measured, not guessed; the baselines were right and are unchanged.
  await page.addStyleTag({ content: "[data-bookmark-overlay] { display: none !important; }" });
  // The look-alike button is the app's, not the page's, and is covered by
  // share-a11y.spec. Since 2026-12-30 it waits for the page to stand still before
  // it appears, so a shot could land on either side of it; on page 7 it is 0.48%
  // of the picture, just under the 0.5% these shots allow. Hidden, so no shot
  // depends on when it was taken.
  await page.addStyleTag({ content: '[role="group"]:has(> button[data-direction]) { display: none !important; }' });
  await settle(svg);
  // A shot named `breadcrumb` must not be able to photograph a frame without
  // one. The crumb is not painted with the page: `PageStage` draws it in an
  // effect that needs the *origin* ayah's page mounted, so it can lose a race
  // with that mount and `settle` will still return true — the stage is not
  // moving, it is just wrong. That is not hypothetical; it is what failed in
  // the Linux container while every local run was green, and it only became
  // visible once the masked chrome gave the tolerance back.
  //
  // It was also not "slow, so late". The effect read the mounted set through a
  // ref, so losing the race once meant the crumb never arrived at all — a real
  // defect on any shared `?via=` link, fixed in `PageStage.mountPage` and held
  // by `share-a11y.spec.ts`, which reproduces the losing order on purpose
  // rather than waiting for a slow machine to supply it. This assertion stays
  // anyway: it is what turned an unexplained image diff into that finding.
  if (hash.includes("via=")) {
    await expect(page.locator("#hifth-overlay .hl-crumb").first()).toBeVisible();
  }
  return svg;
}

/**
 * Wait until the stage stops moving.
 *
 * Visible is not the same as still: mounting a page is followed by a centring
 * tween, and a hop adds a pan on top of it. A shot taken during either one
 * photographs a frame that depends on how fast the machine got here — which is
 * how a golden gate turns into a coin flip, and how the same shot ended up
 * framing different parts of the page on macOS and in the Linux container.
 * Two consecutive identical boxes is the cheapest honest definition of "at
 * rest"; the tween moves the box every frame while it runs.
 */
async function settle(target: Locator): Promise<void> {
  let last = "";
  await expect
    .poll(
      async () => {
        const box = await target.boundingBox();
        const now = JSON.stringify(box);
        const stable = now === last;
        last = now;
        return stable;
      },
      { intervals: [100, 100, 100, 150, 200, 300], timeout: 10_000 },
    )
    .toBe(true);
}

/** Append a skin's query param to a link that may already carry `?via=`. */
function withSkin(link: string, param: string): string {
  if (!param) return link;
  return link.includes("?") ? `${link}&${param}` : `${link}?${param}`;
}

for (const skin of SKINS) {
  test.describe(`golden · ${skin.id}`, () => {
    for (const shot of SHOTS) {
      test(`page ${shot.page} · ${shot.state}`, async ({ page }) => {
        const svg = await open(page, withSkin(shot.link, skin.param), shot.page);
        // Still is not the same as painted. A jump to a verse as wide as the
        // screen lands with almost no movement, so the stage is at rest before
        // the wash is drawn, and a shot taken then had no amber at all (pages 9
        // and 19, 2026-10-04). Wait for the paint the shot is named for.
        const group = shot.state === "phrase" ? "phrase" : "selection";
        await expect(page.locator(`#hifth-overlay [data-hl-group='${group}']`)).not.toHaveCount(0);
        await settle(svg);
        await expect(svg).toHaveScreenshot(`p${shot.page}-${shot.state}-${skin.id}.png`, {
          mask: chrome(page),
        });
      });
    }

    for (const m of MARQUEES) {
      test(`page ${m.page} · marquee`, async ({ page }) => {
        // The bare-page link form (`#/…/p9`) puts the page on screen with
        // nothing selected — the marquee must be the only paint in the frame.
        const host = await open(page, withSkin(`p${m.page}`, skin.param), m.page);

        const from = await page.locator(`${m.from}:visible`).boundingBox();
        const to = await page.locator(`${m.to}:visible`).boundingBox();
        expect(from).not.toBeNull();
        expect(to).not.toBeNull();

        // Corner to corner, not centre to centre. The ayah polygons are
        // line-slabs stacked vertically, so both centres share almost the same
        // x and the marquee came out a hairline of zero width — a rectangle
        // with no area is not a photograph of a marquee. Sweeping from the
        // start of one line to the end of the next is also what a reader's
        // drag actually looks like.
        const startX = from!.x + from!.width * 0.9;
        const endX = to!.x + to!.width * 0.1;

        // Hold past LONG_PRESS_MS (350 in @hifth/core) so the stroke latches as
        // a marquee, then stop mid-drag with the button still down: the live
        // dashed rect is only on screen while the finger is.
        await page.mouse.move(startX, from!.y + from!.height / 2);
        await page.mouse.down();
        await page.waitForTimeout(550);
        await page.mouse.move(endX, to!.y + to!.height / 2, { steps: 12 });

        // Existence is not the thing being photographed. The rect is created
        // the moment the stroke latches, with zero size, and only takes its
        // geometry from a later pointermove — so `toHaveCount(1)` returns while
        // there is still nothing to see. Wait for real area instead, or the
        // baseline records whatever the machine's speed happened to allow.
        const marquee = page.locator("#hifth-overlay rect.hl-marquee");
        await expect
          .poll(async () => {
            const box = await marquee.boundingBox();
            return box ? Math.round(box.width * box.height) : 0;
          })
          .toBeGreaterThan(1_000);
        await expect(host).toHaveScreenshot(`p${m.page}-marquee-${skin.id}.png`, {
          mask: chrome(page),
        });
        await page.mouse.up();
      });
    }

    for (const w of WORDS) {
      test(`page ${w.page} · word`, async ({ page }) => {
        // The link does the selecting, so the gesture under test is only the
        // descent: a hold that begins *inside* an ayah that is already lit.
        const host = await open(page, withSkin(w.link, skin.param), w.page);
        await expect(page.locator("#hifth-overlay [data-hl-group='selection']")).not.toHaveCount(0);

        // Aim with the ayah's own paint, not with its bounding box.
        //
        // `e2e/ayah.ts` explains why the box is the wrong target for a *tap* —
        // an ayah that wraps is two disjoint slabs and the box's centre falls in
        // the gap. A drag has a second requirement the tap does not: it needs
        // *room*, in a known direction, inside the frame. The selection is
        // already drawn as one band per line of print, so the widest band is a
        // whole line of this ayah with its two ends known — the one measurement
        // that answers both questions at once.
        //
        // Aiming by box here is not a hypothetical mistake: it put the press at
        // x ≈ 12 on a 390 px viewport, and the run then grew leftwards off the
        // edge of the window. Everything asserted still passed; the picture was
        // 15 px of ink in the corner.
        const line = await page.evaluate(() => {
          const rects = [
            ...document.querySelectorAll("#hifth-overlay [data-hl-group='selection']"),
          ].map((el) => el.getBoundingClientRect());
          const widest = rects.sort((a, b) => b.width - a.width)[0];
          if (!widest) throw new Error("the selection is not painted");
          // Press on the band's middle, not its top edge: the band is lifted
          // and thicker than its line, so its top edge sits over the line above.
          return { x: widest.x, y: widest.y + widest.height / 2, width: widest.width };
        });
        const view = page.viewportSize()!;
        // The band overhangs the window on both sides (the sheet is wider than
        // the phone), so clamp to what a finger could actually touch.
        const startX = Math.min(line.x + line.width - 30, view.width - 40);
        const endX = Math.max(line.x + 20, startX - w.sweep);
        expect(startX - endX, "the sweep has room inside the window").toBeGreaterThan(80);

        await page.mouse.move(startX, line.y);
        await page.mouse.down();
        await page.waitForTimeout(550); // past LONG_PRESS_MS (350 in @hifth/core)
        await page.mouse.move(startX - NUDGE_PX, line.y);
        await page.mouse.move(endX, line.y, { steps: 10 });

        // The first band costs a network round trip — the page's word shard is
        // ~3.6 KB and deliberately not precached — so "the drag finished" is not
        // "the ink is down". Measured in painted CSS pixels rather than by
        // counting bands, because that is the quantity the picture is of: a run
        // that exists but is a hairline, or that grew off the edge of the frame,
        // is a baseline of nothing.
        await expect
          .poll(async () =>
            page.evaluate(() => {
              const rects = [
                ...document.querySelectorAll("#hifth-overlay [data-hl-group='word']"),
              ].map((el) => el.getBoundingClientRect());
              return rects.reduce((wide, r) => Math.max(wide, r.width), 0);
            }),
          )
          .toBeGreaterThan(80);

        // Released, then settled: this shot is the state the reader is left in,
        // not a frame mid-gesture. The ayah wash must still be under the words.
        await page.mouse.up();
        await settle(host);
        await expect(page.locator("#hifth-overlay [data-hl-group='selection']")).not.toHaveCount(0);

        await expect(host).toHaveScreenshot(`p${w.page}-word-${skin.id}.png`, {
          mask: chrome(page),
        });
      });
    }
  });
}
