import { keptChoice } from "./kept-choice";

/**
 * Where a page tool's help is shown (docs/design/ayah-drawer.md ①, and
 * app-layout.md ⑤).
 *
 * Every tool's button carries a label, shown while the pointer rests on it or
 * the keyboard reaches it: its name, its key and what it does. The owner asked
 * on 2026-11-07 for the help to live there, and on 2026-12-28 for the line
 * under the page to go and each tool to say its help once, as a phone does.
 *
 *   once   a small notice the first time each tool is picked, then nothing
 *          printed (tool-tips.ts).
 *   line   the line beside the bar, and the one under the page, always.
 *   hover  the label only, and the line under the page. Where nothing can hover
 *          (a tablet) the line beside the bar stays, since a finger has no way
 *          to bring the label up.
 *
 * Its own module, free of CSS, so the e2e tier imports the key.
 */

export type ToolHelp = "once" | "line" | "hover";

/** In settings order. */
export const TOOL_HELPS: readonly ToolHelp[] = ["once", "line", "hover"];

/** Versioned: an option that later changes what it does gets a new key. */
export const TOOL_HELP_KEY = "hifth.tool.help.v1";

/** The option this device chose, or the notice when it never chose. */
export const [savedToolHelp, rememberToolHelp] = keptChoice<ToolHelp>(TOOL_HELP_KEY, TOOL_HELPS, "once");
