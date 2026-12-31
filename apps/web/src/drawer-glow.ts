import { keptChoice } from "./kept-choice";

/**
 * What the lit verse does while the pointer rests on its drawer (decision
 * selection-drawer, open question ②). The owner asked, on the drawer's page:
 * "when i hover over the drawer, can the relevant highlight glow?" — a quick
 * check of which verse the tools are about, without reading the verse number in
 * the drawer's head.
 *
 *   brighten  the verse's amber deepens while the pointer is on the drawer.
 *   ring      a darker amber edge rings each of the verse's lines.
 *   none      no change, as before.
 *
 * Only a mouse, a trackpad or a Pencil held above the screen counts: a finger
 * has no resting place, and a tap in the drawer must not leave the verse lit up.
 * The page's root carries the choice (`data-drawer-glow`) and, while a pointer
 * rests on the drawer, `data-drawer-hover`; the colours are in highlight.css.
 *
 * Its own module, free of CSS, so the e2e tier imports the key rather
 * than retyping it — the discipline `drawer-tools.ts` keeps.
 */

export type DrawerGlow = "brighten" | "ring" | "none";

/** In settings order. */
export const DRAWER_GLOWS: readonly DrawerGlow[] = ["brighten", "ring", "none"];

/** Versioned: an option that later changes what it does gets a new key. */
export const DRAWER_GLOW_KEY = "hifth.drawer.glow.v1";

const DEFAULT: DrawerGlow = "brighten";

/** The option this device chose, or the default when it never chose. */
export const [savedDrawerGlow, rememberDrawerGlow] = keptChoice<DrawerGlow>(DRAWER_GLOW_KEY, DRAWER_GLOWS, DEFAULT);

/** A pointer that can rest without pressing: anything but a finger. */
export function canRest(pointerType: string): boolean {
  return pointerType !== "touch";
}
