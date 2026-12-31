/**
 * The line under the page slider that says how many of the book's pages this
 * build has («604 of 604 pages available»). It was made permanent when a build
 * had 3 of 604 pages, so the slider would not imply a book that was not there.
 * Now every build has all 604, and the owner asked (page comment, 2026-12-28)
 * whether it belongs out of a reader's way. So it is a setting:
 *
 *   missing   shown only when some pages are missing (offline, or a partial
 *             build). Hidden from sight otherwise, still the slider's
 *             description, so a listener hears it either way. The default:
 *             the owner's pick of 2026-12-29 (waiting-list row D34).
 *   always    the old way: the line is always shown.
 *
 * Its own module, free of React and CSS, so the e2e tier imports the key rather
 * than retyping it: the discipline `slider-back.ts` keeps.
 */

export type PageCount = "always" | "missing";

/** In settings order: the default first. */
export const PAGE_COUNTS: readonly PageCount[] = ["missing", "always"];

/** Versioned: a way that later changes what it does gets a new key. */
export const PAGE_COUNT_KEY = "hifth.page-count.v1";

function isPageCount(value: unknown): value is PageCount {
  return value === "always" || value === "missing";
}

/** What this device chose, or only-when-missing when it never chose. */
export function savedPageCount(): PageCount {
  try {
    const stored = localStorage.getItem(PAGE_COUNT_KEY);
    return isPageCount(stored) ? stored : "missing";
  } catch {
    // Safari private mode throws on localStorage; a device we cannot remember
    // gets the default.
    return "missing";
  }
}

export function rememberPageCount(choice: PageCount): void {
  try {
    localStorage.setItem(PAGE_COUNT_KEY, choice);
  } catch {
    /* nothing to do: see savedPageCount */
  }
}

/** Whether the line is shown, for this choice and this many pages of the book. */
export function showsPageCount(choice: PageCount, available: number, total: number): boolean {
  return choice === "always" || available < total;
}
