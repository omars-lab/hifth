import { test, expect, type Page } from "@playwright/test";
import { FIELDS, type FieldId } from "@hifth/core";
import { tapAyah } from "./ayah";
import { COACH_STORAGE_KEY } from "../src/coach";
import { formatFailures, measureContrast } from "./contrast";
import { contextWithout } from "./inventory";
import { gotoLink } from "./links";
import { ROOTS } from "./roots-in-build";

/*
 * Contrast, on every surface — PLAN follow-up ⑥.
 *
 * Two gates already claimed to cover this and both were blind to it. The axe
 * pass in `share-a11y.spec.ts` opens two states — the base view and one hop
 * popover — and Lighthouse audits a single URL in a single state; meanwhile
 * `--ink-faint` sat at 2.67:1 for a whole loop, because the text carrying it
 * lives in the sheets and popovers neither one ever opened. (Why axe still
 * returned green on the surface it *did* open is its own finding — see the
 * header of `./contrast.ts`.)
 *
 * So this spec is the traversal itself: every surface that renders chrome text
 * gets opened and measured, and a surface added later without a row in
 * `SURFACES` is a surface nobody is checking.
 *
 * Scoped to contrast deliberately. Roles, names and focus order are asserted
 * where they belong — in each feature's own spec, where a failure says which
 * control broke. This one answers the single question the others cannot: can
 * the text be read on the paper it sits on.
 */

/** Open the app as a returning reader with storage settled — no first-run chrome. */
async function settled(page: Page): Promise<void> {
  await page.addInitScript((coachKey: string) => {
    try {
      localStorage.setItem(coachKey, "1");
    } catch {
      /* private mode — the strip stays hidden anyway */
    }
    Object.defineProperty(navigator, "storage", {
      configurable: true,
      value: {
        persist: async () => true,
        persisted: async () => true,
        estimate: async () => ({ usage: 1_000_000, quota: 40 * 1024 * 1024 * 1024 }),
      },
    });
  }, COACH_STORAGE_KEY);
}

/** Select 2:48 (verse-55 on page 7) and wait for its rail. */
async function selectAyah(page: Page): Promise<void> {
  await tapAyah(page, "#verse-55");
  await expect(page.getByRole("group", { name: "روابط الآية" })).toBeVisible();
}

interface Surface {
  readonly name: string;
  readonly open: (page: Page) => Promise<void>;
  /**
   * Pages to trim out of the manifest before opening (`./inventory`).
   *
   * Only for surfaces that exist *because* something is absent. Loop 4b vendored
   * all 604 pages, so a row that used to be reachable by simply going to page 7
   * — the sunk facing leaf, and the copy printed on it — now has to be arranged.
   * A surface this spec can no longer reach is a surface nobody is checking,
   * which is the failure this file's header is about.
   */
  readonly missing?: readonly number[];
}

/**
 * Put the stage's hint on screen, on a named field.
 *
 * The field is the largest surface in the app and, until this row existed, the
 * only one with no text on it — which made it the one surface a colour could be
 * chosen for by taste. It has exactly one piece of text: `.hint`, shown while a
 * page loads and when one fails. Aborting the page assets is how a test reaches
 * the second state deliberately, and it is also the honest state to measure —
 * the hint that says «تعذّر تحميل صفحة ٧» is the message a reader most needs to
 * be able to read, and the one they see when everything else has gone wrong.
 *
 * `contrast.ts` measures a gradient against *every* one of its stops, so a pass
 * here is a claim about the whole wash and not about the middle of it.
 */
function onField(field: FieldId): Surface["open"] {
  return async (page) => {
    await settled(page);
    await page.route("**/assets/pages/**", (route) => route.abort());
    await page.goto(`/#/hafs-kfqc/p7?field=${field}`);
    // The abort only works because the file blocks the service worker (see
    // the test.use below): a worker that installs in time answers the page
    // request itself, the abort never fires, and no alert ever comes. That was
    // the real cause of the tan field failing now and then under the full
    // suite (2026-09-29, again 2026-09-30); the long wait stays for a busy
    // machine booting slowly, which is a different thing.
    await expect(page.getByRole("alert").first()).toBeVisible({ timeout: 20_000 });
  };
}

const SURFACES: readonly Surface[] = [
  {
    name: "the base view — header, rail, footer",
    open: async (page) => {
      await settled(page);
      await page.goto("/");
      await selectAyah(page);
    },
  },
  {
    name: "the hop popover, with a row's diff expanded",
    open: async (page) => {
      await settled(page);
      await page.goto("/");
      await selectAyah(page);
      await page
        .getByRole("group", { name: "روابط الآية" })
        .getByRole("button", { name: /متشابهات في السورة/ })
        .tap();
      const sheet = page.getByRole("dialog");
      await expect(sheet).toBeVisible();
      // Expanding the row is the point: the labels naming each side of the
      // comparison are the faintest text in the app. Waiting on the "here" one
      // also waits out the two page loads the panel does on expand, so the
      // measurement below runs against the finished surface rather than a
      // half-drawn one.
      await sheet.getByRole("button", { name: /البقرة، ٢:١٢٣ تبادلت/ }).tap();
      await expect(sheet.getByText(/٢:٤٨، هنا/)).toBeVisible();
    },
  },
  {
    name: "the range menu — merged hops, each naming its source",
    open: async (page) => {
      await settled(page);
      await page.goto("/#/hafs-kfqc/2:47-2:48");
      await expect(page.getByRole("dialog")).toBeVisible();
    },
  },
  {
    name: "the root lens",
    open: async (page) => {
      await settled(page);
      await page.goto("/");
      await selectAyah(page);
      await page.getByRole("button", { name: /الجذور نفسها، / }).tap();
      await expect(page.getByRole("dialog", { name: /الجذور/ })).toBeVisible();
    },
  },
  {
    name: "the jumper, showing the juz list",
    open: async (page) => {
      await settled(page);
      await page.goto("/");
      await expect(page.locator("svg[role='group']").first()).toBeVisible();
      await page.keyboard.press("/");
      await expect(page.getByRole("dialog", { name: "اذهب إلى" })).toBeVisible();
    },
  },
  {
    name: "the mushaf picker, with its disabled rows and their reasons",
    open: async (page) => {
      await settled(page);
      await page.goto("/");
      await expect(page.locator("svg[role='group']").first()).toBeVisible();
      // `exact`: the page chip's name ends «… من المصحف», and a role name match
      // is a substring match unless told otherwise.
      await page.getByRole("button", { name: "المصحف", exact: true }).tap();
      await expect(page.getByRole("dialog", { name: "المصحف", exact: true })).toBeVisible();
    },
  },
  {
    name: "the colophon — the licence offer and six credits",
    open: async (page) => {
      await settled(page);
      await page.goto("/");
      await expect(page.locator("svg[role='group']").first()).toBeVisible();
      await page.getByRole("button", { name: /عن حِفظ/ }).tap();
      await expect(page.getByRole("dialog", { name: "عن حِفظ" })).toBeVisible();
    },
  },
  {
    name: "the tajweed legend, naming every rule family",
    open: async (page) => {
      await settled(page);
      await page.goto("/#/hafs-kfqc/2:38");
      await page.getByLabel("مفتاح ألوان التجويد").click();
      await expect(page.getByRole("dialog", { name: "مفتاح ألوان التجويد" })).toBeVisible();
    },
  },
  {
    name: "a restored trail — three beads and the current ayah",
    open: async (page) => {
      await settled(page);
      await page.goto("/#/hafs-kfqc/2:123?trail=2:40,2:47&via=2:48");
      await expect(page.getByRole("button", { name: /ارجع إلى البقرة، ٢:٤٨/ })).toBeVisible();
    },
  },
  {
    name: "the tips strip, opened from settings",
    open: async (page) => {
      // Opened by its link: the button in settings that opens it is
      // wayfinding.spec.ts's subject, not this scan's.
      await settled(page);
      await gotoLink(page, "tips");
    },
  },
  {
    name: "the storage notice, in its wordiest state",
    open: async (page) => {
      // A capped quota: the longest copy the notice can render, naming two
      // causes. The coach strip is seeded away so the notice is not held.
      await page.addInitScript((coachKey: string) => {
        try {
          localStorage.setItem(coachKey, "1");
        } catch {
          /* private mode */
        }
        Object.defineProperty(navigator, "storage", {
          configurable: true,
          value: {
            persist: async () => false,
            persisted: async () => false,
            estimate: async () => ({ usage: 1_000_000, quota: 100 * 1024 * 1024 }),
          },
        });
      }, COACH_STORAGE_KEY);
      await page.goto("/");
      await expect(page.locator("[data-notice]")).toBeVisible();
    },
  },
  {
    // The one row that has to change the viewport. Both projects that run this
    // file are phones, and the desktop spread is unreachable from a phone by
    // construction — so without the resize the surface it introduces would be
    // exactly the kind of unmeasured text this spec exists to prevent, and the
    // row would sit here looking like coverage.
    //
    // The absent facing leaf is `--ink-soft` and `--ink-faint` on `--paper-sunk`,
    // which is a pairing nothing else in the app makes: every other use of
    // `--paper-sunk` is a control, not running text. `--ink-faint` is also the
    // token that sat at 2.67:1 for a whole loop, and this is a new place to put
    // it — see this file's header.
    name: "the desktop spread — the hole where an un-vendored page would be",
    missing: [8],
    open: async (page) => {
      await settled(page);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/#/hafs-kfqc/p7");
      await expect(page.getByTestId("page-spread")).toBeVisible();
      await expect(page.getByRole("region", { name: "الصفحة المقابلة" })).toBeVisible();
    },
  },
  // One row per field, generated from `FIELDS` so a third option cannot ship
  // without a measurement: the list in core is the source of truth for this
  // file, for `styles/field.css` and for the table in docs/query-params.md.
  // There were five while the desk was an open question — `tan` won it and
  // `dark` stayed as a night desk (page-transition.md §7 ④).
  ...FIELDS.map((field) => ({
    name: `the field «${field}» — the desk, and the one sentence written on it`,
    open: onField(field),
  })),
  {
    // The same question asked of the *other* painter. On a phone the stage
    // paints the field; on a spread `PageSpread` paints it once across the desk
    // and tells the stages inside to stop. Two declarations reading one token is
    // only true until someone edits one of them, so `tan` — the default, and the
    // field whose ink had to change — is checked on both.
    name: "the field «tan» on the desktop spread, painted by the desk not the stage",
    open: async (page) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await onField("tan")(page);
    },
  },
];

// No service worker in this file: the field surfaces fail the page request to
// reach the one sentence written on the desk, and a worker would answer it.
test.use({ serviceWorkers: "block" });

test.describe("Hifth · contrast on every surface", () => {
  // The root lens only where the build has it (src/roots-in-build.ts).
  for (const surface of SURFACES.filter((s) => ROOTS || s.name !== "the root lens")) {
    test(`${surface.name} clears its WCAG floor`, async ({ page, browser }) => {
      // A surface that names `missing` gets its own context with those pages
      // trimmed out; everything else runs on the shared `page` exactly as before.
      // The measurement is identical either way — only the corpus behind it
      // differs, which is the only thing that ever made this surface reachable.
      const own = surface.missing ? await contextWithout(browser, surface.missing) : null;
      const target = own?.page ?? page;
      try {
        await surface.open(target);

        const report = await measureContrast(target);

        // A traversal that opens a surface and measures nothing there has failed
        // to open it — the assertion below would pass on a blank page otherwise,
        // which is the exact failure mode this whole spec exists to answer.
        expect(report.measured, `${surface.name}: nothing measured`).toBeGreaterThan(3);
        expect(report.failures, formatFailures(report)).toEqual([]);
      } finally {
        await own?.context.close();
      }
    });
  }
});
