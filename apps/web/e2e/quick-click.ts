import type { Page } from "@playwright/test";

/**
 * A quick click at one spot, its press and release sent from inside the page
 * in the same instant. The page times a hold by the browser's own clock on the
 * press and the release (350 ms), and on a busy machine Firefox delivered
 * Playwright's separate press and release further apart than that: a click
 * opened a hold menu instead (a word in word-stack, pre-push run 2026-12-02;
 * a page corner in verse-gestures, 1 of 3 runs at four workers the same day).
 * A reader's quick tap is never that slow, so this is the test's clock, not
 * the app's.
 */
export async function quickClick(page: Page, at: { x: number; y: number }): Promise<void> {
  await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y)!;
    const o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0 };
    el.dispatchEvent(new PointerEvent("pointerdown", { ...o, buttons: 1 }));
    el.dispatchEvent(new PointerEvent("pointerup", { ...o, buttons: 0 }));
    el.dispatchEvent(new MouseEvent("click", { ...o, buttons: 0 }));
  }, at);
}
