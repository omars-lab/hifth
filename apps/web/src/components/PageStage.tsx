import { pinchFactor } from "../pinch-wheel";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { createUseGesture, dragAction, pinchAction } from "@use-gesture/react";
import {
  bboxToScreen,
  clampView,
  clampViewWithSlack,
  outsideClamp,
  juzOf,
  clampZoom,
  easeInOutCubic,
  foldBetween,
  formatAyahKey,
  formatWordKey,
  frameBboxToView,
  hopZoomFor,
  hopZoomOnLargeType,
  nearFitRoom,
  nearFitShare,
  shortNoteGive,
  nearFitZoom,
  isMarkShard,
  isMistake,
  isShortScreen,
  isViewportIntent,
  isWordShard,
  leafSideOf,
  lerpView,
  fingersOnGlass,
  marqueeRect,
  nearestSignOnPage,
  nextIntent,
  nextWasl,
  notesOnPage,
  LONG_PRESS_MS,
  TAP_SLOP_PX,
  nextWheelTurn,
  retainPages,
  MOUNTED_PAGE_CAP,
  parseAyahKey,
  rectsOf,
  verseNumberSpot,
  squiggle,
  turnCommit,
  viewFitsAcross,
  Highlighter,
  WordIndex,
  DEFAULT_HOP_ZOOM,
  WHEEL_TURN_REST,
  type ConfusionMark,
  type EditionId,
  type WaslMark,
  type JumpArrow,
  type Fold,
  type MarkShard,
  type Note,
  type ReachedSign,
  type PointerIntent,
  type PressKind,
  type Resolver,
  type SkinId,
  type StageFit,
  type FrameContext,
  type Rect,
  type TajweedLookup,
  type View,
  type WheelTurnState,
} from "@hifth/core";
import { loadMarkShard, loadPageSvg, loadWordShard, pageUrl } from "../assets";
import { useT, type Strings } from "../i18n";
import { giveNoteRoom, noteRoom, useLongVerse } from "../long-verse";
import { useOpeningText, type OpeningText } from "../opening-text";
import { evenSides, roomZoom, sideCoverOf, type CardSpan } from "./short-band";
import { useCardRoom } from "../card-room";
import type { TurnStyle } from "../turn-style";
import type { RunMark } from "../run-mark";
import { bookShift, growFromX, savedZoomAcross, useZoomAcross } from "../zoom-across";
import { zoomAnchorY, type VerseSpan } from "../zoom-anchor";
import { savedTurnLanding, turnLandsAt } from "../turn-landing";
import { hideDrawingFromReaders } from "../page-drawing-a11y";
import styles from "./PageStage.module.css";
import { printedNumbersOf } from "./verse-numbers";

/** Where a verse's number is on screen, and the whole verse on its page. */
export interface VerseSpot {
  around: DOMRect;
  clear?: DOMRect | undefined;
}

interface PageStageProps {
  resolver: Resolver;
  /** The page currently shown. */
  page: number;
  /**
   * How many pages the print has, so a leaf can say which of its edges is free.
   *
   * It has to be passed rather than assumed: `leafSideOf` needs the page count
   * to refuse a page the edition does not have, and the stage is edition-blind
   * by design — it is handed a resolver and a number, and 604 is a fact about
   * hafs-kfqc, not about stages.
   */
  total: number;
  /**
   * Pages to keep mounted, **most wanted first** — the current page, then the
   * selection's hop targets in rail order, which is hifz order.
   *
   * A request, not an instruction: past `pageBudget` the tail is dropped
   * (`retainPages`). The order matters because of what gets dropped — with the
   * whole print vendored a densely connected ayah's fan-out is longer than any
   * phone should hold, and the pages worth keeping are the ones the reader is
   * likeliest to tap.
   */
  mountedPages: readonly number[];
  /**
   * How many pages this stage may hold at once. Defaults to the whole DOM
   * budget; a leaf of an open spread is given its share of it (`spreadBudget`),
   * because two stages each holding the full cap is a book holding twice what a
   * phone does. `docs/performance.md` ③ ④.
   */
  pageBudget?: number;
  /** Human label for the a11y region, e.g. "Page 7". */
  label: string;
  /** The currently selected ayah key (controlled by L3), or null. */
  selectedKey: string | null;
  /**
   * The surah whose introduction is open, or null. Its name is what that note
   * is about, so a note over the foot of the stage moves the name into sight
   * above it, as it does the selected verse for a verse's note.
   */
  introSurah?: number | null;
  /**
   * The verse a "Play to" run is reciting, while it lasts (docs/PLAN.md, item
   * 57), and how to show it: the verse's light moves to it, or a ring goes
   * round it while the chosen verse stays lit. The chosen verse never moves.
   */
  heardKey?: string | null;
  runMark?: RunMark;
  /** The origin ayah to mark with the breadcrumb group (persists across hops). */
  breadcrumbKey: string | null;
  /**
   * The highlighted passage's ayah keys (controlled by L3), or null. A drag
   * paints the passage as it releases and then reports it up; a range link
   * reports it first, and this is how the ink reaches the page in that order —
   * the same state, the same look, whichever road brought it (spec §7).
   */
  rangeKeys?: readonly string[] | null;
  /**
   * Fired when the user taps an ayah polygon, with how: a quick tap, a still
   * hold, or the keyboard (docs/design/verse-tap-and-hold.md).
   */
  onSelect: (key: string, how: PressKind) => void;
  /**
   * Fired when a marquee drag releases over ayahs (spec §3 `onRangeSelect`).
   * `keys` is the contiguous run the highlighter resolved, in reading order;
   * `fromKey`/`toKey` are its endpoints — the range link form (spec §7).
   */
  onSelectRange?: (fromKey: string, toKey: string, keys: readonly string[]) => void;
  /**
   * Fired when a word run inside the selected ayah releases (word-C): the
   * `…/2:48#w3-7` key, and the ayah it refines.
   *
   * Separate from `onSelectRange` because it answers a different question with a
   * different vocabulary — a range of *ayahs* the reader swept across, against a
   * run of *words* inside the one they already chose — and separate from
   * `onSelect` because the ayah has not changed: dropping to words is a descent
   * into the current selection, not a new one, and routing it through `onSelect`
   * would put a `#w` key into `selectedKey`, which the highlighter resolves as an
   * ayah and would clear.
   *
   * Fired on every settled run, from the finger and from the keyboard alike: a
   * drag says it once on release, an arrow key says it on each step, because each
   * step is a finished statement about a different set of words. App answers it
   * out loud with the *outcome* — how many places the run is about — never with
   * the words themselves.
   */
  onSelectWords?: (wordKey: string, ayahKey: string) => void;
  /**
   * The words marked inside the selected verse, as App keeps them. The stage
   * itself is built afresh when the book goes from one page to two (an iPad
   * turned, a window widened), so it cannot be what remembers them: each page
   * that mounts holding this verse marks them again, as it does the breadcrumb.
   * Drawn only while `key` is the selected verse, so a new selection ends them
   * with no word from the stage.
   */
  markedWords?: MarkedWords | null;
  /** The reader let go of the words but kept the verse (Escape). */
  onClearWords?: () => void;
  /** Human label for an ayah key (surah name), for per-polygon aria-label. */
  labelFor: (key: string) => string;
  /** Fired with the selected ayah's on-screen bbox so the rail can position. */
  onSelectionRect?: (rect: { x: number; y: number; width: number; height: number } | null) => void;
  /**
   * Fired when a gesture over the stage asks for a page turn: `1` for the next
   * page, `-1` for the previous (`page-turning.md` §4, §7 ③).
   *
   * The stage decides *whether a gesture meant a turn* — that is a fact about
   * the gesture, and the stage is the only thing holding the surface it happened
   * on — and App decides *what turning means*, because "the next page" is a fact
   * about the inventory, which the stage does not have. Same seam the arrow keys
   * already use: all three end in `stepPage`, so a wheel turn, a dragged turn and
   * a keyed turn cannot drift apart.
   *
   * It was `onWheelTurn` until the drag gesture landed and asked the identical
   * question. The old name described the one caller rather than the seam, and a
   * second caller is exactly the moment that difference starts to cost.
   */
  onTurn?: (step: 1 | -1) => void;
  /**
   * What a two-finger pinch left the paper at, once the fingers lift — or a
   * note's arrival, when it drew the page a little smaller to show its verse
   * whole. The
   * stepper's own presses come back through the handle's `setZoom`; a pinch
   * starts here, on the glass, so without this the readout kept describing
   * the level before it and the facing leaf stayed behind.
   */
  onPinchZoom?: (z: number) => void;
  /**
   * A drag moved the magnified page up or down; `y` is where it now sits. On an
   * open book the facing page follows, so the two stay level as one sheet
   * (owner's page comment of 2026-11-07).
   */
  onPan?: (y: number) => void;
  /**
   * A trackpad pinch, as the factor to magnify by. The page does not grow
   * itself: App grows both pages of an open book together through the same
   * path the zoom buttons take, so a pinch on one page cannot leave the other
   * behind (owner's page comment of 2026-11-07, "why doesn't pinch zoom?").
   */
  onPinchWheel?: (factor: number) => void;
  /**
   * The empty space either side of the page at its present magnification, in
   * pixels, each time the paper is drawn — every frame of a pinch, so whatever
   * listens must not re-render on it. With the book closed to one page this,
   * not the desk, is the room the look-alike buttons stand in (rail-home.ts).
   * Measured on each side, between the page and a card beside it or the
   * stage's edge, with how much of each side that card stands over, so the
   * buttons stand by the page and not out under the card. The two sides
   * differ when the page keeps to the window's middle beside a card
   * (card-room.ts).
   */
  onSlack?: (slack: { left: number; right: number }, cover: { left: number; right: number }) => void;
  /**
   * A page has landed, at this size, before the reader zoomed it: what
   * `openedZoom` reads. Told to the app as it happens, since turning an iPad
   * on its side swaps this stage for the open book's before the app hears the
   * iPad has turned (docs/PLAN.md, item 99).
   */
  onOpened?: (z: number) => void;
  /**
   * Which page a turn in this direction would land on, or `null` for none.
   *
   * Needed only by the *dragged* turn, and only because a fold has an appearance
   * before it has a destination. The band the finger is pushing has to be drawn
   * on the frame it appears, and what it looks like — crease, gap, hole
   * (`foldBetween`) — is a fact about the **pair** of pages it spans. When only
   * 7, 9 and 19 were vendored, a forward drag from page 7 landed on 9 and had to
   * draw a `hole`; guessing `7 → 8` would have drawn a `crease` and then swapped
   * it for a hole at release, which is the fold contradicting itself mid-gesture.
   * Loop 4b vendored all 604, so for `hafs-kfqc` the inventory's pair and
   * `page ± 1` now agree everywhere — which makes this prop's fallback correct
   * rather than redundant, and it stays for the next partial edition.
   *
   * The wheel never needed this because a wheel turn is decided and drawn in the
   * same instant — it asks `onTurn` and the answer comes back through `turnTo`.
   * A dragged turn is the reader holding the question open for as long as they
   * like, and the picture has to be right for all of it.
   *
   * Absent, the stage falls back to `page ± 1` clamped to the print. That is the
   * right guess for a complete edition and the wrong one for a partial inventory
   * — so it is a fallback, not the design.
   */
  turnTargetOf?: (step: 1 | -1) => number | null;
  /**
   * May a sideways drag on *this* stage turn the page? Default yes.
   *
   * The one caller that says no is the facing leaf of a desktop spread, and the
   * reason is structural rather than a preference. A tracked turn ends by handing
   * its band to `runTurn`, and `runTurn` only runs on the stage App holds a ref
   * to — so on the facing leaf the band would have nobody to hand to, while the
   * live stage drew a *second* band into the same `foldTarget`. Two folds on one
   * book is precisely what §3.4's "one fold, ever" forbids.
   *
   * The wheel is unaffected and stays live on both leaves: it commits in the
   * same instant it is decided and never holds a band open, so it has no
   * hand-over to fail.
   */
  dragToTurn?: boolean;
  /**
   * A `Shift`+wheel over this stage: `1` toward the later juz, `-1` back.
   *
   * The same division of labour as `onTurn` — the stage decides *whether* the
   * travel was a jump, App decides where a juz starts, because that is a fact
   * about the manifest and not about the gesture. Both leaves get it, for the
   * reason `desktop.md` §6 gives `onTurn`: a wheel over the facing leaf that
   * did nothing reads as a dead half of the page.
   */
  onJuzTurn?: (step: 1 | -1) => void;
  /**
   * The applied skin (Loop 6a, spec §8). L3 owns the choice; the stage owns the
   * Highlighters, so it is the one that can apply it to every mounted page.
   */
  skin?: SkinId;
  /**
   * Rule lookup for the tajweed skin, or null while its shards are still in
   * flight. Passing it through keeps L2 ignorant of the shard format — the
   * highlighter takes a function, exactly like `labelFor`.
   */
  tajweedLookup?: TajweedLookup | null;
  /**
   * Things that sit on the leaf rather than in it — today the reader's bookmark
   * ribbons. Drawn over the layer and outside the pan/zoom transform, so a ribbon
   * stays hanging from the head of the page however the text is magnified. The
   * overlay stops its own presses reaching the stage's gestures.
   */
  overlay?: ReactNode;
  /**
   * Where to draw the fold, when this stage is one leaf of an open spread.
   *
   * Absent (the phone) the band is a sibling of `.layer` inside the stage and
   * sweeps the leaf. On a desktop spread a turn that leaves the opening changes
   * **both** panels, so the band has to sweep the whole book — and the element
   * that is the whole book is `PageSpread`'s, not this one's. Passing the node
   * in rather than lifting the turn out keeps the state machine in one place:
   * the stage is the only thing that knows when a page has painted, and a fold
   * whose timing lived elsewhere would have to be told.
   *
   * `docs/design/page-transition.md` §3.5, decision row 21.
   */
  foldTarget?: RefObject<HTMLElement | null> | null;
  /**
   * Where something risen from the bottom of the window starts, in window px —
   * a phone's short note — or null when nothing covers the page. The page then
   * treats only the part above it as showing: the selected verse is moved up
   * into it, and the page's last lines can be scrolled up clear of it.
   */
  coverTop?: number | null;
  /**
   * Where a card docked beside one page spans across the window, in window
   * px — a list or a note in the corner of a laptop window closed to one page
   * — or null when nothing stands beside the page. The page is centred in the
   * part the card leaves, so the card no longer hides the ends of its lines,
   * and the selected verse is brought out from under it (look-alike rows ⑩).
   */
  coverSide?: CardSpan | null;
  /**
   * Called when the selected verse cannot be shown whole above what covers the
   * page's foot, even drawn a little smaller: a long verse under a short screen's
   * note. The app can then move the page aside for the note instead (plan item 92).
   */
  onLiftShort?: () => void;
  /**
   * Where the hop chips floating over the stage's top corner end, in window px,
   * or null when there are none. Read by the lift above a phone note only: the
   * verse it moves up is stopped with its first line beneath the chips rather
   * than under them. A pan or a hop may still carry the page under the chips;
   * they are chrome over the page, not a wall.
   */
  railBottom?: number | null;
  /**
   * How a turn looks — the reader's choice in settings (page-turn-curl, decided
   * 2026-09-26): the flat seam, the skeleton curl or the shadow lift. None of
   * them moves a drawn word; see `drawnStyle` for which situations each draws.
   */
  turnStyle?: TurnStyle;
  /**
   * This leaf is one side of an open book (two pages showing).
   *
   * A magnified leaf then stays joined to its partner at the fold: it grows
   * outward from the gutter and cannot be panned sideways, because a sideways
   * pan on one leaf alone would slide it over the other page (#148). Up and down
   * still pan. The stage works out which edge is its gutter from the page's own
   * side of the opening, so the caller only has to say that the book is open.
   */
  bound?: boolean;
  /**
   * The level a first opening lands at, asked once the page has loaded. Unset,
   * a page opens at its normal size. The facing leaf of an open book is built
   * afresh for every opening, and asks the live leaf, so a magnified opening
   * turns to two magnified pages rather than a big one beside a small one.
   */
  startZoom?: () => number;
  /**
   * The tool the reader has picked from the page toolbar
   * (`docs/design/page-toolbar-plan.md`, step 1). It sets the pointer's shape,
   * and with the highlighter a drag paints straight away instead of moving the
   * page. What a tap does under the bookmark tool is App's business: the tap
   * still arrives through `onSelect`.
   */
  tool?: PageTool;
  /**
   * The reader's notes (step 2 of the toolbar plan). Each one on a mounted page
   * is drawn as a pin at its spot, a button named by `noteLabel`.
   */
  notes?: readonly Note[];
  noteLabel?: (note: Note) => string;
  /** Under the note tool, a tap on a verse asks for a pin at the word under it. */
  onPlaceNote?: (at: { page: number; key: string; word: number | null; x: number; y: number }) => void;
  /** A pin was pressed (click, Enter or Space): open its note. */
  onOpenNote?: (id: string) => void;
  /**
   * Under the eraser, a pin or a jump mark was pressed: take it off. A jump
   * mark names its verse, and an arrow the word it leaves too (`null` for an
   * arrow marked with no word); a mistake is erased through `onMarkWord`.
   */
  onErase?: (what: Erased) => void;
  /**
   * How many notes hold each verse, by its key, for the dot by its number
   * (scoped-notes-verse-mark = A). A verse whose notes all pinned it is left
   * out, since its pins already show. `verseDotLabel` names the dot.
   */
  verseDots?: ReadonlyMap<string, number>;
  verseDotLabel?: (key: string, count: number) => string;
  /** A dot was pressed: list the verse's notes beside it. */
  onOpenVerseNotes?: (key: string, at: { top: number; bottom: number; x: number }) => void;
  /**
   * Makes each surah's name a button that opens its introduction (the pitch
   * build only, so the public bundle never carries the drawing code);
   * `onOpenIntro` opens the one pressed.
   */
  paintIntro?: ((svg: SVGSVGElement) => void) | undefined;
  onOpenIntro?: (surah: number) => void;
  /**
   * Makes each verse's number a button (the pitch build only, for the same
   * reason); it needs the page's words to find the numbers.
   * `onOpenVerseMenu` opens the menu of what to read on the verse pressed,
   * given a way to ask where its number and the whole verse are on screen —
   * asked again while the page moves under the menu.
   */
  paintVerses?: ((svg: SVGSVGElement, words: WordIndex | null) => void) | undefined;
  onOpenVerseMenu?: (key: string, locate: () => VerseSpot | null) => void;
  /** A jump mark was pressed: list where the reader's memory went from that verse. */
  onOpenJumps?: (key: string, at: { top: number; bottom: number; x: number }) => void;
  /**
   * The reader's jumps, by the verse they jumped away from, for the red mark
   * on the lower shoulder of its number (confusion-jumps, step 3).
   * `confusionMarkLabel` names it.
   */
  confusionMarks?: ReadonlyMap<string, ConfusionMark>;
  confusionMarkLabel?: (key: string, count: number) => string;
  /**
   * The smaller marks at the next pause sign after the word each jump left
   * from (step 8), given where a verse's next wasl is; `waslMarkLabel` names
   * them. A function rather than the jumps, so this module, which loads files
   * and moves the address, never holds the record itself: App does.
   */
  waslMarksOf?: (waslOf: (key: string, seam: number) => number | null) => readonly WaslMark[];
  waslMarkLabel?: (key: string, count: number) => string;
  /**
   * The saved arrows to draw (step 10): from the word each jump left, under
   * its line, ending in a label for every verse gone to. App picks which,
   * by the way on trial; `jumpArrowEnd` writes a label, `jumpArrowLabel`
   * names the arrow.
   */
  jumpArrows?: readonly JumpArrow[];
  jumpArrowLabel?: (key: string) => string;
  jumpArrowEnd?: (to: string | null, times: number) => string;
  /**
   * Under the Jump tool (confusion-jumps, step 4), a drag from one verse ended:
   * `from` is the verse pressed and the word under the press, `to` the verse
   * let go over, or null when it was let go where no verse is, so App asks.
   * `at` is where it was let go, for that question to open beside.
   */
  onJump?: (jump: { from: { key: string; word?: number }; to: string | null; at: { top: number; bottom: number; x: number } }) => void;
  /**
   * Under the mistake tool (step 3), a tap on a word. Whether that marks it or
   * asks what went wrong is App's business; the stage only says which word,
   * and where it is on screen for the question to open beside.
   */
  onMarkWord?: (at: { page: number; key: string; word: number; x: number; y: number; rect: WordRect | null }) => void;
  /**
   * Under the harakat tool (harakah-pick = D), a click takes the vowel-sign the
   * magnifier rings. The stage says which sign; App pins a note on it.
   */
  onPickSign?: (at: { page: number; key: string; word: number; mark: number; x: number; y: number }) => void;
  /**
   * Under the word tool, a tap on a word opens it into its parts. `rect` is the
   * word's box on screen, so the row of parts can stand beside it.
   */
  onOpenWord?: (at: { page: number; key: string; word: number; rect: WordRect }) => void;
  /**
   * The lit verse whose words a tap opens, under the reading tool: set when the
   * reader chose that a second tap on the lit verse opens the word above its
   * drawer (selection-drawer ①). Null when that is off or no drawer is up.
   */
  openWordsOf?: string | null;
  /**
   * Under the crop tool (step 4), a box was dragged over the page: its corner
   * and size in page units, on the page shown. What becomes of it is App's.
   */
  onCrop?: (at: { page: number; x: number; y: number; width: number; height: number }) => void;
  /**
   * A still hold on one of the page's printed corners: the surah's name, the
   * juz, or the page number (PLAN 27). Which one, the page it is printed on,
   * and where it is on screen, so its menu can stand beside it.
   */
  onCornerHold?: (at: { which: Corner; page: number; around: DOMRect }) => void;
}

/** The three labels printed in a page's corners. */
export type Corner = "surah" | "juz" | "page";

/** A word's box on screen, in window pixels. */
/** A box in the page's own units, where it is on screen now; null before the page is laid out. */
function screenRect(svg: SVGSVGElement, box: { x: number; y: number; width: number; height: number }): WordRect | null {
  const m = svg.getScreenCTM();
  if (!m) return null;
  const a = new DOMPoint(box.x, box.y).matrixTransform(m);
  const b = new DOMPoint(box.x + box.width, box.y + box.height).matrixTransform(m);
  return { left: Math.min(a.x, b.x), top: Math.min(a.y, b.y), right: Math.max(a.x, b.x), bottom: Math.max(a.y, b.y) };
}

export interface WordRect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/**
 * The page toolbar's tools. "select" is the app as it has always behaved — a tap
 * takes the whole verse; "read" is the mode where a tap opens nothing
 * (selection-drawer = D).
 */
/** What the eraser was pressed on: a note's pin, or a jump mark (see `onErase`). */
export type Erased = { pin: string } | { jumps: string; word?: number | null };

export type PageTool =
  | "read"
  | "select"
  | "highlight"
  | "bookmark"
  | "note"
  | "sign"
  | "word"
  | "mistake"
  | "crop"
  | "jump"
  | "erase";

/**
 * How far, in page units, the harakat tool's magnifier reaches for a sign. A
 * line of the print is about 27 units tall, so this finds the signs on the line
 * under the pointer and the one above or below, and nothing across the margin.
 */
const SIGN_REACH = 14;

/** What the harakat tool's magnifier shows: the sign it rings, and where the pointer is. */
interface Loupe {
  readonly page: number;
  readonly sign: ReachedSign;
  readonly clientX: number;
  readonly clientY: number;
  /** The page's size in its own units, for drawing the enlarged print. */
  readonly w: number;
  readonly h: number;
}

/** The bare "surah:ayah" a sign shard is keyed by, from any form of a verse's key. */
function bareAyah(key: string): string {
  const tail = key.slice(key.lastIndexOf("/") + 1);
  const hash = tail.indexOf("#");
  return hash === -1 ? tail : tail.slice(0, hash);
}

/**
 * The box of a verse's first line, so a verse too wide for the screen can be
 * framed from its head. A verse's outline is one path with a rectangle per
 * line, the first line first (`M0 220.7h345v35.8H0Zm130.7 35.8H345…`), so the
 * first line is the path up to its first close, measured on its own.
 */
/** Air between the lowest hop chip and the first line a lift puts beneath it, in CSS px. */
export const RAIL_CLEARANCE = 8;

/** Room kept free below a verse drawn smaller to fit above a note: its wash runs a little past its letters. */
const LIFT_SLACK = 12;
/** How far the wash on a lit verse reaches above the verse's own box. */
const WASH_REACH = 8;

/** The right edge of the card standing over the open book's left-hand page, or null. */
function leftCardEdge(): number | null {
  const edges = [...document.querySelectorAll<HTMLElement>('[data-panel][data-side="left"]')].map((c) => c.offsetLeft + c.offsetWidth);
  return edges.length ? Math.max(...edges) : null;
}
/**
 * The least a page kept in the window's middle beside a card is drawn at, as a
 * share of the reader's own size; below it the page slides aside (card-room.ts).
 */
const MIDDLE_LEAST = 0.5;

/** A surah name button's box in the page's own units: its wash, or its ⓘ where it stands. */
function nameBoxOf(badge: SVGGElement) {
  const b = badge.getBBox();
  const at = badge.transform.baseVal.consolidate()?.matrix;
  return { x: b.x + (at?.e ?? 0), y: b.y + (at?.f ?? 0), width: b.width, height: b.height };
}

function firstLineOf(svg: SVGSVGElement, ids: readonly string[]) {
  const el = ids.length ? svg.querySelector<SVGPathElement>(`[id="${ids[0]}"]`) : null;
  const d = el?.getAttribute("d") ?? "";
  const end = d.search(/z/i);
  if (!el || !/^\s*M/.test(d) || end < 0) return undefined;
  const probe = document.createElementNS(SVG_NS, "path");
  probe.setAttribute("d", d.slice(0, end + 1));
  el.parentNode?.appendChild(probe);
  try {
    const b = probe.getBBox();
    return b.width > 0 ? { x: b.x, y: b.y, width: b.width, height: b.height } : undefined;
  } finally {
    probe.remove();
  }
}

/**
 * Draw a page's marked mistakes, replacing whatever it had: a quiet red wash on
 * each marked word, and a ring round the one sign a mistake was narrowed to.
 * Laid first in the drawing, so the ink sits on top of the wash.
 */
function drawMistakes(
  svg: SVGSVGElement,
  page: number,
  notes: readonly Note[],
  words: WordIndex | null,
  marks: MarkShard | null,
): void {
  svg.querySelector("g[data-mistakes]")?.remove();
  const mine = notes.filter((n) => isMistake(n) && n.page === page && n.word !== null);
  if (mine.length === 0 || !words) return;
  const g = document.createElementNS(SVG_NS, "g");
  g.setAttribute("data-mistakes", "");
  g.setAttribute("aria-hidden", "true");
  for (const n of mine) {
    const box = words.boxOf(n.key, n.word as number);
    if (!box) continue;
    const r = document.createElementNS(SVG_NS, "rect");
    r.setAttribute("data-mistake-word", n.id);
    r.setAttribute("x", String(box.x - 0.6));
    r.setAttribute("y", String(box.y - 0.6));
    r.setAttribute("width", String(box.width + 1.2));
    r.setAttribute("height", String(box.height + 1.2));
    r.setAttribute("rx", "1.5");
    g.append(r);
    const sign = n.mark != null ? marks?.marks[bareAyah(n.key)]?.[n.mark] : undefined;
    if (sign) {
      const ring = document.createElementNS(SVG_NS, "rect");
      ring.setAttribute("data-mistake-sign", n.id);
      ring.setAttribute("x", String(sign.r[0] - 0.8));
      ring.setAttribute("y", String(sign.r[1] - 0.8));
      ring.setAttribute("width", String(sign.r[2] + 1.6));
      ring.setAttribute("height", String(sign.r[3] + 1.6));
      ring.setAttribute("rx", "1");
      g.append(ring);
    }
  }
  svg.prepend(g);
}

const SVG_NS = "http://www.w3.org/2000/svg";

/*
 * The page answers two gestures through the library: a drag and a pinch. The
 * library's ready-made hook carries all six it knows (wheel, scroll, move and
 * hover too), so this one is built with only the two; the wheel has its own
 * listener below. 2026-11-13, to make room under the size limit.
 */
const useGesture = createUseGesture([dragAction, pinchAction]);

/**
 * Draw a page's note pins, replacing whatever pins it had. The pin's tip sits on
 * the spot the reader tapped; its head stands above, in the page's own units, so
 * it grows and shrinks with the paper like everything else drawn on it.
 */
function drawVerseDots(
  svg: SVGSVGElement,
  dots: ReadonlyMap<string, number>,
  words: WordIndex | null,
  labelOf: (key: string, count: number) => string,
): void {
  svg.querySelector("g[data-verse-dots]")?.remove();
  if (dots.size === 0 || !words) return;
  const g = document.createElementNS(SVG_NS, "g");
  g.setAttribute("data-verse-dots", "");
  const printed = printedNumbersOf(svg);
  for (const [key, count] of dots) {
    const at = parseAyahKey(key);
    const outline = at && svg.querySelector(`path.ayahPolygon[surah="${at.surah}"][ayah="${at.ayah}"]`);
    const lines = outline ? rectsOf(outline.getAttribute("d") ?? "") : null;
    const span = words.span(key);
    if (!at || !lines || !span) continue;
    const spot = verseNumberSpot(lines, words.boxesFor(key, span.from, span.to), "upper", printed.get(`${at.surah}:${at.ayah}`));
    if (!spot) continue;
    const dot = document.createElementNS(SVG_NS, "g");
    dot.setAttribute("data-verse-dot", `${at.surah}:${at.ayah}`);
    dot.setAttribute("data-verse-key", key);
    dot.setAttribute("role", "button");
    dot.setAttribute("tabindex", "0");
    dot.setAttribute("aria-label", labelOf(key, count));
    dot.setAttribute("transform", `translate(${spot.x} ${spot.y})`);
    // The finger's target, larger than the mark it finds.
    const hit = document.createElementNS(SVG_NS, "circle");
    hit.setAttribute("data-hit", "");
    hit.setAttribute("r", "12");
    const mark = document.createElementNS(SVG_NS, "circle");
    mark.setAttribute("r", count > 1 ? "5" : "3.2");
    dot.append(hit, mark);
    if (count > 1) {
      const n = document.createElementNS(SVG_NS, "text");
      n.setAttribute("text-anchor", "middle");
      n.setAttribute("dominant-baseline", "central");
      n.textContent = String(count);
      dot.append(n);
    }
    g.append(dot);
  }
  svg.append(g);
}

/**
 * Draw a page's jump marks (confusion-jumps, step 3), replacing whatever it
 * had: a short red wavy line with an arrowhead on the lower shoulder of the
 * verse's number, under the note dot's place, and beside it how many
 * different verses the reader's memory went to from here. A verse whose
 * every jump is beaten keeps its mark, greyed, so the work shows.
 */
function drawConfusionMarks(
  svg: SVGSVGElement,
  marks: ReadonlyMap<string, ConfusionMark>,
  words: WordIndex | null,
  labelOf: (key: string, count: number) => string,
): void {
  svg.querySelector("g[data-confusion-marks]")?.remove();
  if (marks.size === 0 || !words) return;
  const g = document.createElementNS(SVG_NS, "g");
  g.setAttribute("data-confusion-marks", "");
  const printed = printedNumbersOf(svg);
  for (const [key, m] of marks) {
    const at = parseAyahKey(key);
    const outline = at && svg.querySelector(`path.ayahPolygon[surah="${at.surah}"][ayah="${at.ayah}"]`);
    const lines = outline ? rectsOf(outline.getAttribute("d") ?? "") : null;
    const span = words.span(key);
    if (!at || !lines || !span) continue;
    const spot = verseNumberSpot(lines, words.boxesFor(key, span.from, span.to), "lower", printed.get(`${at.surah}:${at.ayah}`));
    if (!spot) continue;
    const mark = document.createElementNS(SVG_NS, "g");
    mark.setAttribute("data-confusion-mark", `${at.surah}:${at.ayah}`);
    mark.setAttribute("data-verse-key", key);
    if (m.beaten) mark.setAttribute("data-beaten", "");
    mark.setAttribute("role", "button");
    mark.setAttribute("tabindex", "0");
    mark.setAttribute("aria-label", labelOf(key, m.count));
    mark.setAttribute("transform", `translate(${spot.x} ${spot.y})`);
    const hit = document.createElementNS(SVG_NS, "circle");
    hit.setAttribute("data-hit", "");
    hit.setAttribute("r", "12");
    // A red disc like the note dot's, so the two read as one family, with a
    // short wavy tail trailing off it: the arrow the reader drew, in small.
    const tail = document.createElementNS(SVG_NS, "path");
    tail.setAttribute("data-tail", "");
    tail.setAttribute("d", squiggle({ x: 3.5, y: 2.5 }, { x: 11, y: 5.5 }, key, 2.6, 1.1));
    const glyph = document.createElementNS(SVG_NS, "circle");
    glyph.setAttribute("data-glyph", "");
    glyph.setAttribute("r", "4.6");
    mark.append(hit, tail, glyph);
    const n = document.createElementNS(SVG_NS, "text");
    n.setAttribute("text-anchor", "middle");
    n.setAttribute("dominant-baseline", "central");
    // No verse named yet: a question mark, so the disc never reads as empty.
    n.textContent = m.count > 0 ? String(m.count) : "?";
    if (m.count === 0) n.setAttribute("data-unsure", "");
    mark.append(n);
    g.append(mark);
  }
  svg.append(g);
}

/**
 * Draw a page's marks at the next wasl (confusion-jumps, step 8): the same
 * red disc and count, smaller, just after the first pause sign that follows
 * the word each jump left from, since that is where you stop, start again,
 * and carry on into the wrong verse. A jump whose verse ends before any sign
 * has only the mark at its number. A tap opens the same list.
 */
function drawWaslMarks(
  svg: SVGSVGElement,
  marksOf: NonNullable<PageStageProps["waslMarksOf"]> | undefined,
  words: WordIndex | null,
  labelOf: (key: string, count: number) => string,
): void {
  svg.querySelector("g[data-wasl-marks]")?.remove();
  if (!marksOf || !words) return;
  const marks = marksOf((key, seam) => {
    const span = words.span(key);
    return span ? nextWasl(seam, span.to, (i) => words.isMark(key, i)) : null;
  });
  if (marks.length === 0) return;
  const g = document.createElementNS(SVG_NS, "g");
  g.setAttribute("data-wasl-marks", "");
  for (const m of marks) {
    const at = parseAyahKey(m.key);
    const sign = words.boxOf(m.key, m.index);
    if (!at || !sign) continue;
    const mark = document.createElementNS(SVG_NS, "g");
    mark.setAttribute("data-wasl-mark", `${at.surah}:${at.ayah}`);
    mark.setAttribute("data-wasl-index", String(m.index));
    mark.setAttribute("data-verse-key", m.key);
    if (m.beaten) mark.setAttribute("data-beaten", "");
    mark.setAttribute("role", "button");
    mark.setAttribute("tabindex", "0");
    mark.setAttribute("aria-label", labelOf(m.key, m.count));
    // After the sign in reading order, which on this right-to-left page is to
    // its left, level with it.
    mark.setAttribute("transform", `translate(${sign.x - 4.5} ${sign.y + sign.height / 2}) scale(0.8)`);
    const hit = document.createElementNS(SVG_NS, "circle");
    hit.setAttribute("data-hit", "");
    hit.setAttribute("r", "11");
    const glyph = document.createElementNS(SVG_NS, "circle");
    glyph.setAttribute("data-glyph", "");
    glyph.setAttribute("r", "4.6");
    const n = document.createElementNS(SVG_NS, "text");
    n.setAttribute("text-anchor", "middle");
    n.setAttribute("dominant-baseline", "central");
    n.textContent = m.count > 0 ? String(m.count) : "?";
    if (m.count === 0) n.setAttribute("data-unsure", "");
    mark.append(hit, glyph, n);
    g.append(mark);
  }
  svg.append(g);
}

/** How far a saved arrow runs, in the page's units: about a word and a half. */
const ARROW_RUN = 50;
/** The shortest it may be cut to, near the page's edge, so its labels fit beside it. */
const ARROW_RUN_MIN = 18;
/**
 * The labels at its end: the type's size (about 9 points on a phone, the
 * smallest that reads at a glance), how tall each label's tap area stands,
 * and the space between two labels.
 */
const LABEL_FONT = 8.4;
const LABEL_HEIGHT = 9;
const LABEL_GAP = 4.5;

/**
 * Draw a page's saved arrows (confusion-jumps, step 10), replacing whatever
 * it had: a short wavy line leaving from under the word you were at when
 * your memory went elsewhere, running on in reading order, which on this
 * page is to the left, just under that word's line, and ending in a small
 * chip for each verse it went to, "7:161 ×3", or "?" while none is named.
 * Never drawn across pages. Beaten arrows are grey; dismissed ones are not
 * here at all. A tap anywhere on one opens the same list as the marks.
 */
function drawJumpArrows(
  svg: SVGSVGElement,
  arrows: readonly JumpArrow[],
  words: WordIndex | null,
  endOf: (to: string | null, times: number) => string,
  labelOf: (key: string) => string,
): void {
  svg.querySelector("g[data-jump-arrows]")?.remove();
  if (arrows.length === 0 || !words) return;
  const g = document.createElementNS(SVG_NS, "g");
  g.setAttribute("data-jump-arrows", "");
  for (const arrow of arrows) {
    const at = parseAyahKey(arrow.key);
    const span = words.span(arrow.key);
    if (!at || !span) continue;
    const box = words.boxOf(arrow.key, arrow.word ?? span.from);
    if (!box) continue;
    // Under the line the word sits on: the verse's own outline knows where
    // that line ends, and the word's box stands in when it does not.
    const outline = svg.querySelector(`path.ayahPolygon[surah="${at.surah}"][ayah="${at.ayah}"]`);
    const mid = box.y + box.height / 2;
    const line = ((outline && rectsOf(outline.getAttribute("d") ?? "")) || []).find(
      (r) => mid >= r.y && mid <= r.y + r.height,
    );
    // In the gap between this line's letters and the next line's harakat,
    // which sits about a page unit above where the verse's outline ends.
    const y = line ? line.y + line.height - 1 : box.y + box.height + 1.2;
    const a = { x: box.x + box.width / 2, y };
    // The labels run on past the head in reading order, to the left. Near the
    // page's edge the arrow is cut shorter so they still fit beside it; when
    // even the shortest arrow leaves no room, they stand behind its start.
    const texts = arrow.ends.map((end) => endOf(end.to, end.times));
    const widths = texts.map((text) => text.length * LABEL_FONT * 0.58 + 2);
    const room = widths.reduce((sum, w) => sum + w, 0) + LABEL_GAP * (widths.length - 1) + 1.5;
    const fitted = Math.max(a.x - ARROW_RUN, 2 + room);
    const behind = a.x - fitted < ARROW_RUN_MIN;
    const b = { x: behind ? Math.max(a.x - ARROW_RUN, 6) : fitted, y };
    const el = document.createElementNS(SVG_NS, "g");
    el.setAttribute("data-jump-arrow", `${at.surah}:${at.ayah}`);
    el.setAttribute("data-verse-key", arrow.key);
    el.setAttribute("data-word", String(arrow.word ?? span.from));
    if (arrow.word !== null) el.setAttribute("data-from-word", String(arrow.word));
    if (arrow.beaten) el.setAttribute("data-beaten", "");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", labelOf(arrow.key));
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("data-line", "");
    path.setAttribute("d", squiggle(a, b, `${arrow.key}@${arrow.word ?? ""}`, 9, 0.9));
    const head = document.createElementNS(SVG_NS, "path");
    head.setAttribute("data-head", "");
    head.setAttribute("d", arrowHead(a, b, 3));
    el.append(path, head);
    // Bare type with a thin edge of paper, not a filled pill: a pill hid the
    // harakat under it, and the edge keeps the label legible where it crosses
    // a letter. The rectangle behind each one is only the finger's target.
    let x = behind ? Math.min(a.x + 1.5 + room, 343) : b.x - 1.5;
    const chips = texts.map((text, i) => {
      const w = widths[i]!;
      const chip = document.createElementNS(SVG_NS, "g");
      chip.setAttribute("data-end", "");
      const rect = document.createElementNS(SVG_NS, "rect");
      rect.setAttribute("x", (x - w).toFixed(1));
      rect.setAttribute("y", (y - LABEL_HEIGHT / 2).toFixed(1));
      rect.setAttribute("width", w.toFixed(1));
      rect.setAttribute("height", String(LABEL_HEIGHT));
      const label = document.createElementNS(SVG_NS, "text");
      label.setAttribute("x", (x - w / 2).toFixed(1));
      label.setAttribute("y", y.toFixed(1));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("dominant-baseline", "central");
      label.setAttribute("direction", "ltr");
      label.textContent = text;
      chip.append(rect, label);
      x -= w + LABEL_GAP;
      return chip;
    });
    // The finger's target: the arrow's own strip, kept thin so the next
    // line's words stay tappable.
    const hit = document.createElementNS(SVG_NS, "rect");
    hit.setAttribute("data-hit", "");
    hit.setAttribute("x", b.x.toFixed(1));
    hit.setAttribute("y", (y - 3).toFixed(1));
    hit.setAttribute("width", (a.x - b.x).toFixed(1));
    hit.setAttribute("height", "6");
    el.prepend(hit);
    el.append(...chips);
    g.append(el);
  }
  svg.append(g);
}

function drawNotePins(
  svg: SVGSVGElement,
  page: number,
  notes: readonly Note[],
  labelOf: (note: Note) => string,
): void {
  svg.querySelector("g[data-note-pins]")?.remove();
  const mine = notesOnPage(notes, page);
  if (mine.length === 0) return;
  const g = document.createElementNS(SVG_NS, "g");
  g.setAttribute("data-note-pins", "");
  for (const n of mine) {
    const pin = document.createElementNS(SVG_NS, "g");
    pin.setAttribute("data-note-pin", "");
    pin.setAttribute("data-note-id", n.id);
    pin.setAttribute("role", "button");
    pin.setAttribute("tabindex", "0");
    pin.setAttribute("aria-label", labelOf(n));
    pin.setAttribute("transform", `translate(${n.x} ${n.y}) scale(1.4)`);
    const body = document.createElementNS(SVG_NS, "path");
    body.setAttribute("d", "M0 0C-1.2-3.2-4.4-5.2-4.4-8.6a4.4 4.4 0 0 1 8.8 0C4.4-5.2 1.2-3.2 0 0z");
    const dot = document.createElementNS(SVG_NS, "circle");
    dot.setAttribute("cx", "0");
    dot.setAttribute("cy", "-8.6");
    dot.setAttribute("r", "1.6");
    pin.append(body, dot);
    g.append(pin);
  }
  svg.append(g);
}

/**
 * Which point a button-driven zoom holds still as the paper grows.
 *
 * A lone leaf grows from its own centre — a single page has no reason to grow
 * to one side. A `bound` leaf grows *away* from the fold: pinned at the edge its
 * gutter is on — the right-hand leaf at its left edge, the left-hand leaf at its
 * right edge — so the two stay joined at the seam and open outward together
 * like one sheet, instead of each swelling from its own middle and crushing the
 * fold while their outer margins run off the screen.
 *
 * The edge comes from the page's side of the opening (`leafSideOf`), not from
 * which stage is live. It used to be named by the caller on the belief that the
 * live leaf is always the right-hand page; on an even page it is the left-hand
 * one, so both leaves grew *into* the fold and each was cut off at it (#148).
 */
type FoldEdge = "left" | "right";

function foldEdgeOf(page: number, total: number): FoldEdge | null {
  const side = leafSideOf(page, total);
  return side === "right" ? "left" : side === "left" ? "right" : null;
}

/** What App can drive imperatively on the stage. */
export interface PageStageHandle {
  /** Pan/zoom to an ayah, mounting its page if needed. Resolves when landed. */
  navigateTo: (
    key: string,
    opts?: {
      pulse?: boolean;
      zoom?: number;
      /** Words of the verse to lay as word ink on arrival, in the print's own count, inclusive. */
      words?: readonly [number, number];
    },
  ) => Promise<void>;
  /**
   * Show a whole page, centered and unzoomed, mounting it if needed.
   *
   * Separate from navigateTo because a page link (`#/hafs-kfqc/p9`) names no
   * ayah: there is nothing to frame, pulse, or select, and faking a target
   * would land the reader mid-page on an ayah they never asked for.
   */
  showPage: (page: number) => Promise<void>;
  /**
   * **Turn** to a page: draw what is between the two, then land.
   *
   * Distinct from `showPage`, and the distinction is the whole point of the
   * fold. A turn is continuous reading and the two pages have a relationship in
   * the print — `foldBetween` says which one. A hop or a scrub is a relocation
   * and has none, so it must not draw a band: a fold between page 19 and page 7
   * would claim they are neighbours. Only the caller can tell the two apart,
   * which is why this is a second verb rather than a flag on the first
   * (`docs/design/page-transition.md` §4.1).
   *
   * Resolves `true` only if the page actually landed. A destination that never
   * mounts leaves the reader where they were — the band retreats the way it
   * came — so the caller must not move the header until this says so. Landing
   * on an unmounted page paints sunk paper where scripture should be, and a
   * reader who does not look closely has been shown a blank mus'haf page (§5.3).
   */
  turnTo: (page: number) => Promise<boolean>;
  /**
   * Magnify to `z`, anchored at the middle of the stage (or, on a `bound` leaf,
   * at its gutter edge), and answer with what was actually applied.
   *
   * Anchored at the middle because a button has no pointer to zoom about: the
   * wheel could keep the paper under the cursor still, and a control in the
   * chrome is nowhere near the paper at all. The middle is the only point the
   * reader can predict — for a lone leaf. With the book open the predictable
   * point is the fold, not each leaf's own centre, so each `bound` leaf pins at
   * its gutter edge (`foldEdgeOf`) and the opening grows outward as one.
   *
   * It **returns** rather than reports through a callback, and the returned
   * number is the one the caller must store. `clampView` runs inside the same
   * commit and can refuse part of the request at the edges of the range; a
   * caller that kept its own idea of the level would drift from the page's on
   * the first press against a limit, and the readout would then be describing a
   * magnification nobody is looking at.
   */
  setZoom: (z: number, at?: number | null) => number;
  /**
   * Where the chosen verse's lines sit on the screen, top of the first to
   * bottom of the last, or null when no verse on this leaf is chosen. The
   * stepper grows the page from it (`zoom-anchor.ts`).
   */
  verseSpan: () => VerseSpan | null;
  /**
   * The screen height a press to `z` should grow this leaf from: the verse's
   * middle, moved as little as keeps the grown verse clear of a note over the
   * page's foot (docs/PLAN.md, item 68), or the leaf's middle with no verse.
   * With the book open, the live leaf works it out, since only it is told where
   * the note is, and both leaves are handed it through `setZoom`, so they grow
   * from one height and stay level at the fold.
   */
  zoomAnchorFor: (z: number, verse: VerseSpan | null) => number | null;
  /**
   * The magnification the paper is at right now.
   *
   * A getter and not a callback, because `view` is a ref precisely so that a pan
   * does not re-render a 170 KB inline SVG's parent — a stage that pushed its
   * zoom out on every frame would undo that. The caller asks after a landing has
   * settled, which is twice a gesture rather than sixty times a second.
   *
   * It exists because the landing verbs do not all end at the same level and
   * some of them do not end where they aimed: a hop frames its target at
   * `DEFAULT_HOP_ZOOM` but only when the ayah has a box to frame, and `clampView`
   * can refuse part of that. A chrome that assumed would be describing a
   * magnification nobody is looking at.
   */
  zoomNow: () => number;
  /** Sit the page at this height, to follow the other page of an open book being dragged. */
  followPan: (y: number) => void;
  /**
   * The size the page now showing opened at, before the reader zoomed it, or
   * null before any page has landed. Turning an iPad back upright brings it
   * back (docs/PLAN.md, item 99).
   */
  openedZoom: () => number | null;
  /**
   * Turn the page from a grab that this stage's own gesture cannot feel.
   *
   * On a desktop spread the reader turns by grabbing the book's outer edge —
   * and one of those two edges is the *facing* leaf, a page this stage does not
   * own and never receives a pointer from. So the grab lives on the book and
   * drives the one stage that owns turning through these three verbs, one per
   * phase of the drag.
   *
   * The stage does not draw the drag. It deliberately does not run the swipe
   * path's finger-locked band across the spread: that band is a thin fore-edge
   * strip built to *sweep* a leaf in a couple of hundred milliseconds, and
   * dragged slowly it reads as a stuck line on a spread whose pages have not
   * changed. The rails draw a lifted corner instead (#189, `peel.ts`): the next
   * opening shows beneath it and the drawn words never move. On release the
   * stage only rules whether the drag committed; the rails carry the corner over
   * and call {@link PageStageHandle.finishEdgeTurn}, which lands without a
   * band. Where no peel is drawn (reduced motion, no page to show beneath), a
   * committed grab plays the ordinary animated turn, as a wheel or arrow does.
   *
   * `step` is +1 forward / −1 back, and it is fixed by *which edge* was grabbed,
   * not by the drag: the outer edge of the later leaf pulls forward, the outer
   * edge of the earlier leaf pulls back. The drag then only decides whether that
   * latched turn commits or is dropped — a grab dragged the wrong way, or not
   * far enough, is a reader changing their mind, and the commit rule takes it
   * back by simply doing nothing.
   */
  beginEdgeTurn: (step: 1 | -1) => void;
  /**
   * A frame of the grab moved. The rails draw the peel themselves, so the stage
   * does nothing per-frame; the verb keeps one call per phase of the drag.
   */
  trackEdgeTurn: (dx: number) => void;
  /**
   * The grab came up. Returns whether the drag committed. When `held` — the
   * rails are drawing a peel and will carry it over — a committed drag plays
   * nothing here; otherwise it plays the ordinary animated turn.
   */
  releaseEdgeTurn: (dx: number, velocityX: number, held?: boolean) => boolean;
  /** The peel has laid the leaf down: turn to the new opening without a band. */
  finishEdgeTurn: (step: 1 | -1) => void;
}

/** The three states of a fold that is actually drawn; `"none"` draws nothing. */
type FoldKind = Exclude<Fold, "none">;
/** Which way the band travels. Forward is toward the later page. */
type TurnDir = "forward" | "back";

/** What actually crosses the page on one turn. */
type Fold3 = { kind: FoldKind; dir: TurnDir; style: TurnStyle };

/**
 * Which style a turn of this kind draws, given the reader's choice.
 *
 * The curl and the lift are both about a leaf turning, so they draw only where
 * a leaf did turn (`gap`), and the curl also where the print has a leaf this
 * build lacks (`hole`), which it shows as sunk paper instead of grey lines —
 * as the decision page drew it. Facing pages (`crease`) never curl or lift in
 * any style: nothing turned, so every style keeps the seam's crease there.
 */
function drawnStyle(kind: FoldKind, chosen: TurnStyle): TurnStyle {
  // The real page is drawn by the lifted leaf (EdgeGrabRails); a keyed or swiped
  // turn has no picture of the next page in hand, so it curls with grey lines.
  if ((chosen === "curl" || chosen === "page") && (kind === "gap" || kind === "hole")) return "curl";
  if (chosen === "lift" && kind === "gap") return "lift";
  return "seam";
}

/** Grey lines standing where words will be on the curling leaf — never a glyph. */
const SKELETON_LINES = 15; // the Madani page's fifteen lines

const MIN_ZOOM = 0.8;
const MAX_ZOOM = 5;

/**
 * The rungs the zoom stepper climbs, ascending, `MIN_ZOOM`…`MAX_ZOOM`.
 *
 * **A ladder, not a multiplier.** A stepper that multiplies by a ratio drifts —
 * three steps up and three down does not return to 1 in floating point, and the
 * readout that says «١٠٠٪» would be lying by a fraction of a percent for the
 * rest of the session. Rungs make "am I back where I started" an index
 * comparison, and make the ends of the range a disabled button rather than a
 * clamp the reader cannot see coming.
 *
 * The values are round percentages rather than a geometric series for the
 * reader's sake — 125% is a number, 1.728× is an artifact. The *spacing* still
 * carries the argument the ratio carried: each rung is roughly a quarter more
 * than the last near 1× and widens toward 5×, because zoom is perceived as a
 * proportion and a constant addition is coarse at the bottom and invisible at
 * the top.
 */
export const ZOOM_STEPS: readonly number[] = [0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5];

interface MountedPage {
  host: HTMLDivElement;
  svg: SVGSVGElement;
  hl: Highlighter;
}

/**
 * A word run being dragged out inside the selected ayah (word-C).
 *
 * Mutable and held in a ref rather than in state: it changes on every frame of
 * a stroke, and a gesture must never cost a render. `anchor` is null until the
 * page's shard has landed and the first point has been resolved to a word —
 * which is why the *point* is carried here too, rather than being turned into an
 * index at the moment the finger reports it.
 */
interface WordRun {
  /** The ayah being refined — the canonical key, not the `#w` one. */
  readonly key: string;
  readonly edition: string;
  readonly page: number;
  /**
   * Where the hold began, in SVG user units. Kept apart from `point` because
   * the finger keeps moving while the shard is on its way, and the anchor must
   * be the word under *this*, not under wherever the finger is when the
   * numbers land — or the same drag would select a different run depending on
   * how fast the network answered.
   */
  readonly origin: { x: number; y: number };
  /** Where the finger is now, in SVG user units. */
  point: { x: number; y: number };
  /** The word the hold landed on. Fixed once set; the drag moves `cursor`. */
  anchor: number | null;
  cursor: number | null;
  /** Whether the finger has already lifted (see `trackWords`). */
  done: boolean;
}

/**
 * PageStage — the multi-page SVG mount surface and the imperative pan/zoom +
 * hop-tween owner (spec L2). React owns the chrome and page *lifecycle* (fetch,
 * mount, evict per the DOM budget), but never re-renders on pan/zoom or during a
 * hop: one `view` model is written straight to the current host's transform, in
 * gestures and in the RAF tween alike, so children never reconcile and the two
 * write paths can't fight (a finger-down mid-hop cancels the tween and takes
 * over). The Highlighter is the only owner of SVG geometry; there is one per
 * mounted page.
 */
export const PageStage = forwardRef<PageStageHandle, PageStageProps>(function PageStage(
  {
    resolver,
    page,
    total,
    mountedPages,
    pageBudget = MOUNTED_PAGE_CAP,
    label,
    selectedKey,
    introSurah = null,
    heardKey = null,
    runMark = "light",
    breadcrumbKey,
    rangeKeys = null,
    onSelect,
    onSelectRange,
    onSelectWords,
    markedWords,
    onClearWords,
    labelFor,
    onSelectionRect,
    onTurn,
    onPinchZoom,
    onPan,
    onPinchWheel,
    onSlack,
    onOpened,
    turnTargetOf,
    dragToTurn = true,
    onJuzTurn,
    skin = "plain",
    tajweedLookup = null,
    overlay,
    foldTarget = null,
    coverTop = null,
    coverSide = null,
    onLiftShort,
    railBottom = null,
    turnStyle = "seam",
    bound = false,
    startZoom,
    tool = "select",
    notes,
    noteLabel,
    verseDots,
    verseDotLabel,
    onOpenVerseNotes,
    paintIntro,
    onOpenIntro,
    paintVerses,
    onOpenVerseMenu,
    onOpenJumps,
    confusionMarks,
    confusionMarkLabel,
    waslMarksOf,
    waslMarkLabel,
    jumpArrows,
    jumpArrowLabel,
    jumpArrowEnd,
    onJump,
    onPlaceNote,
    onOpenNote,
    onErase,
    onMarkWord,
    onPickSign,
    onOpenWord,
    openWordsOf = null,
    onCrop,
    onCornerHold,
  },
  ref,
): JSX.Element {
  const { t } = useT();
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  /** The frame the overlay sits in; it is told where the leaf is on every write. */
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const pagesRef = useRef(new Map<number, MountedPage>());
  /** Mounts still in flight, so concurrent callers share one fetch (see ensurePage). */
  const pendingRef = useRef(new Map<number, Promise<MountedPage | null>>());
  /** `pagesRef`'s keys in use order, most recent first — the LRU side of `retainPages`. */
  const lruRef = useRef<number[]>([]);
  const currentPageRef = useRef<number>(page);
  /**
   * Set once a navigateTo has decided which page is visible. A cold-opened deep
   * link calls navigateTo while the initial-mount effect is still awaiting its
   * own ensurePage, and both end in setCurrentPage — so whichever *fetch* won
   * decided what the reader saw. That made a shared link land on page 7 or on
   * page 9 depending on the network. navigateTo is an explicit request and the
   * mount effect is a default, so the request wins regardless of timing.
   */
  const navigatedRef = useRef(false);
  /**
   * The size the page was opened at by the last relocation (a link, a hop, a
   * cold open), kept across turns, or null before any. A turn at this size lands
   * at the top of the next page; a reader who zoomed since has another size, and
   * their turn keeps the same lines (docs/PLAN.md, item 97).
   */
  const openedZRef = useRef<number | null>(null);
  /**
   * Which relocation is the latest. A hop and a deep link each wait for their
   * page to mount before they arrive, and a page that is already mounted
   * answers at once while one that is not waits for its fetch — so an older
   * request for an unmounted page could land *after* a newer one and put the
   * reader back where they had just left. That is what a cold-opened link did
   * when a hop came in before its page had loaded: the chrome said 7 and the
   * stage showed 1. Each relocation takes a number on the way in and gives up
   * after its wait if a newer one has taken the next.
   */
  const relocateRef = useRef(0);
  /*
   * The last size asked of this stage from outside (a press of − or +), and
   * which relocation number was current when it came. A landing that was asked
   * for before that press keeps the size instead of resetting to fit: a reader
   * who pressed + while a cold-opened `p7` was still loading saw 125% and then
   * 100%, because the address's own landing on 7 came in after the press
   * (new-layout e2e, "a size pressed before the page has finished loading",
   * 2026-12-02). A move asked for after the press takes a newer number, so it
   * still lands at fit.
   */
  const pressRef = useRef<{ z: number; ticket: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  /*
   * Which page the error banner is about, when that is not the `page` prop.
   *
   * A turn that never arrives deliberately leaves the reader where they were —
   * App does not commit `page` until `turnTo` resolves true (§5.3) — so the
   * banner would otherwise name the page still on screen and say it failed to
   * load. Null means "the prop", which is every other error path: those all run
   * after App has already moved the chrome.
   */
  const [errorPage, setErrorPage] = useState<number | null>(null);

  // Latest callbacks without retriggering effects.
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onSelectRangeRef = useRef(onSelectRange);
  onSelectRangeRef.current = onSelectRange;
  const onSelectWordsRef = useRef(onSelectWords);
  onSelectWordsRef.current = onSelectWords;
  const selectedKeyRef = useRef(selectedKey);
  selectedKeyRef.current = selectedKey;
  const markedWordsRef = useRef(markedWords ?? null);
  markedWordsRef.current = markedWords ?? null;
  const onClearWordsRef = useRef(onClearWords);
  onClearWordsRef.current = onClearWords;
  const heardKeyRef = useRef(heardKey);
  heardKeyRef.current = heardKey;
  const runMarkRef = useRef(runMark);
  runMarkRef.current = runMark;
  // The page the run's light is drawn on, when it is drawn at all.
  const lightPageRef = useRef<number | null>(null);
  const introSurahRef = useRef(introSurah);
  introSurahRef.current = introSurah;
  const labelForRef = useRef(labelFor);
  /** The words the running heads are printed in; a change of language reprints them. */
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
    for (const [n, mp] of pagesRef.current) printRunningHeads(mp.host, mp.svg, n, resolver, t);
  }, [t, resolver]);
  labelForRef.current = labelFor;
  const onSelectionRectRef = useRef(onSelectionRect);
  onSelectionRectRef.current = onSelectionRect;
  const onTurnRef = useRef(onTurn);
  onTurnRef.current = onTurn;
  const onPinchZoomRef = useRef(onPinchZoom);
  const onLiftShortRef = useRef(onLiftShort);
  onLiftShortRef.current = onLiftShort;
  onPinchZoomRef.current = onPinchZoom;
  const onPanRef = useRef(onPan);
  onPanRef.current = onPan;
  const onPinchWheelRef = useRef(onPinchWheel);
  onPinchWheelRef.current = onPinchWheel;
  const onSlackRef = useRef(onSlack);
  onSlackRef.current = onSlack;
  const onOpenedRef = useRef(onOpened);
  onOpenedRef.current = onOpened;
  const turnTargetOfRef = useRef(turnTargetOf);
  turnTargetOfRef.current = turnTargetOf;
  const dragToTurnRef = useRef(dragToTurn);
  dragToTurnRef.current = dragToTurn;
  const toolRef = useRef(tool);
  toolRef.current = tool;
  // Read by mountPage after its await, so a page that lands late still gets
  // its pins, and by the pin listeners it wires.
  const notesRef = useRef<readonly Note[]>(notes ?? []);
  notesRef.current = notes ?? [];
  const noteLabelRef = useRef(noteLabel);
  noteLabelRef.current = noteLabel;
  const onPlaceNoteRef = useRef(onPlaceNote);
  onPlaceNoteRef.current = onPlaceNote;
  const onOpenNoteRef = useRef(onOpenNote);
  onOpenNoteRef.current = onOpenNote;
  const onEraseRef = useRef(onErase);
  onEraseRef.current = onErase;
  const verseDotsRef = useRef(verseDots);
  verseDotsRef.current = verseDots;
  const verseDotLabelRef = useRef(verseDotLabel);
  verseDotLabelRef.current = verseDotLabel;
  const onOpenVerseNotesRef = useRef(onOpenVerseNotes);
  onOpenVerseNotesRef.current = onOpenVerseNotes;
  const onOpenJumpsRef = useRef(onOpenJumps);
  onOpenJumpsRef.current = onOpenJumps;
  const paintDotsRef = useRef<(page: number, svg: SVGSVGElement) => void>(() => {});
  const onOpenIntroRef = useRef(onOpenIntro);
  onOpenIntroRef.current = onOpenIntro;
  const paintIntroRef = useRef(paintIntro);
  paintIntroRef.current = paintIntro;
  const paintVersesRef = useRef(paintVerses);
  paintVersesRef.current = paintVerses;
  const onOpenVerseMenuRef = useRef(onOpenVerseMenu);
  onOpenVerseMenuRef.current = onOpenVerseMenu;
  const confusionMarksRef = useRef(confusionMarks);
  confusionMarksRef.current = confusionMarks;
  const confusionMarkLabelRef = useRef(confusionMarkLabel);
  confusionMarkLabelRef.current = confusionMarkLabel;
  const waslMarksOfRef = useRef(waslMarksOf);
  waslMarksOfRef.current = waslMarksOf;
  const waslMarkLabelRef = useRef(waslMarkLabel);
  waslMarkLabelRef.current = waslMarkLabel;
  const jumpArrowsRef = useRef(jumpArrows);
  jumpArrowsRef.current = jumpArrows;
  const jumpArrowLabelRef = useRef(jumpArrowLabel);
  jumpArrowLabelRef.current = jumpArrowLabel;
  const jumpArrowEndRef = useRef(jumpArrowEnd);
  jumpArrowEndRef.current = jumpArrowEnd;
  const paintJumpsRef = useRef<(page: number, svg: SVGSVGElement) => void>(() => {});
  const onJumpRef = useRef(onJump);
  onJumpRef.current = onJump;
  /** Set once the word shards can be fetched; mountPage's tap listener calls it. */
  const placeNoteRef = useRef<(page: number, key: string, x: number, y: number) => void>(() => {});
  const onMarkWordRef = useRef(onMarkWord);
  onMarkWordRef.current = onMarkWord;
  const markWordRef = useRef<(page: number, svg: SVGSVGElement, key: string, x: number, y: number) => void>(() => {});
  const onPickSignRef = useRef(onPickSign);
  onPickSignRef.current = onPickSign;
  const onOpenWordRef = useRef(onOpenWord);
  onOpenWordRef.current = onOpenWord;
  const openWordsOfRef = useRef(openWordsOf);
  openWordsOfRef.current = openWordsOf;
  const onCropRef = useRef(onCrop);
  onCropRef.current = onCrop;
  const onCornerHoldRef = useRef(onCornerHold);
  onCornerHoldRef.current = onCornerHold;

  // A hold on a printed corner, timed the way a hold on a verse is: pressed,
  // kept still past the hold time, let go. A quick tap passes through to the
  // leaf, so the bookmark tool still takes a tap anywhere on the page.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let press: { which: Corner; page: number; el: HTMLElement; x: number; y: number; t: number } | null = null;
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-running-head]");
      const host = el?.closest<HTMLElement>("[data-host-page]");
      const which = el?.dataset.runningHead as Corner | undefined;
      press = el && host && which ? { which, page: Number(host.dataset.hostPage), el, x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
    };
    const onUp = (e: PointerEvent) => {
      const from = press;
      press = null;
      if (!from || e.timeStamp - from.t < LONG_PRESS_MS) return;
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > TAP_SLOP_PX) return;
      onCornerHoldRef.current?.({ which: from.which, page: from.page, around: from.el.getBoundingClientRect() });
    };
    const onCancel = () => {
      press = null;
    };
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onCancel);
    return () => {
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onCancel);
    };
  }, []);
  /** The harakat tool's pointer: ring the nearest sign, or (on a click) take it. Set below, beside the sign data. */
  const reachSignRef = useRef<(page: number, svg: SVGSVGElement, x: number, y: number, e: PointerEvent, take: boolean) => void>(
    () => {},
  );
  const openWordRef = useRef<(page: number, svg: SVGSVGElement, key: string, x: number, y: number) => void>(() => {});
  const [loupe, setLoupe] = useState<Loupe | null>(null);
  // The magnifier belongs to the harakat tool alone.
  useEffect(() => {
    if (tool !== "sign") setLoupe(null);
  }, [tool]);
  /** Draws a page's mistakes once its word and sign data are in (set below, where those are fetched). */
  const paintMistakesRef = useRef<(page: number, svg: SVGSVGElement) => void>(() => {});
  const onJuzTurnRef = useRef(onJuzTurn);
  onJuzTurnRef.current = onJuzTurn;
  // The wheel's two accumulators — core owns the rule, this is just where the
  // state lives between events. Two of them, not one: a page flick and a juz
  // flick are different gestures, and travel accumulated toward one must not
  // spend the other when the reader's other hand finds the Shift key mid-flick.
  const wheelTurnRef = useRef<WheelTurnState>(WHEEL_TURN_REST);
  const juzTurnRef = useRef<WheelTurnState>(WHEEL_TURN_REST);
  // Read by mountPage, which runs async and must not close over a stale skin.
  const skinRef = useRef(skin);
  skinRef.current = skin;
  // How the two opening pages fill their paper: read at mount, and every page
  // already drawn is laid out again when the reader changes it in settings.
  const openingText = useOpeningText();
  const openingTextRef = useRef(openingText);
  openingTextRef.current = openingText;
  const tajweedRef = useRef(tajweedLookup);
  tajweedRef.current = tajweedLookup;
  // Same reason: mountPage decides a leaf's free edge after an await.
  const totalRef = useRef(total);
  totalRef.current = total;
  // Read by `applyTransform`, which runs from gestures and tweens, not renders.
  const boundRef = useRef(bound);
  boundRef.current = bound;
  const startZoomRef = useRef(startZoom);
  startZoomRef.current = startZoom;
  // How a verse a little too tall for the room above the note is shown whole.
  const longVerse = useLongVerse();
  const longVerseRef = useRef(longVerse);
  longVerseRef.current = longVerse;
  // Where the page goes beside a card docked over one side: into the room the
  // card leaves, or kept in the window's middle and drawn smaller (⑪).
  const cardRoom = useCardRoom();
  const cardRoomRef = useRef(cardRoom);
  cardRoomRef.current = cardRoom;
  // How far that card really reaches in from each side, when the page is
  // measured as if both sides were covered to keep it in the middle.
  const realCoverRef = useRef<{ left: number; right: number } | null>(null);
  // And the same reason again, for the one mark that is owed to a page the
  // reader is not on. See the breadcrumb effect below for what went wrong.
  const breadcrumbRef = useRef(breadcrumbKey);
  breadcrumbRef.current = breadcrumbKey;
  const rangeKeysRef = useRef(rangeKeys);
  rangeKeysRef.current = rangeKeys;
  // The passage the current page's ink was last drawn for, so a drag that has
  // already painted is not painted twice (the wipe would play again).
  const inkedRangeRef = useRef<string | null>(null);

  /*
   * The fold. Its *existence* is React state — a band that is not crossing does
   * not exist in the DOM — and everything after that is imperative, for the same
   * reason pan and zoom are: a re-render per animation frame is a re-render of a
   * 170 KB inline SVG's parent. Two renders per turn, one to insert and one to
   * remove, and the 240 ms in between is a CSS transition on `transform`.
   *
   * `foldRef` mirrors the state for the ref callback, which runs during commit
   * and needs to know which way the band is travelling before the effect queue.
   * `turnRef` is the generation counter that makes interruption a *re-target*
   * rather than a second fold: any awaiting step of an older turn sees a bumped
   * number and drops out, leaving the newer turn the only owner of the one band
   * (§3.4 rule 1). `armedRef` is what stops a re-target restarting the sweep
   * from the screen edge — the band continues from wherever it is.
   */
  const [fold, setFold] = useState<Fold3 | null>(null);
  const foldRef = useRef<Fold3 | null>(null);
  // Read when a turn starts, so a switch in settings takes effect on the next one.
  const turnStyleRef = useRef(turnStyle);
  turnStyleRef.current = turnStyle;
  const foldElRef = useRef<HTMLDivElement | null>(null);
  const armedRef = useRef(false);
  const turnRef = useRef(0);
  // The turn already decided and not yet landed, and the one a new stroke
  // landed for it. A flick made while the last page is still landing starts
  // from the page arriving, not the one leaving (docs/PLAN.md, item 86): the
  // stroke lands that turn at once rather than taking its band from under it,
  // and the turn, finding itself overtaken, still says its page arrived.
  const flyingRef = useRef<{ gen: number; next: number } | null>(null);
  const landedEarlyRef = useRef(0);
  // An overtaken turn whose page had not arrived when the new stroke began: it
  // lands when the page comes, unless a newer move has the stage by then, and
  // says so only then. Answering "not landed" at once sent the app back to the
  // page leaving, so the second of two quick flicks asked for the same page
  // again and the two turned one page between them.
  const catchUpRef = useRef<{ gen: number; landed: Promise<boolean> } | null>(null);
  const foldTargetRef = useRef(foldTarget);
  foldTargetRef.current = foldTarget;
  const coverTopRef = useRef(coverTop);
  coverTopRef.current = coverTop;
  const coverSideRef = useRef(coverSide);
  coverSideRef.current = coverSide;
  const railBottomRef = useRef(railBottom);
  railBottomRef.current = railBottom;
  /** The lift above a phone note (below), for the resize observer declared before it. */
  const liftRef = useRef<() => void>(() => {});
  /*
   * The step an edge grab latched, held between the grab going down and coming
   * up (see the edge verbs on the handle): begin latches which way the grabbed
   * edge turns, and release asks the commit rule whether the drag earned it. Null whenever no
   * edge is being held.
   */
  const edgeStepRef = useRef<1 | -1 | null>(null);
  /*
   * The next turn was already shown by hand: the peel carried the corner all
   * the way over (EdgeGrabRails), so the pages underneath are on screen and a
   * band sweeping across them now would play the turn a second time. Read and
   * cleared by the one turn that follows.
   */
  const quietTurnRef = useRef(false);
  /*
   * The turn the finger is currently holding open (`page-transition.md` §3.2,
   * `tracking`). Null whenever no drag has latched `"turn"`.
   *
   * `step` and `dir` are fixed at the frame the ladder latched and never
   * re-derived: the classifier already decided this stroke is a turn and which
   * way it goes, and a thumb that curves back past its own start must not flip
   * the band around — that is the page changing its mind under a finger that is
   * still down. `drawn` is false for the turns that are real but invisible
   * (reduced motion, a crease on a spread), which still commit on release; the
   * band is the picture, not the gesture.
   */
  const dragTurnRef = useRef<{
    gen: number;
    step: 1 | -1;
    dir: TurnDir;
    drawn: boolean;
  } | null>(null);

  /*
   * The skin swap itself: classes on and classes off, on every mounted page.
   * No geometry is read or written here — that is the whole promise of spec §8,
   * and `geometrySignature` in @hifth/core is what holds it to it. Cheap enough
   * to run synchronously on toggle (a page is ~15 polygons), which is what makes
   * "instant" in the exit criterion true rather than aspirational.
   */
  useEffect(() => {
    for (const mp of pagesRef.current.values()) mp.hl.setSkin(skin, tajweedLookup);
  }, [skin, tajweedLookup]);

  // The one imperative transform. Gestures and the hop tween both write here.
  const view = useRef<View>({ x: 0, y: 0, z: 1 });
  // What the current stroke turned out to mean, latched by `nextIntent` (core
  // gestures.ts), plus where a marquee started in SVG user units. Refs, not
  // state: a gesture must never cost a render.
  const intentRef = useRef<PointerIntent>("none");
  const marqueeStartRef = useRef<{ x: number; y: number } | null>(null);
  /**
   * The word run being dragged out inside the selected ayah (word-C), or null.
   *
   * `anchor` is the word the hold landed on and does not move; `cursor` follows
   * the finger. Held as the *print's* indices — the same numbers the `#w` key
   * carries — so the key is formed by naming them rather than by translating
   * anything, and both ends stay meaningful if the drag runs backwards.
   */
  const wordRunRef = useRef<WordRun | null>(null);
  /** Lays a link's words on its verse; set beside `landWords`, read by `navigateTo`. */
  const showWordsRef = useRef<
    (page: number, key: string, words: readonly [number, number], still: () => boolean) => void
  >(() => {});
  /**
   * `<edition>/<page>` → its word shard, once fetched; `null` marks a page whose
   * shard missed, so a second long-press does not re-ask the network for a file
   * that is not there. Kept here rather than on `MountedPage` because a shard
   * outlives the mount: the LRU may drop a page's DOM while the reader is still
   * hopping around it, and 3.6 KB of numbers is not worth re-fetching for that.
   */
  const wordShardsRef = useRef(new Map<string, WordIndex | null>());
  /** Shard fetches in flight, so a fast second press shares the first's request. */
  const wordPendingRef = useRef(new Map<string, Promise<WordIndex | null>>());
  const tweenRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  /** Says the glide under way is over, whether it got there or was cut short. */
  const tweenDoneRef = useRef<(() => void) | null>(null);
  /**
   * How far outside the clamp the glide under way may still go, shrinking to
   * nothing as it runs: the room a closing note took away (docs/PLAN.md, item
   * 71). Null when no glide started outside it, which is nearly always.
   */
  const glideSlackRef = useRef<{ x: number; y: number } | null>(null);
  /*
   * The stage and the page inside it, last time anyone asked.
   *
   * Cached rather than read per frame on purpose. `clampView` needs four
   * numbers, all four come from layout, and reading layout inside a RAF tween or
   * a drag handler is a read straight after a write to the very element being
   * measured — the forced-synchronous-layout shape the perf budget exists to
   * keep out. None of the four can change without a gesture, a hop or a resize
   * starting first, so they are measured when one does (`measureFit`) and reused
   * for the frames in between.
   */
  const fitRef = useRef<StageFit | null>(null);
  /** The open book's measures for its slide (`measureFit` writes, `applyTransform` reads). */
  const bookRestRef = useRef<{ left: number; paper: number; room: number; card: number | null; verse: { left: number; right: number } | null } | null>(null);

  /**
   * Measure the stage box and the current page's laid-out box.
   *
   * The *layer* is the stage box that matters, not the stage itself: the layer
   * is the element the host is laid out in, so the layer's top-left is where
   * `translate3d(0,0)` puts the page, and the clamp has to speak the same
   * coordinates the transform does. The stage's own padding is outside it, which
   * is exactly why it stays a gutter and never gets eaten by a pan.
   *
   * `offsetWidth`/`offsetHeight`, not `clientWidth`/`clientHeight`: the leaf now
   * has a border (its edge — PageStage.module.css) and the transform scales the
   * *border* box. The padding box is 2×2px smaller, so measuring it hands
   * `clampView` a leaf smaller than the one on screen: at rest that is 2px off
   * centre, and in the overflow regime it is 4px of scripture that slides under
   * the fold and cannot be panned back.
   */
  const measureFit = useCallback((): StageFit | null => {
    const layer = layerRef.current;
    const cur = pagesRef.current.get(currentPageRef.current);
    if (!layer || !cur) return null;
    const box = layer.getBoundingClientRect();
    // Kept in the window's middle, the page is held clear of the card's reach
    // on both sides; the buttons beside it still stand by the real card.
    // Not where that would draw the page at under half the reader's own size:
    // on an iPad mini on its side the list takes 460 of 1133 pixels, and the
    // page came out a quarter of its width. There it slides aside instead.
    const side = sideCoverOf(coverSideRef.current, box);
    const reach = Math.max(side.coverLeft ?? 0, side.coverRight ?? 0);
    // A link's glide still under way is going to the reader's own size, not
    // leaving from it: read at its start, a short laptop window with one page
    // passed the check and drew the page a third of its size (PLAN 116).
    const own = ownZoomRef.current?.from ?? hopRef.current?.target.z ?? view.current.z;
    const room = box.width - 2 * reach - 2 * LIFT_SLACK;
    const even =
      cardRoomRef.current === "smaller" && !boundRef.current && reach > 0 && room >= MIDDLE_LEAST * cur.host.offsetWidth * own;
    realCoverRef.current = even ? { left: side.coverLeft ?? 0, right: side.coverRight ?? 0 } : null;
    const fit: StageFit = {
      contentWidth: cur.host.offsetWidth,
      contentHeight: cur.host.offsetHeight,
      stageWidth: box.width,
      stageHeight: box.height,
      coverBottom: coverTopRef.current === null ? 0 : Math.max(0, box.bottom - coverTopRef.current),
      ...(even ? evenSides(side) : side),
    };
    fitRef.current = fit;
    // Where the open book's right-hand page would stand with the book unslid,
    // for `applyTransform` to slide it by without measuring every frame: the
    // layer's left with the book's slide added back, the printed page's right
    // edge inside the host at full size (the host also carries the leaf's
    // drawn fore-edge, which is not where the lines begin), and the right of
    // the room the book lies in.
    const book = stageRef.current?.closest<HTMLElement>("[data-book]") ?? null;
    const svgBox = cur.svg.getBoundingClientRect();
    const hostBox = cur.host.getBoundingClientRect();
    bookRestRef.current = book
      ? {
          left: box.left + Number(book.dataset.shift ?? 0),
          paper: (svgBox.right - hostBox.left) / (view.current.z || 1),
          card: leftCardEdge(),
          verse: litAcross(cur.host, hostBox.left, view.current.z || 1),
          room: book.parentElement?.getBoundingClientRect().right ?? window.innerWidth,
        }
      : null;
    return fit;
  }, []);

  // Tell the overlay where the paper is, so a thing that belongs *to* the
  // paper — the folded corner, the red seam — can sit on it while the ribbons
  // stay put. Written on the overlay's own small frame, not the stage, so a
  // pinch does not restyle every glyph on the page each frame. The transform
  // origin is the host's top-left and the host is laid out at the layer's
  // top-left, so the layer's offset plus the translate is the leaf's corner.
  const writeLeaf = useCallback(() => {
    const cur = pagesRef.current.get(currentPageRef.current);
    const frame = overlayRef.current;
    const layer = layerRef.current;
    if (!frame || !layer) return;
    if (!cur) {
      // A page that has only just come on the stage, as a turn lands, is not
      // laid out yet, so it cannot say where its paper's top is; its corner
      // stood at the top of the box, ten points high, for the frames until it
      // was (owner, 2026-12-29: a corner that blinked as the turn ended). At
      // rest both pages of the open book stand at the same height, size and
      // zoom, so it borrows the facing page's until its own is known. Not its
      // place across: zoomed in, the two pages stand apart (a borrowed one stood
      // 95 points off, 2026-12-29). A page wider than its half is held at the
      // fold (`applyTransform`), so a left-hand page starts that much further out.
      const facing = [...(stageRef.current?.closest("[data-book]")?.querySelectorAll<HTMLElement>("[data-free-side]") ?? [])].find(
        (f) => f !== frame && f.style.getPropertyValue("--leaf-y"),
      );
      if (!facing) return;
      for (const name of ["--leaf-y", "--leaf-z", "--leaf-w", "--leaf-h"]) {
        frame.style.setProperty(name, facing.style.getPropertyValue(name));
      }
      const room = layer.offsetWidth - parseFloat(facing.style.getPropertyValue("--leaf-w"));
      const x = foldEdgeOf(currentPageRef.current, totalRef.current) === "right" ? Math.min(0, room) : view.current.x;
      frame.style.setProperty("--leaf-x", `${layer.offsetLeft + x}px`);
      return;
    }
    const { x, y, z } = view.current;
    frame.style.setProperty("--leaf-x", `${layer.offsetLeft + x}px`);
    frame.style.setProperty("--leaf-y", `${layer.offsetTop + y}px`);
    frame.style.setProperty("--leaf-z", String(z));
    frame.style.setProperty("--leaf-w", `${cur.host.offsetWidth * z}px`);
    frame.style.setProperty("--leaf-h", `${cur.host.offsetHeight * z}px`);
  }, []);

  // The overlay's frame can come after the page itself (a turn lands, and the
  // corner arrives a moment later), so it is told where the paper is the moment
  // it is attached, not only when the page changes (owner, 2026-12-29).
  const attachOverlay = useCallback(
    (el: HTMLDivElement | null) => {
      overlayRef.current = el;
      if (el) writeLeaf();
    },
    [writeLeaf],
  );

  const applyTransform = useCallback(() => {
    const cur = pagesRef.current.get(currentPageRef.current);
    if (!cur) return;
    // Every write goes through the clamp, not just the ones that compute a
    // target. A hop that lands correctly and a drag that then shoves the page
    // into the void is not a fixed stage; and the tween's own intermediate
    // frames are lerped between two legal views at a zoom that is neither of
    // theirs, which is legal for neither.
    const fit = fitRef.current;
    const slack = glideSlackRef.current;
    if (fit) view.current = slack ? clampViewWithSlack(view.current, fit, slack) : clampView(view.current, fit);
    // A leaf of an open book that is wider than its box stays pinned at the fold
    // across: the gutter edge of the page sits on the gutter, and the rest runs
    // outward over the desk. Without this a sideways pan, or a zoom about any
    // other point, would slide one page across the other (#148).
    const edge = boundRef.current ? foldEdgeOf(currentPageRef.current, totalRef.current) : null;
    const over = fit && edge ? fit.contentWidth * view.current.z - fit.stageWidth : 0;
    if (over > 0) view.current = { ...view.current, x: edge === "left" ? 0 : -over };
    // The whole book then slides left as far as the right-hand page runs past
    // the room it has, so the starts of its lines, at its outer edge, stay on
    // the screen (docs/PLAN.md, item 100; `zoom-across.ts`). Written here, in
    // the same frame as the page, by the right-hand leaf alone, from what
    // `measureFit` measured; a leaf on its own puts the book back.
    const book = stageRef.current?.closest<HTMLElement>("[data-book]") ?? null;
    const rest = bookRestRef.current;
    if (book && edge !== "right") {
      const was = Number(book.dataset.shift ?? 0);
      const z = view.current.z;
      const at = (x: number) => (rest?.left ?? 0) + view.current.x + x * z;
      const shift =
        edge === "left" && rest
          ? bookShift(
              savedZoomAcross(),
              at(rest.paper),
              rest.room,
              rest.card === null || !rest.verse
                ? undefined
                : {
                    card: rest.card,
                    lines: { left: at(rest.verse.left), right: at(rest.verse.right) },
                    screen: window.innerWidth,
                  },
            )
          : 0;
      if (Math.abs(shift - was) > 0.25) {
        book.style.transform = shift > 0 ? `translateX(${-shift}px)` : "";
        if (shift > 0) book.dataset.shift = String(shift);
        else delete book.dataset.shift;
      }
    }
    // And says so, because the stage and the book both clip to their own box and
    // have to stop doing so on the outer side while a page hangs over the desk.
    const stageEl = stageRef.current;
    if (stageEl) stageEl.toggleAttribute("data-spills", over > 0.5);
    if (fit) {
      const cover = realCoverRef.current ?? { left: fit.coverLeft ?? 0, right: fit.coverRight ?? 0 };
      // From where the page stands: centred in what the card leaves, the two
      // sides are the same; kept in the window's middle, the side away from
      // the card has all of its room.
      const width = fit.contentWidth * view.current.z;
      const left = Math.max(0, view.current.x - cover.left);
      const right = Math.max(0, fit.stageWidth - cover.right - view.current.x - width);
      onSlackRef.current?.({ left, right }, cover);
    }
    const { x, y, z } = view.current;
    cur.host.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${z})`;
    writeLeaf();
  }, [writeLeaf]);

  // Switched between the line starts and the fold in the info panel, the book
  // slides there, or back, on the spot rather than at the next press.
  const zoomAcross = useZoomAcross();
  useEffect(() => {
    applyTransform();
  }, [zoomAcross, applyTransform]);

  // The stage's margin sits on the page's free side, so it moves across when a
  // turn lands on a page of the other side, and the layer with it. A turn can
  // write its last frame before the margin has moved, so where the overlay was
  // told the paper is gets written again once the page is on the screen:
  // without this the red seam came back about sixteen points inside the paper
  // after a turn forward and back, over the ends of the lines (2026-10-15,
  // walking an upright iPad mini). Only the overlay's: the page and the book's
  // slide are the turn's to place.
  useLayoutEffect(() => {
    writeLeaf();
  }, [page, writeLeaf]);

  /*
   * The cached fit is only as true as the box it was measured from.
   *
   * Everything else re-measures at the start of a gesture, which is correct
   * while the leaf's box is something only the window can change. It stopped
   * being that when the spread learned to close to one leaf: the leaf widens to
   * the whole desk without a gesture on this stage at all, so the next frame
   * would clamp against the narrow box it had just stopped having — the page
   * pinned to an edge that is no longer where the clamp thinks it is, until
   * something else happened to fix it. The trigger has since moved from a zoom
   * to a toggle in the chrome, which if anything makes the case stronger: a
   * button press is not a gesture on this surface and would be noticed by
   * nothing here.
   *
   * Observing the layer rather than reacting to the prop keeps this a fact about
   * geometry: a window resize is the same event and was silently in the same
   * position before, one gesture behind the truth.
   */
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (!measureFit()) return;
      applyTransform();
      // A note is still up over the foot of a stage that has changed size —
      // the phone turned sideways — so its verse is brought up into what
      // still shows, the same as when the note arrived.
      if (coverTopRef.current !== null || coverSideRef.current !== null) liftRef.current();
    });
    ro.observe(layer);
    return () => ro.disconnect();
  }, [measureFit, applyTransform]);

  useEffect(() => {
    for (const mp of pagesRef.current.values()) fitDrawingToPage(mp.svg, openingText);
    if (measureFit()) applyTransform();
  }, [openingText, measureFit, applyTransform]);

  const cancelTween = useCallback(() => {
    if (tweenRef.current !== null) {
      cancelAnimationFrame(tweenRef.current);
      tweenRef.current = null;
      startTimeRef.current = null;
    }
    glideSlackRef.current = null;
    // A glide cut short still ends. Left waiting, whatever was to follow it
    // never ran: a link's verse was lit only once the page got there, so a
    // phone turned mid-glide (which glides again, to fit the new screen)
    // left the verse unlit for good.
    const done = tweenDoneRef.current;
    tweenDoneRef.current = null;
    done?.();
  }, []);

  /**
   * Zoom to `nz` while keeping whatever is under (`ox`, `oy`) — viewport
   * coordinates — exactly where it is. Every zoom on this stage lands here:
   * a two-finger pinch, the chrome's stepper through `setZoom`, and nothing
   * else. That is deliberate, and it is the second half of the fix below.
   *
   * **The *layer*, not the stage — `page-turning.md` §7 ⑨.**
   *
   * `view.x/y` are layer-relative: the layer is the element the host is laid
   * out in, so `translate3d(0,0)` puts the page at the layer's top-left and
   * `measureFit` reads that box and no other. Converting a gesture's origin
   * against the *stage* rect measures from one box into coordinates belonging
   * to another, and the difference is the stage's own padding — a gutter that
   * is deliberately outside the layer.
   *
   * The error is not constant, which is why it read as rounding: the anchor
   * arithmetic is `px − (px − x)·k`, so an origin off by `d` lands the page off
   * by `d·(1 − k)`. At rest it is zero. It grows with the zoom, and it grows in
   * the direction that pulls the page out from under the finger holding it.
   *
   * Measured before the fix at a 1.0 → 1.4 zoom: (0.0, −6.4) px on a 390 × 844
   * phone — `16 × (k − 1)` to the pixel, one `--stage-pad`. Zero horizontally
   * because §2.4 drops the padding on the leaf's bound side, and zero on both
   * axes at 1440 × 900 because the spread neutralises the padding entirely.
   * That is the whole reason it survived six loops: the defect was live on the
   * acceptance device and absent on the one a laptop shows you.
   *
   * Having *one* function is what keeps that fix fixed, and it now has to carry
   * the guard on its own. `ctrl`+wheel was the second caller and the one an e2e
   * could drive at a phone viewport where that padding is 16 px; it no longer
   * zooms anything (§7 ③, superseded), so the only remaining callers are a pinch
   * no driver can send and a stepper that exists only above the breakpoint,
   * where the spread zeroes `--stage-pad`. Which is to say: a second copy of this
   * arithmetic is a second place for the stage rect to creep back in, silently,
   * on a phone, where nothing is now looking. Do not write one — pass an origin.
   */
  const zoomAbout = useCallback(
    (nz: number, ox: number, oy: number, base: { z: number; x: number; y: number }) => {
      const layer = layerRef.current;
      if (!layer) return;
      const rect = layer.getBoundingClientRect();
      const px = ox - rect.left;
      const py = oy - rect.top;
      const k = nz / base.z;
      view.current.z = nz;
      view.current.x = px - (px - base.x) * k;
      view.current.y = py - (py - base.y) * k;
      applyTransform();
    },
    [applyTransform],
  );

  /**
   * Read a duration token in ms.
   *
   * Every duration in this component comes through here rather than from a
   * constant, and that is the whole of the reduced-motion story: `tokens.css`
   * already sets `--dur-fast`, `--dur-med` and `--dur-hop` to `0ms` under
   * `prefers-reduced-motion: reduce`, so "no fold, no fade, no tween" is one
   * media query in one file instead of a preference read in three components.
   * A zero here is not "animate instantly" — the callers branch on it and skip
   * inserting the band entirely, because a band that appears and vanishes inside
   * one frame is a flash, which is worse than nothing (§5.1).
   */
  const durationMs = useCallback((token: string, fallback: number): number => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
    const ms = raw.endsWith("ms") ? parseFloat(raw) : parseFloat(raw) * 1000;
    return Number.isFinite(ms) ? ms : fallback;
  }, []);

  const hopDurationMs = useCallback((): number => durationMs("--dur-hop", 460), [durationMs]);

  /** RAF-tween `view` from its current value to `target`. Interruptible. */
  const tweenTo = useCallback(
    (target: View): Promise<void> => {
      cancelTween();
      measureFit();
      const from = { ...view.current };
      const duration = hopDurationMs();
      if (duration <= 0) {
        view.current = target;
        applyTransform();
        return Promise.resolve();
      }
      // A page standing where the room it had has just been taken away (a note
      // over its foot closed) leaves from there, not from the clamp's new
      // edge: each frame may still stand outside by what is left of that, so
      // the first frame is not a jump. Inside the room, as nearly every glide
      // starts, there is nothing to allow.
      const out = fitRef.current ? outsideClamp(from, fitRef.current) : { x: 0, y: 0 };
      const slackOf = (e: number) => (out.x || out.y ? { x: out.x * (1 - e), y: out.y * (1 - e) } : null);
      return new Promise((resolve) => {
        tweenDoneRef.current = resolve;
        const step = (now: number) => {
          if (startTimeRef.current === null) startTimeRef.current = now;
          const t = Math.min(1, (now - startTimeRef.current) / duration);
          const e = easeInOutCubic(t);
          view.current = lerpView(from, target, e);
          glideSlackRef.current = slackOf(e);
          applyTransform();
          if (t < 1) {
            tweenRef.current = requestAnimationFrame(step);
          } else {
            glideSlackRef.current = null;
            view.current = target;
            applyTransform();
            tweenRef.current = null;
            startTimeRef.current = null;
            tweenDoneRef.current = null;
            resolve();
          }
        };
        tweenRef.current = requestAnimationFrame(step);
      });
    },
    [applyTransform, cancelTween, hopDurationMs, measureFit],
  );

  /**
   * Send a glide under way somewhere else, from where it has got to. Whatever
   * was waiting for the glide to end waits for the new one instead: cut short,
   * it would go on as though the page had arrived.
   */
  const retarget = useCallback(
    (target: View) => {
      const done = tweenDoneRef.current;
      tweenDoneRef.current = null;
      void tweenTo(target).then(() => done?.());
    },
    [tweenTo],
  );

  /** Switch the visible page: toggle host visibility, re-point the transform. */
  const setCurrentPage = useCallback(
    (next: number) => {
      for (const [p, mp] of pagesRef.current) {
        mp.host.style.display = p === next ? "block" : "none";
      }
      currentPageRef.current = next;
    },
    [],
  );

  /**
   * Say what phase of a turn the stage is in, on the stage element itself.
   *
   * Written imperatively and deliberately absent from the JSX below: this is a
   * fact about an animation in flight, and putting it in React state would cost
   * a render at each of the four moments a turn passes through. Nothing in the
   * app styles off it — it is here so a test can watch a turn stall or retreat,
   * which are the two states that are otherwise invisible in a screenshot.
   */
  const setTurnPhase = useCallback((phase: string | null): void => {
    const stage = stageRef.current;
    if (!stage) return;
    if (phase) stage.dataset.turn = phase;
    else delete stage.dataset.turn;
  }, []);

  /**
   * Where the band sits at the three moments of a crossing, in physical px.
   *
   * Physical, not logical: the band enters on the side the finger would push it
   * from, and `loop-1.md` pins that to the *book's* direction, which does not
   * change when the UI language does. Read off the offsetParent rather than a
   * token so one element is correct whether it is sweeping a phone's single leaf
   * or a desktop spread's two (§3.5).
   */
  const sweepOf = useCallback((el: HTMLElement, dir: TurnDir) => {
    const span = el.parentElement?.clientWidth ?? 0;
    const width = el.offsetWidth;
    return {
      enter: dir === "forward" ? -width : span,
      exit: dir === "forward" ? span : -width,
      middle: (span - width) / 2,
    };
  }, []);

  /** Move the band, or place it with no transition when `ms` is 0. */
  const moveFold = useCallback((el: HTMLElement, x: number, ms: number): void => {
    el.style.transition = ms > 0 ? `transform ${ms}ms var(--ease-hop)` : "none";
    el.style.transform = `translate3d(${x}px, 0, 0)`;
  }, []);

  /**
   * Fade what crosses the page — the lift's shadow coming up and going, the
   * curled leaf clearing once the real page is under it. Opacity only: the
   * element stays where it was put.
   */
  const fadeFold = useCallback((el: HTMLElement, opacity: number, ms: number): void => {
    el.style.transition = ms > 0 ? `opacity ${ms}ms linear` : "none";
    el.style.opacity = String(opacity);
  }, []);

  /**
   * The lift's shadow sits on the edge the turn starts from and never travels:
   * the left edge for a forward turn (the side a forward band enters from) and
   * the right for a turn back.
   */
  const placeLift = useCallback((el: HTMLElement, dir: TurnDir): void => {
    const span = el.parentElement?.clientWidth ?? 0;
    const x = dir === "forward" ? 0 : span - el.offsetWidth;
    el.style.transition = "none";
    el.style.transform = `translate3d(${x}px, 0, 0)`;
  }, []);

  /**
   * Put the band in the DOM at its entry edge — on insert, and only on insert.
   *
   * A ref callback rather than an effect because it runs during commit, before
   * the browser paints: an effect would let the band paint for one frame at
   * `translateX(-100%)` of whatever width the *previous* state had. The
   * `armedRef` guard is what makes a second turn a **re-target**: an existing
   * band keeps its position and is simply given a new destination, which is how
   * a turn interrupted at 100 ms continues rather than jumping back to the edge.
   */
  const attachFold = useCallback(
    (el: HTMLDivElement | null): void => {
      foldElRef.current = el;
      if (!el) {
        armedRef.current = false;
        return;
      }
      if (armedRef.current) return;
      const state = foldRef.current;
      if (!state) return;
      armedRef.current = true;
      if (state.style === "lift") {
        placeLift(el, state.dir);
        fadeFold(el, 0, 0);
      } else {
        moveFold(el, sweepOf(el, state.dir).enter, 0);
      }
    },
    [fadeFold, moveFold, placeLift, sweepOf],
  );

  /** Wait for the band to exist and be placed, or give up after a few frames. */
  const armedFold = useCallback(async (gen: number): Promise<HTMLDivElement | null> => {
    for (let i = 0; i < 5; i += 1) {
      await nextFrame();
      if (turnRef.current !== gen) return null;
      if (foldElRef.current && armedRef.current) return foldElRef.current;
    }
    return null;
  }, []);

  /** The one-shot mount `ensurePage` de-duplicates. Never call it directly. */
  /**
   * The note tool's two listeners on one page. A tap under the note tool asks
   * for a pin (a tap, not a drag: the same slop the highlighter uses), and a
   * pin under any tool opens its note. Pins are not verses, so the
   * highlighter's own tap finds no verse on them and selects nothing. A second
   * finger makes the stroke a pinch, and nothing in a pinch is a tap.
   */
  const wireNotes = useCallback((svg: SVGSVGElement, targetPage: number, hl: Highlighter) => {
    let press: { x: number; y: number } | null = null;
    let manyFingers = false;
    svg.addEventListener("pointerdown", (e) => {
      if (e.isPrimary === false) {
        manyFingers = true;
        return;
      }
      manyFingers = false;
      press = { x: e.clientX, y: e.clientY };
    });
    svg.addEventListener("pointerup", (e) => {
      const from = manyFingers || fingersOnGlass.crowded ? null : press;
      press = null;
      const using = toolRef.current;
      // A second tap on the lit verse, when the reader chose it, opens the word
      // under the finger above the verse's drawer (selection-drawer ①).
      const wordOfLit = using === "select" && openWordsOfRef.current !== null;
      if (
        using === "read" ||
        (using === "select" && !wordOfLit) ||
        using === "highlight" ||
        using === "bookmark" ||
        using === "crop" ||
        using === "jump" ||
        !from
      )
        return;
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > TAP_SLOP_PX) return;
      if (
        (e.target as Element | null)?.closest(
          "[data-note-pin], [data-verse-dot], [data-confusion-mark], [data-wasl-mark], [data-jump-arrow], [data-intro-badge], [data-verse-number]",
        )
      )
        return;
      const at = hl.svgPointFromClient(e.clientX, e.clientY);
      if (!at) return;
      // The harakat tool takes the sign its magnifier rings, whichever verse
      // it is on, so it does not need the verse under the pointer.
      if (using === "sign") {
        reachSignRef.current(targetPage, svg, at.x, at.y, e, true);
        return;
      }
      const key = hl.pressedKey;
      if (!key) return;
      if (wordOfLit) {
        if (key === openWordsOfRef.current) openWordRef.current(targetPage, svg, key, at.x, at.y);
        return;
      }
      if (using === "word") openWordRef.current(targetPage, svg, key, at.x, at.y);
      else if (using === "note") placeNoteRef.current(targetPage, key, at.x, at.y);
      else markWordRef.current(targetPage, svg, key, at.x, at.y);
    });
    // The harakat tool's magnifier follows the pointer with no press first:
    // the tool being on is what says a touch means "take a sign".
    svg.addEventListener("pointermove", (e) => {
      if (toolRef.current !== "sign") return;
      const at = hl.svgPointFromClient(e.clientX, e.clientY);
      if (at) reachSignRef.current(targetPage, svg, at.x, at.y, e, false);
    });
    svg.addEventListener("pointerleave", () => {
      if (toolRef.current === "sign") setLoupe(null);
    });
    const pinOf = (e: Event) => (e.target as Element | null)?.closest("[data-note-pin]")?.getAttribute("data-note-id");
    // A note dot and a jump mark both open a list about their verse beside them.
    const dotOf = (e: Event) =>
      (e.target as Element | null)?.closest("[data-verse-dot], [data-confusion-mark], [data-wasl-mark], [data-jump-arrow]");
    const openDot = (dot: Element) => {
      const r = dot.getBoundingClientRect();
      const jump = !dot.hasAttribute("data-verse-dot");
      const open = jump ? onOpenJumpsRef.current : onOpenVerseNotesRef.current;
      open?.(dot.getAttribute("data-verse-key") ?? "", { top: r.top, bottom: r.bottom, x: r.left + r.width / 2 });
    };
    const introOf = (e: Event) => (e.target as Element | null)?.closest("[data-intro-badge]");
    const openIntro = (badge: Element) => onOpenIntroRef.current?.(Number(badge.getAttribute("data-surah")));
    // A verse's number opens the menu of what to read on it, beside the number.
    // The note dot and jump mark sit on its shoulders and are asked first.
    const numberOf = (e: Event) => (e.target as Element | null)?.closest("[data-verse-number]");
    // The verse's own shapes on this page, so the menu can stand clear of all
    // of it: the number is at the verse's end, under its last words only.
    const verseBox = (key: string): DOMRect | undefined => {
      const [s, a] = (key.split("/").pop() ?? "").split(":");
      const parts = [...svg.querySelectorAll(`.ayahPolygon[surah="${s}"][ayah="${a}"]`)].map((p) =>
        p.getBoundingClientRect(),
      );
      if (parts.length === 0) return undefined;
      const left = Math.min(...parts.map((r) => r.left));
      const top = Math.min(...parts.map((r) => r.top));
      const right = Math.max(...parts.map((r) => r.right));
      const bottom = Math.max(...parts.map((r) => r.bottom));
      return new DOMRect(left, top, right - left, bottom - top);
    };
    // Looked up by its key each time: the numbers are drawn again when the
    // selection moves, so the one pressed may not be the one there now.
    const openMenu = (n: Element) => {
      const key = n.getAttribute("data-verse-key") ?? "";
      const locate = (): VerseSpot | null => {
        const now = svg.querySelector(`[data-verse-number][data-verse-key="${key}"]`);
        const around = now?.getBoundingClientRect();
        if (!around || around.width === 0) return null;
        return { around, clear: verseBox(key) };
      };
      onOpenVerseMenuRef.current?.(key, locate);
    };
    // Under the eraser a pin or a jump mark is taken off, not opened.
    const erasedBy = (e: Event): Erased | null => {
      if (toolRef.current !== "erase") return null;
      const pin = pinOf(e);
      if (pin) return { pin };
      const mark = (e.target as Element | null)?.closest("[data-confusion-mark], [data-wasl-mark], [data-jump-arrow]");
      const key = mark?.getAttribute("data-verse-key");
      if (!mark || !key) return null;
      if (!mark.hasAttribute("data-jump-arrow")) return { jumps: key };
      const word = mark.getAttribute("data-from-word");
      return { jumps: key, word: word === null ? null : Number(word) };
    };
    svg.addEventListener("click", (e) => {
      const erased = erasedBy(e);
      if (erased) {
        e.stopPropagation();
        onEraseRef.current?.(erased);
        return;
      }
      const badge = introOf(e);
      if (badge) {
        e.stopPropagation();
        openIntro(badge);
        return;
      }
      const dot = dotOf(e);
      if (dot) {
        e.stopPropagation();
        openDot(dot);
        return;
      }
      const n = numberOf(e);
      if (n) {
        e.stopPropagation();
        openMenu(n);
        return;
      }
      const id = pinOf(e);
      if (!id) return;
      e.stopPropagation();
      onOpenNoteRef.current?.(id);
    });
    svg.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const erased = erasedBy(e);
      if (erased) {
        e.preventDefault();
        e.stopPropagation();
        onEraseRef.current?.(erased);
        return;
      }
      const badge = introOf(e);
      if (badge) {
        e.preventDefault();
        e.stopPropagation();
        openIntro(badge);
        return;
      }
      const dot = dotOf(e);
      const n = numberOf(e);
      const id = pinOf(e);
      if (!dot && !n && !id) return;
      e.preventDefault();
      e.stopPropagation();
      if (dot) openDot(dot);
      else if (n) openMenu(n);
      else if (id) onOpenNoteRef.current?.(id);
    });
  }, []);

  /**
   * Mark App's words again on `page`, if it holds the selected verse they sit
   * in. Asked after the page is drawn and after the selection is redrawn, both
   * of which start from no words; the band is re-checked when the word shard
   * lands, in case the selection or the words moved on meanwhile.
   */
  const remarkWords = useCallback(
    (page: number, mp: { hl: Highlighter; svg: SVGSVGElement }) => {
      const words = markedWordsRef.current;
      if (!resolver || !words || words.key !== selectedKeyRef.current) return;
      if (resolver.resolve(words.key)?.page !== page) return;
      void ensureWords(resolver.edition, page).then((idx) => {
        if (!idx || markedWordsRef.current !== words || selectedKeyRef.current !== words.key) return;
        if (!mp.svg.isConnected) return;
        inkWords(mp, idx.bandsFor(words.key, words.from, words.to), words.from, words.to);
      });
    },
    [resolver],
  );

  const mountPage = useCallback(
    async (targetPage: number): Promise<MountedPage | null> => {
      const layer = layerRef.current;
      if (!layer) return null;
      let markup: string;
      try {
        markup = await loadPageSvg(resolver.edition, targetPage);
      } catch {
        return null; // unvendored / fetch failed — caller degrades gracefully
      }
      // A rival mount may have landed this same page while our fetch was in
      // flight — the cold-link race the comment in `ensurePage` describes, but
      // also StrictMode's remount after it cleared the pending map. Everything
      // below is synchronous, so re-reading the Map here (after the last await)
      // and yielding to the winner is airtight: the caller that sets the Map
      // first runs straight through to its `set` before this line runs again.
      const landed = pagesRef.current.get(targetPage);
      if (landed) return landed;
      const host = document.createElement("div");
      host.className = styles.host ?? "";
      // Which of this leaf's edges is free. Per *mounted page*, not per visible
      // page: several pages are mounted at once for the DOM budget, and a hop
      // target on the other half of the spread has a different free edge than
      // the page you are on. `null` for a page outside the print — those never
      // get the attribute, and the rounded/fore-edge rules never match.
      const side = leafSideOf(targetPage, totalRef.current);
      if (side) host.dataset.leaf = side;
      // Which page this host carries. Nothing in the app reads it; the dev-only
      // store overlay (`qul-diff/overlay.ts`) finds hosts by it. Not `data-page`:
      // the leaf around the host already carries that, and a second element with
      // it made the page-shape check count every page twice.
      host.dataset.hostPage = String(targetPage);
      host.style.display = "none";
      host.innerHTML = markup;
      const svgEl = host.querySelector("svg");
      if (!svgEl) return null;
      // A group, not an img: the page contains focusable ayah "buttons", and an
      // img must be a leaf (axe: "img must not have focusable descendants").
      svgEl.setAttribute("role", "group");
      svgEl.setAttribute("aria-labelledby", `page-label-${targetPage}`);
      hideDrawingFromReaders(svgEl as unknown as SVGSVGElement);
      svgEl.classList.add(styles.svg ?? "");
      fitDrawingToPage(svgEl as unknown as SVGSVGElement, openingTextRef.current);
      printRunningHeads(host, svgEl, targetPage, resolver, tRef.current);
      layer.appendChild(host);

      const hl = new Highlighter(svgEl as unknown as SVGSVGElement, resolver, targetPage, {
        labelFor: (key) => labelForRef.current(key),
      });
      hl.onSelect((key, _granularity, how) => onSelectRef.current(key, how));
      // A page mounted while the skin is on must arrive wearing it, or turning a
      // page would flash plain until the effect below caught up.
      hl.setSkin(skinRef.current, tajweedRef.current);
      const mp: MountedPage = { host, svg: svgEl as unknown as SVGSVGElement, hl };
      pagesRef.current.set(targetPage, mp);
      // And the same for the breadcrumb, for a sharper reason than a flash. The
      // effect below draws it over whichever page is *already* mounted; it is
      // keyed on the crumb, not on the mounted set, and `pagesRef` is a ref, so
      // a page that arrives after it ran does not re-run it. Lose that race once
      // — a `?via=` deep link, where the origin page mounts alongside the target
      // — and the crumb never appears at all, for the life of the visit. Drawing
      // it here is the only place that knows the page has landed.
      const crumb = breadcrumbRef.current;
      if (crumb && resolver.resolve(crumb)?.page === targetPage) {
        hl.highlight(crumb, "crumb", "breadcrumb");
      }
      // And the passage, for the same reason again: a range link mounts its
      // page after the range is already known.
      const range = rangeKeysRef.current;
      if (range && range.some((k) => resolver.resolve(k)?.page === targetPage)) {
        hl.highlightRange(range, "hlt", "phrase");
      }
      // And the run's light or ring, for the same reason: the page a run jumps
      // or turns to often mounts after the verse it is reciting was set (items
      // 82 and 83).
      const heard = heardKeyRef.current;
      if (heard && resolver.resolve(heard)?.page === targetPage) {
        if (runMarkRef.current === "light") {
          hl.highlight(heard, "sel", "selection");
          lightPageRef.current = targetPage;
        } else if (runMarkRef.current === "ring") {
          hl.highlight(heard, "heard", "heard");
        }
      }
      // Pins, for the same reason as the crumb: the effect that redraws them
      // runs on a change of notes, not on a page arriving.
      const svg = svgEl as unknown as SVGSVGElement;
      // And the marked words, for the same reason: a page laid out again (an
      // iPad turned, one page to two) mounts after the words were marked.
      remarkWords(targetPage, { hl, svg });
      drawNotePins(svg, targetPage, notesRef.current, (n) => noteLabelRef.current?.(n) ?? n.key);
      paintMistakesRef.current(targetPage, svg);
      paintDotsRef.current(targetPage, svg);
      paintIntroRef.current?.(svg);
      const verses = paintVersesRef.current;
      if (verses) void ensureWords(resolver.edition, targetPage).then((idx) => verses(svg, idx));
      paintJumpsRef.current(targetPage, svg);
      wireNotes(svg, targetPage, hl);
      return mp;
    },
    [resolver, wireNotes, remarkWords],
  );

  /** Fetch + mount a page's SVG, returning its Highlighter (or null if unvendored). */
  const ensurePage = useCallback(
    (targetPage: number): Promise<MountedPage | null> => {
      const existing = pagesRef.current.get(targetPage);
      if (existing) return Promise.resolve(existing);
      // The mount is async, so `pagesRef` is still empty while a fetch is in
      // flight: two callers racing for the same page (the initial mount and a
      // cold-link `navigateTo`) would each append their own <svg>, leaving two
      // regions labelled `page-label-N` — a duplicated landmark, and the reason
      // the range deep-link e2e had to reach for `.first()`. In-flight mounts are
      // memoized so the second caller awaits the first instead of starting a rival.
      const pending = pendingRef.current.get(targetPage);
      if (pending) return pending;
      const mount = mountPage(targetPage);
      pendingRef.current.set(targetPage, mount);
      void mount.finally(() => pendingRef.current.delete(targetPage));
      return mount;
    },
    [mountPage],
  );

  /**
   * Center the current page's content in the stage (the reset view).
   *
   * There is no arithmetic left here: at z=1 the page is smaller than the stage
   * on both axes, and `clampView` answers "centred" for an axis that fits — so
   * asking for the origin and letting the clamp have it is the whole reset. The
   * hand-rolled `(stageWidth - contentWidth) / 2` that used to live here read
   * the *stage* rect — padding included — and translated a host the stage had
   * already centred, so the page sat one padding to the right of centre with its
   * far edge flush against the screen.
   */
  const centerCurrent = useCallback(() => {
    if (!measureFit()) return;
    view.current = { x: 0, y: 0, z: 1 };
    applyTransform();
  }, [applyTransform, measureFit]);

  /**
   * Land a page keeping whatever the reader was looking at, not resetting it.
   *
   * A *turn* is continuous reading: a reader zoomed into the third line of one
   * page, who turns the leaf, means to keep reading the third line of the next —
   * mus'haf pages are geometrically congruent (same box, same fifteen lines), so
   * the very same viewframes the same place on either. `centerCurrent` throws
   * that away and snaps back to the whole page at rest; this keeps `view.current`
   * and only re-clamps it against the incoming page's fit, so a zoom that was
   * valid stays valid and one that would now overhang is pulled back inside.
   *
   * At rest (z = 1, unzoomed) the clamp centres exactly as `centerCurrent` does,
   * so the common turn lands identically and "every road lands the leaves level"
   * still holds; the difference shows only once the reader has zoomed in. This is
   * the turn road only (`crossFade` mid-sweep and `land`); a hop, a deep link and
   * a cold open are relocations, not reading, and keep resetting to the page.
   */
  const reclampCurrent = useCallback(() => {
    const fit = measureFit();
    if (!fit) return;
    view.current = clampView(view.current, fit);
    applyTransform();
  }, [applyTransform, measureFit]);

  /*
   * A note risen over the foot of a phone's page moves the page, not the reader.
   *
   * When the cover arrives, the selected verse is brought up into the part still
   * showing if any of it is under the note — at the same magnification, so only
   * the page slides. When it goes, the page settles back inside the whole stage.
   * A hop still in flight is let finish first: cutting its motion short would
   * leave it never arriving, and it may have been the thing that selected the
   * verse to begin with.
   */
  const liftRaf = useRef(0);
  /**
   * The reader's own zoom, while a card has the page drawn a little smaller
   * (`to`): given back once nothing covers the page, unless the reader has
   * zoomed since. Closing the roots list had left the page smaller.
   */
  const ownZoomRef = useRef<{ from: number; to: number } | null>(null);
  /** A hop's glide while it is under way: where it is going, and the verse it frames. */
  const hopRef = useRef<{ target: View; bbox: Rect; lead: Rect | undefined } | null>(null);
  /*
   * Where `start` has to move so the verse in `bbox` shows in the part of the
   * stage the note leaves, beneath the hop chips; `start` itself when it
   * already does. Shared by the lift and the hop, so a link followed with the
   * note already up lands where the lift would have put it, in one move.
   */
  const aboveCover = useCallback(
    (bbox: Rect, ctx: FrameContext, fit: StageFit, start: View, lead: Rect | undefined): View => {
      let shown = fit.stageHeight - (fit.coverBottom ?? 0);
      // The band the hop chips float in, from the stage's top: a verse moved
      // up to the top of the screen stops beneath it, or its first line is
      // shown with the chips sitting on it (native-shell ⑩).
      const layerTop = layerRef.current?.getBoundingClientRect().top ?? 0;
      const head =
        railBottomRef.current === null ? 0 : Math.max(0, railBottomRef.current - layerTop + RAIL_CLEARANCE);
      const at = bboxToScreen(bbox, start, ctx);
      // On a phone held on its side the note stands at the foot of the page's
      // own box, mostly over the page bar, and covers little or none of it; the stage's
      // margin above the page and the strip down to the note's top are seen
      // too, and a long verse needs them (item 44). Its first line may go up
      // into the margin, short of the wash's own reach above the verse.
      const stage = stageRef.current?.getBoundingClientRect();
      const coverTop = coverTopRef.current;
      const low =
        isShortScreen(window.innerHeight) && stage && coverTop !== null && !boundRef.current
          ? { stage, coverTop }
          : null;
      const top = low && head === 0 ? -Math.max(0, layerTop - low.stage.top - WASH_REACH) : head;
      // The reader's other way (item 43): the note opens a little shorter and
      // the page keeps its zoom. Worked out from the note's full height, the
      // room it already gave added back, so the run its own shrinking sets
      // off gives the same answer.
      const shorter = longVerseRef.current === "shorter" && !boundRef.current && ((fit.coverBottom ?? 0) > 0 || low !== null);
      // On a phone held on its side the screen is short, and the page may come
      // down by a third (item 44).
      const share = nearFitShare(window.innerHeight);
      if (low) {
        // There a shorter note uncovers the page bar, not the verse, past the
        // page's foot: it gives what it can, and the page drawn smaller makes
        // up the rest.
        const rest = low.coverTop - (shorter ? noteRoom() : 0);
        const seen = Math.min(low.stage.bottom, rest) - layerTop;
        const give = shorter ? shortNoteGive(at.height, seen - top - LIFT_SLACK, low.stage.bottom - rest) : 0;
        giveNoteRoom(give);
        shown = seen + give;
      } else if (shorter) {
        const full = (fit.coverBottom ?? 0) + noteRoom();
        const roomy = fit.stageHeight - full;
        const give = nearFitRoom(at.height, roomy - head - LIFT_SLACK, full) ?? 0;
        giveNoteRoom(give);
        shown = roomy + give;
      } else giveNoteRoom(0);
      // And across: a card docked beside one page leaves only part of the
      // stage's width showing, and a verse under it is brought out too.
      const from = fit.coverLeft ?? 0;
      const to = fit.stageWidth - (fit.coverRight ?? 0);
      const across = at.x < from || at.x + at.width > to;
      // Kept in the window's middle beside a card (⑪), the whole page is
      // drawn small enough to stand clear of it, not only the verse.
      const room = to - from - 2 * LIFT_SLACK;
      const page = realCoverRef.current && (from > 0 || to < fit.stageWidth) ? roomZoom(fit.contentWidth, room, start.z) : null;
      if (!(at.y < top || at.y + at.height > shown) && !across && page === null) return start;
      let target = frameBboxToView(bbox, ctx, start.z, lead);
      // A verse only a little taller than that is drawn a little smaller
      // and shown whole, rather than lose its last line under the note. Not
      // with the book open: its two pages keep one zoom between them.
      const tall = bboxToScreen(bbox, target, ctx).height;
      const smaller = boundRef.current || (shorter && !low) ? null : nearFitZoom(tall, shown - top - LIFT_SLACK, target.z, share);
      // And one only a little wider than the room a card beside the page
      // leaves, the same way: 2:255 beside the roots list on a small iPad on
      // its side kept the ends of its lines under the card (plan item 92).
      const wide = bboxToScreen(bbox, target, ctx).width;
      const narrower = boundRef.current || !(from > 0 || to < fit.stageWidth) ? null : nearFitZoom(wide, to - from - 2 * LIFT_SLACK, target.z);
      const least = [smaller, narrower, page].reduce<number | null>((a, b) => (b === null ? a : a === null ? b : Math.min(a, b)), null);
      if (least !== null) {
        target = frameBboxToView(bbox, ctx, least, lead);
        const own = ownZoomRef.current;
        ownZoomRef.current = { from: own && own.to === start.z ? own.from : start.z, to: target.z };
      }
      // A verse taller than what shows beneath the chips starts at its
      // first line, just under them; one that fits is kept out from under
      // them too.
      const framed = bboxToScreen(bbox, target, ctx);
      if (framed.height > shown - top || framed.y < top) {
        target = clampView({ ...target, y: target.y - framed.y + top }, fit);
      }
      if (((fit.coverBottom ?? 0) > 0 || low) && framed.height > shown - top) onLiftShortRef.current?.();
      return target;
    },
    [],
  );
  const lift = useCallback(() => {
    cancelAnimationFrame(liftRaf.current);
    const bring = () => {
      const hop = tweenRef.current === null ? null : hopRef.current;
      if (tweenRef.current !== null && !hop) {
        liftRaf.current = requestAnimationFrame(bring);
        return;
      }
      const fit = measureFit();
      if (hop && fit) {
        // A note that rises while a link's glide is under way: send the glide
        // where the lift would have moved the verse, rather than let it land
        // zoomed in and then zoom back out — one move, not two. The hop still
        // waits for the glide, so it lights the verse once the page is there.
        const cur = pagesRef.current.get(currentPageRef.current);
        if (!cur) return;
        const ctx = { ...fit, viewBoxWidth: viewBoxWidthOf(cur.svg), text: textBoxOf(cur.host, cur.svg) };
        const target = aboveCover(hop.bbox, ctx, fit, clampView(hop.target, fit), hop.lead);
        if (target.x === hop.target.x && target.y === hop.target.y && target.z === hop.target.z) return;
        hop.target = target;
        retarget(target);
        return;
      }
      const cur = pagesRef.current.get(currentPageRef.current);
      if (!fit || !cur) return;
      let target = clampView(view.current, fit);
      // An open introduction is about its surah's name, not the selected verse.
      const name = introSurahRef.current === null
        ? null
        : cur.svg.querySelector<SVGGElement>(`[data-intro-badge][data-surah="${introSurahRef.current}"]`);
      // While a run is reciting, the verse the room is listening to is the one
      // kept in sight; one on a page not showing leaves the chosen verse's place.
      const heard = heardKeyRef.current;
      const key = name
        ? null
        : heard && cur.hl.resolve(heard)?.elementIds.length
          ? heard
          : selectedKeyRef.current;
      const ids = key ? cur.hl.resolve(key)?.elementIds : undefined;
      const bbox = name ? nameBoxOf(name) : ids?.length ? cur.hl.bboxOf(ids) : null;
      // Nothing covers the page any more: a page a card had drawn smaller
      // goes back to the reader's own size, the verse framed as it was.
      const own = ownZoomRef.current;
      // A note on a phone held on its side stands below the page's box, and
      // still counts (item 44).
      const below = isShortScreen(window.innerHeight) && coverTopRef.current !== null;
      const covered = (fit.coverBottom ?? 0) > 0 || (fit.coverLeft ?? 0) > 0 || (fit.coverRight ?? 0) > 0 || below;
      if (own && !covered) ownZoomRef.current = null;
      const back = own !== null && !covered && own.to === view.current.z;
      if (bbox) {
        const ctx = { ...fit, viewBoxWidth: viewBoxWidthOf(cur.svg), text: textBoxOf(cur.host, cur.svg) };
        const lead = firstLineOf(cur.svg, ids ?? []);
        target = back && own ? clampView(frameBboxToView(bbox, ctx, own.from, lead), fit) : aboveCover(bbox, ctx, fit, target, lead);
      } else {
        giveNoteRoom(0);
        // No verse to frame: the page alone is drawn to fit beside the card
        // kept in the window's middle (⑪), and given back about its middle.
        const room = fit.stageWidth - (fit.coverLeft ?? 0) - (fit.coverRight ?? 0) - 2 * LIFT_SLACK;
        const page = realCoverRef.current && covered ? roomZoom(fit.contentWidth, room, target.z) : null;
        const z = back && own ? own.from : page;
        if (z !== null) {
          if (page !== null) ownZoomRef.current = { from: own && own.to === target.z ? own.from : target.z, to: page };
          const scale = z / target.z;
          const mid = { x: fit.stageWidth / 2, y: fit.stageHeight / 2 };
          target = clampView({ z, x: mid.x - (mid.x - target.x) * scale, y: mid.y - (mid.y - target.y) * scale }, fit);
        }
      }
      const before = view.current.z;
      void tweenTo(target).then(() => {
        // The readout says the level the page is drawn at, as after a pinch.
        if (view.current.z !== before) onPinchZoomRef.current?.(view.current.z);
      });
    };
    bring();
  }, [aboveCover, measureFit, retarget, tweenTo]);
  liftRef.current = lift;
  // A verse's note turning into the introduction leaves the note's top where it
  // was, so the name is brought up when the introduction opens, too.
  useEffect(() => {
    if (introSurah !== null && coverTopRef.current !== null) lift();
  }, [introSurah, lift]);
  const coverSeen = useRef(coverTop);
  useEffect(() => {
    if (coverSeen.current === coverTop) return;
    coverSeen.current = coverTop;
    // A note that has gone gives back the room it gave up for the next one.
    if (coverTop === null) giveNoteRoom(0);
    lift();
  }, [coverTop, lift]);
  // A card docked beside one page arriving, going or changing width: the page
  // moves into the middle of what it leaves, or back to the middle of the
  // stage, and the selected verse comes out from under it.
  const sideSeen = useRef(coverSide);
  useEffect(() => {
    const was = sideSeen.current;
    if (was === coverSide || (was && coverSide && was.left === coverSide.left && was.right === coverSide.right)) return;
    sideSeen.current = coverSide;
    lift();
  }, [coverSide, lift]);
  // The reader choosing the other way while a card stands beside the page.
  const roomSeen = useRef(cardRoom);
  useEffect(() => {
    if (roomSeen.current === cardRoom) return;
    roomSeen.current = cardRoom;
    if (coverSideRef.current !== null) lift();
  }, [cardRoom, lift]);
  // The chips move when a list opens: from their column at the stage's side
  // onto the list's top row. The page was placed while they still stood in
  // the column, kept below where it ended, and a phone held sideways has too
  // little room above the list for that — the list covered the verse's last
  // line. So once they have moved, place the page again. The same when they
  // move onto the share card standing beside the page on a phone held
  // sideways: placed beneath the column, the verse's last line ran off the
  // page's foot (plan item 38).
  const railSeen = useRef(railBottom);
  useEffect(() => {
    if (railSeen.current === railBottom) return;
    railSeen.current = railBottom;
    if (coverTopRef.current === null && coverSideRef.current === null) return;
    lift();
  }, [railBottom, lift]);
  // A run moving on to its next verse, or ending: under a note or a list, the
  // verse now being recited comes out from under it, and once the run is over
  // the chosen verse has its place back (docs/PLAN.md, item 58).
  const heardSeen = useRef(heardKey);
  useEffect(() => {
    if (heardSeen.current === heardKey) return;
    heardSeen.current = heardKey;
    if (coverTopRef.current === null && coverSideRef.current === null) return;
    lift();
  }, [heardKey, lift]);
  // Another verse tapped while a note is up: the note turns to it, and the
  // verse comes into what the note leaves showing. Its note is often the same
  // height, so the note's own arrival never fires again, and held upright the
  // verse above was left with its first line hidden over the page's top
  // (docs/PLAN.md, item 70). A verse already in sight does not move.
  const chosenSeen = useRef(selectedKey);
  useEffect(() => {
    if (chosenSeen.current === selectedKey) return;
    chosenSeen.current = selectedKey;
    if (coverTopRef.current === null && coverSideRef.current === null) return;
    lift();
  }, [selectedKey, lift]);
  // A lift waiting on a glide is let wait until the stage goes. Each of the
  // three above used to cancel it on its next run, even a run that then found
  // nothing new and placed nothing: the card beside a sideways phone's page
  // reports its same span again as it settles, and that dropped the placement
  // the chips' move had asked for, leaving the verse's last line off the foot.
  useEffect(() => () => cancelAnimationFrame(liftRaf.current), []);

  /**
   * The one settle step every road onto a page ends with.
   *
   * Four roads bring a leaf onto the stage — a cold open, a deep link
   * (`showPage`), a hop (`navigateTo`) and a turn's landing (`land`) — and each
   * of them used to re-derive the same three lines by hand: stop whatever tween
   * is still writing the view, reveal the page, put it at fit at the layer
   * origin. Four defects in one desktop thread were each *one road* with the
   * step missing or mis-ordered: a juz jump whose incoming leaf flashed a
   * centring-offset high, the same flash on a turn's landing, a tap that shifted
   * the page, a zoom that landed off-centre — each found by eye, each fixed on
   * its own road, none of the fixes reaching the next road. A rule kept in four
   * places is kept in three, so it is kept here once. `crossFade` is the fifth
   * road and cannot come through here (it reveals the incoming leaf itself,
   * because both leaves must be visible for the fade), so it settles the
   * incoming leaf directly — with `reclampCurrent`, the turn road's carry, since
   * a cross-fade only ever happens on a turn (§4.5). `PageStage.settle.test.ts`
   * counts, and the desktop e2e "every road onto a page lands the leaves level"
   * drives each road.
   *
   * `navigatedRef` is claimed here too: a page has arrived, whichever road
   * brought it, and the cold-mount effect must not re-centre over it.
   *
   * `carry` is the turn road's exception (§4.5): a turn is reading continued, so
   * it keeps the reader's zoom and pan (`reclampCurrent`) instead of snapping
   * back to the whole page. The relocations — cold open, deep link, hop — leave
   * it false and reset, because they are moves *to* a page, not reading *across*
   * one.
   *
   * A relocation under a note that is already up brings the verse clear of it
   * once the page is there. The note's own arrival does that too, but a cold
   * link opens the note before its page has loaded: that lift found no page and
   * gave up, and with one page on a laptop the corner note sat on its own
   * verse about one open in four. Waiting a frame lets a hop start its framing
   * first, and the lift waits out any motion already under way.
   */
  const arrive = useCallback(
    (next: number, carry = false): void => {
      // A size pressed after this landing was asked for is the reader's, and
      // the reset to fit below would throw it away (`pressRef`).
      const press = pressRef.current;
      const kept = !carry && press && press.ticket === relocateRef.current ? press.z : 1;
      navigatedRef.current = true;
      cancelTween();
      setCurrentPage(next);
      if (carry) reclampCurrent();
      else centerCurrent();
      if (!carry) {
        openedZRef.current = view.current.z;
        onOpenedRef.current?.(view.current.z);
      }
      if (kept !== 1) zoomToRef.current(kept);
      if (!carry && (coverTopRef.current !== null || coverSideRef.current !== null)) {
        cancelAnimationFrame(liftRaf.current);
        liftRaf.current = requestAnimationFrame(() => liftRef.current());
      }
    },
    [cancelTween, centerCurrent, reclampCurrent, setCurrentPage],
  );

  /**
   * Where a turn lands on a page taller than the stage (docs/PLAN.md, item 97).
   *
   * A turn carries the reader's view (§4.5), which keeps the same lines in sight
   * — right for a reader who zoomed in to read one line, wrong for one reading
   * straight down a page that only opened bigger than the screen: the next page
   * opened on its lower half. So at the size the page opened at, a turn forward
   * puts the incoming page's top at the stage's top and a turn back its foot at
   * the foot; the clamp that follows keeps it inside. Before the clamp, so the
   * incoming leaf fades in where it lands.
   */
  const turnView = useCallback((from: number, to: number): void => {
    const at = turnLandsAt(from, to, view.current.z, openedZRef.current, savedTurnLanding());
    if (at) view.current = { ...view.current, y: at === "top" ? 0 : -Number.MAX_SAFE_INTEGER };
  }, []);

  /**
   * Swap the two pages *under* the band, with the fade's midpoint at its centre.
   *
   * The timing is the point of the whole design. A bare cross-fade between two
   * mus'haf pages double-exposes two nearly identical grids of black script, and
   * the moment of maximum ambiguity — t = 0.5 — is the moment the reader is
   * looking hardest. The band covers exactly that moment, which is also why the
   * fade can be dropped to a hard cut on a device that cannot afford two painted
   * layers and the turn stays legible (§5.2). A bare cross-fade has no such
   * fallback: remove its fade and there is no transition left.
   *
   * Every other mounted host is put to `opacity: 0` with its transition
   * suppressed, so a held-down arrow costs one composited layer rather than one
   * per mounted page. `pagesRef` is capped at MOUNTED_PAGE_CAP now (performance.md ③),
   * but a fade touching every host would still make the whole held set a
   * per-frame cost, and the cap is a number the perf verdict may raise
   * (§3.4 rule 3).
   */
  const crossFade = useCallback(
    (from: number, to: number, ms: number): void => {
      const incoming = pagesRef.current.get(to);
      if (!incoming) return;
      turnView(from, to);
      const outgoing = pagesRef.current.get(from);
      for (const [p, mp] of pagesRef.current) {
        if (p === from || p === to) continue;
        mp.host.style.transition = "none";
        mp.host.style.opacity = "0";
      }
      incoming.host.style.transition = "none";
      incoming.host.style.opacity = "0";
      incoming.host.style.display = "block";
      // The incoming leaf has to arrive already wearing its transform, or it
      // paints for one frame at the layer's origin — unclamped, top-left — and
      // the fade shows a page sliding into place under the band. It wears the
      // reader's carried view (§4.5), not a reset: a zoomed turn fades the
      // incoming leaf in at the same zoom, so the swap under the band is
      // invisible instead of a snap back to the whole page mid-fade.
      currentPageRef.current = to;
      reclampCurrent();
      // Flush, so the transition has a start value to run from instead of
      // coalescing both writes into one.
      void incoming.host.offsetWidth;
      incoming.host.style.transition = `opacity ${ms}ms linear`;
      incoming.host.style.opacity = "1";
      if (outgoing && outgoing !== incoming) {
        outgoing.host.style.transition = `opacity ${ms}ms linear`;
        outgoing.host.style.opacity = "0";
      }
    },
    [reclampCurrent, turnView],
  );

  /** What an overtaken turn reports: whether the page it asked for arrived. */
  const overtaken = useCallback(
    (gen: number): boolean | Promise<boolean> =>
      landedEarlyRef.current === gen || (catchUpRef.current?.gen === gen ? catchUpRef.current.landed : false),
    [],
  );

  /** End a turn on the destination page: display swapped, inline fades cleared. */
  const land = useCallback(
    (next: number): void => {
      // A turn that came under the leaf, not through the fade, has not had its
      // landing chosen yet.
      if (currentPageRef.current !== next) turnView(currentPageRef.current, next);
      arrive(next, /* carry the reader's view across the turn (§4.5) */ true);
      for (const mp of pagesRef.current.values()) {
        mp.host.style.transition = "";
        mp.host.style.opacity = "";
      }
      setErrorPage(null);
      setStatus("ready");
      // A note kept up through a recitation's turn (docs/PLAN.md, item 78): the
      // page had been raised to keep a verse of the last page clear of it, and
      // the carried view raised the new page's first verse, lit, off the top.
      // The lift asked for as that verse began ran while the old page still
      // showed and found nothing to move, so it is asked for again here.
      if (coverTopRef.current !== null || coverSideRef.current !== null) {
        cancelAnimationFrame(liftRaf.current);
        liftRaf.current = requestAnimationFrame(() => liftRef.current());
      }
    },
    [arrive, turnView],
  );

  /**
   * Abandon any turn in flight and take the band off the stage.
   *
   * Called by the two verbs that are *not* turns. A hop that lands mid-turn must
   * not leave a band crossing the page it jumped to: that band asserts an
   * adjacency, and a mutashabihat jump is precisely the proof against one.
   */
  const abortTurn = useCallback((): void => {
    turnRef.current += 1;
    armedRef.current = false;
    // A hop that lands mid-*drag* is rarer than one that lands mid-turn, but it
    // is the same sentence: whatever the finger was holding open is no longer
    // about the page on screen. Dropping the ref here is what stops the next
    // drag frame from moving a band this call just removed.
    dragTurnRef.current = null;
    foldRef.current = null;
    setFold(null);
    setTurnPhase(null);
    for (const mp of pagesRef.current.values()) {
      mp.host.style.transition = "";
      mp.host.style.opacity = "";
    }
  }, [setTurnPhase]);

  /**
   * The curl's and the lift's turn, once the element is on the stage.
   *
   * Same waits and the same generation check as the seam's, and the same three
   * endings — landed, stalled then landed, or given back when the page never
   * arrives. What differs is only what crosses the page:
   *
   *  - curl: the leaf comes over curled, carrying grey lines, and lies flat
   *    over the page. The page is swapped underneath while it covers it, and the
   *    leaf then clears — the real words settle in once the leaf is flat. While
   *    the page is still coming the flat leaf simply stays, its lines pulsing.
   *  - lift: a shadow comes up on the edge the turn starts from, the page
   *    cross-fades under it, and the shadow goes. Nothing travels.
   */
  const runStyledTurn = useCallback(
    async (
      el: HTMLDivElement,
      style: TurnStyle,
      from: number,
      next: number,
      dir: TurnDir,
      mount: Promise<MountedPage | null>,
      gen: number,
      sweepMs: number,
      fadeMs: number,
    ): Promise<boolean> => {
      const mine = (): boolean => turnRef.current === gen;
      const giveBack = async (): Promise<boolean> => {
        setTurnPhase("retreating");
        if (style === "curl") {
          delete el.dataset.flat;
          moveFold(el, sweepOf(el, dir).enter, fadeMs);
        } else fadeFold(el, 0, fadeMs);
        await sleep(fadeMs);
        if (mine()) {
          setErrorPage(next);
          setStatus("error");
          abortTurn();
        }
        return false;
      };

      setTurnPhase("crossing");
      if (style === "curl") {
        moveFold(el, sweepOf(el, dir).middle, sweepMs);
        await sleep(sweepMs);
        if (!mine()) return overtaken(gen);
        el.dataset.flat = "1";
        if (!pagesRef.current.has(next)) {
          setTurnPhase("stalled");
          const mp = await mount;
          if (!mine()) return overtaken(gen);
          if (!mp) return giveBack();
          setTurnPhase("crossing");
        }
        // Covered by the leaf, so the swap needs no fade of its own.
        const mp = await mount;
        if (!mine()) return overtaken(gen);
        if (!mp) return giveBack();
        land(next);
        flyingRef.current = null;
        fadeFold(el, 0, fadeMs * 2);
        await sleep(fadeMs * 2);
      } else {
        fadeFold(el, 1, sweepMs / 2);
        await sleep(sweepMs / 2);
        if (!mine()) return overtaken(gen);
        if (!pagesRef.current.has(next)) {
          setTurnPhase("stalled");
          const mp = await mount;
          if (!mine()) return overtaken(gen);
          if (!mp) return giveBack();
          setTurnPhase("crossing");
        }
        crossFade(from, next, fadeMs);
        await sleep(fadeMs);
        if (!mine()) return overtaken(gen);
        land(next);
        flyingRef.current = null;
        fadeFold(el, 0, sweepMs / 2);
        await sleep(sweepMs / 2);
      }
      if (!mine()) return true;
      armedRef.current = false;
      foldRef.current = null;
      setFold(null);
      setTurnPhase(null);
      return true;
    },
    [abortTurn, crossFade, fadeFold, land, moveFold, overtaken, setTurnPhase, sweepOf],
  );

  /**
   * The turn itself — insert the band, sweep it, swap under it, land.
   *
   * Written as one linear async function rather than as a reducer because that
   * is what it is: a sequence with four waits in it, each of which may find that
   * a newer turn has taken over. `turnRef` is the generation, and every await is
   * followed by the same three words — if the generation moved, this turn is no
   * longer the one holding the band, and it must return without touching a
   * single style. That is the whole of §3.4's "one fold, ever": there is no
   * bookkeeping to get wrong because there is only ever one element.
   */
  const runTurn = useCallback(
    async (next: number): Promise<boolean> => {
      const from = currentPageRef.current;
      const kind = foldBetween(from, next, totalRef.current);
      const sweepMs = durationMs("--dur-med", 240);
      const fadeMs = durationMs("--dur-fast", 120);
      const gen = (turnRef.current += 1);
      const mine = (): boolean => turnRef.current === gen;
      flyingRef.current = { gen, next };
      const quiet = quietTurnRef.current;
      quietTurnRef.current = false;

      /*
       * When nothing is drawn at all, and the four reasons are different:
       *
       *  - `"none"` — not a turn. The caller got the pair wrong; land plainly.
       *  - a zero duration — `prefers-reduced-motion`. §5.1: not inserted-and-
       *    instant, *not inserted*. The information a fold carries is also
       *    carried at rest, by the leaf's rounded free corner, by the fore-edge
       *    stack, by the announcer and by the page bar — so this degrades to
       *    nothing without lying, which is the test this design had to pass.
       *  - a crease on a spread — §3.5. Both leaves of the opening are already
       *    on screen and neither changed; the only thing that moves is which
       *    leaf is live. Animating a leaf that did not turn is the failure, and
       *    the crease between them is already drawn, permanently, by the gutter.
       *  - a quiet turn — the reader has just carried the corner over by hand
       *    (the peel), so the new opening is already showing; a band now would
       *    play the same turn twice.
       */
      const drawn =
        !quiet && kind !== "none" && sweepMs > 0 && !(kind === "crease" && foldTargetRef.current?.current);
      if (!drawn) {
        const mp = await ensurePage(next);
        if (!mine()) return overtaken(gen);
        if (!mp) {
          setErrorPage(next);
          setStatus("error");
          return false;
        }
        land(next);
        flyingRef.current = null;
        return true;
      }

      const dir: TurnDir = next > from ? "forward" : "back";
      // Start the fetch now, not at the swap: the sweep is 240 ms of cover for
      // it, and a destination that arrives during the crossing never stalls.
      const mount = ensurePage(next);
      void mount.catch(() => null);

      foldRef.current = { kind: kind as FoldKind, dir, style: drawnStyle(kind as FoldKind, turnStyleRef.current) };
      setFold(foldRef.current);
      const el = await armedFold(gen);
      if (!mine()) return overtaken(gen);
      if (!el) return false;

      const style = foldRef.current?.style ?? "seam";
      if (style !== "seam") return runStyledTurn(el, style, from, next, dir, mount, gen, sweepMs, fadeMs);

      const { enter, exit, middle } = sweepOf(el, dir);
      setTurnPhase("crossing");
      moveFold(el, exit, sweepMs);

      // The swap is centred on the band's centre, so with a 240 ms sweep and a
      // 120 ms fade it runs from 60 ms to 180 ms.
      await sleep(Math.max(0, sweepMs / 2 - fadeMs / 2));
      if (!mine()) return overtaken(gen);

      if (!pagesRef.current.has(next)) {
        /*
         * §5.3 — the destination has not arrived. The band holds at the leaf's
         * centre rather than landing on nothing: a fold that stops mid-crossing
         * is honest, it says *the leaf is still coming*, which is what is
         * happening. `.layer` already carries `aria-busy`; this is its picture.
         */
        setTurnPhase("stalled");
        moveFold(el, middle, fadeMs);
        const mp = await mount;
        if (!mine()) return overtaken(gen);
        if (!mp) {
          // It will never arrive — offline, unvendored, a 404. Retreat the way
          // it came and leave the reader where they were. Landing would paint
          // sunk paper where scripture should be.
          setTurnPhase("retreating");
          moveFold(el, enter, fadeMs);
          await sleep(fadeMs);
          if (mine()) {
            setErrorPage(next);
            setStatus("error");
            abortTurn();
          }
          return false;
        }
        setTurnPhase("crossing");
        moveFold(el, exit, sweepMs / 2);
      }

      crossFade(from, next, fadeMs);
      await sleep(fadeMs);
      if (!mine()) return overtaken(gen);
      land(next);
      flyingRef.current = null;

      await sleep(Math.max(0, sweepMs / 2 - fadeMs / 2));
      // A newer turn owning the band is not a failure of this one: the page it
      // was asked for did land, under the band, before the hand-over.
      if (!mine()) return true;
      armedRef.current = false;
      foldRef.current = null;
      setFold(null);
      setTurnPhase(null);
      return true;
    },
    [
      abortTurn,
      armedFold,
      crossFade,
      durationMs,
      ensurePage,
      land,
      moveFold,
      overtaken,
      runStyledTurn,
      setTurnPhase,
      sweepOf,
    ],
  );

  /**
   * Which page a turn in `step`'s direction would land on, or null for none.
   *
   * The prop when App supplied one; otherwise the neighbour in the print. See
   * `turnTargetOf`'s docblock for why the fallback is a fallback.
   */
  const turnTarget = useCallback((step: 1 | -1): number | null => {
    const ask = turnTargetOfRef.current;
    if (ask) return ask(step);
    const next = currentPageRef.current + step;
    return next >= 1 && next <= totalRef.current ? next : null;
  }, []);

  /**
   * Begin a tracked turn: put the band at its entry edge and hand it the finger.
   *
   * The one asymmetry with `runTurn` is who owns the clock. A wheel turn is a
   * decision already made, so the band sweeps on a transition and the code waits
   * out the milliseconds. A dragged turn has not been decided yet — the reader
   * is *asking*, and may still say no — so nothing here animates: every later
   * frame writes a transform with no transition on it, and the band's position
   * is a pure function of how far the hand has travelled. That is the whole of
   * §4.3's "linearly, 1:1, no easing", and it is why an eased tracking phase
   * would be wrong rather than merely fancy: an ease means the paper is
   * disagreeing with the finger about where the finger is.
   */
  const beginTrackedTurn = useCallback(
    (step: 1 | -1): void => {
      const flying = flyingRef.current;
      flyingRef.current = null;
      if (flying && turnRef.current === flying.gen) {
        if (pagesRef.current.has(flying.next)) {
          landedEarlyRef.current = flying.gen;
          land(flying.next);
        } else {
          // Its page is still coming. The stroke turns on from it all the
          // same, and the page lands when it comes, unless the stroke's own
          // turn, or a hop, has moved the stage on by then.
          const ticket = relocateRef.current;
          const leaving = currentPageRef.current;
          catchUpRef.current = {
            gen: flying.gen,
            landed: ensurePage(flying.next).then(
              (mp) => {
                if (!mp || ticket !== relocateRef.current || currentPageRef.current !== leaving) return false;
                land(flying.next);
                return true;
              },
              () => false,
            ),
          };
        }
      }
      const from = currentPageRef.current;
      const next = turnTarget(step);
      const dir: TurnDir = step > 0 ? "forward" : "back";
      const gen = (turnRef.current += 1);
      // Same three reasons `runTurn` draws nothing, asked in the same order —
      // plus a fourth this one has and it does not: there may be no page that
      // way at all. The stroke still latches, and release still asks App, which
      // is what makes dragging at the end of the inventory say "last page"
      // rather than silently doing nothing.
      const sweepMs = durationMs("--dur-med", 240);
      const kind = next === null ? "none" : foldBetween(from, next, totalRef.current);
      const drawn =
        kind !== "none" && sweepMs > 0 && !(kind === "crease" && foldTargetRef.current?.current);
      dragTurnRef.current = { gen, step, dir, drawn };
      if (!drawn) return;

      setTurnPhase("tracking");
      foldRef.current = { kind: kind as FoldKind, dir, style: drawnStyle(kind as FoldKind, turnStyleRef.current) };
      setFold(foldRef.current);
      // Pre-mount the destination now rather than at release. The reader is
      // holding a picture of a page; by the time they commit, 200-odd ms of
      // thinking time has been spent on the fetch that would otherwise stall.
      if (next !== null) void ensurePage(next).catch(() => null);
    },
    [durationMs, ensurePage, land, setTurnPhase, turnTarget],
  );

  /**
   * Move the band to where the hand has put it — 1:1, clamped to its own sweep.
   *
   * Clamped because past `exit` the band has already left the leaf: further drag
   * would push a page-sized element off into the layout, and the reader would be
   * dragging a thing they can no longer see while the commit rule quietly counts
   * up behind them.
   */
  const trackFold = useCallback(
    (dx: number): void => {
      const turn = dragTurnRef.current;
      const el = foldElRef.current;
      if (!turn?.drawn || !el || !armedRef.current || turnRef.current !== turn.gen) return;
      const style = foldRef.current?.style ?? "seam";
      if (style === "lift") {
        // The shadow deepens as the hand travels; half the page is all of it.
        const span = el.parentElement?.clientWidth || 1;
        fadeFold(el, Math.min(1, Math.abs(dx) / (span / 2)), 0);
        return;
      }
      const sweep = sweepOf(el, turn.dir);
      // The curled leaf comes as far as lying flat over the page and no further.
      const { enter } = sweep;
      const exit = style === "curl" ? sweep.middle : sweep.exit;
      const at = enter + dx;
      moveFold(el, exit > enter ? Math.min(exit, Math.max(enter, at)) : Math.max(exit, Math.min(enter, at)), 0);
    },
    [fadeFold, moveFold, sweepOf],
  );

  /** Slide the band back the way it came and take it off the stage. */
  const retreatFold = useCallback(
    async (gen: number, dir: TurnDir): Promise<void> => {
      const el = foldElRef.current;
      const mine = (): boolean => turnRef.current === gen;
      if (el && mine()) {
        const ms = durationMs("--dur-fast", 120);
        setTurnPhase("retreating");
        if (foldRef.current?.style === "lift") fadeFold(el, 0, ms);
        else moveFold(el, sweepOf(el, dir).enter, ms);
        await sleep(ms);
      }
      if (!mine()) return;
      armedRef.current = false;
      foldRef.current = null;
      setFold(null);
      setTurnPhase(null);
    },
    [durationMs, fadeFold, moveFold, setTurnPhase, sweepOf],
  );

  /**
   * The finger came up. Ask the commit rule, then either hand the band over or
   * take it back.
   *
   * Handing over is not a second animation: `onTurn` walks through App and back
   * in through `turnTo`, and `runTurn` finds a band that is already armed and
   * mid-leaf, so it re-targets it exactly the way an interrupted wheel turn does.
   * The generation bump inside `runTurn` is synchronous, which is what makes the
   * check below a plain comparison rather than a watchdog: if it did not move,
   * nothing took the band and the honest thing is to give it back.
   */
  const releaseTrackedTurn = useCallback(
    (dx: number, velocityX: number): void => {
      const turn = dragTurnRef.current;
      dragTurnRef.current = null;
      if (!turn || turnRef.current !== turn.gen) return;
      const stageWidth = fitRef.current?.stageWidth ?? stageRef.current?.clientWidth ?? 0;
      const verdict = turnCommit({ dx, velocityX, stageWidth });
      // The commit rule may only confirm or refuse the direction the ladder
      // already latched. A stroke that ended up travelling the other way is a
      // reader who changed their mind, and `turnCommit` returning the opposite
      // sign is that, not a request for the opposite page.
      if (verdict !== turn.step) {
        if (turn.drawn) void retreatFold(turn.gen, turn.dir);
        return;
      }
      onTurnRef.current?.(turn.step);
      if (turn.drawn && turnRef.current === turn.gen) void retreatFold(turn.gen, turn.dir);
    },
    [retreatFold],
  );

  // Report the selected ayah's on-screen rect so the rail can sit beside it.
  const emitSelectionRect = useCallback(() => {
    const emit = onSelectionRectRef.current;
    if (!emit) return;
    const stage = stageRef.current;
    const cur = pagesRef.current.get(currentPageRef.current);
    if (!stage || !cur || !selectedKey) {
      emit(null);
      return;
    }
    const resolved = cur.hl.resolve(selectedKey);
    const firstId = resolved?.elementIds[0];
    if (!resolved || !firstId) {
      emit(null);
      return;
    }
    const el = cur.svg.querySelector<SVGGraphicsElement>(`#${cssEscapeId(firstId)}`);
    const stageBox = stage.getBoundingClientRect();
    if (el && typeof el.getBoundingClientRect === "function") {
      const b = el.getBoundingClientRect();
      emit({ x: b.left - stageBox.left, y: b.top - stageBox.top, width: b.width, height: b.height });
    }
  }, [selectedKey]);

  /*
   * The stepper's press, and a first opening's `startZoom`: one way to set the
   * level. Held in a ref so the cold-mount effect, which runs once, calls the
   * current one.
   */
  const zoomToRef = useRef<(z: number, at?: number | null) => number>(() => view.current.z);
  zoomToRef.current = (z: number, at: number | null = null): number => {
    const layer = layerRef.current;
    if (!layer) {
      // Nothing to draw on yet. Before the first page lands, the press is
      // held here and `arrive` applies it (`pressRef`).
      if (!navigatedRef.current) view.current = { ...view.current, z: clampZoom(z, MIN_ZOOM, MAX_ZOOM) };
      return view.current.z;
    }
    // The same two things a wheel gesture used to do at its first event:
    // stop any tween that is still landing, and re-measure, because the box
    // may have changed since the last gesture (the spread toggle changes it
    // without touching this surface at all).
    cancelTween();
    measureFit();
    const rect = layer.getBoundingClientRect();
    const base = { z: view.current.z, x: view.current.x, y: view.current.y };
    // A button has no pointer to anchor to, so the stage picks the point.
    // The lone leaf grows from its right edge, where its lines begin, so the
    // first words stay in sight (docs/PLAN.md, item 100), or set to the fold,
    // from its centre (`zoom-across.ts`). An open book pins each leaf at its
    // gutter edge (`foldEdgeOf`) so the opening grows outward as one sheet,
    // and `applyTransform` slides the book to keep the right-hand page's line
    // starts on the screen. Vertically, the height the caller hands in
    // (`zoomAnchorFor`, from the chosen verse), or the middle without one:
    // growing from the middle carried a verse low on the page off the screen
    // (docs/PLAN.md, item 66). Through
    // `zoomAbout` rather than writing `view` directly: the anchor arithmetic
    // §7 ⑨ fixed has one implementation and this is not a second.
    const edge = boundRef.current ? foldEdgeOf(currentPageRef.current, totalRef.current) : null;
    const ox = edge === "left" ? rect.left : edge === "right" ? rect.right : growFromX(savedZoomAcross(), rect);
    const oy = at ?? (rect.top + rect.bottom) / 2;
    zoomAbout(clampZoom(z, MIN_ZOOM, MAX_ZOOM), ox, oy, base);
    // The rail sits beside the selected ayah and has just been moved.
    emitSelectionRect();
    // What was *applied*, which is not always what was asked: `clampView`
    // runs inside `applyTransform` and the caller's own idea of the zoom
    // would drift from the page's on the first press against a limit.
    return view.current.z;
  };

  useImperativeHandle(
    ref,
    (): PageStageHandle => ({
      setZoom(z, at) {
        const applied = zoomToRef.current(z, at);
        pressRef.current = { z: applied, ticket: relocateRef.current };
        return applied;
      },
      zoomAnchorFor(z, verse) {
        const layer = layerRef.current;
        if (!layer) return null;
        const rect = layer.getBoundingClientRect();
        const box = { top: rect.top, bottom: rect.bottom };
        // How much this press grows the page, and the part of the stage no
        // note covers: a note over the page's foot starts at its top edge.
        const k = clampZoom(z, MIN_ZOOM, MAX_ZOOM) / view.current.z;
        const cover = coverTopRef.current;
        const free = { top: rect.top, bottom: cover === null ? rect.bottom : Math.min(rect.bottom, cover) };
        return zoomAnchorY(verse, box, k, free);
      },
      verseSpan() {
        const key = selectedKeyRef.current;
        const cur = pagesRef.current.get(currentPageRef.current);
        const ids = key && cur ? cur.hl.resolve(key)?.elementIds : undefined;        if (!cur || !ids?.length) return null;
        let top = Infinity;
        let bottom = -Infinity;
        // The verse's own shapes, and the highlight drawn over them, which
        // reaches a little past them: it is the highlight the reader sees go
        // under a note (docs/PLAN.md, item 68).
        const shapes = [
          ...ids.map((id) => cur.svg.querySelector<SVGGraphicsElement>(`#${cssEscapeId(id)}`)),
          ...cur.svg.querySelectorAll<SVGGraphicsElement>("#hifth-overlay .hl-sel"),
        ];
        for (const el of shapes) {
          if (!el || typeof el.getBoundingClientRect !== "function") continue;
          const b = el.getBoundingClientRect();
          if (!b.height) continue;
          top = Math.min(top, b.top);
          bottom = Math.max(bottom, b.bottom);
        }
        return top <= bottom ? { top, bottom } : null;
      },
      zoomNow() {
        return view.current.z;
      },
      followPan(y: number) {
        view.current.y = y;
        applyTransform();
      },
      openedZoom() {
        return openedZRef.current;
      },
      async navigateTo(key, opts) {
        const loc = resolver.resolve(key);
        if (!loc) return; // unvendored target — App gates the chip, this is a no-op
        // A hop is not a turn (§4.5), so any band still crossing belongs to a
        // page relationship the reader has just left behind.
        abortTurn();
        const ticket = ++relocateRef.current;
        const mp = await ensurePage(loc.page);
        if (ticket !== relocateRef.current) return; // a newer move has the stage
        // A page that will not mount has to be *said*, not swallowed. Staying
        // silent leaves the previous page on the stage while the chrome and the
        // live region have already committed to the new number — the reader is
        // then told they are on 19 while looking at 7, which for a hifz
        // instrument is worse than showing nothing at all. See the ④ eviction
        // probe: offline with an evicted cache is exactly how a *vendored* page
        // fails to fetch, so App's resolver gate never catches it.
        if (!mp) {
          setStatus("error");
          return; // no ghost page
        }
        setStatus("ready");
        // Arrive only once the target really mounted: a navigateTo that fails
        // above must leave the initial page in charge rather than blank the stage.
        //
        // And arrive unconditionally, not `if (loc.page !== currentPageRef.current)`:
        // on a cold open the stage mounts already numbered for its page, so a deep
        // link to *that same* page finds `currentPageRef` matching and a guard
        // would skip the reveal — but the host `ensurePage` just built is hidden
        // (§ host default `display:none`), and the mount effect's own reveal is
        // gated on `!navigatedRef`, which arriving falsifies. The two reveal paths
        // then race to zero: neither fires and the leaf stays blank. Arriving is
        // idempotent, so doing it every time is free when the page was already
        // shown and correct when it was not.
        //
        // Centred *before* the tween below has a chance to yield: a freshly
        // mounted host wears no transform, so it sits at the layer origin —
        // top-left, one centring-offset high — and the framing below is an
        // `await tweenTo` whose first positioned frame is one paint away. A
        // zoom = 1 jump (a juz or page hop) then simply rests at this centre; a
        // closer hop tweens out from fit.
        arrive(loc.page);
        const bbox = mp.hl.bboxOf(loc.elementIds);
        const fit = measureFit();
        if (bbox && fit) {
          const ctx = { ...fit, viewBoxWidth: viewBoxWidthOf(mp.svg), text: textBoxOf(mp.host, mp.svg) };
          const lead = firstLineOf(mp.svg, loc.elementIds);
          // Framed as if no card stood beside the page, and then moved out from
          // under one the way the lift does, below. The lift bends the glide
          // when the card comes in after it has begun, and a card already there
          // had been fitted across by the hop's own rule instead: a slow page
          // coming in after the roots list had opened landed 8 pixels off the
          // size it had when the list came second, and the reader's own size,
          // given back when the list closed, was the smaller one.
          const bare = { ...ctx, coverLeft: 0, coverRight: 0 };
          let target = frameBboxToView(
            bbox,
            bare,
            hopZoomFor(
              bbox,
              bare,
              // On the first two pages the type is already drawn larger, so
              // the closer look is that much less (plan item 37).
              hopZoomOnLargeType(
                clampZoom(opts?.zoom ?? DEFAULT_HOP_ZOOM, MIN_ZOOM, MAX_ZOOM),
                typeLargerBy(mp.svg, openingTextRef.current),
              ),
            ),
            lead,
          );
          // With a note already up, or a card beside the page, land where the
          // lift would move the verse to, rather than zoom in and then have the
          // lift zoom back out.
          const side = (fit.coverLeft ?? 0) > 0 || (fit.coverRight ?? 0) > 0;
          if (side) target = clampView(target, fit);
          if (fit.coverBottom || side || (isShortScreen(window.innerHeight) && coverTopRef.current !== null))
            target = aboveCover(bbox, ctx, fit, target, lead);
          // A note that rises once the glide has begun bends it (the lift, below).
          // Cleared only if still ours: this glide cut short by a newer hop's
          // resumes here after that hop has put its own glide there.
          const mine = { target, bbox, lead };
          hopRef.current = mine;
          // No zoom report from here: App reads the level back once this
          // returns, and a bent glide is still awaited here (`retarget`).
          await tweenTo(target);
          if (hopRef.current === mine) hopRef.current = null;
          if (ticket !== relocateRef.current) return;
          openedZRef.current = view.current.z;
          onOpenedRef.current?.(view.current.z);
        }
        if (opts?.pulse !== false) {
          mp.hl.highlight(key, "sel", "selection");
          pulse(mp.svg);
        }
        // A link that names words (`?w=3-7`): drawn last, once the verse is lit,
        // so nothing that settles the selection afterwards can wipe it.
        if (opts?.words) showWordsRef.current(loc.page, key, opts.words, () => ticket === relocateRef.current);
        emitSelectionRect();
      },
      async showPage(next) {
        abortTurn(); // a deep link is a relocation, not a turn
        const ticket = ++relocateRef.current;
        const mp = await ensurePage(next);
        if (ticket !== relocateRef.current) return; // a newer move has the stage
        if (!mp) {
          setStatus("error"); // same contract as navigateTo above
          return;
        }
        setStatus("ready");
        // Always arrive — see `navigateTo` above for why a `next !==
        // currentPageRef.current` guard blanked a cold-opened page link (`p7`)
        // whose stage had mounted already numbered for 7. Idempotent when already on.
        arrive(next);
      },
      turnTo(next) {
        // A turn is a move too: a hop still waiting on its page must not land on top of it.
        relocateRef.current += 1;
        return runTurn(next);
      },
      beginEdgeTurn(step) {
        // A grab does not measure the page on a first drag frame the way the
        // gesture does, so do it here: the commit rule at release reads the
        // stage width off `fitRef`, and a spread toggle can have changed it
        // since the last resize without touching this surface.
        measureFit();
        edgeStepRef.current = step;
      },
      trackEdgeTurn() {
        // Nothing per-frame here: the peel is drawn by the rails, which hold the
        // pointer, and the commit rule only needs the distance at release.
      },
      releaseEdgeTurn(dx, velocityX, held = false) {
        const step = edgeStepRef.current;
        edgeStepRef.current = null;
        if (step === null) return false;
        // The same commit rule the swipe and the wheel use, so a grab, a flick
        // and a spun wheel all agree on what counts as a turn. A drag that did
        // not reach the threshold — or reversed past it — leaves `verdict` off
        // `step`, and the honest answer to "did they turn the page?" is no:
        // nothing animates, the reader stays where they were.
        const stageWidth = fitRef.current?.stageWidth ?? stageRef.current?.clientWidth ?? 0;
        const verdict = turnCommit({ dx, velocityX, stageWidth });
        if (verdict !== step) return false;
        // The peel is showing the turn: it carries the corner over itself and
        // then calls `finishEdgeTurn`, so nothing is played from here.
        if (held) return true;
        // No peel (reduced motion, or no page beneath to show): hand the
        // committed turn to the ordinary animated turn — the same flip
        // a wheel or arrow key plays (App → turnTo → runTurn). No band was ever
        // drawn during the drag, so this is the reader's first and only sight of
        // the turn, and it is a real one.
        onTurnRef.current?.(step);
        return true;
      },
      finishEdgeTurn(step) {
        // The peel has laid the leaf down; land on the new opening without a
        // band, since the reader has just watched the turn happen by hand.
        quietTurnRef.current = true;
        onTurnRef.current?.(step);
      },
    }),
    [
      resolver,
      abortTurn,
      ensurePage,
      runTurn,
      setCurrentPage,
      tweenTo,
      emitSelectionRect,
      cancelTween,
      centerCurrent,
      measureFit,
      zoomAbout,
    ],
  );

  // Mount the initial page and center it.
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    ensurePage(page)
      .then((mp) => {
        if (cancelled) return;
        if (!mp) {
          setStatus("error");
          return;
        }
        // A deep link may have navigated while this fetch was in flight. Showing
        // `page` now would hide the page the reader actually asked for, and
        // re-centering would throw away the hop's framing.
        if (!navigatedRef.current) {
          arrive(page);
          const z = startZoomRef.current?.() ?? 1;
          if (z !== 1) zoomToRef.current(z);
        }
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
    // Initial mount only; page changes flow through navigateTo / mountedPages.
  }, []);

  // Tear down every mounted page + its highlighter on unmount.
  useEffect(() => {
    const pages = pagesRef.current;
    const pendingMounts = pendingRef.current;
    const lru = lruRef.current;
    return () => {
      cancelTween();
      // Any turn still awaiting a timer resolves into a component that is gone.
      // Bumping the generation is what makes those wake-ups no-ops rather than
      // writes to detached hosts.
      turnRef.current += 1;
      // Remove each host from the layer, not only from the Map. On a real
      // unmount the layer goes with the component, so clearing the Map would be
      // enough — but StrictMode's dev double-invoke tears down and *reuses the
      // same layer*, and a host left in that layer becomes an orphan the rebuilt
      // Map no longer holds. Two overlapping copies of one page result, and zoom
      // (which transforms only the Map's host) grows one and leaves the other —
      // the "one leaf zooms, one stays" a reader sees in `pnpm dev`.
      for (const mp of pages.values()) {
        mp.hl.destroy();
        mp.host.remove();
      }
      pages.clear();
      lru.length = 0;
      // Drop in-flight mounts too: their hosts are appended to a layer that is
      // going away, and a stale entry would hand a dead page to a remount.
      pendingMounts.clear();
    };
  }, [cancelTween]);

  // The DOM budget (spec §3.4, `docs/performance.md` ③). `retainPages` decides it:
  // the page being read, then the requested hop targets in rail order, then —
  // in whatever slots are left — pages already mounted, newest first, so that
  // turning back or returning from a hop costs nothing. Everything past
  // MOUNTED_PAGE_CAP is destroyed and re-fetched if it is asked for again.
  useEffect(() => {
    if (status !== "ready") return;
    // The current page leads the request: it is the one page that must never be
    // evicted, and mountedPages is a hop fan-out that need not contain it.
    const request = [currentPageRef.current, ...mountedPages];
    // Recency is read back off the DOM, not trusted from the last run: a page
    // whose fetch never landed must not hold a slot forever, and navigateTo
    // mounts its target directly, so pagesRef can hold a page the order has
    // never seen. Those go to the tail — newest known first, then the rest.
    const order = lruRef.current.filter((p) => pagesRef.current.has(p));
    const untracked = [...pagesRef.current.keys()].filter((p) => !order.includes(p));
    const keep = retainPages(request, [...order, ...untracked], pageBudget);
    lruRef.current = keep;
    const held = new Set(keep);
    for (const [p, mp] of pagesRef.current) {
      if (!held.has(p)) {
        mp.hl.destroy();
        mp.host.remove();
        pagesRef.current.delete(p);
      }
    }
    // Warm what survived the cap, so a hop's tween has both endpoints ready.
    for (const p of keep) if (!pagesRef.current.has(p)) void ensurePage(p);
  }, [mountedPages, pageBudget, status, ensurePage]);

  /**
   * Let go of the word grain: the band comes off, the ayah stays lit.
   *
   * Every mounted page, not just the current one, because the run is cleared
   * from several places that do not all agree about which page is showing — a
   * new selection, a marquee, an Escape. One group, one owner, and no page keeps
   * a band whose ayah is no longer selected.
   */
  const clearWords = useCallback(() => {
    wordRunRef.current = null;
    for (const mp of pagesRef.current.values()) {
      mp.hl.clear("word");
      delete mp.svg.dataset.words;
    }
  }, []);

  // Reflect the controlled selection into the current page's 'selection' group.
  useEffect(() => {
    if (status !== "ready") return;
    const cur = pagesRef.current.get(currentPageRef.current);
    if (!cur) return;
    // Whatever the selection just became, it is not the ayah the word run was
    // refining — a run only ever exists *inside* a selection, so the ayah
    // changing (or going away) ends it. Cheaper than comparing keys, and it
    // covers the case a comparison would miss: the same ayah selected again by
    // a tap, which is a reader asking for the coarse grain back.
    clearWords();
    if (selectedKey) {
      cur.hl.highlight(selectedKey, "sel", "selection");
      // Words App still holds for this verse come back with it: this step runs
      // again on every change of status, as when the stage is built afresh.
      remarkWords(currentPageRef.current, cur);
      // A tap replaces a highlight (App keeps the two mutually exclusive), so
      // the range ink goes with it — otherwise the page would show two answers.
      cur.hl.clear("phrase");
    } else {
      cur.hl.clear("selection");
    }
    emitSelectionRect();
  }, [selectedKey, status, emitSelectionRect, clearWords, remarkWords]);

  // A card opening or closing over the facing page while zoomed in, or another
  // verse chosen under one: the book slides to suit it at once, not at the next
  // press. After the step above, since it is measured from the lit lines.
  const slidFor = useRef<string | null>(null);
  useEffect(() => {
    const now = `${leftCardEdge()} ${selectedKey} ${status}`;
    if (slidFor.current === now) return;
    slidFor.current = now;
    if (view.current.z > 1 && measureFit()) applyTransform();
  });

  // App let go of the words (Escape on either page of two, or a new
  // selection): every page this component holds drops their ink, not only the
  // one whose Escape handler happened to hear the key first.
  const hadWordsRef = useRef(false);
  useEffect(() => {
    if (markedWords) {
      hadWordsRef.current = true;
      return;
    }
    if (!hadWordsRef.current) return;
    hadWordsRef.current = false;
    clearWords();
  }, [markedWords, clearWords]);

  // Show the verse a run is reciting. Its own step, after the selection's, so
  // the light can move without the word band, the swept passage or the drawer's
  // anchor following it: those belong to the chosen verse, which stays put.
  // With the light, the current page's selection ink is moved to the heard
  // verse, on the page that carries it, and put back when the run ends; with
  // the ring, the ink stays and a ring is drawn on whichever mounted page
  // carries the heard verse. The light goes on the verse's own page, not the
  // one showing: a run that jumps or turns sets its verse a moment before its
  // page arrives, and the light drawn on the page being left was lost, so the
  // first verse on every page a run reached went unlit (docs/PLAN.md, item 82).
  // A page that mounts after this ran draws the light, or the ring, itself
  // (mountPage; the ring had the same gap, item 83).
  const lightMovedRef = useRef(false);
  useEffect(() => {
    if (status !== "ready") return;
    for (const mp of pagesRef.current.values()) mp.hl.clear("heard");
    const cur = pagesRef.current.get(currentPageRef.current);
    if (runMark === "light" && heardKey) {
      const at = resolver.resolve(heardKey)?.page ?? null;
      for (const p of [lightPageRef.current, currentPageRef.current]) {
        if (p !== null && p !== at) pagesRef.current.get(p)?.hl.clear("selection");
      }
      const own = at === null ? undefined : pagesRef.current.get(at);
      own?.hl.highlight(heardKey, "sel", "selection");
      lightPageRef.current = own ? at : null;
      lightMovedRef.current = true;
      return;
    }
    if (lightMovedRef.current) {
      lightMovedRef.current = false;
      const was = lightPageRef.current;
      lightPageRef.current = null;
      if (was !== null && was !== currentPageRef.current) pagesRef.current.get(was)?.hl.clear("selection");
      if (selectedKey) cur?.hl.highlight(selectedKey, "sel", "selection");
      else cur?.hl.clear("selection");
    }
    if (runMark !== "ring" || !heardKey) return;
    const loc = resolver.resolve(heardKey);
    const mp = loc ? pagesRef.current.get(loc.page) : undefined;
    mp?.hl.highlight(heardKey, "heard", "heard");
  }, [heardKey, runMark, selectedKey, status, resolver]);

  // Draw the breadcrumb on whichever mounted page carries the origin ayah — and
  // clear it off the others, which is the half `mountPage` cannot do. Between
  // them the two halves cover both orders: the crumb changing under a mounted
  // page (here) and a page mounting under a standing crumb (there).
  useEffect(() => {
    if (status !== "ready") return;
    for (const mp of pagesRef.current.values()) mp.hl.clear("breadcrumb");
    if (!breadcrumbKey) return;
    const loc = resolver.resolve(breadcrumbKey);
    const mp = loc ? pagesRef.current.get(loc.page) : undefined;
    if (mp) mp.hl.highlight(breadcrumbKey, "crumb", "breadcrumb");
  }, [breadcrumbKey, status, resolver]);

  // Reflect the controlled passage into the current page's 'phrase' group. A
  // drag has painted before it reports, so the same passage is left alone;
  // a range link arrives unpainted and is painted here; and a passage that
  // goes away (its menu closed, a verse tapped) takes its ink with it.
  useEffect(() => {
    if (status !== "ready") return;
    const inked = rangeKeys ? rangeKeys.join(" ") : null;
    if (inked === inkedRangeRef.current) return;
    inkedRangeRef.current = inked;
    if (!rangeKeys) {
      for (const mp of pagesRef.current.values()) mp.hl.clear("phrase");
      return;
    }
    // The page the passage sits on, which a link may still be turning to: if it
    // is mounted already it is painted here, and if not, `mountPage` will.
    const target = resolver.resolve(rangeKeys[0]!)?.page;
    const mp = target === undefined ? undefined : pagesRef.current.get(target);
    if (mp) mp.hl.highlightRange(rangeKeys, "hlt", "phrase");
  }, [rangeKeys, status, resolver]);

  /**
   * A marquee released: turn the rectangle into an ayah range, ink it, and tell
   * L3. A drag that crossed no ayah (the margins) clears the ink and says
   * nothing — an empty range is not a selection, it is a miss.
   */
  const commitMarquee = useCallback(
    (fromPoint: { x: number; y: number }, clientX: number, clientY: number) => {
      const cur = pagesRef.current.get(currentPageRef.current);
      if (!cur) return;
      cur.hl.clear("preview");
      const toPoint = cur.hl.svgPointFromClient(clientX, clientY);
      const range = toPoint ? cur.hl.rangeFromRect(marqueeRect(fromPoint, toPoint)) : null;
      if (!range) {
        cur.hl.clear("phrase");
        return;
      }
      cur.hl.highlightRange(range.keys, "hlt", "phrase");
      inkedRangeRef.current = range.keys.join(" ");
      onSelectRangeRef.current?.(range.fromKey, range.toKey, range.keys);
      // A range and a word run answer different questions about the same page,
      // so only one of them may be on it (`clearWords` says why once).
      clearWords();
    },
    [clearWords],
  );

  /**
   * The word shard for a page, fetched at most once.
   *
   * Keyed by edition *and* page: the shards are per-edition directories, and a
   * reader who switches edition is looking at different paper — page 7's boxes
   * are not transferable. `null` is cached as firmly as a shard is, so a page
   * whose shard is missing costs one failed request rather than one per press.
   */
  const ensureWords = useCallback(
    (edition: string, page: number): Promise<WordIndex | null> => {
      const id = `${edition}/${page}`;
      const have = wordShardsRef.current.get(id);
      if (have !== undefined) return Promise.resolve(have);
      const inflight = wordPendingRef.current.get(id);
      if (inflight) return inflight;
      const fetching = loadWordShard(edition, page).then((shard) => {
        const idx = shard && isWordShard(shard) ? new WordIndex(shard) : null;
        wordShardsRef.current.set(id, idx);
        wordPendingRef.current.delete(id);
        return idx;
      });
      wordPendingRef.current.set(id, fetching);
      return fetching;
    },
    [],
  );

  // The note tool's tap, now that word shards can be fetched: the word of the
  // tapped verse nearest the point — the one under it, or its neighbour when the
  // tap fell in the gap between two. A page with no word shard still takes a pin, on its verse.
  placeNoteRef.current = (targetPage, key, x, y) => {
    void ensureWords(resolver.edition, targetPage).then((idx) => {
      const word = idx?.wordAt(key, x, y) ?? null;
      onPlaceNoteRef.current?.({ page: targetPage, key, word, x, y });
    });
  };

  // The mistake tool's tap: the word under it, or its nearest neighbour. A tap
  // that finds no word (a page with no word data) marks nothing.
  markWordRef.current = (targetPage, svg, key, x, y) => {
    void ensureWords(resolver.edition, targetPage).then((idx) => {
      const word = idx?.wordAt(key, x, y) ?? null;
      if (word === null) return;
      const box = idx?.boxOf(key, word);
      onMarkWordRef.current?.({ page: targetPage, key, word, x, y, rect: box ? screenRect(svg, box) : null });
    });
  };

  /** A page's sign data, fetched at most once, like the word data. */
  const markShardsRef = useRef(new Map<string, Promise<MarkShard | null>>());
  const ensureMarks = useCallback((edition: string, page: number): Promise<MarkShard | null> => {
    const id = `${edition}/${page}`;
    let got = markShardsRef.current.get(id);
    if (!got) {
      got = loadMarkShard(edition, page).then((m) => (m && isMarkShard(m) ? m : null));
      markShardsRef.current.set(id, got);
    }
    return got;
  }, []);

  // The harakat tool: ring the sign nearest the pointer in the magnifier, and
  // on a click pin a note on it. Nothing within reach rings nothing.
  reachSignRef.current = (targetPage, svg, x, y, e, take) => {
    const edition = resolver.edition;
    const { clientX, clientY } = e;
    void ensureMarks(edition, targetPage).then((shard) => {
      if (toolRef.current !== "sign") return;
      const sign = shard ? nearestSignOnPage(shard, x, y, SIGN_REACH) : null;
      const vb = svg.viewBox.baseVal;
      // A finger's tap is over once it lands: the marks arrive after it has
      // lifted, so the magnifier would come back with nothing under it. A
      // mouse is still there, and keeps it.
      const lifted = take && e.pointerType !== "mouse";
      setLoupe(sign && !lifted ? { page: targetPage, sign, clientX, clientY, w: vb?.width || 345, h: vb?.height || 550 } : null);
      if (!take || !sign) return;
      const [surah, ayah] = sign.ayah.split(":").map(Number) as [number, number];
      onPickSignRef.current?.({
        page: targetPage,
        key: formatAyahKey(edition as EditionId, surah, ayah),
        word: sign.word,
        mark: sign.index,
        x: sign.r[0] + sign.r[2] / 2,
        y: sign.r[1],
      });
    });
  };

  // The word tool's tap: the word under it, opened into its parts beside its
  // box on screen.
  openWordRef.current = (targetPage, svg, key, x, y) => {
    void ensureWords(resolver.edition, targetPage).then((idx) => {
      const word = idx?.wordAt(key, x, y) ?? null;
      const box = word === null ? null : idx?.boxOf(key, word);
      const rect = box ? screenRect(svg, box) : null;
      if (word === null || !rect) return;
      onOpenWordRef.current?.({ page: targetPage, key, word, rect });
    });
  };

  // Mistakes wait for the page's word and sign data; only a page that has any
  // fetches them. Reads the notes live, so a late answer draws what is current.
  paintMistakesRef.current = (p, svg) => {
    const any = notesRef.current.some((n) => isMistake(n) && n.page === p);
    if (!any) {
      svg.querySelector("g[data-mistakes]")?.remove();
      return;
    }
    const edition = resolver.edition;
    void Promise.all([ensureWords(edition, p), ensureMarks(edition, p)]).then(([idx, marks]) =>
      drawMistakes(svg, p, notesRef.current, idx, marks),
    );
  };

  // The dots by verse numbers wait for the page's words, which say where each
  // verse's last word ends; only a page holding a verse in a note fetches them.
  paintDotsRef.current = (p, svg) => {
    const dots = verseDotsRef.current;
    const label = (key: string, count: number) => verseDotLabelRef.current?.(key, count) ?? key;
    if (!dots || ![...dots.keys()].some((k) => resolver.resolve(k)?.page === p)) {
      svg.querySelector("g[data-verse-dots]")?.remove();
      return;
    }
    void ensureWords(resolver.edition, p).then((idx) => drawVerseDots(svg, verseDotsRef.current ?? new Map(), idx, label));
  };
  useEffect(() => {
    for (const [p, mp] of pagesRef.current) paintDotsRef.current(p, mp.svg);
  }, [verseDots, status]);

  // The button over each surah's name needs only the page itself.
  useEffect(() => {
    if (paintIntro) for (const [, mp] of pagesRef.current) paintIntro(mp.svg);
  }, [paintIntro, status]);
  // The verse numbers again on every change of selection, for the wash on the
  // selected one; the words are fetched once a page, so this is cheap.
  useEffect(() => {
    if (!paintVerses) return;
    for (const [p, mp] of pagesRef.current) void ensureWords(resolver.edition, p).then((idx) => paintVerses(mp.svg, idx));
  }, [paintVerses, status, resolver]);

  // The verse under a point on screen, and the page it is on, for the Jump
  // tool: its layer lies over the page, so the question goes past it.
  const verseAt = useCallback(
    (x: number, y: number): { key: string; page: number } | null => {
      for (const el of document.elementsFromPoint(x, y)) {
        if (!el.matches("path.ayahPolygon")) continue;
        const svg = el.closest("svg[aria-labelledby^='page-label-']");
        const page = Number(svg?.getAttribute("aria-labelledby")?.slice("page-label-".length));
        const surah = Number(el.getAttribute("surah"));
        const ayah = Number(el.getAttribute("ayah"));
        if (!page || !surah || !ayah) continue;
        return { key: formatAyahKey(resolver.edition, surah, ayah), page };
      }
      return null;
    },
    [resolver],
  );

  // The jump marks, the same way: a page with no jump from any of its verses
  // fetches nothing.
  paintJumpsRef.current = (p, svg) => {
    const marks = confusionMarksRef.current;
    const label = (key: string, count: number) => confusionMarkLabelRef.current?.(key, count) ?? key;
    if (!marks || ![...marks.keys()].some((k) => resolver.resolve(k)?.page === p)) {
      svg.querySelector("g[data-confusion-marks]")?.remove();
      svg.querySelector("g[data-wasl-marks]")?.remove();
      svg.querySelector("g[data-jump-arrows]")?.remove();
      return;
    }
    const arrowEnd = (to: string | null, times: number) =>
      jumpArrowEndRef.current?.(to, times) ?? (to === null ? "?" : to);
    const arrowLabel = (key: string) => jumpArrowLabelRef.current?.(key) ?? key;
    const waslLabel = (key: string, count: number) => waslMarkLabelRef.current?.(key, count) ?? key;
    void ensureWords(resolver.edition, p).then((idx) => {
      drawConfusionMarks(svg, confusionMarksRef.current ?? new Map(), idx, label);
      drawWaslMarks(svg, waslMarksOfRef.current, idx, waslLabel);
      drawJumpArrows(svg, jumpArrowsRef.current ?? [], idx, arrowEnd, arrowLabel);
    });
  };
  useEffect(() => {
    for (const [p, mp] of pagesRef.current) paintJumpsRef.current(p, mp.svg);
  }, [confusionMarks, waslMarksOf, jumpArrows, status]);

  // Redraw the pins and the mistakes on every mounted page when the notes
  // change; a page that mounts later draws its own in mountPage.
  useEffect(() => {
    for (const [p, mp] of pagesRef.current) {
      drawNotePins(mp.svg, p, notes ?? [], (n) => noteLabelRef.current?.(n) ?? n.key);
      paintMistakesRef.current(p, mp.svg);
    }
  }, [notes, status]);

  /**
   * Put the run's cursor on one named word, ink from the anchor to it, and — on
   * commit — say which words those were.
   *
   * The half the finger and the keyboard share. They disagree only about how the
   * word is *named*: a drag arrives with a coordinate and has to ask which word
   * that is, a key arrives already knowing. Everything after the answer — the
   * anchor, the band, the `#w` key that goes out — is the same sentence, so it
   * is written once here.
   *
   * The anchor is set once and never re-read, so a drag that runs backwards
   * selects backwards from where the hold landed rather than dragging the anchor
   * along with the finger. A plain arrow key moves the anchor itself (the caller
   * does that before calling); Shift is what leaves it standing.
   */
  const landWords = useCallback((idx: WordIndex, run: WordRun, at: number, commit: boolean) => {
    const cur = pagesRef.current.get(currentPageRef.current);
    if (!cur) return;
    if (run.anchor === null) run.anchor = at;
    run.cursor = at;
    const from = Math.min(run.anchor, at);
    const to = Math.max(run.anchor, at);
    inkWords(cur, idx.bandsFor(run.key, from, to), from, to);
    if (!commit) return;
    const parsed = parseAyahKey(run.key);
    if (!parsed) return;
    onSelectWordsRef.current?.(
      formatWordKey(parsed.edition, parsed.surah, parsed.ayah, from, to),
      run.key,
    );
  }, []);

  /*
   * A link's words (`?w=3-7`): the same band a hold lays, on the verse the link
   * just landed on. It paints and says nothing more — no word menu, because the
   * reader did not ask for one — and it starts no run, so the next hold begins
   * fresh. Words the verse does not have draw nothing, and so mark nothing.
   */
  showWordsRef.current = (page, key, [from, to], still) => {
    if (!resolver) return;
    void ensureWords(resolver.edition, page).then((idx) => {
      const mp = pagesRef.current.get(page);
      if (!idx || !mp || !still()) return;
      inkWords(mp, idx.bandsFor(key, from, to), from, to);
    });
  };

  /**
   * The finger's way in: the word nearest where it is now.
   *
   * `wordAt` is nearest-not-containing (words.ts says why), which is what lets
   * the finger travel through the gaps between words without the band flickering
   * off.
   */
  const applyWords = useCallback(
    (idx: WordIndex, run: WordRun, commit: boolean) => {
      // The anchor is the word under where the hold *began*. Set here, on the
      // first frame the shard is in hand, so a shard that lands mid-drag still
      // starts the run where the finger went down.
      if (run.anchor === null) run.anchor = idx.wordAt(run.key, run.origin.x, run.origin.y);
      const at = idx.wordAt(run.key, run.point.x, run.point.y);
      // Null only if this ayah has no words on this page at all — a shard that
      // disagrees with the manifest. Leave the ayah highlight alone and say
      // nothing rather than inventing a word.
      if (at === null) return;
      landWords(idx, run, at, commit);
    },
    [landWords],
  );

  /**
   * One frame of a word stroke: where the finger is, and whether it just left.
   *
   * The shard is fetched on the first frame and is usually not back yet, so the
   * point is *stored* and the paint happens whenever the numbers arrive —
   * including after the finger has already lifted, which is the common case for
   * a quick press-and-release on a cold page. Dropping that would make the
   * gesture work or not work depending on the network, which is exactly the kind
   * of thing a reader reads as the app being broken.
   */
  const trackWords = useCallback(
    (point: { x: number; y: number }, commit: boolean, fresh: boolean) => {
      const key = selectedKeyRef.current;
      const parsed = key ? parseAyahKey(key) : null;
      if (!key || !parsed) return;
      const page = currentPageRef.current;
      let run = wordRunRef.current;
      // `fresh` is the first frame of *this* hold. Without it a second press on
      // the same ayah would inherit the previous run's anchor and extend a
      // selection the reader thinks they just started over.
      if (fresh || !run || run.key !== key || run.page !== page) {
        run = {
          key,
          edition: parsed.edition,
          page,
          origin: point,
          point,
          anchor: null,
          cursor: null,
          done: commit,
        };
        wordRunRef.current = run;
      } else {
        run.point = point;
        run.done = commit;
      }
      const settled = wordShardsRef.current.get(`${run.edition}/${page}`);
      if (settled !== undefined) {
        if (settled) applyWords(settled, run, commit);
        return;
      }
      const pending = run;
      void ensureWords(run.edition, page).then((idx) => {
        // Only if this is still the stroke that asked. A shard landing after the
        // reader has moved on must not paint over whatever they are doing now.
        if (idx && wordRunRef.current === pending) applyWords(idx, pending, pending.done);
      });
    },
    [applyWords, ensureWords],
  );

  /*
   * Escape climbs one level rather than releasing everything (the ladder the
   * design settled on: tap selects the ayah, a hold inside it drops to words).
   *
   * It runs *before* App's own Escape, and marks the event handled, so the first
   * Escape leaves the word run and the second releases the ayah's focus. Before,
   * not by luck: it listens on the way down (capture), and App on the way up.
   * It used to rely on registering first, because children mount first, but an
   * effect that runs again registers again, at the back of the line; under
   * Preact that happened often enough that one Escape in five went straight
   * past the words and let go of the ayah (docs/issues/preact-swap.md).
   * Without a run in hand it does nothing at all, so the ordinary Escape is
   * untouched. A sheet up owns the keyboard outright, same rule as the wheel.
   */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      // Words are in hand when this page made them by a hold, or when App
      // handed them in (a link's ?w=, or a hold made on a page since rebuilt).
      const handed = markedWordsRef.current;
      if (!wordRunRef.current && !(handed && handed.key === selectedKeyRef.current)) return;
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      clearWords();
      onClearWordsRef.current?.();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [clearWords]);

  /*
   * The keyboard's way down into the word grain, and its way along it.
   *
   * The pointer's rule is "a second gesture inside the ayah you already picked
   * means words" — a hold, because the tap is taken. The keyboard has no hold, so
   * its second action is a second Enter: Tab reaches the ayah, Enter selects it,
   * Enter again drops onto its first word, ←/→ move that word, Shift extends the
   * run, and the Escape above climbs back out. One sentence to teach, not two.
   *
   * ← is *forward*: the same mapping the ayah stepper already uses, because the
   * line runs right to left. A third Enter is not handled here and so reaches the
   * highlighter, which reads it as re-selecting the ayah — i.e. the toggle that
   * clears it, and with it the run. Enter, Enter, Enter is all the way out.
   *
   * Capture phase on `window`, which is what lets this exist without touching L1:
   * `Highlighter`'s own keydown sits on the SVG and would read this Enter as
   * "select the focused ayah". Running first and stopping the event is the whole
   * mechanism — the highlighter stays a pure function of the page and never has
   * to learn which ayah is currently selected.
   */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      // A sheet up owns the keyboard outright — the same rule as the wheel.
      if (document.querySelector('[role="dialog"]')) return;
      const run = wordRunRef.current;

      if (!run) {
        if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
        const key = selectedKeyRef.current;
        const parsed = key ? parseAyahKey(key) : null;
        if (!key || !parsed) return;
        // Only the polygon of the ayah that is *already* selected descends. The
        // focused element is the polygon itself, so its own id is the question,
        // and a key that is not an ayah's answers it with null — which is how
        // Enter on a button in the chrome stays the chrome's.
        const id = (e.target as Element | null)?.getAttribute?.("id");
        if (!id || resolver.keyForElement(id) !== key) return;
        // On a spread both leaves hear this keystroke and both hold the same
        // `selectedKey`, so the polygon's identity is not enough: only the leaf
        // the ayah is actually printed on may descend. Without this the claim
        // would come down to which stage mounted first.
        const page = currentPageRef.current;
        if (resolver.resolve(key)?.page !== page) return;
        e.preventDefault();
        e.stopPropagation();
        const fresh: WordRun = {
          key,
          edition: parsed.edition,
          page,
          origin: { x: 0, y: 0 },
          point: { x: 0, y: 0 },
          anchor: null,
          cursor: null,
          done: true,
        };
        wordRunRef.current = fresh;
        void ensureWords(parsed.edition, page).then((idx) => {
          // Only if this is still the descent that asked (same rule as a stroke's).
          if (wordRunRef.current !== fresh) return;
          // No shard, or an ayah this page's shard does not carry: let the run go
          // rather than leave the reader in a word mode with no words in it.
          if (!idx) {
            wordRunRef.current = null;
            return;
          }
          const span = idx.span(key);
          // The first *word*, not the first index. An ayah can open with a pause
          // mark, and a mark may sit inside a selection but never be an end of one.
          const at = span
            ? idx.isMark(key, span.from)
              ? idx.step(key, span.from, 1)
              : span.from
            : null;
          if (at === null) {
            wordRunRef.current = null;
            return;
          }
          landWords(idx, fresh, at, true);
        });
        return;
      }

      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      // Claimed before the shard is consulted: an arrow that fell through while
      // the numbers were still in flight would turn the page out from under a
      // reader who is standing in the middle of an ayah.
      e.preventDefault();
      e.stopPropagation();
      const idx = wordShardsRef.current.get(`${run.edition}/${run.page}`);
      if (!idx || run.cursor === null) return;
      const at = idx.step(run.key, run.cursor, e.key === "ArrowLeft" ? 1 : -1);
      // Null at either end of the ayah *on this page*: stand still. Wrapping
      // would say the ayah is a ring, and stepping into the next one would say
      // the selection had moved, which is the ayah stepper's job, not this.
      if (at === null) return;
      if (!e.shiftKey) run.anchor = at;
      landWords(idx, run, at, true);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [resolver, ensureWords, landWords]);

  // Pan (drag) + zoom (pinch) + marquee (drag-to-highlight) on one surface. Any
  // gesture frame first cancels an in-flight hop tween so the finger cleanly
  // takes over (single write path).
  //
  // The three-way split is core's `nextIntent` (see gestures.ts for the
  // thresholds and why): move-first pans, hold-first paints, two fingers zoom,
  // and whichever wins owns the whole stroke. The stage only *acts* on the
  // verdict — it must not re-decide per frame, or a stroke would change meaning
  // mid-way. `touch-action: none` on the stage (PageStage.module.css) is what
  // makes any of this reachable: without it the browser fires pointercancel and
  // native-scrolls out from under the gesture (research §4).
  useGesture(
    {
      onDrag: ({
        movement: [mx, my],
        xy: [cx, cy],
        initial: [ix, iy],
        velocity: [vx],
        direction: [dirX],
        elapsedTime,
        pinching,
        cancel,
        memo,
        first,
        last,
        tap,
      }) => {
        // A pinch on this page is `pinching`. A pinch across the fold of the
        // open book puts its other finger on the facing page, where this page
        // never hears it, so this page asks the whole glass. Either way the
        // stroke is not this page's to sweep, pan or turn; `onDragEnd` puts
        // back anything it had already started.
        if (pinching || fingersOnGlass.crowded) {
          cancel();
          return memo;
        }
        if (first) {
          cancelTween();
          // Once per stroke, before the first frame moves anything: the page's
          // roaming range is fixed for the whole drag, and re-measuring it per
          // frame would be a layout read between the transform writes.
          measureFit();
          intentRef.current = "none";
          marqueeStartRef.current = null;
        }
        // Capture the pan origin on the first frame whatever the intent turns
        // out to be, so a pan that latches 8px in doesn't jump by 8px.
        const base = (memo as { x: number; y: number } | undefined) ?? {
          x: view.current.x,
          y: view.current.y,
        };

        // Classify on the *raw* displacement (xy − initial), not on `movement`:
        // @use-gesture subtracts its own tap threshold from `movement`, which is
        // exactly what the pan transform wants (no jump when the drag latches)
        // and exactly what the intent split must not see (it would shrink the
        // slop radius by 3px behind our backs).
        const dx = cx - ix;
        // A press that never left @use-gesture's tap threshold arrives once, on
        // release, as a `tap` (with no `first` or `last`). Held or not, it is
        // the verse's own press: the highlighter has already lit the verse on
        // the same release and reported a hold, which opens the verse menu.
        // Classified here it would read as a hold inside the verse just lit and
        // pick a word under the menu. A hold that then drags is not a tap, so
        // it still picks words or sweeps verses.
        if (tap) {
          intentRef.current = "none";
          return base;
        }
        const wasTurn = intentRef.current === "turn";
        const wasWord = intentRef.current === "word";
        const intent = nextIntent(intentRef.current, {
          pointers: 1,
          elapsedMs: elapsedTime,
          dx,
          dy: cy - iy,
          // The two facts the turn rule needs that the hand alone cannot supply.
          // Both are read from values already in hand — `fitRef` was measured on
          // the first frame of this stroke, and the press point is the gesture's
          // own — so classifying costs no layout, which matters because this runs
          // on every pointermove.
          // `dragToTurn: false` opts out by simply not answering: core's ladder
          // treats a missing/false `fitsAcross` as "the horizontal slot is
          // taken", so the stroke falls through to the three-gesture ladder it
          // had before. One flag, no second code path.
          fitsAcross:
            dragToTurnRef.current && fitRef.current
              ? viewFitsAcross(view.current, fitRef.current)
              : false,
          // Distance from the *viewport* edge, not the stage's: the hazard is
          // Safari's own back-swipe band, and Safari measures it against the
          // screen (`page-turning.md` §4.4).
          edgeDistancePx: Math.min(ix, window.innerWidth - ix),
          // …and the one fact the word rule needs: did this stroke start inside
          // the ayah already selected? Read off the press the highlighter
          // already hit tested (`Highlighter.pressedKey`) rather than measured
          // here, so it costs nothing on a gesture that runs every pointermove.
          // A stroke that began anywhere else is the marquee it always was.
          insideSelection:
            selectedKeyRef.current !== null &&
            pagesRef.current.get(currentPageRef.current)?.hl.pressedKey === selectedKeyRef.current,
          // The highlighter tool has already said what a drag is for.
          paintOnDrag: toolRef.current === "highlight",
        });
        intentRef.current = intent;

        // A stroke that has latched into a gesture is no longer a tap, however
        // little the finger travelled. The highlighter's own tap detector
        // decides by travel and cannot see that — `Highlighter.consumePress`
        // carries the case it gets wrong, which is a hold that ends where it
        // began. Said every frame rather than only on the latching one: it is
        // one boolean write, and a guard here would be a second place that has
        // to agree with `nextIntent` about which verdicts are terminal.
        if (intent !== "tap" && intent !== "none") {
          pagesRef.current.get(currentPageRef.current)?.hl.consumePress();
        }

        if (intent === "turn") {
          // Latched this frame: fix the direction and put the band on the stage.
          // Every frame after is the band following the hand and nothing else —
          // in particular the page does not move, because `isViewportIntent` is
          // false for a turn and §1.5's axiom is that no glyph moves during one.
          if (!wasTurn) beginTrackedTurn(dx > 0 ? 1 : -1);
          if (last) releaseTrackedTurn(dx, vx * (dirX || Math.sign(dx)));
          else trackFold(dx);
          return base;
        }

        if (intent === "word") {
          // The finer grain: the page does not move (`isViewportIntent` is false
          // for a word, same as for a marquee), so the CTM is stable and every
          // frame is one client→SVG conversion and one nearest-box search.
          const cur = pagesRef.current.get(currentPageRef.current);
          const point = cur?.hl.svgPointFromClient(cx, cy);
          if (point) trackWords(point, last === true, !wasWord);
          return base;
        }

        if (intent === "marquee") {
          const cur = pagesRef.current.get(currentPageRef.current);
          if (!cur) return base;
          // The page does not move during a marquee, so the CTM is stable and
          // the start point can be resolved lazily from the press coordinates.
          marqueeStartRef.current ??= cur.hl.svgPointFromClient(ix, iy);
          const start = marqueeStartRef.current;
          if (!start) return base;
          if (last) {
            commitMarquee(start, cx, cy);
            marqueeStartRef.current = null;
            return base;
          }
          const now = cur.hl.svgPointFromClient(cx, cy);
          if (now) cur.hl.drawMarquee(marqueeRect(start, now));
          return base;
        }

        // Below both thresholds this is still a tap: hold the page perfectly
        // still so a select never nudges the page under the finger.
        if (isViewportIntent(intent)) {
          view.current.x = base.x + mx;
          view.current.y = base.y + my;
          applyTransform();
          onPanRef.current?.(view.current.y);
        }
        return base;
      },
      onDragEnd: () => {
        // An interrupted marquee (a second finger landed, the drag was
        // cancelled) leaves its rect on the page — drop it, emit nothing.
        if (marqueeStartRef.current) {
          pagesRef.current.get(currentPageRef.current)?.hl.clear("preview");
        }
        // Same for an interrupted turn. `releaseTrackedTurn` clears this ref, so
        // anything still here is a stroke that never got its last frame — a
        // second finger, a `pointercancel`, the tab going away. A band left
        // mid-leaf with no finger on it asserts a turn nobody asked for, so it
        // goes back the way it came rather than staying where it was dropped.
        const stranded = dragTurnRef.current;
        dragTurnRef.current = null;
        if (stranded?.drawn) void retreatFold(stranded.gen, stranded.dir);
        intentRef.current = "none";
        marqueeStartRef.current = null;
        emitSelectionRect();
      },
      // Two fingers on glass. `ctrl`+wheel used to arrive here too, through
      // @use-gesture's `pinchOnWheel`; it now has its own listener below, for
      // the sensitivity reason given there. Both zoom through `zoomAbout`, which
      // is where the anchor arithmetic and §7 ⑨'s fix live.
      onPinch: ({ origin: [ox, oy], movement: [ms], memo, first }) => {
        if (!layerRef.current) return memo;
        if (first) {
          cancelTween();
          measureFit();
        }
        const base =
          (memo as { z: number; x: number; y: number } | undefined) ?? {
            z: view.current.z,
            x: view.current.x,
            y: view.current.y,
          };
        zoomAbout(clampZoom(base.z * ms, MIN_ZOOM, MAX_ZOOM), ox, oy, base);
        return base;
      },
      onPinchEnd: () => {
        emitSelectionRect();
        onPinchZoomRef.current?.(view.current.z);
      },
    },
    {
      target: stageRef,
      drag: { filterTaps: true },
      pinch: {
        scaleBounds: { min: MIN_ZOOM, max: MAX_ZOOM },
        rubberband: true,
        // Hand the wheel back. @use-gesture's wheel-to-pinch bridge divides the
        // delta by a hard-coded 100 and multiplies by the current zoom, so one
        // notch is +40% and three saturate MAX_ZOOM; the constant is not
        // configurable (§7 ③). The listener below does it with a curve, and it
        // is also what makes a *plain* wheel free to turn pages.
        pinchOnWheel: false,
      },
      eventOptions: { passive: false },
    },
  );

  /*
   * The wheel — the desktop's fourth gesture on the same surface, and the one a
   * reader reaches for without being told (`page-turning.md` §7 ③).
   *
   * It is a raw listener rather than a `useGesture` binding because the thing it
   * does is a thing @use-gesture will not do: turn a *page*, which is not a
   * gesture it models at all.
   *
   * **The wheel navigates and does not magnify.** Bare turns a page, `Shift`
   * jumps a juz, and `ctrl`/`meta` with a mouse wheel notch is swallowed and
   * does nothing. A trackpad pinch on macOS also arrives as a `ctrl`+wheel, and
   * no browser says which it is; `pinchFactor` tells the two apart by the size
   * of the step. Since 2026-11-07 a pinch magnifies, through the same path as
   * the size buttons, so both pages of an open book stay the same size (the
   * wheel-and-zoom record, "a trackpad pinch zooms again").
   *
   * It is *swallowed* rather than let through to the browser's own page zoom,
   * which would scale the chrome along with the scripture and — since the
   * breakpoint is a CSS-pixel media query — bounce the spread open and shut
   * under a reader who only meant to magnify.
   *
   * Touch is untouched by all of this: two fingers on glass are `onPinch`
   * above, a separate path with `pinchOnWheel: false`, and a phone has no wheel.
   */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      /*
       * The same rule keydown obeys — `keymap.ts` rule 3. With a sheet open the
       * stage is not the thing being operated, and a page turn under it would
       * move the ground the reader is standing on. Nothing is prevented here
       * either: a scrollable sheet (the root lens' list, the jumper's results)
       * must keep its own scroll, and that is the whole reason this returns
       * *before* `preventDefault` rather than after.
       */
      if (document.querySelector('[role="dialog"]')) return;

      // Past this point the wheel is ours, and saying so is not optional even
      // where we then do nothing — see the header on why ctrl is swallowed.
      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        const factor = pinchFactor(e);
        if (factor !== null) onPinchWheelRef.current?.(factor);
        return;
      }

      if (e.shiftKey) {
        /*
         * A juz, not a page. `deltaY || deltaX` and not the `deltaY` §6 binds
         * everywhere else: several browsers deliver a *shifted* wheel as
         * horizontal travel, so reading only `deltaY` here would make this
         * work on some desks and silently not on others. The rule §6 states —
         * a bare horizontal swipe belongs to the browser's back/forward — is
         * unaffected, because a bare swipe never reaches this branch.
         */
        const { state, step } = nextWheelTurn(juzTurnRef.current, {
          deltaY: e.deltaY || e.deltaX,
          deltaMode: e.deltaMode,
          timeStamp: e.timeStamp,
        });
        juzTurnRef.current = state;
        if (step !== 0) onJuzTurnRef.current?.(step);
        return;
      }

      const { state, step } = nextWheelTurn(wheelTurnRef.current, {
        deltaY: e.deltaY,
        deltaMode: e.deltaMode,
        timeStamp: e.timeStamp,
      });
      wheelTurnRef.current = state;
      // The stage decided *whether* that was a turn; App decides what turning
      // means, because "the next page" is a fact about the inventory.
      if (step !== 0) onTurnRef.current?.(step);
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      stage.removeEventListener("wheel", onWheel);
    };
  }, []);

  /*
   * The band. One div — the curl adds its leaf's face — and `aria-hidden`: everything it says is also
   * said by the announcer on landing, by the leaf's own edges at rest and by the
   * page bar's inventory, so there is nothing here for a screen reader to stop
   * on. Rendered into the spread when there is one, so that a turn which leaves
   * an opening sweeps the whole book rather than one of its two panels.
   */
  const target = foldTarget?.current ?? null;
  const band = fold ? (
    <div
      ref={attachFold}
      className={styles.fold}
      data-fold={fold.kind}
      data-style={fold.style}
      data-dir={fold.dir}
      aria-hidden="true"
    >
      {/* The curled leaf's face: grey lines where words will be, never a glyph.
          A missing leaf has no lines to carry — its face is sunk paper. */}
      {fold.style === "curl" && (
        // On an open book the whole opening changes, so what comes over is an
        // opening too: two faces with the crease between them, not one wide sheet.
        // The faces sit on one leaf, which is what curls, so they tilt as one.
        <div className={styles.leaf}>
          {(target ? ["right", "left"] : ["whole"]).map((side) => (
            <div key={side} className={styles.leafFace} data-side={side}>
              {fold.kind === "gap" &&
                Array.from({ length: SKELETON_LINES }, (_, i) => <i key={i} />)}
            </div>
          ))}
        </div>
      )}
    </div>
  ) : null;

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      // The stage drops its padding on the leaf's bound side so the page runs
      // into the spine. This is the *visible* page's side — the stage has one
      // padding, whatever else is mounted behind — which is why it is read from
      // the prop rather than from `totalRef`/`currentPageRef` like mountPage's.
      // A page mounted behind it whose parity disagrees compensates for the
      // difference itself; see the pair of rules under `.stage[data-leaf]` in
      // the stylesheet, and why an odd→even turn made that necessary.
      data-leaf={leafSideOf(page, total) ?? undefined}
      data-bound={bound ? "" : undefined}
      data-tool={tool}
      // So a click anywhere on this leaf — margin included — can say which page
      // it landed on, which is all the bookmark tool needs from it.
      data-page={page}
      // A long press IS a gesture here (it arms the marquee), so the platform's
      // own long-press menu would fight it on every highlight.
      onContextMenu={(e) => e.preventDefault()}
    >
      <span id={`page-label-${page}`} className="sr-only">
        {label}
      </span>
      <div ref={layerRef} className={styles.layer} aria-busy={status === "loading"} />
      {overlay && (
        <div
          ref={attachOverlay}
          className={styles.overlayFrame}
          // Which top corner of the leaf is free (the other is bound into the
          // spine). A lone page with no partner is treated as a left leaf.
          data-free-side={leafSideOf(page, total) ?? "left"}
        >
          {overlay}
        </div>
      )}
      {tool === "crop" && (
        <CropLayer
          onBox={(a, b) => {
            const hl = pagesRef.current.get(currentPageRef.current)?.hl;
            const p = hl?.svgPointFromClient(a.x, a.y);
            const q = hl?.svgPointFromClient(b.x, b.y);
            if (!p || !q) return;
            onCropRef.current?.({
              page: currentPageRef.current,
              x: Math.min(p.x, q.x),
              y: Math.min(p.y, q.y),
              width: Math.abs(q.x - p.x),
              height: Math.abs(q.y - p.y),
            });
          }}
        />
      )}
      {tool === "jump" && (
        <JumpLayer
          verseAt={verseAt}
          onJump={(a, b) => {
            const from = verseAt(a.x, a.y);
            if (!from) return;
            const to = verseAt(b.x, b.y);
            if (to && to.key === from.key) return;
            const at = { top: b.y - 12, bottom: b.y + 12, x: b.x };
            const mp = pagesRef.current.get(from.page);
            const p = mp?.hl.svgPointFromClient(a.x, a.y);
            const send = (word?: number) =>
              onJumpRef.current?.({ from: word === undefined ? { key: from.key } : { key: from.key, word }, to: to?.key ?? null, at });
            if (!p) return send();
            void ensureWords(resolver.edition, from.page).then((idx) => {
              // A press on the verse but not on a word starts from its first word.
              const word = idx?.wordAt(from.key, p.x, p.y) ?? idx?.span(from.key)?.from;
              send(word ?? undefined);
            });
          }}
        />
      )}
      {band && (target ? createPortal(band, target) : band)}
      {loupe && createPortal(<SignLoupe loupe={loupe} src={pageUrl(resolver.edition, loupe.page)} />, document.body)}
      {status === "loading" && <div className={styles.hint}>{t.stageLoading}</div>}
      {status === "error" && (
        /* Names the page it failed on, always — the two ways of getting here
           disagree about where the chrome is. A hop or a deep link has already
           moved the header to the page that failed; a turn deliberately has not
           (§5.3), so `errorPage` carries the destination the prop no longer
           holds. Either way, "a page failed" while the header says one number
           and another page is on screen leaves the reader guessing which. */
        <div className={styles.hint} role="alert">
          {t.stageFailed(errorPage ?? page)}
        </div>
      )}
    </div>
  );
});

/** How far a press must travel before it draws a jump's arrow, in screen pixels. */
const JUMP_MIN_PX = 12;

/**
 * The Jump tool's layer (confusion-jumps, step 4), laid over the page while
 * the tool is on, like the crop tool's, so a drag draws the arrow instead of
 * moving the page. A press on a verse starts it; the wavy arrow follows the
 * pointer, its shape fixed by the verse it starts from; letting go hands both
 * ends up. Escape, or a press that never left the start, draws nothing.
 */
function JumpLayer({
  verseAt,
  onJump,
}: {
  verseAt: (x: number, y: number) => { key: string; page: number } | null;
  onJump: (a: { x: number; y: number }, b: { x: number; y: number }) => void;
}): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [arrow, setArrow] = useState<{ a: { x: number; y: number }; b: { x: number; y: number }; seed: string } | null>(null);
  const verseAtRef = useRef(verseAt);
  verseAtRef.current = verseAt;
  const onJumpRef = useRef(onJump);
  onJumpRef.current = onJump;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let from: { x: number; y: number; id: number; key: string } | null = null;
    const local = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return { x: x - r.left, y: y - r.top };
    };
    const down = (e: PointerEvent) => {
      e.stopPropagation();
      if (from) return;
      const v = verseAtRef.current(e.clientX, e.clientY);
      if (!v) return;
      from = { x: e.clientX, y: e.clientY, id: e.pointerId, key: v.key };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      e.stopPropagation();
      if (!from || e.pointerId !== from.id) return;
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < JUMP_MIN_PX) return setArrow(null);
      setArrow({ a: local(from.x, from.y), b: local(e.clientX, e.clientY), seed: from.key });
    };
    const up = (e: PointerEvent) => {
      e.stopPropagation();
      if (!from || e.pointerId !== from.id) return;
      const start = from;
      from = null;
      setArrow(null);
      if (e.type === "pointercancel") return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < JUMP_MIN_PX) return;
      onJumpRef.current(start, { x: e.clientX, y: e.clientY });
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !from) return;
      e.preventDefault();
      e.stopPropagation();
      from = null;
      setArrow(null);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    document.addEventListener("keydown", key, true);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      document.removeEventListener("keydown", key, true);
    };
  }, []);
  return (
    <div ref={ref} className={styles.jumpLayer} data-jump-layer>
      {arrow && (
        <svg className={styles.jumpArrow} data-jump-arrow aria-hidden="true">
          {/* Wider waves than on the page's own marks: this one is drawn at screen size. */}
          <path d={`${squiggle(arrow.a, arrow.b, arrow.seed, 26, 3.5)} ${arrowHead(arrow.a, arrow.b)}`} />
          <circle cx={arrow.a.x} cy={arrow.a.y} r={3} />
        </svg>
      )}
    </div>
  );
}

/** The two short strokes of an arrowhead at `b`, pointing away from `a`. */
function arrowHead(a: { x: number; y: number }, b: { x: number; y: number }, size = 13): string {
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const wing = (turn: number) => {
    const t = angle + Math.PI + turn;
    return `${(b.x + Math.cos(t) * size).toFixed(1)} ${(b.y + Math.sin(t) * size).toFixed(1)}`;
  };
  return `M ${wing(0.45)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)} L ${wing(-0.45)}`;
}

/** The least a crop box may be, in screen pixels on each side, so a stray tap cuts nothing. */
const CROP_MIN_PX = 16;

/**
 * The crop tool's layer: laid over the page while the tool is on, so a drag
 * draws a box instead of moving the page. It listens natively and stops the
 * press there, because the page's own pan, zoom and highlight listen natively
 * on the stage beneath it and would otherwise take the same stroke.
 */
function CropLayer({ onBox }: { onBox: (a: { x: number; y: number }, b: { x: number; y: number }) => void }): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const onBoxRef = useRef(onBox);
  onBoxRef.current = onBox;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let from: { x: number; y: number; id: number } | null = null;
    const local = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return { x: x - r.left, y: y - r.top };
    };
    const draw = (e: PointerEvent) => {
      if (!from) return;
      const a = local(from.x, from.y);
      const b = local(e.clientX, e.clientY);
      setBox({ left: Math.min(a.x, b.x), top: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) });
    };
    const down = (e: PointerEvent) => {
      e.stopPropagation();
      if (from) return;
      from = { x: e.clientX, y: e.clientY, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      e.stopPropagation();
      if (from && e.pointerId === from.id) draw(e);
    };
    const up = (e: PointerEvent) => {
      e.stopPropagation();
      if (!from || e.pointerId !== from.id) return;
      const start = from;
      from = null;
      setBox(null);
      if (e.type === "pointercancel") return;
      if (Math.abs(e.clientX - start.x) < CROP_MIN_PX || Math.abs(e.clientY - start.y) < CROP_MIN_PX) return;
      onBoxRef.current(start, { x: e.clientX, y: e.clientY });
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);
  return (
    <div ref={ref} className={styles.cropLayer} data-crop-layer>
      {box && <div className={styles.cropBox} style={box} data-crop-box />}
    </div>
  );
}

/** The magnifier's size in pixels, and how many pixels one page unit becomes inside it. */
const LOUPE_PX = 128;
const LOUPE_ZOOM = 7;

/**
 * The harakat tool's magnifier: the print around the ringed sign, enlarged,
 * standing above the pointer so the hand never covers what it shows (B of
 * harakah-pick, without the press). For the eye only: the tool bar names the
 * tool, and the note that a click opens says which sign it is on.
 */
function SignLoupe({ loupe, src }: { loupe: Loupe; src: string }): JSX.Element {
  const { sign, w, h } = loupe;
  const cx = sign.r[0] + sign.r[2] / 2;
  const cy = sign.r[1] + sign.r[3] / 2;
  const left = LOUPE_PX / 2 - cx * LOUPE_ZOOM;
  const top = LOUPE_PX / 2 - cy * LOUPE_ZOOM;
  const above = loupe.clientY - LOUPE_PX - 28;
  return (
    <div
      className={styles.loupe}
      aria-hidden="true"
      data-sign-loupe={`${sign.ayah}/${sign.index}`}
      style={{
        left: loupe.clientX - LOUPE_PX / 2,
        top: above >= 8 ? above : loupe.clientY + 28,
        width: LOUPE_PX,
        height: LOUPE_PX,
      }}
    >
      <img src={src} alt="" draggable={false} style={{ left, top, width: w * LOUPE_ZOOM, height: h * LOUPE_ZOOM }} />
      <span
        className={styles.loupeRing}
        style={{
          left: left + (sign.r[0] - 0.8) * LOUPE_ZOOM,
          top: top + (sign.r[1] - 0.8) * LOUPE_ZOOM,
          width: (sign.r[2] + 1.6) * LOUPE_ZOOM,
          height: (sign.r[3] + 1.6) * LOUPE_ZOOM,
        }}
      />
      <span className={styles.loupeName}>{sign.name}</span>
    </div>
  );
}

/**
 * Lay word ink on one page, and say on the page which words it is.
 *
 * `data-words="3-7"` is set only when a band was actually drawn, so whatever
 * reads it (the debug build's capture, a test) learns what the reader can see,
 * not what was asked for. It is numbers only: the words themselves never leave
 * the page this way.
 */
/** Words marked inside a verse, by the print's numbers for them. */
export interface MarkedWords {
  readonly key: string;
  readonly from: number;
  readonly to: number;
}

function inkWords(mp: { hl: Highlighter; svg: SVGSVGElement }, bands: Rect[], from: number, to: number): void {
  mp.hl.highlightRects(bands, "run", "word");
  if (bands.length > 0) mp.svg.dataset.words = `${from}-${to}`;
  else delete mp.svg.dataset.words;
}

/**
 * Restart the pulse animation on the freshly-drawn selection.
 *
 * Every element of the group, not the first: a selection is now one marker
 * swipe per line the ayah occupies (@hifth/core ink.ts), so `querySelector`
 * would fade in line one and snap the rest into place beside it — a hop landing
 * half-animated, which reads as a dropped frame rather than as a bug.
 */
function pulse(svg: SVGSVGElement): void {
  for (const sel of svg.querySelectorAll<SVGElement>('[data-hl-group="selection"]')) {
    sel.classList.remove("pulse");
    // Force reflow so re-adding the class restarts the keyframes.
    void (sel as unknown as SVGGraphicsElement).getBBox?.();
    sel.classList.add("pulse");
  }
}

/**
 * Wait, in wall-clock milliseconds.
 *
 * The turn machine is written as a straight line of `await`s rather than as a
 * chain of `transitionend` handlers on purpose: the band's sweep and the two
 * hosts' cross-fade are three separate transitions on three separate elements,
 * and the moment the design cares about — the midpoint of the sweep — is not
 * the end of any of them. A clock that agrees with the CSS duration read from
 * the same token is simpler than reconciling three event streams, and the one
 * thing it can get wrong (a frame of drift) is invisible at 240 ms.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Wait for the next paint.
 *
 * Used only to find the band after React has inserted it: `setFold` schedules a
 * render, and the element does not exist until the browser has committed it.
 */
function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
}

/**
 * The first and last verse on a page, in reading order: not the first and last
 * in the drawing's order, which is not promised to be reading order. The first
 * is the one a printed mus'haf heads the page with.
 */
export function pageSpan(
  resolver: Resolver,
  page: number,
): { first: { surah: number; ayah: number }; last: { surah: number; ayah: number } } | null {
  let first: { surah: number; ayah: number } | null = null;
  let last: { surah: number; ayah: number } | null = null;
  const before = (a: { surah: number; ayah: number }, b: { surah: number; ayah: number }) =>
    a.surah < b.surah || (a.surah === b.surah && a.ayah < b.ayah);
  for (const key of resolver.keysOnPage(page)) {
    const at = resolver.resolve(key);
    if (!at) continue;
    if (!first || before(at, first)) first = { surah: at.surah, ayah: at.ayah };
    if (!last || before(last, at)) last = { surah: at.surah, ayah: at.ayah };
  }
  return first && last ? { first, last } : null;
}

/**
 * Print the running heads onto a freshly mounted leaf: a band above the text
 * with the surah's name and the juz, and one below with the page number. Both
 * are the leaf's own children, so they turn and magnify with it. A second call
 * reprints the words in place (a change of language).
 *
 * The surah and juz are the ones the page *opens* in, as a printed mus'haf
 * heads it: the earliest verse on the page, not the first in the drawing's
 * order, which is not promised to be reading order.
 */
function printRunningHeads(
  host: HTMLElement,
  svg: Element,
  page: number,
  resolver: Resolver,
  t: Strings,
): void {
  let head = host.querySelector<HTMLElement>(`.${styles.runningHead}`);
  let foot = host.querySelector<HTMLElement>(`.${styles.folio}`);
  if (!head || !foot) {
    // Hidden from a screen reader: the page's own label already says where it
    // is, and three more fragments read before the first verse would be noise.
    head = document.createElement("div");
    head.className = styles.runningHead ?? "";
    head.setAttribute("aria-hidden", "true");
    for (const which of ["surah", "juz"]) {
      const span = document.createElement("span");
      span.dataset.runningHead = which;
      head.appendChild(span);
    }
    foot = document.createElement("div");
    foot.className = styles.folio ?? "";
    foot.setAttribute("aria-hidden", "true");
    const span = document.createElement("span");
    span.dataset.runningHead = "page";
    foot.appendChild(span);
    svg.before(head);
    svg.after(foot);
  }
  const opens = pageSpan(resolver, page)?.first ?? null;
  const set = (which: string, text: string) => {
    const el = host.querySelector<HTMLElement>(`[data-running-head="${which}"]`);
    if (el) el.textContent = text;
  };
  set("surah", opens ? t.surahName(opens.surah) : "");
  set("juz", opens ? t.juzN(juzOf(opens.surah, opens.ayah)) : "");
  set("page", t.num(page));
}

/**
 * Where the chosen verse's lit lines start and end across the page, from the
 * host's left at full size. Read from the wash: the verse's saved box is as
 * wide as the page, and says nothing of where its lines end.
 */
function litAcross(host: HTMLElement, hostLeft: number, z: number): { left: number; right: number } | null {
  const lit = [...host.querySelectorAll("#hifth-overlay .hl-sel")].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0);
  if (!lit.length) return null;
  return {
    left: (Math.min(...lit.map((b) => b.left)) - hostLeft) / z,
    right: (Math.max(...lit.map((b) => b.right)) - hostLeft) / z,
  };
}

/**
 * Where the drawing sits inside its leaf, in the leaf's own unscaled pixels —
 * the leaf's border, the fore-edge padding on its free side and the running
 * head above the text all push it in from the corner. Read from layout, never
 * from a bounding box, so a magnified or mid-turn leaf reads the same as one at
 * rest (`offsetTop` and the computed padding ignore transforms; an SVG element
 * has no `offsetTop` of its own, so the band above it is measured instead).
 */
function textBoxOf(host: HTMLElement, svg: SVGSVGElement): { x: number; y: number; width: number } {
  const cs = getComputedStyle(host);
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  const padRight = parseFloat(cs.paddingRight) || 0;
  const padTop = parseFloat(cs.paddingTop) || 0;
  const head = svg.previousElementSibling as HTMLElement | null;
  // A drawing smaller than the page sits inside margins (`fitDrawingToPage`).
  const art = getComputedStyle(svg);
  const width = host.clientWidth - padLeft - padRight;
  return {
    x: host.clientLeft + padLeft + (parseFloat(art.marginLeft) || 0),
    y: host.clientTop + padTop + (head?.offsetHeight ?? 0) + (parseFloat(art.marginTop) || 0),
    width: parseFloat(art.width) || width,
  };
}

/** The print's page, in the drawing's own units: 345 wide, 550 tall. */
const PAGE_W = 345;
const PAGE_H = 550;

/**
 * Lay a drawing squatter than the page in the middle of a page-shaped sheet.
 *
 * The two opening pages are drawn as the text block alone, 235 units square,
 * and the paper used to be cut to it: the book opened on two squat cards and
 * the paper jumped in size at the first turn. Now the drawing keeps the full
 * width — so the opening text stays large, the way a printed copy gives those
 * pages room (the owner's pick, 2026-10-08) — and the rest of the page's
 * height is split above and below it. Margins in percent are a share of the
 * paper's width, top and bottom too, which is why the height is worked out in
 * a 345-wide page's units. Every other page is already page-shaped and
 * untouched. `textBoxOf` reads the top margin back, so a verse is placed where
 * it is drawn.
 */
function fitDrawingToPage(svg: SVGSVGElement, choice: OpeningText): void {
  const vb = svg.viewBox?.baseVal;
  if (!vb || !(vb.width > 0)) return;
  const tall = (PAGE_W * vb.height) / vb.width; // its height, drawn 345 wide
  if (tall >= PAGE_H) return;
  // The other way, kept as a setting: the drawing at the size of type every
  // other page uses — its own units against a 345-wide page — in the middle.
  const even = choice === "even" && vb.width < PAGE_W;
  const pct = (units: number) => `${(units / PAGE_W) * 100}%`;
  svg.style.width = even ? pct(vb.width) : "";
  svg.style.marginInline = even ? pct((PAGE_W - vb.width) / 2) : "";
  svg.style.marginBlock = even ? pct((PAGE_H - vb.height) / 2) : pct((PAGE_H - tall) / 2);
}

/**
 * How many times larger than every other page's this page's type is drawn: the
 * share of the width `fitDrawingToPage` stretched a squat drawing by, and 1 for
 * a page-shaped one or with the opening text kept at the usual size.
 */
function typeLargerBy(svg: SVGSVGElement, choice: OpeningText): number {
  const vb = svg.viewBox?.baseVal;
  if (!vb || !(vb.width > 0) || choice === "even") return 1;
  if ((PAGE_W * vb.height) / vb.width >= PAGE_H) return 1;
  return Math.max(1, PAGE_W / vb.width);
}

/** Read a page's viewBox width (defaults to the Madani 345). */
function viewBoxWidthOf(svg: SVGSVGElement): number {
  const vb = svg.getAttribute("viewBox");
  if (vb) {
    const parts = vb.split(/\s+/).map(Number);
    if (parts.length === 4 && Number.isFinite(parts[2])) return parts[2]!;
  }
  return 345;
}

function cssEscapeId(id: string): string {
  const g = globalThis as { CSS?: { escape?: (s: string) => string } };
  if (g.CSS?.escape) return g.CSS.escape(id);
  return id.replace(/([^a-zA-Z0-9_-])/g, "\\$1");
}
