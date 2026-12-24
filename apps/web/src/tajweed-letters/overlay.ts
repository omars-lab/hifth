/*
 * Tajweed colours on the letter: a rough build, to find out how it should look.
 *
 * Today the tajweed switch washes a whole verse in the colour of one rule. This
 * draws each rule on the printed letters it covers, on the three pages that
 * have trial data (`build-tajweed-letters.mjs` writes pages 7, 89 and 355), so
 * the choices nobody can settle on paper can be looked at: colour the letter's
 * ink or wash the space around it, what to do with a rule that sits only on a
 * sign, and what to do with a word whose letters cannot be told apart.
 *
 * Reached only through `main.tsx`, behind `import.meta.env.VITE_TAJWEED_LETTERS`,
 * a build-time constant: in every normal build the branch reads `if (undefined)`
 * and the bundler drops this module whole. `make dev-tajweed-letters` is the
 * road in, and `make tajweed-letters-e2e` checks it in a browser. The same
 * shape as the store overlay next door (`qul-diff/overlay.ts`): it watches for
 * the page hosts the stage builds (`data-host-page`) and dresses each one
 * once; nothing in the app is told about it.
 *
 * It follows the reader's own tajweed switch: the letters show only while the
 * page wears the tajweed colours (`skin-tajweed` on the page's drawing), and
 * the whole-verse wash is hidden while they do. A page with no trial data
 * keeps its wash. With the pill on "verse" the
 * app looks exactly as it does without this module.
 *
 * Known and left as is for a rough build: the "ink" look draws the page's ink
 * a second time as a mask, and what that costs while a phone pans and zooms
 * is not measured; the pill's words are English only; and a letter under two
 * rules gets both colours on top of each other.
 */
import {
  LETTER_PAD,
  WordIndex,
  isLetterShard,
  isTajweedLetterShard,
  isWordShard,
  tajweedLetterShapes,
  type TajweedLetterShape,
} from "@hifth/core";
import { loadLetterShard, loadWordShard } from "../assets";

const SVG_NS = "http://www.w3.org/2000/svg";
const EDITION = "hafs-kfqc";
/** The class of the group this module adds to a page's drawing. */
export const LAYER_CLASS = "tjl";

/** Each choice the pill offers: the attribute it sets on the document, its values (first is the default) and their words. */
export const CHOICES = [
  { attr: "data-tjl-look", title: "tajweed on", values: ["ink", "wash", "verse"], words: ["the letter's ink", "a wash on the letter", "the whole verse"] },
  { attr: "data-tjl-signs", title: "a rule on a sign only", values: ["letter", "off"], words: ["colour its letter", "leave it"] },
  { attr: "data-tjl-whole", title: "a word that cannot be cut", values: ["word", "off"], words: ["colour the word", "leave it"] },
] as const;

const KEY = "hifth:tajweed-letters";

const FAMILIES = ["wasl", "madd", "ghunnah", "qalqalah", "idgham", "silent", "madd-lazim"];
const lettersOn = (rest: string) => `[data-tjl-look="ink"] ${rest}, [data-tjl-look="wash"] ${rest}`;

export const CSS = `
.${LAYER_CLASS} { display: none; pointer-events: none; }
[data-tjl-look="ink"] svg.skin-tajweed .${LAYER_CLASS}-ink, [data-tjl-look="wash"] svg.skin-tajweed .${LAYER_CLASS}-wash { display: inline; }
${lettersOn(`svg.skin-tajweed:has(.${LAYER_CLASS}) .ayahPolygon[class*="tj-mark-"]`)} { fill-opacity: 0; stroke-opacity: 0; }
.${LAYER_CLASS} path { stroke: none; }
.${LAYER_CLASS}-wash path { fill-opacity: 0.3; }
${FAMILIES.map((f) => `.${LAYER_CLASS} [data-family="${f}"] { fill: var(--tj-${f}); }`).join("\n")}
[data-tjl-signs="off"] .${LAYER_CLASS} [data-sign] { display: none; }
[data-tjl-whole="off"] .${LAYER_CLASS} [data-whole] { display: none; }
.tjl-pill { position: fixed; left: 12px; bottom: 12px; z-index: 9999; padding: 8px 10px; border-radius: 12px;
  background: #1b1815; color: #f4ede0; font: 12px/1.2 ui-sans-serif, system-ui, sans-serif; box-shadow: 0 2px 10px rgba(0,0,0,.25); max-width: min(92vw, 44ch); }
.tjl-pill summary { cursor: pointer; font-weight: 600; }
.tjl-pill[open] summary { margin-bottom: 4px; }
.tjl-pill div { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.tjl-pill b { font-weight: 600; opacity: .7; margin-inline-end: 4px; }
.tjl-pill button { font: inherit; border: 0; border-radius: 999px; padding: 5px 9px; background: transparent; color: inherit; cursor: pointer; }
.tjl-pill button[aria-pressed="true"] { background: #0072b2; color: #fff; }
.tjl-pill div { margin-bottom: 4px; }
.tjl-pill span { opacity: .65; }
@media (max-width: 600px) {
  .tjl-pill { top: 76px; bottom: auto; left: 8px; }
  .tjl-pill button { padding: 4px 8px; }
}
`;

/** A closed outline as a path's `d`. */
function pathOf(points: readonly (readonly [number, number])[]): string {
  return `${points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${round(x)} ${round(y)}`).join("")}Z`;
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Draw one page's letters into its drawing, twice, one layer per look:
 *
 *   wash  under the print's ink, so the ink stays as sharp as it was
 *   ink   straight over the print's ink and masked by it, so only the ink
 *         takes the colour and the paper is left alone
 *
 * The mask is this page's own ink, drawn a second time. A blend was tried
 * first (keep the lighter of ink and colour) and painted solid blocks: the
 * page's drawing is composited on its own, so the paper is not there to blend
 * with. Every page's drawing reuses the same names inside, so the ink group is
 * named after the page before the mask points at it.
 *
 * Both layers sit under the verse shapes and the reader's own marks. A rule
 * whose family is not known is left out. Returns how many shapes were drawn;
 * a page drawn once is not drawn twice.
 */
export function drawLetters(svg: SVGSVGElement, page: number, shapes: readonly TajweedLetterShape[], familyOf: (rule: string) => string | null): number {
  if (svg.querySelector(`.${LAYER_CLASS}`)) return 0;
  const print = svg.firstElementChild;
  const layer = (kind: string) => {
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("class", `${LAYER_CLASS} ${LAYER_CLASS}-${kind}`);
    g.setAttribute("aria-hidden", "true");
    return g;
  };
  const wash = layer("wash");
  const ink = layer("ink");
  const masked = document.createElementNS(SVG_NS, "g");
  if (print) {
    if (!print.getAttribute("id")) print.setAttribute("id", `tjl-print-${page}`);
    const mask = document.createElementNS(SVG_NS, "mask");
    mask.setAttribute("id", `tjl-mask-${page}`);
    mask.setAttribute("style", "mask-type: alpha");
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    const view = (svg.getAttribute("viewBox") ?? "0 0 345 550").split(/\s+/).map(Number);
    mask.setAttribute("x", String(view[0] ?? 0));
    mask.setAttribute("y", String(view[1] ?? 0));
    mask.setAttribute("width", String(view[2] ?? 345));
    mask.setAttribute("height", String(view[3] ?? 550));
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", `#${print.getAttribute("id")}`);
    mask.appendChild(use);
    ink.appendChild(mask);
    masked.setAttribute("mask", `url(#tjl-mask-${page})`);
  }
  ink.appendChild(masked);
  let drawn = 0;
  for (const shape of shapes) {
    const family = familyOf(shape.rule);
    if (!family) continue;
    const path = document.createElementNS(SVG_NS, "path");
    const b = shape.box;
    const whole: (readonly [number, number])[] = [
      [b.x + b.width + LETTER_PAD, b.y - LETTER_PAD],
      [b.x + b.width + LETTER_PAD, b.y + b.height + LETTER_PAD],
      [b.x - LETTER_PAD, b.y + b.height + LETTER_PAD],
      [b.x - LETTER_PAD, b.y - LETTER_PAD],
    ];
    path.setAttribute("d", pathOf(shape.outline ?? whole));
    path.setAttribute("data-family", family);
    path.setAttribute("data-rule", shape.rule);
    path.setAttribute("data-at", `${shape.ayah}#${shape.word}.${shape.letter}`);
    if (shape.signOnly) path.setAttribute("data-sign", "");
    if (!shape.outline) path.setAttribute("data-whole", "");
    wash.appendChild(path);
    masked.appendChild(path.cloneNode(false));
    drawn += 1;
  }
  svg.insertBefore(wash, print);
  svg.insertBefore(ink, print ? print.nextSibling : null);
  return drawn;
}

async function json(url: string): Promise<unknown> {
  try {
    const res = await fetch(url);
    return res.ok ? ((await res.json()) as unknown) : null;
  } catch {
    return null;
  }
}

/**
 * The trial pages' data, written by `build-tajweed-letters.mjs` beside this
 * module and not among the app's public files, so a build without this module
 * carries none of it. Each page is fetched only when it is drawn.
 */
const TRIAL_PAGES = import.meta.glob<{ default: unknown }>("./trial-pages/*.json");

async function trialPage(page: number): Promise<unknown> {
  const load = TRIAL_PAGES[`./trial-pages/${page}.json`];
  if (!load) return null;
  try {
    return (await load()).default;
  } catch {
    return null;
  }
}

let families: Promise<Map<string, string>> | null = null;
/** The source's rule names and the family each paints as, from the same file the verse wash reads. */
export function ruleFamilies(): Promise<Map<string, string>> {
  families ??= json(`${import.meta.env.BASE_URL}assets/skins/${EDITION}/tajweed/rules.json`).then((raw) => {
    const out = new Map<string, string>();
    const rules = (raw as { rules?: unknown } | null)?.rules;
    if (!Array.isArray(rules)) {
      families = null;
      return out;
    }
    for (const r of rules as { id?: unknown; family?: unknown }[]) {
      if (typeof r.id === "string" && typeof r.family === "string") out.set(r.id, r.family);
    }
    // A fetch that failed is not kept: the next page asks again. Kept, every later page drew no letters.
    if (out.size === 0) families = null;
    return out;
  });
  return families;
}

/** Dress one page host, and say which page got letters. A page with no trial data is left as the app drew it. */
async function dress(host: HTMLElement, drew: (page: number) => void): Promise<void> {
  const page = Number(host.dataset.hostPage);
  const svg = host.querySelector("svg");
  if (!Number.isFinite(page) || !svg) return;
  host.dataset.tjlDressed = "pending";
  const [raw, words, letters, familyMap] = await Promise.all([
    trialPage(page),
    loadWordShard(EDITION, page).catch(() => null),
    loadLetterShard(EDITION, page).catch(() => null),
    ruleFamilies(),
  ]);
  if (!isTajweedLetterShard(raw) || !words || !isWordShard(words)) {
    host.dataset.tjlDressed = "none";
    return;
  }
  const index = new WordIndex(words);
  const shapes = tajweedLetterShapes(raw, letters && isLetterShard(letters) ? letters : null, (ayah, word) => index.boxOf(ayah, word));
  const drawn = drawLetters(svg as unknown as SVGSVGElement, page, shapes, (rule) => familyMap.get(rule) ?? null);
  host.dataset.tjlDressed = String(drawn);
  if (drawn > 0) drew(page);
}

/**
 * The panel's status line: the pages that have letters drawn. Not the last page
 * looked at: the app keeps pages drawn that are not on screen, and naming one
 * of those read as if the page in front of the reader had no data.
 */
export function statusOf(drawn: readonly number[]): string {
  const pages = [...new Set(drawn)].sort((a, b) => a - b);
  return pages.length === 0 ? "open page 7, 89 or 355 with the tajweed colours on" : `letters drawn on page ${pages.join(", ")}`;
}

function saved(): Record<string, string> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as unknown;
    return typeof v === "object" && v !== null ? (v as Record<string, string>) : {};
  } catch {
    return {};
  }
}

/** Mount the pill and start watching for page hosts. Idempotent. */
export function mountTajweedLetters(): void {
  if (document.querySelector(".tjl-pill")) return;
  const style = document.createElement("style");
  style.id = "tajweed-letters-style";
  style.textContent = CSS;
  document.head.appendChild(style);

  const root = document.documentElement;
  const chosen = saved();
  // Folded to one line until opened: open, it covered a third of the page on a phone.
  // On a narrow screen it sits at the top: at the foot, the bars there hid its last buttons.
  const pill = document.createElement("details");
  pill.className = "tjl-pill";
  const summary = document.createElement("summary");
  summary.textContent = "tajweed on the letter";
  pill.appendChild(summary);
  for (const choice of CHOICES) {
    const row = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = choice.title;
    row.appendChild(title);
    const set = (value: string) => {
      root.setAttribute(choice.attr, value);
      chosen[choice.attr] = value;
      try {
        localStorage.setItem(KEY, JSON.stringify(chosen));
      } catch {
        /* a private window; the pill still works for the visit */
      }
      for (const b of row.querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.value === value ? "true" : "false");
    };
    choice.values.forEach((value, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.value = value;
      b.textContent = choice.words[i] ?? value;
      b.addEventListener("click", () => set(value));
      row.appendChild(b);
    });
    const was = chosen[choice.attr];
    set(was && (choice.values as readonly string[]).includes(was) ? was : choice.values[0]);
    pill.appendChild(row);
  }
  const status = document.createElement("span");
  const drawnPages: number[] = [];
  status.textContent = statusOf(drawnPages);
  pill.appendChild(status);
  document.body.appendChild(pill);

  const sweep = () => {
    for (const host of document.querySelectorAll<HTMLElement>("[data-host-page]:not([data-tjl-dressed])")) {
      void dress(host, (page) => {
        drawnPages.push(page);
        status.textContent = statusOf(drawnPages);
      });
    }
  };
  new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true });
  sweep();
}
