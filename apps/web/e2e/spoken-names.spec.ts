import { test, expect, type Page } from "@playwright/test";
import { COACH_STORAGE_KEY } from "../src/coach";
import { ROOTS } from "./roots-in-build";

/*
 * A button that shows a word says that word when it is named aloud. A reader
 * who drives the iPad by voice says what they see ("tap Same roots"), and a
 * screen reader reads the name to someone who may also see the word; a name
 * that never says the word it shows finds nothing for the first and reads a
 * different word to the second (plan item 110). Walked on the verse's tools,
 * where every button carries a word under its sign, in both languages, on a
 * computer and on both phones.
 */

/** The words of a string, without the marks between them, for a fair compare. */
function words(s: string): string {
  return s
    .replace(/[…:·،,.()]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

async function openTools(page: Page): Promise<void> {
  await page.addInitScript((coach) => {
    try {
      localStorage.setItem(coach, "1");
    } catch {
      /* private mode */
    }
  }, COACH_STORAGE_KEY);
  await page.goto("/#/hafs-kfqc/8:3");
  // The pitch build opens the verse's note a moment after the page; it is
  // waited for and closed, or it rises over the tools after the Escape.
  if (test.info().project.name === "pitch") {
    const note = page.getByRole("region", { name: /^(Commentary|التفسير)$/ });
    await expect(note).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(note).toHaveCount(0);
    return;
  }
  // The public build opens the tools by itself on a verse's address. They are
  // waited for as long as the slider test waits, with no key pressed first: on
  // a laptop busy with every other test, the first page can take longer than
  // the usual five seconds, and the tools then failed to show in time
  // (passed only on its second try, android, 2026-11-19).
  await expect(page.getByRole("region", { name: /^(Tools for |أدوات )/ })).toBeVisible({ timeout: 20_000 });
}

for (const locale of ["en-US", "ar"] as const) {
  test.describe(`Hifth · the verse's tools say the words they show (${locale})`, () => {
    test.use({ locale });

    test("every button on the verse's tools is named with the word under its sign", async ({ page }) => {
      await openTools(page);
      const tools = page.getByRole("region", { name: /^(Tools for |أدوات )/ });
      // The drawer is still rising when it first shows, and its buttons take
      // their width as it does; counted too early, only two had any (flaky
      // pre-push, 2026-11-08). Wait for the row to settle before reading it.
      const shown = tools.locator("button:has([data-caption]), a:has([data-caption])");
      await expect
        .poll(() => shown.evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 0).length))
        // Two or more besides Same roots, which a build may leave out (src/roots-in-build.ts).
        .toBeGreaterThan(ROOTS ? 2 : 1);
      const pairs = await tools.locator("button:has([data-caption]), a:has([data-caption])").evaluateAll((els) =>
        els
          .filter((e) => e.getBoundingClientRect().width > 0)
          .map((e) => ({
            shown: e.querySelector("[data-caption]")?.textContent ?? "",
            name: e.getAttribute("aria-label") ?? e.textContent ?? "",
          })),
      );
      expect(pairs.length, "the verse's tools show their words").toBeGreaterThan(ROOTS ? 2 : 1);
      const missing = pairs.filter((p) => !words(p.name).includes(words(p.shown)));
      expect(
        missing.map((p) => `"${p.shown}" is named "${p.name}"`),
        "each button's spoken name holds the word it shows",
      ).toEqual([]);
    });

    test("every named button on the screen says the words it shows", async ({ page }) => {
      // The bars around the page too: the switch for one or two pages showed a
      // word its Arabic name never said, and the app's name in the corner was
      // named without the line it shows (plan item 111). A sign with no letters
      // (+, −, ⌖) is not a word anyone says.
      await openTools(page);
      // The bars come in while the tools open, so wait for them before reading
      // the names: read once, too early, the screen showed fewer than six on a
      // slow run and the test failed for no fault of the app.
      const named = page.locator(
        "button[aria-label], a[aria-label], [role=button][aria-label], [role=menuitem][aria-label]",
      );
      const collect = () =>
        named.evaluateAll((els) => {
          const seen = (n: Node): string => {
            if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? "";
            if (!(n instanceof Element) || n.getAttribute("aria-hidden") === "true") return "";
            if (getComputedStyle(n).display === "none") return "";
            return [...n.childNodes].map(seen).join(" ");
          };
          return els
            .filter((e) => e.getBoundingClientRect().width > 0 && !e.closest("[aria-hidden=true]"))
            .map((e) => ({ shown: seen(e), name: e.getAttribute("aria-label") ?? "" }))
            .filter((p) => /\p{L}/u.test(p.shown));
        });
      await expect
        .poll(async () => (await collect()).length, { message: "the screen shows named buttons with words" })
        // One fewer without Same roots (src/roots-in-build.ts).
        .toBeGreaterThan(ROOTS ? 5 : 4);
      const pairs = await collect();
      const missing = pairs.filter((p) => !words(p.name).includes(words(p.shown)));
      expect(
        missing.map((p) => `"${words(p.shown)}" is named "${p.name}"`),
        "each button's spoken name holds the words it shows",
      ).toEqual([]);
    });
  });
}
