import type { AdjacencyShard, AyahAdjacency, Edge } from "@hifth/core";

/**
 * Whether this build carries the "same root" panel.
 *
 * The panel reads today's root files, which are built from the Quranic Arabic
 * Corpus. Our own root table, from openly licensed sources, is drafted but not
 * yet checked by a person. The owner chose on 2026-12-15 to switch the panel
 * off in every build (the website, the store builds and the private pitch
 * build) until that table is checked and swapped in. The steps to bring it back
 * are in docs/design/own-root-table.md ("How does the panel come back?").
 *
 * Off leaves out the ⬡ button, its verse-menu entry, the root files and their
 * download, the root-source choice and credit, and the few hand-written
 * "same root" links inside the look-alike files (see `withoutRootLinks`). A link asking for the panel
 * (`?open=roots`) still opens its verse.
 *
 * Set by `VITE_ROOTS=1`. A literal, like the tajweed and recitation switches,
 * so a build without it drops every branch only the panel reaches.
 */
declare const __ROOTS__: boolean;

/** True only in a build made with VITE_ROOTS=1, and in unit tests (no build switch there). */
export const ROOTS: boolean = typeof __ROOTS__ !== "boolean" || __ROOTS__;

/**
 * The address of the word-root corpus's row in the list of sources in settings
 * (the row's `href` in `Colophon.tsx`). A build without the panel carries none
 * of that data, so it does not credit it, as with the tajweed colours and the
 * recitation.
 */
export const ROOTS_CREDIT = "http://corpus.quran.com";

const notRoot = (e: Edge): boolean => e.type !== "shared-root";

/**
 * A surah's look-alike file as this build shows it.
 *
 * The look-alike files carry a few hand-written "same root" links. Only the
 * panel shows them properly; a passage's list showed them too, as rows naming a
 * root, in a build that has no panel (found 2026-12-21 in the store release's
 * build). So a build without the panel drops them here, once, as the file is
 * loaded, and no list can show them. The file itself is not changed.
 */
export function withoutRootLinks(shard: AdjacencyShard, roots: boolean = ROOTS): AdjacencyShard {
  if (roots) return shard;
  const out: Record<string, AyahAdjacency> = {};
  for (const [ayah, adj] of Object.entries(shard)) {
    out[ayah] = {
      ...adj,
      edges: adj.edges.filter(notRoot),
      ...(adj.more ? { more: adj.more.filter(notRoot) } : {}),
    };
  }
  return out;
}
