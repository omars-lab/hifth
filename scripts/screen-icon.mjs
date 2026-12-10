/**
 * A small drawn phone for the front door of the design pages, with the part of the screen a
 * decision changes filled in, the way a design file shows a phone frame beside each screen
 * (owner, 2026-12-10). Each decision row with a page carries one tag, `screen: { device, zone }`,
 * from the short list below; the decision check refuses a missing or unknown tag, so a new
 * decision cannot land without its picture.
 *
 * Drawn, not captured: at this size a screenshot is unreadable, and some pages show text that
 * stays out of public builds. Colours come from the page's own variables, so the drawing follows
 * light and dark.
 */

const PHONE = { w: 30, h: 54, screen: { x: 3, y: 4, w: 24, h: 46 } };
const SIDEWAYS = { w: 54, h: 30, screen: { x: 4, y: 3, w: 46, h: 24 } };

const rect = (x, y, w, h, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${extra}/>`;
const fill = (shape) => `<g fill="var(--accent)" fill-opacity=".55" stroke="var(--accent)" stroke-width=".8">${shape}</g>`;

/** Faint lines standing for the printed page, so a filled part reads against a page. */
function pageLines(x, y, w, h, gap = 3) {
  let out = "";
  for (let ly = y + 2; ly < y + h - 1; ly += gap) out += `<line x1="${x + 1}" y1="${ly}" x2="${x + w - 1}" y2="${ly}"/>`;
  return `<g stroke="var(--soft)" stroke-opacity=".45" stroke-width=".7">${out}</g>`;
}

function body({ w, h, screen: s }) {
  return (
    rect(0.75, 0.75, w - 1.5, h - 1.5, ` rx="5" fill="var(--ground)" stroke="var(--soft)" stroke-width="1.2"`) +
    rect(s.x, s.y, s.w, s.h, ` rx="1.5" fill="none" stroke="var(--soft)" stroke-opacity=".5" stroke-width=".6"`)
  );
}

// Portrait phone: top bar 4–9, the printed page 10–41, the bar along the bottom 44–50.
const PAGE = { x: 5, y: 10, w: 20, h: 31 };
const phoneBase = () => body(PHONE) + pageLines(PAGE.x, PAGE.y, PAGE.w, PAGE.h);

// Sideways phone: the page on the left, room beside it on the right.
const SPAGE = { x: 6, y: 5, w: 20, h: 20 };
const sidewaysBase = () => body(SIDEWAYS) + pageLines(SPAGE.x, SPAGE.y, SPAGE.w, SPAGE.h, 2.5);

export const SCREENS = {
  phone: {
    size: PHONE,
    base: phoneBase,
    zones: {
      whole: { label: "Phone: the whole screen", draw: () => fill(rect(3, 4, 24, 46, ` rx="1.5"`)) },
      page: { label: "Phone: the printed page", draw: () => fill(rect(PAGE.x, PAGE.y, PAGE.w, PAGE.h)) },
      verse: { label: "Phone: one verse on the page", draw: () => fill(rect(5, 20.5, 20, 3.6, ` rx=".8"`)) },
      word: { label: "Phone: one word on the page", draw: () => fill(rect(15, 20.5, 6, 3.6, ` rx=".8"`)) },
      corner: { label: "Phone: the corner of the page", draw: () => fill(`<path d="M19 10h6v6z"/>`) },
      top: { label: "Phone: the top of the screen", draw: () => fill(rect(3, 4, 24, 6, ` rx="1.5"`)) },
      bottom: { label: "Phone: the bar along the bottom", draw: () => fill(rect(3, 44, 24, 6, ` rx="1.5"`)) },
      tray: {
        label: "Phone: a tray that rises from the bottom",
        draw: () =>
          fill(rect(3, 31, 24, 19, ` rx="1.5"`)) +
          `<line x1="12" y1="33.5" x2="18" y2="33.5" stroke="var(--ground)" stroke-width="1.2" stroke-linecap="round"/>`,
      },
      panel: { label: "Phone: a settings panel", draw: () => fill(rect(7, 9, 16, 36, ` rx="1.5"`)) },
      out: {
        label: "Phone: what leaves the phone",
        draw: () =>
          fill(rect(10, 22, 10, 13, ` rx=".8"`)) +
          `<path d="M15 20V2M11 6l4-4 4 4" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      },
    },
  },
  "phone-sideways": {
    size: SIDEWAYS,
    base: sidewaysBase,
    zones: {
      side: { label: "Phone on its side: beside the page", draw: () => fill(rect(28, 3, 22, 24, ` rx="1.5"`)) },
      bottom: { label: "Phone on its side: across the foot of the screen", draw: () => fill(rect(4, 18, 46, 9, ` rx="1.5"`)) },
    },
  },
  offscreen: {
    size: { w: 30, h: 30 },
    base: () => "",
    zones: {
      server: {
        label: "Behind the screen: our server",
        draw: () =>
          `<g stroke="var(--soft)" stroke-width="1.2">` +
          `<path d="M5 7v16c0 2.2 4.5 4 10 4s10-1.8 10-4V7" fill="var(--accent)" fill-opacity=".55"/>` +
          `<ellipse cx="15" cy="7" rx="10" ry="4" fill="var(--ground)"/>` +
          `<path d="M5 15c0 2.2 4.5 4 10 4s10-1.8 10-4" fill="none"/></g>`,
      },
      workbench: {
        label: "Behind the screen: the makers' own tools",
        draw: () =>
          `<g stroke="var(--soft)" stroke-width="1.2" stroke-linejoin="round">` +
          rect(5, 6, 20, 13, ` rx="1.5" fill="var(--accent)" fill-opacity=".55"`) +
          `<path d="M2 23h26l-2 3H4z" fill="var(--ground)"/></g>`,
      },
      release: {
        label: "Behind the screen: who gets the app",
        draw: () =>
          `<g stroke="var(--soft)" stroke-width="1.2" stroke-linejoin="round">` +
          `<path d="M4 10l11-5 11 5v12l-11 5-11-5z" fill="var(--accent)" fill-opacity=".55"/>` +
          `<path d="M4 10l11 5 11-5M15 15v12" fill="none"/></g>`,
      },
    },
  },
};

/** What is wrong with a row's tag, in words, or null. */
export function screenProblem(screen) {
  if (!screen || typeof screen !== "object") return "a decision with a page says which part of the screen it changes";
  const device = SCREENS[screen.device];
  if (!device) return `no drawing for ${screen.device} (known: ${Object.keys(SCREENS).join(", ")})`;
  if (!device.zones[screen.zone])
    return `no drawing for ${screen.device} "${screen.zone}" (known: ${Object.keys(device.zones).join(", ")})`;
  return null;
}

/** The label a reader hears for a tag. */
export const screenLabel = (screen) => SCREENS[screen.device].zones[screen.zone].label;

/** The drawing for a tag, as one inline <svg>. */
export function screenIcon(screen) {
  const problem = screenProblem(screen);
  if (problem) throw new Error(problem);
  const device = SCREENS[screen.device];
  const { label, draw } = device.zones[screen.zone];
  const { w, h } = device.size;
  return (
    `<svg class="screen" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">` +
    `<title>${label}</title>${device.base()}${draw()}</svg>`
  );
}
