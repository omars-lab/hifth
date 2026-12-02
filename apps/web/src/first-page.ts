import { editionMeta, parseHash, shippedEdition } from "@hifth/core";

/**
 * The page the app opens on. A plain page link (`#/hafs-kfqc/p19`) opens on
 * its own page from the first draw. Before, the app drew its usual page first
 * and moved only once the verse lookup had loaded, so the usual page's drawing
 * was fetched anyway and could land late on the open leaf: on an iPad held
 * sideways, page 7 showed twice for a frame (2026-12-02).
 *
 * A verse link still opens on `fallback`: which page holds a verse is only
 * known once the lookup loads. A page past the end of the mus'haf also gets
 * `fallback`, and the link is then turned away as pointing nowhere.
 */
export function firstPage(hash: string, fallback: number): number {
  const state = parseHash(hash);
  if (!state || state.select !== null || !state.page) return fallback;
  const pages = editionMeta(shippedEdition(state.edition))?.pages ?? 0;
  return Number.isInteger(state.page) && state.page >= 1 && state.page <= pages ? state.page : fallback;
}
