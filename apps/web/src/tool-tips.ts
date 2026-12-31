/**
 * Which page tools have already said, once, what they are for.
 *
 * With the tools' help set to "once" (tool-help.ts), a small notice says what a
 * tool does the first time it is picked, and never again on this device. A tool
 * put down within a second was not read, so the app only marks it after that.
 */

/** How long the notice stays, and how long before it counts as read, in ms. */
export const TIP_MS = 5000;
export const TIP_READ_MS = 1000;

export const TOOL_TIPS_KEY = "hifth.tool.tips.v1";

/** Kept beside the device's own list, for a browser that will not store it. */
const told = new Set<string>();

function stored(): string[] {
  try {
    return (localStorage.getItem(TOOL_TIPS_KEY) ?? "").split(",");
  } catch {
    return [];
  }
}

export function tipTold(tool: string): boolean {
  return told.has(tool) || stored().includes(tool);
}

export function markTipTold(tool: string): void {
  told.add(tool);
  try {
    localStorage.setItem(TOOL_TIPS_KEY, [...new Set([...stored(), tool])].filter(Boolean).join(","));
  } catch {
    // Private mode: told until the page is closed.
  }
}

/** Every tool says it again: the reader chose this kind of help just now. */
export function forgetTips(): void {
  told.clear();
  try {
    localStorage.removeItem(TOOL_TIPS_KEY);
  } catch {
    // Nothing was kept.
  }
}
