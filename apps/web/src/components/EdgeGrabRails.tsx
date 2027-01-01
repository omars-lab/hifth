import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject } from "react";
import { cornerOf, landedCorner, peelShape, type PeelSide, type Pt } from "../peel";
import type { TurnStyle } from "../turn-style";
import { EDGE_TAKE, type EdgeTake } from "../bookmark-hand";
import { useCardEdge } from "../card-edge";
import ribbonStyles from "./BookmarkRibbons.module.css";
import styles from "./EdgeGrabRails.module.css";

/**
 * What a grabbed edge does to the book. Three verbs, one per phase of a drag,
 * so the rails never hold any turn state of their own — they hand the drag to
 * the one surface that owns turning and let it draw. `step` is +1 forward /
 * −1 back; the caller fixes it per edge (see {@link EdgeGrabRails}).
 */
export interface EdgeTurnDriver {
  begin: (step: 1 | -1) => void;
  track: (dx: number) => void;
  /**
   * The grab came up; returns whether it committed. `held` says the rails are
   * drawing a peel and will carry the turn over themselves, then call `finish`.
   */
  release: (dx: number, velocityX: number, held?: boolean) => boolean;
  /** The peel has laid the leaf down: land on the new opening, no band. */
  finish: (step: 1 | -1) => void;
}

/**
 * The two pages a lifted leaf shows: the one beneath it (the same side of the
 * next opening) and the one on its back (the far side, once it lands). Image
 * addresses, so the peel is a picture of the pages and the live page drawing
 * is never moved.
 */
export interface PeelPages {
  under: string;
  back: string;
  /**
   * The words above and below the page on the leaf's back — its sura, juz and
   * page number — so the real-page style carries them over with the page
   * (page comment, 2026-12-28: the heading was missing mid-turn). The page's own
   * picture holds only its drawing; these sit outside it.
   */
  backHead?: { surah: string; juz: string; page: string } | undefined;
  /** The same words for the page uncovered beneath the leaf, in every style. */
  underHead?: { surah: string; juz: string; page: string } | undefined;
  /** The names of each page's bookmarks: its corner is folded down for them, and a ribbon hangs for each. */
  underMarks?: readonly string[] | undefined;
  backMarks?: readonly string[] | undefined;
}

/** A band of words above or below a page, as measured on the live leaf. */
interface Band extends Box {
  font: string;
  color: string;
  padLeft: string;
  padRight: string;
  justify: string;
}

/** One band of words on the turning leaf, standing where the live page has it. */
function PeelBand({
  band,
  testId,
  words,
}: {
  band: Band;
  testId: string;
  words: readonly (readonly [string, string])[];
}): JSX.Element {
  return (
    <div
      className={styles.band}
      data-testid={testId}
      aria-hidden="true"
      style={{
        left: band.x,
        top: band.y,
        width: band.w,
        height: band.h,
        font: band.font,
        color: band.color,
        paddingLeft: band.padLeft,
        paddingRight: band.padRight,
        justifyContent: band.justify,
      }}
    >
      {words.map(([which, text]) => (
        <span key={which} data-running-head={which}>
          {text}
        </span>
      ))}
    </div>
  );
}

/** A box in the book's own pixels. */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The corner in the hand, in the book's own pixels. */
interface Held {
  side: PeelSide;
  step: 1 | -1;
  corner: Pt;
  pointer: Pt;
  leafW: number;
  bookH: number;
  /**
   * Where each side's page drawing sits inside its leaf, measured as the grab
   * begins. A picture of a page is put exactly there, so when the drawing takes
   * over it lands on the same spot at the same size (owner, 2026-09-28: a turn
   * that ended in a jump in size).
   */
  drawings: Record<PeelSide, Box>;
  /** Where the paper's top sits in the book; `corner`, `pointer` and `bookH` are the paper's. */
  paperTop: number;
  /** Each leaf's paper outline — rounded on the fore-edge — for the pieces of paper drawn. */
  look: Partial<Record<PeelSide, PaperLook>>;
  /** Each side's heading and page-number bands, where a page's words sit outside its drawing. */
  bands: Partial<Record<PeelSide, { head: Band; folio: Band }>>;
  /** Each side's bookmark corner, copied as it stands (see `cornerCopy`). */
  corners: Partial<Record<PeelSide, Corner>>;
  /**
   * The pages this leaf shows, fixed as the grab begins. Read live, they would
   * change to the next opening's the moment the turn lands, and the laid-down
   * leaf would show pictures still loading — a blank page (owner, 2026-09-28).
   */
  pages: PeelPages;
  /** Carried over and waiting for the page to change underneath. */
  landed?: boolean;
}

/** How long the corner takes to finish its travel, or to fall back, after release. */
const CARRY_MS = 220;
const FALL_MS = 160;
/** How long a laid-down leaf waits for a turn that never brings a new opening. */
const LANDED_HOLD_MS = 1500;
/**
 * Longest it waits for a new opening's drawings to arrive. Until then the leaf's
 * picture of the page is better than the empty page under it (2026-12-02: a slow
 * download left the page blank once the leaf lifted at 1.5 s).
 */
const LANDED_DRAW_CAP_MS = 15_000;
/** A turn played for a key, the wheel or a button: the whole sweep, corner to spine and over. */
const PLAY_MS = 420;

/** The paper of a leaf as the page draws it: its outline, for a lifted piece of it. */
interface PaperLook {
  borderRadius: string;
  border: string;
}

/**
 * Whether the reader has magnified the book. The peel is drawn for leaves that
 * each fill half the book at their normal size; on a magnified book the pages
 * run past that, and a peel drawn there crossed as a small page over the big
 * ones (owner's report, 2026-11-07, "on zoom, page animation glitchy"). So a
 * magnified book turns without the peel, and keeps its zoom.
 */
function magnified(book: HTMLElement): boolean {
  for (const svg of book.querySelectorAll("[data-live] svg[aria-labelledby]")) {
    const host = svg.parentElement;
    if (!host || svg.getBoundingClientRect().width === 0) continue;
    const t = getComputedStyle(host).transform;
    if (t && t !== "none" && new DOMMatrix(t).a > 1.01) return true;
  }
  return false;
}

/**
 * Where the paper and each side's page drawing sit in the book. The paper
 * stands a little inside the book, top and foot, so the peel is drawn on it and
 * the corner in the hand is the paper's (owner, 2026-09-28: a corner that
 * poked out above the page). The drawings are in the paper's pixels. A leaf not
 * on screen yet falls back to the whole leaf.
 */
function measurePaper(book: HTMLElement): {
  top: number;
  h: number;
  drawings: Record<PeelSide, Box>;
  look: Partial<Record<PeelSide, PaperLook>>;
  bands: Partial<Record<PeelSide, { head: Band; folio: Band }>>;
  corners: Partial<Record<PeelSide, Corner>>;
} {
  const b = book.getBoundingClientRect();
  const half = b.width / 2;
  let top = 0;
  let h = b.height;
  const drawings: Record<PeelSide, Box> = {
    left: { x: 0, y: 0, w: half, h: b.height },
    right: { x: half, y: 0, w: half, h: b.height },
  };
  const look: Partial<Record<PeelSide, PaperLook>> = {};
  const bandEls: Partial<Record<PeelSide, { head: Element; folio: Element }>> = {};
  const found: { side: PeelSide; r: DOMRect }[] = [];
  for (const svg of book.querySelectorAll("[data-live] svg[aria-labelledby]")) {
    const r = svg.getBoundingClientRect();
    const paper = svg.parentElement;
    if (r.width === 0 || !paper) continue;
    const side: PeelSide = r.left + r.width / 2 - b.left < half ? "left" : "right";
    const p = paper.getBoundingClientRect();
    top = p.top - b.top;
    h = p.height;
    const cs = getComputedStyle(paper);
    // Read the four corners one by one: Firefox gives an empty string for the
    // combined border-radius, which left the grab strip with square corners.
    const corner = (v: string): string => v.split(" ")[0] || "0px";
    const borderRadius = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius]
      .map(corner)
      .join(" ");
    look[side] = { borderRadius, border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}` };
    // The heading stands just before the drawing and the page number just after
    // (PageStage's printRunningHeads); a page drawn without them has neither.
    const head = svg.previousElementSibling;
    const folio = svg.nextElementSibling;
    if (head?.querySelector("[data-running-head]") && folio?.querySelector("[data-running-head]")) {
      bandEls[side] = { head, folio };
    }
    found.push({ side, r });
  }
  for (const { side, r } of found) drawings[side] = { x: r.left - b.left, y: r.top - b.top - top, w: r.width, h: r.height };
  // Measured as the words stand at rest: size and colour in pixels, since the
  // live band sizes itself by its page's width, which a copy on the leaf has not.
  const bandOf = (el: Element): Band => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      x: r.left - b.left,
      y: r.top - b.top - top,
      w: r.width,
      h: r.height,
      font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} / ${cs.lineHeight} ${cs.fontFamily}`,
      color: cs.color,
      padLeft: cs.paddingLeft,
      padRight: cs.paddingRight,
      justify: cs.justifyContent,
    };
  };
  const bands: Partial<Record<PeelSide, { head: Band; folio: Band }>> = {};
  for (const side of ["left", "right"] as const) {
    const els = bandEls[side];
    if (els) bands[side] = { head: bandOf(els.head), folio: bandOf(els.folio) };
  }
  const corners: Partial<Record<PeelSide, Corner>> = {};
  for (const fold of book.querySelectorAll("[data-bookmark-fold]")) {
    const r = fold.getBoundingClientRect();
    if (r.width === 0) continue;
    corners[r.left + r.width / 2 - b.left < half ? "left" : "right"] = cornerCopy(fold, b.left, b.top + top);
  }
  return { top, h, drawings, look, bands, corners };
}

/** A page's bookmark corner, copied for the turn's pictures (see `cornerCopy`). */
interface Corner {
  node: HTMLElement;
  /** The leaf's free top corner, which the corner's styles read from its page. */
  freeSide: string;
}

/**
 * A copy of a page's bookmark layer, its corner and its ribbons, for the
 * pictures a turn lays over the book, whose top left stands at `x`, `y` on the
 * screen. Drawn without it, both top corners went missing for the length of
 * every turn and came back after it (owner, 2026-12-29: "both sides blink"),
 * and a marked page's ribbon showed only once the page had landed. It is the
 * live layer's own box, classes and sizes; how far the corner is folded and
 * which ribbons hang are set when it is laid on a page, from that page's
 * bookmarks. It keeps no label and nothing to press: it is paper and silk.
 */
function cornerCopy(fold: Element, x: number, y: number): Corner {
  const frame = fold.closest<HTMLElement>("[data-free-side]")!;
  const node = frame.cloneNode(true) as HTMLElement;
  for (const gone of node.querySelectorAll("[data-bookmark-pull], [data-bookmark-seam], [data-left-off-label]")) gone.remove();
  for (const el of node.querySelectorAll("*"))
    for (const name of ["data-bookmark-overlay", "data-bookmark-fold", "aria-label", "title"]) el.removeAttribute(name);
  node.inert = true;
  const r = frame.getBoundingClientRect();
  Object.assign(node.style, { inset: "auto", left: `${r.left - x}px`, top: `${r.top - y}px`, width: `${r.width}px`, height: `${r.height}px` });
  return { node, freeSide: frame.dataset.freeSide ?? "left" };
}

/** A bookmark layer's copy laid on one of the turn's pictures, holding its page's own bookmarks. */
function CornerCopy({ corner, marks = [], testId }: { corner: Corner | undefined; marks?: readonly string[] | undefined; testId: string }): JSX.Element | null {
  const host = useRef<HTMLDivElement>(null);
  const names = marks.join("\n");
  useLayoutEffect(() => {
    if (!corner || !host.current) return;
    const node = corner.node.cloneNode(true) as HTMLElement;
    node.querySelector("button")!.toggleAttribute("data-folded", marks.length > 0);
    node.querySelector("ul")!.replaceChildren(
      ...marks.map((name, i) => {
        const li = document.createElement("li");
        li.innerHTML = `<button class="${ribbonStyles.ribbon}" data-tone="${(i % 3) + 1}"><span class="${ribbonStyles.name}"></span></button>`;
        li.querySelector("span")!.textContent = name;
        return li;
      }),
    );
    host.current.replaceChildren(node);
  }, [corner, names]);
  return corner ? <div ref={host} className={styles.corner} data-testid={testId} data-free-side={corner.freeSide} aria-hidden="true" /> : null;
}

/** Every leaf of the book has its page drawn: a picture over it can go. */
function openingDrawn(book: HTMLElement): boolean {
  const leaves = [...book.querySelectorAll(":scope > [data-live]")];
  return (
    leaves.length > 0 &&
    leaves.every((leaf) =>
      [...leaf.querySelectorAll("svg[aria-labelledby]")].some(
        (s) => s.getBoundingClientRect().width > 0 && s.querySelector("path"),
      ),
    )
  );
}

/** The live drag, kept off React state so a move does not re-render the book. */
interface Grab {
  step: 1 | -1;
  startX: number;
  startY: number;
  lastX: number;
  lastT: number;
  begun: boolean;
  /** Pressed through a card lying over the edge: the card closes once it turns. */
  through: boolean;
}

/**
 * A grab must have travelled this far before it is a turn. Below it, a press on
 * the edge is a click that lands nowhere — no band flashes on and retreats, and
 * a reader who clicks the fore-edge by accident sees nothing happen.
 */
const GRAB_SLOP_PX = 4;

/**
 * A click on the edge that never became a turn reaches whatever button is
 * beneath it. The strip is widest at the foot, which is where a page's last
 * line ends, and a verse whose number sits at the end of that line could not
 * be pressed at all with the strip over it.
 */
function pressBeneath(rail: HTMLElement, x: number, y: number): void {
  const was = rail.style.pointerEvents;
  rail.style.pointerEvents = "none";
  const under = document.elementFromPoint(x, y);
  rail.style.pointerEvents = was;
  const button = under?.closest('button, a[href], [role="button"]');
  button?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: x, clientY: y }));
}

/**
 * The rail under a press on a card laid over the facing page, or null when the
 * press is the card's own: on one of its buttons or links, or on its scrollbar.
 * Read through the card, so the rail's pinched shape still decides what is edge.
 */
function railThrough(e: PointerEvent, rails: Element): HTMLElement | null {
  const target = e.target instanceof Element ? e.target : null;
  const card = target?.closest<HTMLElement>("[data-over-leaf]");
  if (!target || !card) return null;
  if (target.closest('button, a[href], input, select, textarea, summary, [role="button"], [role="radio"], [role="tab"]')) {
    return null;
  }
  for (let el: HTMLElement | null = target as HTMLElement; el && card.contains(el); el = el.parentElement) {
    const box = el.getBoundingClientRect();
    if (el.scrollHeight > el.clientHeight && e.clientX > box.left + el.clientLeft + el.clientWidth) return null;
    if (el.scrollHeight > el.clientHeight && e.clientX < box.left + el.clientLeft) return null;
  }
  const rail = document
    .elementsFromPoint(e.clientX, e.clientY)
    .find((el) => el.parentElement === rails && el.getAttribute("data-testid")?.startsWith("edge-grab-"));
  return rail instanceof HTMLElement ? rail : null;
}

/**
 * The outer edges of an open mus'haf, made grabbable.
 *
 * ## Why the edges, and why here
 *
 * A physical reader turns a page by its fore-edge. This is that: hovering the
 * outer edge of either leaf shows a hand, and a drag that begins there sweeps
 * the leaf across — while a drag that begins anywhere else does not turn the
 * page at all (on the desktop spread the stage's own swipe-to-turn is off, so
 * the middle of the page is free to pan and select). The reading direction is
 * the print's: the earlier pages are on the right, so the **left** edge pulls
 * *forward* into the book and the **right** edge pulls *back* toward the start.
 *
 * The rails sit on the book rather than inside a leaf because one of the two
 * edges belongs to the *facing* leaf — a page the turning stage does not own
 * and gets no pointer from. So the grab is caught here and handed to the stage
 * through {@link EdgeTurnDriver}. The stage rules whether a drag turned the
 * page; the rails draw the corner in the hand (#189) — it lifts with the
 * pointer, the next opening shows beneath, and on release it goes over or falls
 * back. The drawing is pictures of the pages and plain paper, so the live page
 * never moves (see {@link PeelOverlay}).
 *
 * ## The shape
 *
 * Wider at the corners than down the middle — a physical page is easiest to
 * lift by a corner, and a thin strip that swallowed the whole outer margin
 * would eat the fore-edge a reader wants to select against. The clip-path bows
 * the grab region inward at top and bottom and pinches it to a sliver at the
 * midline, so the middle of the fore-edge stays the page's.
 */
export function EdgeGrabRails({
  driver,
  aside = false,
  peel,
  turnStyle,
  opening,
  playRef,
  onGrabThrough,
}: {
  driver?: EdgeTurnDriver;
  /**
   * Stand aside and let the pointer through to the page: the harakat, word and
   * mistake tools point at single words and signs, and the first word of every
   * line sits under the strip's corners. The arrows and keys still turn the page meanwhile.
   */
  aside?: boolean;
  /**
   * The pages each edge would show as its corner lifts, or null where there is
   * no page to show (the ends of the book, a page not in the edition). A side
   * with none — or a reader who asked for less motion — turns on release the
   * old way, with the ordinary animated turn.
   */
  peel?: { left: PeelPages | null; right: PeelPages | null } | undefined;
  /** The reader's turn style: how deep the lifted leaf's shadow falls. */
  turnStyle?: TurnStyle | undefined;
  /** Changes when the opening does; a laid-down leaf clears when it changes. */
  opening?: number;
  /**
   * Filled with a function that turns the leaf by itself — the arrow keys, the
   * wheel and the slider's buttons, on an open book. It plays the same peel a
   * hand makes and lands the same way, so both pages of the new opening arrive
   * together (owner, 2026-09-28: an arrow turn that swapped one page, showed a
   * mismatched pair, then swapped the other). False when it cannot — no page to
   * show, less motion asked for — and the caller turns the old way.
   */
  playRef?: MutableRefObject<((step: 1 | -1) => boolean) | null>;
  /**
   * Close the cards lying over the facing page. Called when the reader has
   * asked to grab the edge through a card (card-edge.ts, `turns`) and a drag
   * that began on the card over the edge becomes a turn.
   */
  onGrabThrough?: () => void;
}): JSX.Element | null {
  // Which side, if any, is being held right now — only to swap the cursor to a
  // closed hand. The drag's numbers live in the ref beside it.
  const [held, setHeld] = useState<"left" | "right" | null>(null);
  const grab = useRef<Grab | null>(null);
  // The corner as drawn. React state because it *is* the drawing; only the
  // rails and their overlay re-render as it moves, never the book.
  const [lifted, setLifted] = useState<Held | null>(null);
  const liftedRef = useRef<Held | null>(null);
  /** The new opening has turned and the leaf is waiting for its drawings. */
  const awaitingDraw = useRef(false);
  const anim = useRef(0);
  const bookEl = useRef<HTMLElement | null>(null);
  const put = (h: Held | null): void => {
    liftedRef.current = h;
    setLifted(h);
  };

  // The new opening has turned: the laid-down leaf stays until both of its pages
  // are drawn, then goes, so no frame shows an empty leaf between the picture
  // and the drawing (owner, 2026-09-28: a blank page after the turn). Two drawn
  // frames in a row, so the drawing has been painted before the picture lifts.
  // A timer backs it up so a turn that never lands cannot leave it up.
  useEffect(() => {
    if (!liftedRef.current?.landed) return;
    let seen = 0;
    let raf = 0;
    awaitingDraw.current = true;
    const check = (): void => {
      // A new corner taken up meanwhile is the reader's, not this watch's.
      if (!liftedRef.current?.landed) {
        awaitingDraw.current = false;
        return;
      }
      const book = bookEl.current;
      seen = book && openingDrawn(book) ? seen + 1 : 0;
      if (seen >= 2) {
        awaitingDraw.current = false;
        put(null);
      } else raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    const cap = window.setTimeout(() => {
      cancelAnimationFrame(raf);
      awaitingDraw.current = false;
      if (!liftedRef.current?.landed) return;
      console.warn(`[hifth] ev=peel_draw_timeout ms=${LANDED_DRAW_CAP_MS} msg="the new pages never drew; lifting the laid-down leaf"`);
      put(null);
    }, LANDED_DRAW_CAP_MS);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(cap);
      awaitingDraw.current = false;
    };
  }, [opening]);
  // Fetch and decode the pages either edge would show before a hand arrives,
  // so a lifted corner never uncovers a page still loading.
  const urls = peel ? [peel.left, peel.right].flatMap((p) => (p ? [p.under, p.back] : [])) : [];
  useEffect(() => {
    for (const u of urls) {
      const img = new Image();
      img.src = u;
      img.decode?.().catch(() => undefined);
    }
    // Keyed on the addresses, not the array, which is new every render.
  }, [urls.join(" ")]);
  useEffect(() => {
    if (!lifted?.landed) return;
    // Only for a turn that brought no new opening: when one did, the watch above
    // lifts the leaf once its pages are drawn, however long that takes.
    const t = window.setTimeout(() => {
      if (!awaitingDraw.current) put(null);
    }, LANDED_HOLD_MS);
    return () => window.clearTimeout(t);
  }, [lifted?.landed]);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const railsEl = useRef<HTMLDivElement | null>(null);
  const edge = useCardEdge();
  // Where the paper stands in the book, so each strip runs the paper's height
  // with its rounded corners, not the book's (owner, 2026-11-07: the shading
  // began below the head of the book and ran on under the pages). Measured
  // again whenever the book or a leaf changes size.
  const [paperBox, setPaperBox] = useState<StripBox | null>(null);
  useEffect(() => {
    const book = railsEl.current?.parentElement;
    if (!book) return;
    const measure = (): void => {
      const p = measurePaper(book);
      const bookH = book.getBoundingClientRect().height;
      setPaperBox((was) =>
        was && was.top === p.top && was.h === p.h && was.bookH === bookH && JSON.stringify(was.look) === JSON.stringify(p.look)
          ? was
          : { top: p.top, h: p.h, bookH, look: p.look },
      );
    };
    // The page drawings arrive a moment after the book, one side at a time,
    // and on a slow connection that moment can be long. A leaf is also told
    // which side it is on a moment after it is drawn, and until then it has
    // the other side's corners. So measure again each time something is added
    // to the book or a leaf changes side, at most once a frame. (This used to
    // look each frame until both sides were found, for two seconds at most:
    // a late page kept a square strip, and a strip measured before its leaf
    // knew its side kept the wrong corners, both until the next turn.)
    measure();
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    });
    mo.observe(book, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-leaf", "data-live"] });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(book);
    for (const leaf of book.querySelectorAll("[data-leaf]")) ro?.observe(leaf);
    return () => {
      ro?.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [opening, driver]);

  /** Take hold of an edge: the drag is this rail's from here to the release. */
  const takeHold = (
    rail: HTMLElement,
    e: { pointerId: number; clientX: number; clientY: number; timeStamp: number },
    through: boolean,
  ): void => {
    const side = rail.dataset.side === "left" ? "left" : "right";
    rail.setPointerCapture(e.pointerId);
    grab.current = {
      // The left edge pulls forward into the book, the right edge back.
      step: side === "left" ? 1 : -1,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastT: e.timeStamp,
      begun: false,
      through,
    };
    setHeld(side);
  };

  // Grab the edge through a card lying over it, when the reader asked for that:
  // the press is caught before the card sees it and handed to the rail beneath,
  // and a hand shows over that strip of the card so the edge reads as one.
  const through = edge === "turns" && !!driver && !aside;
  useEffect(() => {
    const rails = railsEl.current?.parentElement;
    if (!through || !rails) return;
    let hinted: HTMLElement | null = null;
    const hint = (card: HTMLElement | null): void => {
      if (hinted === card) return;
      if (hinted) hinted.style.cursor = "";
      hinted = card;
      if (card) card.style.cursor = "grab";
    };
    const down = (e: PointerEvent): void => {
      if (e.button !== 0 || grab.current) return;
      const rail = railThrough(e, rails);
      if (!rail) return;
      e.preventDefault();
      e.stopPropagation();
      hint(null);
      takeHold(rail, e, true);
    };
    const move = (e: PointerEvent): void => {
      if (e.buttons !== 0 || grab.current) return;
      hint(railThrough(e, rails) && e.target instanceof Element ? e.target.closest<HTMLElement>("[data-over-leaf]") : null);
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointermove", move, true);
    return () => {
      hint(null);
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointermove", move, true);
    };
  }, [through]);

  // A press on a bookmark corner that is carried across is a page turn by the
  // corner: the corner hands it here (bookmark-hand.ts, EDGE_TAKE), and the
  // strip on that side takes the pointer as if the press had begun on it.
  useEffect(() => {
    const book = railsEl.current?.parentElement;
    if (!book || !driver || aside) return;
    const take = (e: Event): void => {
      if (grab.current || !(e instanceof CustomEvent) || !(e.target instanceof Node) || !book.contains(e.target)) return;
      const d = e.detail as EdgeTake;
      const near = [...book.children]
        .filter((el): el is HTMLElement => el instanceof HTMLElement && !!el.dataset.testid?.startsWith("edge-grab-"))
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { el, far: Math.abs(r.left + r.width / 2 - d.clientX) };
        })
        .sort((a, b) => a.far - b.far)[0];
      if (!near) return;
      e.preventDefault();
      takeHold(near.el, d, false);
    };
    book.addEventListener(EDGE_TAKE, take);
    return () => book.removeEventListener(EDGE_TAKE, take);
  }, [driver, aside]);

  const reduced = (): boolean =>
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Turn the leaf with no hand on it: lift the foot corner of the edge that
  // turns this way and carry it over the spine in one sweep along the foot,
  // then land exactly as a released grab does. Along the foot and not in an
  // arc: any rise or dip tilts the leaf, and a tilted leaf stands above or
  // below the paper — what the owner asked the hand's corner never to do.
  const play = (step: 1 | -1): boolean => {
    const side: PeelSide = step > 0 ? "left" : "right";
    const pages = peel?.[side];
    const el = railsEl.current?.parentElement;
    if (!driver || !pages || !el || reduced() || grab.current) return false;
    const now = liftedRef.current;
    // Already on its way over: the press is spent on that turn, not a second.
    if (now && !now.landed) return true;
    // No leaf is lifted off a magnified book: the new opening lands at once, at
    // the reader's size. Handed back to the page's own fade, page 9 came in on page 8's side of the
    // book, beside page 7, and only then moved across to its own.
    if (magnified(el)) {
      driver.finish(step);
      return true;
    }
    const book = el.getBoundingClientRect();
    if (book.width === 0) return false;
    cancelAnimationFrame(anim.current);
    bookEl.current = el;
    const leafW = book.width / 2;
    const paper = measurePaper(el);
    const corner = cornerOf(side, leafW, paper.h, paper.h);
    const to = landedCorner(corner, leafW);
    put({ side, step, corner, pointer: corner, leafW, bookH: paper.h, drawings: paper.drawings, paperTop: paper.top, look: paper.look, bands: paper.bands, corners: paper.corners, pages });
    const t0 = performance.now();
    const frame = (t: number): void => {
      const cur = liftedRef.current;
      if (!cur) return;
      const k = Math.min(1, (t - t0) / PLAY_MS);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; // ease in and out
      put({
        ...cur,
        pointer: { x: corner.x + (to.x - corner.x) * e, y: corner.y + (to.y - corner.y) * e },
      });
      if (k < 1) anim.current = requestAnimationFrame(frame);
      else {
        put({ ...cur, landed: true });
        driver.finish(step);
      }
    };
    anim.current = requestAnimationFrame(frame);
    return true;
  };
  if (playRef) playRef.current = play;
  useEffect(() => () => {
    if (playRef) playRef.current = null;
  }, [playRef]);

  if (!driver) return null;

  /** Move the corner to `to` over `ms`, then `done`. */
  const travel = (to: Pt, ms: number, done: () => void): void => {
    const from = liftedRef.current;
    if (!from) return done();
    const p0 = from.pointer;
    const t0 = performance.now();
    cancelAnimationFrame(anim.current);
    const frame = (now: number): void => {
      const cur = liftedRef.current;
      if (!cur) return;
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - (1 - k) ** 3; // ease out: the page settles as a page does
      put({ ...cur, pointer: { x: p0.x + (to.x - p0.x) * e, y: p0.y + (to.y - p0.y) * e } });
      if (k < 1) anim.current = requestAnimationFrame(frame);
      else done();
    };
    anim.current = requestAnimationFrame(frame);
  };

  const rail = (side: "left" | "right"): JSX.Element => (
    <div
      key={side}
      className={styles.rail}
      data-side={side}
      data-testid={`edge-grab-${side}`}
      data-grabbing={held === side ? "true" : undefined}
      data-aside={aside ? "true" : undefined}
      aria-hidden="true"
      style={railStyle(side, paperBox)}
      onPointerDown={(e) => {
        // Left button only, and take the pointer so the whole drag arrives here
        // even when it leaves the strip — a page turn crosses the book.
        if (e.button !== 0) return;
        takeHold(e.currentTarget, e, false);
      }}
      onPointerMove={(e) => {
        const g = grab.current;
        if (!g) return;
        const dx = e.clientX - g.startX;
        // Hold the band back until the grab has actually moved: a still press is
        // not a turn, and beginning one would flash a fold on and take it back.
        if (!g.begun && Math.abs(dx) < GRAB_SLOP_PX) return;
        if (!g.begun) {
          // A turn that began on a card over the edge puts the card away first.
          if (g.through) onGrabThrough?.();
          driver.begin(g.step);
          g.begun = true;
          // Lift the corner nearest the press, if this edge has pages to show.
          const el = e.currentTarget.parentElement;
          const book = el?.getBoundingClientRect();
          const pages = peel?.[side];
          if (el && pages && book && book.width > 0 && !reduced() && !magnified(el)) {
            cancelAnimationFrame(anim.current);
            bookEl.current = el;
            const leafW = book.width / 2;
            const paper = measurePaper(el);
            const corner = cornerOf(side, leafW, paper.h, g.startY - book.top - paper.top);
            put({
              side,
              step: g.step,
              corner,
              pointer: corner,
              leafW,
              bookH: paper.h,
              drawings: paper.drawings,
              paperTop: paper.top,
              look: paper.look,
              bands: paper.bands,
              corners: paper.corners,
              pages,
            });
          }
        }
        const h = liftedRef.current;
        if (h && !h.landed) {
          // The corner goes where the hand goes, from where it started.
          put({ ...h, pointer: { x: h.corner.x + dx, y: h.corner.y + (e.clientY - g.startY) } });
        }
        driver.track(dx);
        g.lastX = e.clientX;
        g.lastT = e.timeStamp;
      }}
      onPointerUp={(e) => {
        const g = grab.current;
        grab.current = null;
        setHeld(null);
        if (!g) return;
        e.currentTarget.releasePointerCapture(e.pointerId);
        if (!g.begun) {
          // A still press on a card over the edge was the card's to ignore.
          if (g.through) return;
          // A click on the edge, not a turn: hand it to a mark beneath it.
          pressBeneath(e.currentTarget, e.clientX, e.clientY);
          return;
        }
        const dx = e.clientX - g.startX;
        // Signed pixels-per-millisecond over the last move, for the flick rule.
        // Zero when the finger paused before lifting, which is the same as a
        // slow release — only the distance decides then.
        const dt = e.timeStamp - g.lastT;
        const velocityX = dt > 0 ? (e.clientX - g.lastX) / dt : 0;
        const h = liftedRef.current;
        const committed = driver.release(dx, velocityX, !!h);
        if (!h) return;
        if (committed) {
          // Carry the corner over the spine, lay the leaf down, then land.
          travel(landedCorner(h.corner, h.leafW), CARRY_MS, () => {
            const cur = liftedRef.current;
            if (cur) put({ ...cur, landed: true });
            driver.finish(h.step);
          });
        } else {
          travel(h.corner, FALL_MS, () => put(null));
        }
      }}
      onPointerCancel={() => {
        const g = grab.current;
        grab.current = null;
        setHeld(null);
        // A cancelled grab (a second pointer, the OS taking over) releases at
        // rest so the band retreats rather than committing on a stroke the
        // reader did not finish.
        if (g?.begun) driver.release(0, 0);
        if (liftedRef.current) travel(liftedRef.current.corner, FALL_MS, () => put(null));
      }}
    />
  );

  const shape = lifted
    ? peelShape(lifted.side, lifted.leafW, lifted.bookH, lifted.corner, lifted.pointer)
    : null;

  return (
    <>
      <div ref={railsEl} hidden />
      {rail("left")}
      {rail("right")}
      {lifted && shape && (
        <PeelOverlay held={lifted} pages={lifted.pages} shape={shape} turnStyle={turnStyle ?? "seam"} />
      )}
    </>
  );
}

/** Where a strip's paper stands in the book, and how tall the book is. */
interface StripBox {
  top: number;
  h: number;
  bookH: number;
  look: Partial<Record<PeelSide, PaperLook>>;
}

/**
 * A strip stands on its own leaf's paper: from the paper's head to its foot,
 * rounded on its outer corners as the paper is. Before the paper is measured it
 * falls back to the whole book.
 *
 * It never reaches past the book. Zoomed in, the paper stands taller than the
 * book, and a strip running the paper's height reached up over the toolbar and
 * took the press meant for Zoom out (2026-11-13). Where the paper runs on past
 * the book, that end of the strip is square, since the paper's corner is not there.
 */
function railStyle(side: "left" | "right", box: StripBox | null): CSSProperties | undefined {
  if (!box) return undefined;
  const r = (box.look[side]?.borderRadius ?? "0px").split(" ");
  // The paper's radius on its free side: top-right and bottom-right of a
  // right-hand leaf, top-left and bottom-left of a left-hand one.
  const radius = side === "left" ? (r[0] ?? "0px") : (r[1] ?? r[0] ?? "0px");
  const top = Math.max(0, box.top);
  const foot = box.bookH > 0 ? Math.min(box.bookH, box.top + box.h) : box.top + box.h;
  const head = top > box.top ? "0" : radius;
  const tail = foot < box.top + box.h ? "0" : radius;
  return {
    top,
    height: Math.max(0, foot - top),
    bottom: "auto",
    borderRadius: side === "left" ? `${head} 0 0 ${tail}` : `0 ${head} ${tail} 0`,
  };
}

/** A leaf's corner rounding seen from the facing leaf: left and right swapped. */
function mirrorRadius(r: string | undefined): string | undefined {
  if (!r) return undefined;
  const [tl = "0", tr = tl, br = tl, bl = tr] = r.split(" ");
  return `${tr} ${tl} ${bl} ${br}`;
}

const poly = (pts: Pt[]): string =>
  `polygon(${pts.map((p) => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(", ")})`;

/** Grey lines where words will be — the skeleton curl's face, never a glyph. */
const SKELETON_LINES = 15;

const gradient = (g: { angleDeg: number; foldAt: number }, color: string, reach: number): string =>
  `linear-gradient(${g.angleDeg.toFixed(2)}deg, ${color} ${g.foldAt.toFixed(1)}px, transparent ${(g.foldAt + reach).toFixed(1)}px)`;

/**
 * The lifted corner, drawn over the book. Nothing in it moves a drawn letter,
 * which is the rule every turn style keeps (turn-style decision, 2026-09-26):
 *
 *   beneath   the next page, standing still where it will lie, cut to the
 *             lifted area — it is uncovered, not moved;
 *   flap      the underside of the leaf in the hand, carried to the pointer by
 *             one transform. Plain paper under the flat seam, grey lines where
 *             words will be under the skeleton curl, and absent under the
 *             shadow lift, where only a shadow comes up off the fold;
 *   back      the real page on the leaf's back — shown only once the leaf
 *             lies flat where it lands, so it never rides a moving surface.
 */
function PeelOverlay({
  held,
  pages,
  shape,
  turnStyle,
}: {
  held: Held;
  pages: PeelPages;
  shape: NonNullable<ReturnType<typeof peelShape>>;
  turnStyle: TurnStyle;
}): JSX.Element {
  const { leafW, bookH, side, drawings, paperTop, look, bands, corners, landed = false } = held;
  const landsSide: PeelSide = side === "left" ? "right" : "left";
  // A piece of paper: the leaf's box, with that leaf's frame and rounded
  // fore-edge. A leaf not on screen borrows the other's frame, mirrored.
  const leafAt = (s: PeelSide): CSSProperties => {
    const own = look[s];
    const other = look[s === "left" ? "right" : "left"];
    const radius = own?.borderRadius ?? mirrorRadius(other?.borderRadius);
    return {
      left: s === "left" ? 0 : leafW,
      top: 0,
      width: leafW,
      height: bookH,
      boxSizing: "border-box",
      borderRadius: radius,
      border: own?.border ?? other?.border,
    };
  };
  // A page picture stands exactly on the drawing it stands in for.
  const drawingOf = (s: PeelSide): CSSProperties => {
    const d = drawings[s];
    return { left: d.x, top: d.y, width: d.w, height: d.h };
  };
  const flap = turnStyle !== "lift" && !landed;
  return (
    <div
      className={styles.peel}
      style={{ top: paperTop, height: bookH, bottom: "auto" }}
      data-testid="edge-peel"
      data-side={side}
      data-style={turnStyle}
      data-landed={landed ? "true" : undefined}
      data-lift={Math.round(shape.lift)}
      aria-hidden="true"
    >
      <div className={styles.beneath} style={{ clipPath: poly(shape.revealed) }}>
        {/* The next leaf's paper, so its margins are that page's and not the
            one being lifted showing through. */}
        <div className={styles.face} style={leafAt(side)} />
        <img
          className={styles.page}
          data-testid="edge-peel-under"
          src={pages.under}
          alt=""
          draggable={false}
          style={drawingOf(side)}
        />
        {pages.underHead && bands[side] && (
          // Its heading and page number, where it will show them once the leaf is over.
          <>
            <PeelBand
              band={bands[side]!.head}
              testId="edge-peel-under-head"
              words={[
                ["surah", pages.underHead.surah],
                ["juz", pages.underHead.juz],
              ]}
            />
            <PeelBand band={bands[side]!.folio} testId="edge-peel-under-folio" words={[["page", pages.underHead.page]]} />
          </>
        )}
        <CornerCopy corner={corners[side]} marks={pages.underMarks} testId="edge-peel-under-corner" />
        {!landed && (
          <div
            className={styles.cast}
            style={{ background: gradient(shape.cast, "var(--peel-cast)", turnStyle === "lift" ? 90 : 36) }}
          />
        )}
      </div>
      {flap && (
        <div className={styles.flapShadow}>
          <div
            className={styles.flap}
            data-testid="edge-peel-flap"
            style={{
              clipPath: poly(shape.backClip),
              transform: `matrix(${shape.matrix.map((v) => v.toFixed(5)).join(", ")})`,
            }}
          >
            <div className={styles.face} style={leafAt(landsSide)}>
              {turnStyle === "curl" && (
                <div className={styles.skeleton} data-skeleton="">
                  {Array.from({ length: SKELETON_LINES }, (_, k) => (
                    <i key={k} />
                  ))}
                </div>
              )}
            </div>
            {turnStyle === "page" && (
              // The page on the leaf's back, laid where it will land: the flap's
              // own fold carries it over with the paper, as a printed leaf does.
              <img
                className={styles.page}
                data-testid="edge-peel-flap-page"
                src={pages.back}
                alt=""
                draggable={false}
                style={drawingOf(landsSide)}
              />
            )}
            {turnStyle === "page" && pages.backHead && bands[landsSide] && (
              // Its heading and page number, where the landed page will show them.
              <>
                <PeelBand
                  band={bands[landsSide]!.head}
                  testId="edge-peel-flap-head"
                  words={[
                    ["surah", pages.backHead.surah],
                    ["juz", pages.backHead.juz],
                  ]}
                />
                <PeelBand band={bands[landsSide]!.folio} testId="edge-peel-flap-folio" words={[["page", pages.backHead.page]]} />
              </>
            )}
            <CornerCopy corner={corners[landsSide]} marks={pages.backMarks} testId="edge-peel-flap-corner" />
            <div
              className={styles.sheen}
              style={{ background: gradient(shape.shade, "var(--peel-fold)", 120) }}
            />
          </div>
        </div>
      )}
      {/* In the page from the first frame, hidden until the leaf lies flat, so
          it is loaded and decoded by then rather than blank for a frame. */}
      <img
        className={styles.page}
        data-testid="edge-peel-back"
        src={pages.back}
        alt=""
        draggable={false}
        style={{ ...drawingOf(landsSide), visibility: landed ? "visible" : "hidden" }}
      />
      {landed && <CornerCopy corner={corners[landsSide]} marks={pages.backMarks} testId="edge-peel-back-corner" />}
    </div>
  );
}
