/**
 * Notes, in the reader's own record, a page or verse they stayed with: a page
 * with the mistake pen in hand, or a verse with its meaning open. Staying is what
 * tells work from passing by, so it is written only after `ms` in sight on the
 * same verse and page, and once for that stay.
 */
import { useEffect } from "react";
import type { WorkKind } from "@hifth/core";
import { recordLook } from "./revision-store";

/** How long on one page with the mistake pen counts as going through it. */
export const REVIEW_MS = 30_000;
/** How long with a verse's meaning open counts as reading it. */
export const MEANING_MS = 10_000;

/** A panel over the page: the record, the info panel, go to. The note's own drawer, modal on a phone, is what is being read. */
const COVERS = '[aria-modal="true"]:not([data-panel="commentary"], [data-panel="context"])';

export function useWork(kind: WorkKind, key: string | null | undefined, page: number, ms: number): void {
  useEffect(() => {
    if (!key) return;
    // Only time in sight counts, a second at a time: hidden or covered, the count waits.
    let left = ms;
    const id = setInterval(() => {
      if (document.visibilityState !== "visible" || document.querySelector(COVERS) || (left -= 1000) > 0) return;
      clearInterval(id);
      void recordLook({ key, page, kind });
    }, 1000);
    return () => clearInterval(id);
  }, [kind, key, page, ms]);
}
