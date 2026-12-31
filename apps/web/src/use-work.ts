/**
 * Notes, in the reader's own record, a page or verse they stayed with: a page
 * with the mistake pen in hand, or a verse with its meaning open. Staying is what
 * tells work from passing by, so it is written only after `ms` on the same verse
 * and page, with the app in sight, and once for that stay.
 */
import { useEffect } from "react";
import type { WorkKind } from "@hifth/core";
import { recordLook } from "./revision-store";

/** How long on one page with the mistake pen counts as going through it. */
export const REVIEW_MS = 30_000;
/** How long with a verse's meaning open counts as reading it. */
export const MEANING_MS = 10_000;

export function useWork(kind: WorkKind, key: string | null | undefined, page: number, ms: number): void {
  useEffect(() => {
    if (!key) return;
    const id = setTimeout(() => {
      if (document.visibilityState === "visible") void recordLook({ key, page, kind });
    }, ms);
    return () => clearTimeout(id);
  }, [kind, key, page, ms]);
}
