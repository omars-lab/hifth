import { useEffect, type RefObject } from "react";

/** The side of a sideways-scrolling row that still has something to show, or null when all of it is in sight. */
export type MoreSide = "left" | "right" | "both" | null;

/**
 * Which side of a row is hidden. Physical sides, not start and end: a fade is
 * drawn on a side, and the Mistake pen's question holds rows that run right to
 * left (the letters, like the word) beside one that runs left to right (the rules).
 *
 * `scrollLeft` runs from 0 down to minus the hidden width in a right-to-left
 * row, and from 0 up to it otherwise; a pixel of slack absorbs the rounding.
 */
export function moreSide(row: { scrollWidth: number; clientWidth: number; scrollLeft: number; rtl: boolean }): MoreSide {
  const hidden = row.scrollWidth - row.clientWidth;
  if (hidden <= 1) return null;
  const moved = Math.abs(row.scrollLeft);
  const ahead = hidden - moved > 1;
  const behind = moved > 1;
  const left = row.rtl ? ahead : behind;
  const right = row.rtl ? behind : ahead;
  return left && right ? "both" : left ? "left" : right ? "right" : null;
}

/**
 * Writes `data-more="left" | "right" | "both"` on each row under `root` that
 * matches `selector` and has more to scroll to, so the style sheet can fade
 * that edge; a row that fits carries no attribute.
 *
 * Why: docked under the page, the Mistake pen's question keeps each row on one
 * line and lets it scroll. With nothing to show it, a long word's last button
 * was cut in half at the edge and read as broken (2026-12-21).
 *
 * `again` is anything whose change means the rows were drawn afresh (the
 * layout, the kind showing): the rows are read once per run.
 */
export function useScrollMore(
  root: RefObject<HTMLElement | null>,
  selector: string,
  on: boolean,
  again: unknown,
): void {
  useEffect(() => {
    const host = root.current;
    if (!on || !host) return;
    const rows = [...host.querySelectorAll<HTMLElement>(selector)];
    const say = (row: HTMLElement): void => {
      const side = moreSide({
        scrollWidth: row.scrollWidth,
        clientWidth: row.clientWidth,
        scrollLeft: row.scrollLeft,
        rtl: getComputedStyle(row).direction === "rtl",
      });
      if (side) row.setAttribute("data-more", side);
      else row.removeAttribute("data-more");
    };
    const all = (): void => rows.forEach(say);
    all();
    const onScroll = (e: Event): void => say(e.currentTarget as HTMLElement);
    rows.forEach((row) => row.addEventListener("scroll", onScroll, { passive: true }));
    const watch = typeof ResizeObserver === "function" ? new ResizeObserver(all) : null;
    rows.forEach((row) => watch?.observe(row));
    return () => {
      rows.forEach((row) => {
        row.removeEventListener("scroll", onScroll);
        row.removeAttribute("data-more");
      });
      watch?.disconnect();
    };
  }, [root, selector, on, again]);
}
