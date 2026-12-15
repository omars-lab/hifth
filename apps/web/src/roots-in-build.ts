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
 * download, and the root-source choice and credit. A link asking for the panel
 * (`?open=roots`) still opens its verse.
 *
 * Set by `VITE_ROOTS=1`. A literal, like the tajweed and recitation switches,
 * so a build without it drops every branch only the panel reaches.
 */
declare const __ROOTS__: boolean;

/** True only in a build made with VITE_ROOTS=1, and in unit tests (no build switch there). */
export const ROOTS: boolean = typeof __ROOTS__ !== "boolean" || __ROOTS__;
