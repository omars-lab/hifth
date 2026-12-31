import { lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { spokenName } from "./spoken-name";
import {
  Adjacency,
  Concordance,
  bookmarksOnPage,
  clearSurah,
  dropBookmark,
  liftBookmark,
  copyRemovals,
  removalsOf,
  isMistake,
  addNote,
  editNote,
  markMistake,
  mistakeOn,
  answerMistake as setMistakeAnswer,
  mistakeKindOf,
  type MistakeAnswer,
  removeNote,
  restoreNote,
  addVerse,
  joinNote,
  changeScope,
  hizbOf,
  scopeContains,
  formatAyahKey,
  HIZB_STARTS,
  noteTitle,
  addScopedNote,
  editScopedNote,
  notesAbout,
  notesOfVerse,
  suggestNotes,
  verseDots as countVerseDots,
  confusionMarks as countConfusionMarks,
  markConfusion,
  removeLastTime,
  againConfusion,
  setConfusionState,
  setConfusionKind,
  kindOf,
  type ConfusionKind,
  removeConfusion,
  restoreConfusion,
  setDestination,
  allConfusions,
  dismissedConfusions,
  waslMarks,
  jumpArrows,
  arrowsShown,
  confusionsFrom,
  eraseJumps,
  wordDiff,
  type ArrowShowing,
  type Confusion,
  type JumpEnd,
  type NoteScope,
  type ScopedNote,
  moveBookmark,
  openBookmark,
  parseBookmarkFile,
  renameBookmark,
  toBookmarkFile,
  DEFAULT_FIELD,
  MOUNTED_PAGE_CAP,
  Resolver,
  Roots,
  Tajweed,
  appKeyAction,
  editionMeta,
  hizbPageIndex,
  juzOf,
  AYAH_COUNTS,
  JUZ_STARTS,
  fromAbsoluteAyah,
  juzOfPage,
  juzPageIndex,
  keyToRef,
  parseAyahKey,
  toAbsoluteAyah,
  type PressKind,
  listTafsirProviders,
  type TafsirEntry,
  type TafsirProvider,
  refToKey,
  spreadBudget,
  type AdjacencyShard,
  type AppState,
  type AssetManifest,
  type AyahRange,
  type AyahRef,
  type AyahRootsShard,
  type Bookmark,
  type Note,
  type Edge,
  type FieldId,
  type JumpTarget,
  type MergedEdge,
  type RailChip,
  type RevisionScope,
  type RootHop,
  type RootIndexShard,
  type SkinId,
  spreadOf,
  spreadScale,
  fingersOnGlass,
  type Finger,
  openingAfter,
  type TajweedShard,
  type TajweedVocabulary,
  type WordIndex,
  parseWordKey,
} from "@hifth/core";
import {
  loadManifest,
  pageUrl,
  draftRootsHere,
  loadRootAyahShard,
  loadRootBucket,
  loadShard,
  loadTajweedShard,
  loadTajweedVocabulary,
} from "./assets";
import { applyFieldToDocument, fieldFromHash } from "./field";
import { readRecord, recordLook, startRecord, takeRecord } from "./revision-store";
import { countUse } from "./usage-store";
import { useCountChange, useCountUse } from "./use-count";
import { MEANING_MS, REVIEW_MS, useWork } from "./use-work";
import { USE_PENS } from "./usage";
import { useT, type Strings } from "./i18n";
import { JumpPicker, type JumpChoice } from "./components/JumpPicker";
import { useHashRouter } from "./useHashRouter";
import { firstPage } from "./first-page";
import { exposeToShell, isNative, nativeInfo, nativeShare, shareBase } from "./native-bridge";
import { rememberTipPens, savedTipPens, type TipPens } from "./pen-ring";
import { pencilAction, pencilGesture, swapTool } from "./pencil";
import { linksFor } from "./share-links";
import { CARD_QUERY, DESKTOP_QUERY, TOUCH_QUERY, UPRIGHT_QUERY, PHONE_QUERY, SIDEWAYS_QUERY, useMediaQuery } from "./useMediaQuery";
import { useNoteSideways } from "./phone-note";
import { useRoomForCards } from "./components/over-leaf";
import { spanOfAll, type CardSpan } from "./components/short-band";
import {
  PageStage,
  pageSpan,
  RAIL_CLEARANCE,
  type Corner,
  type Erased,
  type MarkedWords,
  type PageStageHandle,
  type PageTool,
  type VerseSpot,
  type WordRect,
} from "./components/PageStage";
import { PageToolbar, TOOL_KEYS, TOOLS, ToolIcon, toolHint, toolName } from "./components/PageToolbar";
import { useSideRoom } from "./components/useSideRoom";
import { PhoneToolbarA, PhoneToolbarB, PhoneToolbarC, phoneBarFromUrl } from "./components/PhoneToolbar";
import { rememberArrowShowing, savedArrowShowing } from "./jump-arrows";
import { placeAfterMove, rememberSliderBack, savedSliderBack, type SliderBack } from "./slider-back";
import { useLookalikePlace } from "./lookalike-place";
import { rememberPageCount, savedPageCount, showsPageCount, type PageCount } from "./page-count";
import { rememberNewLayout, savedNewLayout, type NewLayout } from "./new-layout";
import { BARS_HIDE_MS, barsMayHide, rememberReadingBars, savedReadingBars, type ReadingBars } from "./reading-bars";
// Opened by few readers and never before the page is up: loaded on first open.
import {
  useOpenedOnce,
  Later,
  BookmarkDrawer,
  BookmarkShelf,
  Colophon,
  CropSheet,
  EditionPicker,
  NoteBox,
  NoteShelf,
  VerseNotes,
  JumpList,
  JumpShelf,
  Jumper,
  VerseMenu,
  VerseCard,
  RevisionMap,
  RootLens,
  DiscussedIn,
  DiscussedInTrigger,
  Contributors,
  Library,
  LibraryDoor,
  WordPartsHost,
  HighlightMenu,
  PenHomeAt,
  EdgeGrabRails,
  PenHomeBottom,
  PenHomeFloat,
  PenHomeSide,
  ShareInDrawer,
  TajweedLegend,
  MyTeachers,
  AskTeacher,
  TeacherAnswers,
  TeacherAnswersTrigger,
} from "./components/later";
import type { CropBox } from "./components/CropSheet";
import type { NoteAbout } from "./components/NoteBox";
import { PageSpread } from "./components/PageSpread";
import type { EdgeTurnDriver, PeelPages } from "./components/EdgeGrabRails";
import { DesktopChrome } from "./components/DesktopChrome";
import { BarFullScreen, BarGoTo } from "./components/BarControls";
import { HopRail } from "./components/HopRail";
import { HopPopover } from "./components/HopPopover";
import { LookalikeSections } from "./components/LookalikeSections";
import { DrawerTabs } from "./components/DrawerTabs";
import { TrailBeads, type TrailBead } from "./components/TrailBeads";
import { ShareSheet } from "./components/ShareSheet";
import { ListenOptions } from "./components/ListenOptions";
import { rememberListenWay, savedListenWay } from "./listen-way";
import { OfflineNotice } from "./components/OfflineNotice";
import noticeStyles from "./components/OfflineNotice.module.css";
import { CoachMarks } from "./components/CoachMarks";
import { BookmarkRibbons } from "./components/BookmarkRibbons";
import { UndoBar } from "./components/UndoBar";
import { NoteFollow } from "./components/NoteFollow";
import { useBookmarks, useConfusions, useNotes, useSeam } from "./useBookmarks";
import { readSeam, writeSeam } from "./bookmark-store";
import { useCarryIn } from "./useCarryIn";
import { MovedSheet } from "./components/MovedSheet";
import {
  NO_HISTORY,
  recordStep,
  redoStep,
  typingIn,
  undoStep,
  type MarkHistory,
  type MarkStore,
  type Recorder,
} from "./mark-history";
import { FullScreenContext, MarkUndoContext } from "./components/UndoRedo";
import { rememberFullScreenTools, savedFullScreenTools, type FullScreenTools } from "./full-screen-tools";
import { rememberTouchFullTools, savedTouchFullTools, type TouchFullTools } from "./touch-full-tools";
import { LiveAnnouncer, useAnnouncer } from "./components/LiveAnnouncer";
import { RootLensTrigger } from "./components/RootLensTrigger";
import { PlayTrigger, listenCaption, listenGlyph } from "./components/PlayTrigger";
import { DrawerTool, VerseDrawer, type VerseClear } from "./components/VerseDrawer";
import type { VerseMenuItem } from "./components/VerseMenu";
import { QulTrigger } from "./components/QulTrigger";
import { useVerseAudio, versesBetween } from "./audio";
import {
  DEVICE_RECITATION,
  forgetSurah,
  keepInProgress,
  keepSupported,
  keptSurahs,
  startKeeping,
  stopKeeping,
  useKeptChanges,
} from "./recitation-keep";
// The private pitch layer (see src/pitch/pitch.ts). `PITCH` is a build-time
// constant that is false in every public build, so every guarded branch below is
// dead code the bundler drops, and the held-copy JSON those branches would load
// is gitignored and never deployed.
import {
  PITCH,
  loadPitchSurah,
  mergeShard,
  moreBookRefs,
  withBookRefs,
  introFor,
  STUDY_QURAN,
  loadPitchKey,
  type Commentator,
  type PitchSurah,
} from "./pitch/pitch";
import { RECITATION } from "./recitation";
import { TAJWEED } from "./tajweed-in-build";
import { ROOTS, withoutRootLinks } from "./roots-in-build";
import { REFERENCES } from "./references/in-build";
import { TEACHERS } from "./teachers/in-build";
import { bookBeside, mayOpen, read as readBook, rememberShelf, savedShelf, type Shelf } from "./library/add-ons";
import { DEMO_BOOKS } from "./library/demo-books";
import type { BookShelf } from "./references/DiscussedIn";
import { useReferenceCount } from "./references/load";
// The one commentary drawer and its sources (decision `tafsir-provider`): the
// pitch's book is one source, a live public service another, and the drawer
// draws whichever is on without knowing which.
import { CommentarySheet, CommentaryTrigger } from "./components/CommentarySheet";
import { entryForAyah, indexEntries, introNote, noteFor } from "./tafsir/commentary";
import { LIVE_TAFSIR, LIVE_TAFSIR_ID, registerLiveTafsirProvider } from "./tafsir/quran-foundation";

/**
 * Whether this build has any commentary to show: the pitch's book, or a live
 * source the build was configured for. Both are fixed when the app is built, so
 * a public build with neither drops the drawer and everything only it reaches.
 */
const COMMENTARY = PITCH || LIVE_TAFSIR;
// Every surah's name carries an ⓘ that opens its introduction, in the pitch build.
/** A book other than The Study Quran has no key to its initials. */
const NO_SIGLA: ReadonlyMap<string, Commentator> = new Map();
const NO_SURAHS: ReadonlySet<number> = new Set();
const INTRO_SURAHS: ReadonlySet<number> = new Set(
  PITCH ? Array.from({ length: 114 }, (_, i) => i + 1) : [],
);
import { drawIntroBadges } from "./components/intro-badge";
import { drawVerseNumbers } from "./components/verse-numbers";
import { SkinToggle } from "./components/SkinToggle";
import { PageSlider } from "./components/PageSlider";
import { fisheyeEnabled, rememberFisheye } from "./pagebar-fisheye";
import { rememberTurnStyle, savedTurnStyle, type TurnStyle } from "./turn-style";
import { savedZoomAnchor, verseToGrowFrom } from "./zoom-anchor";
import { rememberVerseGestures, savedVerseGestures, type VerseGestures } from "./verse-gestures";
import { DRAWER_TABS, frontTab, pressTab, rememberDrawerTools, savedDrawerTools, type DrawerTab, type DrawerTools } from "./drawer-tools";
import { rememberBeatenOffer, savedBeatenOffer, type BeatenOffer } from "./beaten-offer";
import { canRest, rememberDrawerGlow, savedDrawerGlow, type DrawerGlow } from "./drawer-glow";
import { rememberToolHelp, savedToolHelp, type ToolHelp } from "./tool-help";
import { TIP_MS, TIP_READ_MS, forgetTips, markTipTold, tipTold } from "./tool-tips";
import { rememberSettingsAt, savedSettingsAt, type SettingsAt } from "./settings-at";
import { DRAFT_ROOTS_POSSIBLE, useRootSource, type RootSource } from "./root-source";
import { rememberDrawerMarks, savedDrawerMarks, type DrawerMarks } from "./drawer-marks";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { PageRow } from "./components/PageRow";

// The developer page (docs/design/app-pages.md ②) exists only on the laptop's dev
// server. `import.meta.env.DEV` is a constant the build folds, so a real build has
// neither the page nor the import; the size check refuses one that does.
const DeveloperPage = import.meta.env.DEV ? lazy(() => import("./components/DeveloperPage")) : null;
import { rememberAppPages, savedAppPages, type AppPage, type AppPages } from "./app-pages";
import { rememberWordTap, savedWordTap, type WordTap } from "./word-tap";
import { rememberRunMark, savedRunMark, type RunMark } from "./run-mark";
import { useRunFollow } from "./run-follow";
import { useRunAhead } from "./run-ahead";
import { chosenPenHome, rememberPenHome, type PenHome } from "./pen-home";
import { usePageDestination } from "./page-destination";
import { isMarkAim, rememberMarkTools, savedMarkTools, toolsFor, type MarkAim, type MarkTools } from "./mark-tools";
import { DOUBLE_CLICK_MS, chosenTools, rememberToolChoice, savedToolChoice, type ToolChoice } from "./tool-choice";
import { rememberEraserPlace, savedEraserPlace, type EraserPlace } from "./eraser-place";
import { rememberMistakeTap, savedMistakeTap, type MistakeTap } from "./mistake-tap";
import { rememberMistakeAsk, savedMistakeAsk, type MistakeAsk } from "./mistake-ask";
import { rememberCalendarLook, savedCalendarLook, type CalendarLook } from "./calendar-look";
import { rememberShareLook, savedShareLook, type ShareLook } from "./share-look";
import { deskHoldsRail, rememberRailHome, savedRailHome, type RailHome } from "./rail-home";
import { rememberPenSide, savedPenSide, type PenSide } from "./pen-side";
import { rememberScopeLook, savedScopeLook, type ScopeLook } from "./scope-look";
import { applyPen, applyWordPen, rememberPen, savedPen, savedWordPen, type Pen } from "./pen";
import { usePassageRows } from "./passage-rows";
import { passageLanding, usePassageHop } from "./passage-hop";
import { openZoom, savedOpenSize } from "./open-size";
import { savedUprightAgain, uprightAgainZoom } from "./upright-again";
import styles from "./App.module.css";

// The app opens on page 7 (the mock's first curated page). Full page routing is
// Loop 3; here the page follows the selection through hops. The private pitch
// build instead opens on page 1 — al-Fātiḥah, the surah the demo is built around
// — so the first thing in the room is the page we polished.
const START_PAGE = PITCH ? 1 : 7;

/** Where the reader left off, as the carry to hifth.app reads and lays it. */
const CARRY_PLACE = { read: readSeam, write: writeSeam };

// How long a rising verse drawer waits for its surah's look-alikes before it
// rises without them (see `waitingForLooks`). From the device the list takes a
// few milliseconds; this only bounds a list that is slow or never comes.
const LOOKS_WAIT_MS = 2000;

/**
 * Where the lit verse's wash stands on screen, top of its first line to the
 * foot of its last (null while none is drawn), and the highest the page can
 * lift the verse's first line: just under the hop chips, or the page's own top
 * when there are none (PageStage's `aboveCover`).
 */
function litVerse(railBottom: number | null): VerseClear {
  const lines = [...document.querySelectorAll<SVGGraphicsElement>("#hifth-overlay .hl-sel")]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth);
  const span = lines.length
    ? { top: Math.min(...lines.map((r) => r.top)), bottom: Math.max(...lines.map((r) => r.bottom)) }
    : null;
  const pages = [...document.querySelectorAll<HTMLElement>("[data-tool][data-page]")]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.right > 0 && r.left < window.innerWidth)
    .map((r) => Math.max(0, r.top));
  const riseTo = railBottom !== null ? railBottom + RAIL_CLEARANCE : pages.length ? Math.min(...pages) : 0;
  return { span, riseTo };
}

/** Whichever sheet over the foot of a phone reaches highest, or null when none does. */
function highestTop(...tops: readonly (number | null)[]): number | null {
  const open = tops.filter((top): top is number => top !== null);
  return open.length === 0 ? null : Math.min(...open);
}

/** Where a held verse's first line is on screen now, or undefined when it is out of sight. */
/** The verse's drawer on screen, for a word's drawer to stand on; null when it is down. */
function verseDrawerBox(): Element | null {
  return document.querySelector("[data-verse-drawer]");
}

function heldVerseBox(key: string): DOMRect | undefined {
  const p = parseAyahKey(key);
  if (!p) return undefined;
  return Array.from(document.querySelectorAll<SVGGraphicsElement>(`[id="verse-${toAbsoluteAyah(p.surah, p.ayah)}"]`))
    .map((el) => el.getBoundingClientRect())
    .find((r) => r.width > 0 && r.height > 0);
}

function refOf(key: string): AyahRef | null {
  const parsed = parseAyahKey(key);
  return parsed ? { surah: parsed.surah, ayah: parsed.ayah } : null;
}

/**
 * The §7 `select` for a highlighted range: first→last ayah of the range's surah
 * (`2:47-2:48`). A one-ayah highlight degrades to the plain ayah form — there is
 * only one canonical link for it — and members outside the opening surah are
 * ignored, since the grammar's range form does not cross surahs.
 */
function rangeSelect(keys: readonly string[]): AyahRef | AyahRange | null {
  const refs = keys.map(refOf).filter((r): r is AyahRef => r !== null);
  if (refs.length === 0) return null;
  const surah = refs[0]!.surah;
  const ayahs = refs.filter((r) => r.surah === surah).map((r) => r.ayah);
  const from = Math.min(...ayahs);
  const to = Math.max(...ayahs);
  return to > from ? { surah, ayah: from, toAyah: to } : { surah, ayah: from };
}

/**
 * What each fore-edge shows as its corner lifts (#189): beneath the lifted leaf,
 * the same side of the next opening; on its back, the page that will lie on the
 * far side. The left edge pulls forward, so from (7, 8) it shows 10 beneath and
 * 9 on the back; the right edge pulls back, showing 5 beneath and 6 on the back.
 * Null where either page is not in the edition — that edge turns the old way.
 */
function peelPagesOf(
  edition: string,
  page: number,
  total: number,
  available: readonly number[],
  headOf?: (page: number) => PeelPages["backHead"],
  marksOf?: (page: number) => readonly string[],
): { left: PeelPages | null; right: PeelPages | null } {
  const { right } = spreadOf(page, total);
  if (right === null) return { left: null, right: null };
  const pair = (under: number, back: number): PeelPages | null =>
    available.includes(under) && available.includes(back)
      ? {
          under: pageUrl(edition, under),
          back: pageUrl(edition, back),
          backHead: headOf?.(back),
          underHead: headOf?.(under),
          underMarks: marksOf?.(under),
          backMarks: marksOf?.(back),
        }
      : null;
  return { left: pair(right + 3, right + 2), right: pair(right - 2, right - 1) };
}

/** How long the page's room must stay unchanged before the chips first take their place. */
const SLACK_SETTLE_MS = 150;

export function App(): JSX.Element {
  const [manifest, setManifest] = useState<AssetManifest | null>(null);
  // Adjacency shards, fetched on demand and cached for the session (Loop 4a:
  // the ETL writes all 114, one per surah, each a few KB gzipped).
  const [shards, setShards] = useState<ReadonlyMap<number, AdjacencyShard>>(new Map());
  // The private pitch payloads (The Study Quran commentary + curated roads),
  // one per surah, loaded only in the pitch build. Empty everywhere else.
  const [pitchSurahs, setPitchSurahs] = useState<ReadonlyMap<number, PitchSurah>>(
    new Map(),
  );
  // The book's key to its commentators' initials, so a note can say who they are.
  const [pitchKey, setPitchKey] = useState<ReadonlyMap<string, Commentator>>(() => new Map());
  // The record of what was opened dates itself from the day the app was first
  // opened on this device, not from the first tap or the first look at the map
  // (the store's own note says why that date matters). A beat after start, so
  // it never stands in front of the first page.
  useEffect(() => {
    const id = window.setTimeout(() => void startRecord(), 1_500);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (PITCH) void loadPitchKey().then(setPitchKey);
  }, []);
  // Whether the commentary sheet is showing for the current selection.
  const [commentaryOpen, setCommentaryOpen] = useState(false);
  // The commentary source the drawer reads, registered once. A held or loaded
  // book takes precedence over the open live service, until readers are offered
  // a choice between them. Null in a build with no commentary.
  // In the pitch build it is the book the reader chose in the library.
  const [shelf, setShelf] = useState<Shelf | null>(() => (PITCH ? savedShelf(DEMO_BOOKS) : null));
  const [libraryOpen, setLibraryOpen] = useState(false);
  const chooseShelf = useCallback((next: Shelf) => {
    if (!PITCH) return;
    rememberShelf(next);
    setShelf(next);
  }, []);
  const [onlySource] = useState<TafsirProvider | null>(() => {
    if (!COMMENTARY || PITCH) return null;
    if (LIVE_TAFSIR) registerLiveTafsirProvider();
    const all = listTafsirProviders();
    return all.find((p) => p.source.id !== LIVE_TAFSIR_ID) ?? all[0] ?? null;
  });
  // A reference to a book the library has: read it, or see it in the library when it isn't open yet.
  const bookShelf = useMemo<BookShelf | undefined>(() => {
    if (!PITCH || !shelf) return undefined;
    return {
      has: (work) => (mayOpen(shelf, work) ? "open" : DEMO_BOOKS.some((b) => b.book.source.id === work) ? "listed" : null),
      onBook: (work) => {
        setDiscussedFor(null);
        setCommentaryOpen(true);
        if (mayOpen(shelf, work)) chooseShelf(readBook(shelf, work));
        else setLibraryOpen(true);
      },
    };
  }, [shelf, chooseShelf]);
  const commentarySource = PITCH && shelf ? bookBeside(shelf, DEMO_BOOKS) : onlySource;
  // The introductions, cross-references, key and credit are The Study Quran's own.
  const studyQuran = PITCH && commentarySource?.source.id === STUDY_QURAN.id;
  // Each surah's notes, by book and surah, fetched on demand like the shards.
  const [commentaryBySurah, setCommentaryBySurah] = useState<ReadonlyMap<string, readonly TafsirEntry[]>>(
    new Map(),
  );
  // The verse whose note a link asked to see led by its surah's introduction
  // (`?open=context`); dropped the moment the reader moves to another verse.
  const [contextFor, setContextFor] = useState<string | null>(null);
  // Where the phone's short note starts, so the page can lift the verse above it.
  const [coverTop, setCoverTop] = useState<number | null>(null);
  // Where the open share tray starts on a phone; the page lifts the verse above
  // whichever of the two reaches higher.
  const [shareTop, setShareTop] = useState<number | null>(null);
  // Where the open share sheet starts at any width: the card in a sideways
  // phone's corner is where the look-alike chips ride.
  const [shareCardTop, setShareCardTop] = useState<number | null>(null);
  // Where the note starts while it stands beside the page on a phone on its
  // side: it stands over the chips' corner, so they ride its top row.
  const [noteStandTop, setNoteStandTop] = useState<number | null>(null);
  // Where an open roots or similar-verses list starts on a phone: it takes the
  // note's place, so the page lifts the verse above it the same way.
  const [listTop, setListTop] = useState<number | null>(null);
  // Where an open list or the note spans across the window, kept for a wide
  // window closed to one page, where it stands in the corner beside the page:
  // the page then moves clear of it rather than hide its line ends under it.
  const [listSide, setListSide] = useState<CardSpan | null>(null);
  const [noteSide, setNoteSide] = useState<CardSpan | null>(null);
  const [shareSide, setShareSide] = useState<CardSpan | null>(null);
  const [keySide, setKeySide] = useState<CardSpan | null>(null);
  // Held, not rebuilt each render, so the page frames afresh only when a card moves.
  const cornerSpan = useMemo(
    () => spanOfAll([listSide ?? noteSide, shareSide, keySide]),
    [listSide, noteSide, shareSide, keySide],
  );
  // Where the hop chips floating over the page's top corner end, so the lift
  // above a phone note stops the verse's first line beneath them.
  const [railBottom, setRailBottom] = useState<number | null>(null);
  // Whether the phone note is grown over the whole page; the chips sit on the
  // short note's top row, and step back under a grown one.
  const [noteTall, setNoteTall] = useState(false);
  // Whether the page could not show the note's verse whole above the note's top,
  // since the note opened: on a screen with room for a corner card (an iPad mini
  // on its side), the page then moves aside for it, as for a grown note. Kept
  // until the note closes, so the page does not swing back and forth as the
  // lift it no longer needs stops falling short (plan item 92).
  const [noteShort, setNoteShort] = useState(false);
  const liftShort = useCallback(() => setNoteShort(true), []);
  useEffect(() => {
    if (!commentaryOpen) setNoteShort(false);
  }, [commentaryOpen]);
  // Set only through `setPage` from `usePageDestination` below, which keeps
  // where the reader is going in step with it.
  const [page, setPageState] = useState(() => firstPage(location.hash, START_PAGE));
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  // Words marked inside the selected verse, by a hold or a link's `?w=`. Kept
  // here, not in the page, because the page is built afresh when the book goes
  // from one page to two; a new selection ends them (the effect below).
  const [markedWords, setMarkedWords] = useState<MarkedWords | null>(null);
  useEffect(() => {
    if (markedWords && markedWords.key !== selectedKey) setMarkedWords(null);
  }, [markedWords, selectedKey]);
  const clearMarkedWords = useCallback(() => setMarkedWords(null), []);
  // The drag-highlighted passage: its ayah keys in reading order (spec §3's
  // `onRangeSelect` payload), or null. Mutually exclusive with `selectedKey` —
  // a highlight replaces a selection and vice versa, so exactly one hop list
  // can be open at a time.
  const [selectedRange, setSelectedRange] = useState<readonly string[] | null>(null);
  const [trail, setTrail] = useState<TrailBead[]>([]);
  const [openDirection, setOpenDirection] = useState<RailChip["direction"] | null>(null);
  // Root lens (Loop 5) shards, in two waves: the selection's surah tells us
  // which roots it carries, and only then do we fetch the buckets holding those
  // roots' corpus-wide occurrence lists. `rootsOpen` is the ⬡ sheet.
  const [rootAyahShards, setRootAyahShards] = useState<
    ReadonlyMap<number, AyahRootsShard>
  >(new Map());
  const [rootBuckets, setRootBuckets] = useState<ReadonlyMap<number, RootIndexShard>>(
    new Map(),
  );
  const [rootsOpen, setRootsOpen] = useState(false);
  // The verse whose "Discussed in" list is open: one card for a verse at a
  // time, so the roots and a look-alikes list take its place (closed below).
  const [discussedFor, setDiscussedFor] = useState<string | null>(null);
  const discussedOpen = REFERENCES && discussedFor !== null && discussedFor === selectedKey && !rootsOpen && openDirection === null;
  const discussedCount = useReferenceCount(selectedKey);
  // The verse whose answers from a teacher are open, held the same way.
  const [answersFor, setAnswersFor] = useState<string | null>(null);
  const answersOpen = TEACHERS && answersFor !== null && answersFor === selectedKey && !rootsOpen && openDirection === null;
  // Which root files the lens reads (root-source.ts): today's, or our own
  // table's draft for a scholar's look. The draft is only looked for on the
  // laptop's dev server and in the private pitch build; a public build never
  // asks, so its readers pay no extra request and always get today's files.
  const pickedRootSource = useRootSource();
  const [draftRoots, setDraftRoots] = useState(false);
  const rootSource: RootSource = draftRoots ? pickedRootSource : "today";
  // The share links, when the drawer holds the verse's tools (a setting):
  // one section shows at a time, so opening one folds the other.
  const [shareInDrawer, setShareInDrawer] = useState(false);
  // Listen's play options, the same way.
  const [listenInDrawer, setListenInDrawer] = useState(false);
  // The look-alikes, when the drawer holds the verse's tools: shown whenever no
  // other tool is open there, until their ✕ folds them for this verse.
  const [looksFolded, setLooksFolded] = useState(false);
  // Where a verse's tools open: a card of their own, or inside the verse's
  // drawer (selection-drawer ③; a setting since 2026-11-09, the card unless
  // this device picked the drawer). Same roots is the first tool it moves.
  const [drawerTools, setDrawerTools] = useState<DrawerTools>(() => savedDrawerTools());
  const chooseDrawerTools = useCallback((choice: DrawerTools) => {
    rememberDrawerTools(choice);
    setDrawerTools(choice);
  }, []);
  const toolsInDrawer = drawerTools !== "sheet";
  // The third way: each tool opened in the drawer stays open as a tab, and the
  // tab the reader last picked is in front (selection-drawer ③, 2026-11-14).
  const tabsInDrawer = drawerTools === "tabs";
  const [pickedTab, setPickedTab] = useState<DrawerTab | null>(null);
  // When a jump not made in a long while offers Beaten in its row (confusion-points ⑤).
  const [beatenOffer, setBeatenOffer] = useState<BeatenOffer>(() => savedBeatenOffer());
  const chooseBeatenOffer = useCallback((choice: BeatenOffer) => {
    rememberBeatenOffer(choice);
    setBeatenOffer(choice);
  }, []);
  // What the lit verse does while a pointer rests on its drawer (selection-drawer ②).
  // The page's root carries the choice and the resting pointer; highlight.css paints it.
  const [drawerGlow, setDrawerGlow] = useState<DrawerGlow>(() => savedDrawerGlow());
  const chooseDrawerGlow = useCallback((choice: DrawerGlow) => {
    rememberDrawerGlow(choice);
    setDrawerGlow(choice);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.drawerGlow = drawerGlow;
  }, [drawerGlow]);
  const restOnDrawer = useCallback((e: { pointerType: string }) => {
    if (canRest(e.pointerType)) document.documentElement.dataset.drawerHover = "";
  }, []);
  const leaveDrawer = useCallback(() => {
    delete document.documentElement.dataset.drawerHover;
  }, []);
  // Whether the line beside the page tools stays now each tool has its own
  // label (ayah-drawer ①; a setting since 2026-11-10, the line unless chosen).
  const [toolHelp, setToolHelp] = useState<ToolHelp>(() => savedToolHelp());
  const chooseToolHelp = useCallback((choice: ToolHelp) => {
    rememberToolHelp(choice);
    if (choice === "once") forgetTips();
    setToolHelp(choice);
  }, []);
  // Where the reading settings sit: each in the bar, or behind one button in a
  // drawer (ayah-drawer ①; a setting since 2026-11-10, the bar unless chosen).
  const [settingsAt, setSettingsAt] = useState<SettingsAt>(() => savedSettingsAt());
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Page icons along the bottom (app-pages ①). The mushaf is never taken down
  // for another page: the other page stands over it, so it comes back as left.
  const [appPages, setAppPages] = useState<AppPages>(() => savedAppPages());
  const [appPage, setAppPage] = useState<AppPage>("mushaf");
  const chooseAppPages = useCallback((choice: AppPages) => {
    rememberAppPages(choice);
    setAppPages(choice);
    if (choice === "off") setAppPage("mushaf");
  }, []);
  const chooseSettingsAt = useCallback((choice: SettingsAt) => {
    rememberSettingsAt(choice);
    setSettingsAt(choice);
    setSettingsOpen(false);
  }, []);
  // How a drawer shows what it sits on (ayah-drawer ①; a setting since
  // 2026-11-10): a path in the top drawer's head, unless tags are chosen.
  const [drawerMarks, setDrawerMarks] = useState<DrawerMarks>(() => savedDrawerMarks());
  const chooseDrawerMarks = useCallback((choice: DrawerMarks) => {
    rememberDrawerMarks(choice);
    setDrawerMarks(choice);
  }, []);
  // Show the look-alikes in the drawer: fold whatever other tool is open there,
  // or, as tabs, bring their tab to the front.
  const showLooksInDrawer = useCallback(() => {
    setLooksFolded(false);
    if (tabsInDrawer) return setPickedTab("looks");
    setRootsOpen(false);
    setShareInDrawer(false);
    setListenInDrawer(false);
  }, [tabsInDrawer]);
  // The verse drawer's ×: put away until another verse is lit (selection = D).
  const [drawerAway, setDrawerAway] = useState(false);
  const putDrawerAway = useCallback(() => {
    setDrawerAway(true);
    setShareInDrawer(false);
    setListenInDrawer(false);
  }, []);
  const drawerAwayRef = useRef(drawerAway);
  drawerAwayRef.current = drawerAway;
  // Loop 6a wayfinding sheets: "go to" (`/` or the ⌖ button) and the mushaf
  // picker. Both are modal, so at most one is up at a time in practice.
  const [jumperOpen, setJumperOpen] = useState(false);
  const [editionOpen, setEditionOpen] = useState(false);
  const [colophonOpen, setColophonOpen] = useState(false);
  const closeInfo = useCallback(() => {
    setColophonOpen(false);
    setAppPage("mushaf");
  }, []);
  // The revision map, opened from the page chip. Nothing here holds the record —
  // the sheet reads it itself, so a log of someone's worship is not sitting in
  // this component's state for every future feature to reach into.
  const [revisionOpen, setRevisionOpen] = useState(false);
  // Which scope the sheet should land on, when the opener cares. The page chip
  // does not — it leaves the reader wherever they last were — so it stays
  // `undefined` there; the swept-pack notice sends them to "juz", because the
  // shelf it is pointing at is only rendered at juz scope.
  const [revisionAt, setRevisionAt] = useState<RevisionScope | undefined>(undefined);
  /*
   * Is the tips strip up? It no longer opens by itself on a first visit (the
   * owner's call, 2026-09-25): it starts closed and opens only from the button
   * in settings, so a first open goes straight to the page.
   */
  const [coachUp, setCoachUp] = useState(false);
  /**
   * The last link opened pointed nowhere: one no place can be read from, or a
   * verse or page past the end (backlog app-link-it-cannot-place). One fixed
   * line says so, the same for a link from the address bar and one the Mac and
   * iPad app hands on. A good link and Hide take it away.
   */
  const [nowhere, setNowhere] = useState(false);

  const stageRef = useRef<PageStageHandle>(null);
  // A size pressed before the page's stage exists, applied when it lands.
  const heldZoomRef = useRef<number | null>(null);
  // The page's room, which the cards stand inside rather than over the bars.
  const roomRef = useRef<HTMLElement>(null);
  useRoomForCards(roomRef);
  /*
   * The facing leaf's handle — held for one reason only: magnification. When two
   * pages are open the reader magnifies the whole opening, so the stepper drives
   * this leaf to the same level as the live one and the two grow together. It is
   * *not* how the book is steered: hops and turns still go through the live stage
   * above (its ref), because a landing has to relocate the reader, and relocating
   * onto the facing leaf swaps the two roles anyway. So this ref carries zoom and
   * nothing else, and is null below the breakpoint, where there is no second leaf.
   */
  const facingStageRef = useRef<PageStageHandle>(null);
  /*
   * The open book's own element, so a page turn's fold can be portalled into it.
   *
   * The fold crosses the *whole book*, not one leaf: on a desktop opening both
   * leaves belong to the same sheet of paper, and a band that stopped at the
   * gutter would draw a turn of half a page (docs/design/page-transition.md
   * §3.5). The book and not the desk around it, either — the outer element runs
   * the width of the window, and a band given that would appear on empty field
   * before reaching the paper. Null below the breakpoint, where `PageSpread`
   * renders no wrapper at all and the stage sweeps its own single leaf instead.
   */
  const bookRef = useRef<HTMLDivElement | null>(null);
  /*
   * Is there room for an open mus'haf? Asked in JavaScript rather than left to
   * CSS because the answer decides a *mount*, not a style: each page is a
   * ~170 KB inline SVG, and a `display: none` facing leaf would still fetch it,
   * parse it and build a Highlighter for it. Desktop is where two pages are
   * affordable; a phone is precisely where they are not (PLAN follow-up ①).
   * The query and its arithmetic live in useMediaQuery.ts.
   */
  const desktop = useMediaQuery(DESKTOP_QUERY);
  /** Which of the three phone tool layouts is on trial (phone-toolbar, open). */
  const [phoneBar] = useState(() => phoneBarFromUrl(window.location.search));
  /*
   * One leaf or two — the reader's own answer, and the only thing the spread
   * consults (docs/design/desktop.md §8 ②, superseded mechanism).
   *
   * It used to be *derived*: past fit the book closed itself, and zoom lived on
   * the wheel. Three separate desyncs came out of that one derivation — the
   * facing leaf could be zoomed on its own, the mode survived a breakpoint
   * crossing while the zoom did not, and zooming *out* to 0.8 counted as "at
   * fit" and re-opened the book at a different size than it closed at. A state
   * with no gesture behind it cannot drift from a gesture.
   */
  // Until the reader picks, the screen's shape picks: one page on a screen
  // taller than it is wide (an iPad held upright), two on one wider than tall.
  // Upright, two pages were each half the screen wide with empty space above
  // and below them.
  const upright = useMediaQuery(UPRIGHT_QUERY);
  const phone = useMediaQuery(PHONE_QUERY);
  const cardWide = useMediaQuery(CARD_QUERY);
  // A phone on its side, where the note stands beside the page unless the
  // reader set it to lie across the foot (phone-note.ts).
  const sidewaysPhone = useMediaQuery(SIDEWAYS_QUERY);
  const noteSideways = useNoteSideways();
  const touchScreen = useMediaQuery(TOUCH_QUERY);
  const [pageMode, setPageMode] = useState<"one" | "two">(() => (upright ? "one" : "two"));
  const pageModePickedRef = useRef(false);
  /*
   * What the paper is magnified to, for the chrome's readout.
   *
   * A mirror, not the source: the stage's `view` ref is the truth, and it is a
   * ref precisely so a pan does not re-render a 170 KB inline SVG's parent. This
   * is written only when something has *landed* — after a turn, a hop or a press
   * of the stepper — which is twice a gesture rather than sixty times a second,
   * and it is written with what the stage says it applied rather than with what
   * was asked for. See `withZoom` below for why that distinction is not
   * pedantic.
   */
  const [zoom, setZoom] = useState(1);
  /*
   * Whether there is a second leaf on screen right now — **not** which mode is
   * selected, and the difference is a defect this caught.
   *
   * `pageMode` is desktop furniture. It is real state at every width because the
   * reader's choice must survive a resize (defect ②), but below the breakpoint
   * nothing renders a spread, so its default of `"two"` describes a book that is
   * not there. Reading it alone withheld the hop's magnification on every phone
   * in the suite — a deep link landed at fit, which is exactly the reported
   * defect this loop exists to remove, inflicted on the platform that never had
   * it. So the question asked below is the one the rule is actually about.
   *
   * A live mirror rather than a dependency, because `stage` is memoised on `[]`
   * on purpose: it is a dependency of the effects that reset the zoom, and a
   * `stage` that changed identity with the mode would re-run them on every
   * toggle and every breakpoint crossing.
   */
  const bookOpenRef = useRef(false);
  bookOpenRef.current = desktop && pageMode === "two";
  /*
   * The fore-edge grab, wired to the one stage that owns turning.
   *
   * The rails live on the book because one of the two edges is the facing leaf,
   * a page the live stage never feels a pointer on (see `EdgeGrabRails`). Every
   * verb goes to `stageRef` — the live leaf — and never to the facing one: only
   * the live stage draws the fold, and a second band in the same book is the one
   * thing the transition design forbids. Memoised on `[]`, since `stageRef` is
   * stable and the verbs read `.current` at call time.
   */
  const edgeTurn = useMemo<EdgeTurnDriver>(
    () => ({
      begin: (step) => stageRef.current?.beginEdgeTurn(step),
      track: (dx) => stageRef.current?.trackEdgeTurn(dx),
      release: (dx, velocityX, held) => stageRef.current?.releaseEdgeTurn(dx, velocityX, held) ?? false,
      finish: (step) => {
        // The leaf is already over: this step lands, it does not play again.
        peelLandingRef.current = true;
        stageRef.current?.finishEdgeTurn(step);
      },
    }),
    [],
  );
  // On an open book an arrow, the wheel or a slider button turns the leaf the
  // way a hand does — the corner-pull's peel, played — so both pages of the new
  // opening land together (owner, 2026-09-28: the old turn swapped one page, showed
  // a mismatched pair, then swapped the other). The rails fill this in.
  const playTurnRef = useRef<((step: 1 | -1) => boolean) | null>(null);
  const peelLandingRef = useRef(false);
  /*
   * The stage's four imperative verbs, wrapped once, so that the readout above
   * cannot drift from the paper below it.
   *
   * The wrapping is the point. The three landing verbs do not agree on where
   * they leave the magnification — a turn keeps the reader's level, a deep link ends at 1, a hop frames
   * its target at `DEFAULT_HOP_ZOOM` — and none of them reliably ends where it
   * aimed: a hop whose ayah has no box to frame does not zoom at all, and
   * `clampView` can refuse part of what any of them asks. So the level is read
   * back off the stage once the promise settles rather than predicted from the
   * call. Predicting is the version of this that looks correct at all seven call
   * sites and is wrong at three of them.
   *
   * Read *after* the await and not before, because a turn is 240 ms of animation
   * and a chrome that updated at the start of it would be describing a page the
   * reader has not arrived at yet.
   */
  const stage = useMemo(() => {
    // The facing leaf carries whatever the live leaf lands at, so the opening is
    // one magnification and never two. Read off the live stage rather than the
    // caller's request, because a turn ends at fit and a hop with the book open
    // ends at fit too (see `navigateTo` below) — mirroring the landed value keeps
    // the two leaves agreeing without this having to know which verb ran.
    // Each leaf of an open book grows away from the fold on its own side, which
    // it works out from its page (the `bound` prop). The ref is null unless the
    // book is open, so this is a no-op on a lone leaf.
    const mirrorFacing = (): void => {
      facingStageRef.current?.setZoom(stageRef.current?.zoomNow() ?? 1);
    };
    const settle = <T,>(work: Promise<T> | undefined, missing: T): Promise<T> =>
      (work ?? Promise.resolve(missing)).then((landed) => {
        setZoom(stageRef.current?.zoomNow() ?? 1);
        mirrorFacing();
        return landed;
      });
    return {
      /*
       * A hop frames its ayah at `DEFAULT_HOP_ZOOM` — except with the book open,
       * where it frames at fit instead.
       *
       * "Zoom needs one page" is a rule about the spread, not about the stepper,
       * and a hop that magnified the live leaf to 1.55 beside a facing leaf at 1
       * would put the two pages at different scales with the book still open —
       * which is the shape of the original complaint, arrived at down a different
       * path. The hop still *lands* on the ayah: `frameBboxToView` centres it
       * either way, and only the magnification is withheld.
       *
       * With one page, the reader can ask for the whole page too (docs/PLAN.md,
       * item 98), so nothing slides on an upright iPad.
       */
      navigateTo: (key: string, opts?: { pulse?: boolean; zoom?: number; words?: readonly [number, number] }) => {
        const zoom = opts?.zoom ?? (bookOpenRef.current ? 1 : openZoom(savedOpenSize()));
        return settle(
          stageRef.current?.navigateTo(key, { ...opts, ...(zoom === undefined ? {} : { zoom }) }),
          undefined,
        );
      },
      showPage: (next: number) => settle(stageRef.current?.showPage(next), undefined),
      turnTo: (next: number) => settle(stageRef.current?.turnTo(next), false),
      // Synchronous, because this one *is* the gesture: the stepper presses and
      // the paper has already moved by the time the handler returns. The facing
      // leaf gets the same asked-for level and clamps it against its own box, so
      // both leaves land on the rung the reader pressed even where their fits
      // differ; the readout follows the live leaf.
      //
      // With the book open, each leaf pins at its gutter edge so the opening
      // grows outward from the fold as one sheet rather than each leaf swelling
      // from its own middle — which crushed the fold and pushed the outer margins
      // off-screen. The live leaf can be either side of the opening (an even page
      // is the left-hand one), so the stage picks its own edge; on a lone leaf
      // there is no fold, so it grows from its centre.
      //
      // Vertically, both leaves grow from the chosen verse, wherever it is, so
      // it stays on the screen (docs/PLAN.md, item 66), and from the one same
      // height, so the two pages stay level at the fold; a note over the page's
      // foot moves that height just enough to keep the grown verse above it
      // (item 68). The reader can set the middle instead (`zoom-anchor.ts`).
      setZoom: (z: number) => {
        const live = stageRef.current;
        const facing = facingStageRef.current;
        const verse = verseToGrowFrom(savedZoomAnchor(), live?.verseSpan() ?? facing?.verseSpan() ?? null);
        // Only the live leaf is told where a note covers the page's foot, so
        // it picks the one height, and the facing leaf grows from it too.
        const at = live?.zoomAnchorFor(z, verse) ?? facing?.zoomAnchorFor(z, verse) ?? null;
        const applied = live?.setZoom(z, at) ?? 1;
        facing?.setZoom(z, at);
        setZoom(applied);
      },
      // A pinch has already moved the leaf under the fingers; the other leaf of
      // an open book follows it to the same level, and the readout says what
      // the live leaf landed at, as it does after a press.
      pinched: (z: number, onFacing: boolean) => {
        (onFacing ? stageRef : facingStageRef).current?.setZoom(z);
        setZoom(stageRef.current?.zoomNow() ?? z);
      },
    };
  }, []);
  const pinchedLive = useCallback((z: number) => stage.pinched(z, false), [stage]);
  // The facing leaf is built afresh for every opening, so it opens at the
  // live leaf's level rather than its normal size.
  const facingStartZoom = useCallback(() => stageRef.current?.zoomNow() ?? 1, []);
  const pinchedFacing = useCallback((z: number) => stage.pinched(z, true), [stage]);
  // A drag on either page of a magnified open book moves the other with it,
  // so the two pages stay level as one sheet (owner's page comment, 2026-11-07).
  const pannedLive = useCallback((y: number) => facingStageRef.current?.followPan(y), []);
  const pannedFacing = useCallback((y: number) => stageRef.current?.followPan(y), []);
  // A trackpad pinch on either page grows both together, through the same path
  // the zoom buttons take (owner's page comment, 2026-11-07). The steps of one
  // pinch arrive many to a frame, so they are gathered and applied once a frame.
  const pinchWheel = useRef({ factor: 1, frame: 0 });
  const pinchedWheel = useCallback(
    (factor: number) => {
      const p = pinchWheel.current;
      p.factor *= factor;
      if (p.frame) return;
      p.frame = requestAnimationFrame(() => {
        const f = p.factor;
        p.factor = 1;
        p.frame = 0;
        stage.setZoom((stageRef.current?.zoomNow() ?? 1) * f);
      });
    },
    [stage],
  );
  /*
   * A pinch across the fold of the open book. Each page is its own surface and
   * hears only the finger on it, so neither page can see the pinch; this looks
   * at the whole glass instead, and when the two fingers sit on different pages
   * it grows the opening by how far they spread, from the fold, the same way the
   * stepper does. A pinch with both fingers on one page is that page's own, and
   * the page passes its level on when the fingers lift (`pinched`).
   */
  const bookOpen = desktop && pageMode === "two";
  useEffect(() => {
    if (!bookOpen) return;
    const unwatch = fingersOnGlass.watch(window);
    const pageUnder = (t: EventTarget | null) => (t instanceof Element ? t.closest("[data-tool][data-page]") : null);
    let pinch: { ids: [number, number]; from: [Finger, Finger]; z: number } | null = null;
    let frame = 0;
    const onDown = () => {
      const fingers = [...fingersOnGlass.down.entries()];
      pinch = null;
      if (fingers.length !== 2) return;
      const [[ia, a], [ib, b]] = fingers as [[number, Finger], [number, Finger]];
      const pa = pageUnder(a.target);
      const pb = pageUnder(b.target);
      if (!pa || !pb || pa === pb) return;
      pinch = { ids: [ia, ib], from: [{ ...a }, { ...b }], z: stageRef.current?.zoomNow() ?? 1 };
    };
    const onMove = () => {
      if (!pinch || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!pinch) return;
        const a = fingersOnGlass.down.get(pinch.ids[0]);
        const b = fingersOnGlass.down.get(pinch.ids[1]);
        if (a && b) stage.setZoom(pinch.z * spreadScale(pinch.from, [a, b]));
      });
    };
    const onUp = () => {
      if (fingersOnGlass.down.size < 2) pinch = null;
    };
    // Capture, after the count's own listeners, so the count is current here.
    const opts = { capture: true, passive: true } as const;
    window.addEventListener("pointerdown", onDown, opts);
    window.addEventListener("pointermove", onMove, opts);
    window.addEventListener("pointerup", onUp, opts);
    window.addEventListener("pointercancel", onUp, opts);
    return () => {
      window.removeEventListener("pointerdown", onDown, opts);
      window.removeEventListener("pointermove", onMove, opts);
      window.removeEventListener("pointerup", onUp, opts);
      window.removeEventListener("pointercancel", onUp, opts);
      cancelAnimationFrame(frame);
      unwatch();
    };
  }, [bookOpen, stage]);
  /*
   * Open or close the book — and start the opening at fit.
   *
   * Both leaves now magnify together (the reader asked for it, over the older
   * finding that two enlarged pages read as one column — see the decision that
   * reversed it). But the facing leaf mounts fresh at fit the instant the spread
   * appears, so if the live leaf carried a leftover magnification in, the two
   * would open at different sizes. Dropping to fit on open makes both leaves
   * agree from the first frame; the stepper then grows them together from there.
   * Closing keeps whatever the reader was at, because one leaf has nothing to
   * disagree with.
   */
  const handlePageMode = useCallback(
    (mode: "one" | "two") => {
      pageModePickedRef.current = true;
      setPageMode(mode);
      // The mirror moves now, not at the next render: a link that closes the
      // book (`?view=one`) lands its verse in the same step, and that landing
      // must already see one page, or it withholds the magnification.
      bookOpenRef.current = desktop && mode === "two";
      if (mode === "two") stage.setZoom(1);
    },
    [stage, desktop],
  );
  /*
   * Crossing the desktop breakpoint puts the paper back at fit, so the readout
   * goes back with it.
   *
   * This is defect ② of the three, and it is here rather than anywhere else
   * because the crossing is a *resize*, not a gesture: nothing in the stage
   * reports it, and the old code left the mode saying "closed to one leaf" while
   * the leaf underneath had quietly returned to `scale(1)`. Asking for 1 rather
   * than reading what happened to be there makes both sides of the question
   * agree by construction, whether or not the stage remounted on the way.
   */
  useEffect(() => {
    stage.setZoom(1);
  }, [desktop, stage]);
  // Turning the screen turns the book with it, until the reader has picked.
  useEffect(() => {
    if (pageModePickedRef.current) return;
    const mode = upright ? "one" : "two";
    setPageMode(mode);
    bookOpenRef.current = desktop && mode === "two";
    // Opened as the control opens it: both pages at fit, or they disagree.
    if (mode === "two") stage.setZoom(1);
  }, [upright, desktop, stage]);
  /*
   * Turned back, the page comes back at the size it opened at that way up
   * (docs/PLAN.md, items 99 and 107). On its side the open book shows both
   * pages whole, and crossing the breakpoint puts the paper at fit, so without
   * this the page stayed whole once the iPad was upright again; an iPad mini
   * shows one page on its side, filling the room beside the note, and came back
   * on its side whole and smaller. The stage says each size a page opens at as
   * it lands, kept for the way the iPad is held: turning the iPad swaps the
   * stage before this hears the turn, so asking the stage then would ask the
   * wrong one. Turned back, the new stage may not have landed yet; the size
   * waits for it. A size the reader zoomed to after the turn stands, and the
   * reader can set the page to stay whole.
   */
  const openedRef = useRef<{ up: number | null; side: number | null }>({ up: null, side: null });
  const awayRef = useRef<{ up: number | null; side: number | null }>({ up: null, side: null });
  const restoreRef = useRef<number | null>(null);
  const wasUprightRef = useRef(upright);
  if (wasUprightRef.current !== upright) {
    const left = wasUprightRef.current ? "up" : "side";
    awayRef.current[left] = openedRef.current[left];
  }
  const pageOpened = useCallback(
    (z: number) => {
      const way = typeof window.matchMedia !== "function" || window.matchMedia(UPRIGHT_QUERY).matches ? "up" : "side";
      // A size the reader pressed before the page existed wins over one put
      // back after turning the iPad: it is the newer of the two.
      const held = heldZoomRef.current;
      heldZoomRef.current = null;
      const back = held ?? restoreRef.current;
      restoreRef.current = null;
      if (back === null) {
        openedRef.current[way] = z;
        return;
      }
      openedRef.current[way] = back;
      // After the landing that called this has finished framing the page.
      requestAnimationFrame(() => stage.setZoom(back));
    },
    [stage],
  );
  useEffect(() => {
    const was = wasUprightRef.current;
    wasUprightRef.current = upright;
    restoreRef.current = null;
    if (was === upright) return;
    const z = uprightAgainZoom(stageRef.current?.zoomNow() ?? 1, awayRef.current[upright ? "up" : "side"], savedUprightAgain());
    if (z === null) return;
    // A stage that has already landed (an iPad mini keeps its one page both
    // ways) is told now; it used to be told nothing, and stayed whole.
    restoreRef.current = z;
    if (stageRef.current?.openedZoom() != null) pageOpened(z);
  }, [upright, stage, pageOpened]);
  const { t, dir } = useT();
  const { message, announce } = useAnnouncer();

  // Per-verse recitation: one <audio> for the app, streamed from the public
  // Quran.com CDN (see audio.ts — nothing is held in the tree). A CDN failure is
  // said out loud, so a silent verse is never a mystery.
  // What a run that reached its end by itself does next; set further down,
  // once the page's own state is in reach.
  const runEndRef = useRef<((key: string, run: number) => void) | null>(null);
  // How a run makes its next verse ready while one sounds (docs/PLAN.md, item 63).
  const runAhead = useRunAhead();
  // How many times each verse plays and how fast, from the play options
  // under Listen in the drawer (selection-drawer ③), kept on this device.
  const [listenWay, setListenWay] = useState(() => savedListenWay());
  const audio = useVerseAudio(
    (k) => announce(`${t.ayahLabel(k) ?? k}: ${t.audioUnavailable}`),
    (k, n) => runEndRef.current?.(k, n),
    runAhead,
    DEVICE_RECITATION,
    listenWay,
  );
  // The surah menu's line for keeping its recitation counts as it saves, so the
  // app hears every step (docs/PLAN.md, item 101).
  useKeptChanges();
  /*
   * The stepper's press, said out loud.
   *
   * Only this one of the three `setZoom` callers announces, and the split is
   * deliberate: the other two are consequences of something the reader already
   * did — opening the book, or resizing the window — and narrating a
   * consequence twice is how a reader learns to stop listening. A press of − or
   * + has no other outcome to hear.
   *
   * It says what *landed* rather than what was asked for, because `clampView`
   * can refuse part of a step near an edge, and a chrome that announces 250%
   * over paper sitting at 200% is worse than one that says nothing.
   */
  const zoomNow = useCallback(() => stageRef.current?.zoomNow() ?? heldZoomRef.current ?? 1, []);
  const handleZoom = useCallback(
    (z: number) => {
      // Pressed before either leaf exists (a cold open, the page still on its
      // way): there is nothing to grow yet, so the press waits and is applied
      // when the page lands (`pageOpened`). It was dropped, and the reader saw
      // the bar stay at 100% (found 2026-12-02, 1 in 6 under load).
      if (!stageRef.current && !facingStageRef.current) {
        heldZoomRef.current = z;
        setZoom(z);
        announce(t.arrivedZoom(Math.round(z * 100)));
        return;
      }
      heldZoomRef.current = null;
      stage.setZoom(z);
      announce(t.arrivedZoom(Math.round((stageRef.current?.zoomNow() ?? z) * 100)));
    },
    [stage, announce, t],
  );

  // Live mirror of the selection so event handlers (which close over a render's
  // value) can read the current one without re-subscribing or an impure updater.
  const selectedKeyRef = useRef(selectedKey);
  selectedKeyRef.current = selectedKey;
  // A newly lit verse brings its drawer back up, even after the last one's ×,
  // unless the reader arrived by a hop: on a phone the drawer rises over the bar
  // the trail lives in, and the one thing a hafiz wants after a hop is the way
  // back. A tap on the verse raises it as usual.
  const arrivedByHop = useRef(false);
  useEffect(() => {
    setDrawerAway(arrivedByHop.current);
    arrivedByHop.current = false;
  }, [selectedKey]);

  // Where the reader is, and where they are going (`page-destination.ts`).
  const { pageRef, pendingPageRef, setPage } = usePageDestination(page, setPageState);

  useEffect(() => {
    loadManifest()
      .then(setManifest)
      .catch(() => setManifest(null));
  }, []);

  const resolver = useMemo(
    () => (manifest ? new Resolver(manifest) : null),
    [manifest],
  );

  // The routing table, rebuilt when a shard lands (addShard is a Map.set — the
  // rebuild is trivial and keeps chips/memos consistent via plain deps).
  const adjacency = useMemo(() => {
    if (!manifest) return null;
    const adj = new Adjacency(manifest.edition);
    // The pitch build adds the curated cross-references and meaning-jumps by
    // merging each surah's pitch edges into its base shard — including surahs
    // whose base shard is empty (al-Fātiḥah), which is why we walk the union.
    const surahs = new Set<number>(shards.keys());
    if (PITCH) for (const s of pitchSurahs.keys()) surahs.add(s);
    for (const surah of surahs) {
      // A build without the same-root panel drops that panel's few hand-written
      // links here, so no list (a passage's, a word's) can show them.
      const loaded = shards.get(surah);
      const base = loaded ? withoutRootLinks(loaded) : undefined;
      const pitch = PITCH ? pitchSurahs.get(surah)?.shard : undefined;
      const merged = pitch ? mergeShard(base, pitch) : base;
      if (merged) adj.addShard(surah, merged);
    }
    return adj;
  }, [manifest, shards, pitchSurahs]);

  // Fetch a surah's shard at most once per session; a null result (missing
  // file) still counts as requested so we don't hammer a broken deploy.
  // A request that got no answer at all (the network dropped) is another
  // thing. Until 2026-12-23 that counted as asked for too, so one dropped
  // request left every verse of the surah without its look-alikes until the
  // page was loaded again. Now the next verse chosen or page drawn in that
  // surah asks once more: asked when the reader does something, never in a
  // loop. Nothing here may run again because a request settled, or a network
  // that is down would be asked without end (a test holds that).
  const requestedShards = useRef(new Set<number>());
  // The surahs whose shard request has come back, empty or not: what a link's
  // `?open=lookalikes` waits for, since a surah with no look-alikes (1) never
  // lands in `shards` at all.
  const [settledShards, setSettledShards] = useState<ReadonlySet<number>>(new Set());
  const ensureShard = useCallback(
    (surah: number) => {
      if (!manifest || requestedShards.current.has(surah)) return;
      requestedShards.current.add(surah);
      void loadShard(manifest.edition, surah)
        .then((shard) => {
          if (shard) setShards((m) => new Map(m).set(surah, shard));
        })
        .catch(() => {
          requestedShards.current.delete(surah);
        })
        .finally(() => setSettledShards((s) => new Set(s).add(surah)));
    },
    [manifest],
  );

  // The pitch surah for a selection, loaded at most once per session — the same
  // shape as `ensureShard`, but for the private held payload. A no-op (and fully
  // dead code) in every public build.
  const requestedPitch = useRef(new Set<number>());
  const [settledPitch, setSettledPitch] = useState<ReadonlySet<number>>(new Set());
  const ensurePitch = useCallback((surah: number) => {
    if (!PITCH || requestedPitch.current.has(surah)) return;
    requestedPitch.current.add(surah);
    void loadPitchSurah(surah)
      .then((p) => {
        if (p) setPitchSurahs((m) => new Map(m).set(surah, p));
      })
      .finally(() => setSettledPitch((s) => new Set(s).add(surah)));
  }, []);

  // A surah's notes from the commentary source, asked for at most once.
  const requestedNotes = useRef(new Set<string>());
  const ensureNotes = useCallback(
    (surah: number) => {
      if (!COMMENTARY || !commentarySource?.has(surah)) return;
      const at = `${commentarySource.source.id}/${surah}`;
      if (requestedNotes.current.has(at)) return;
      requestedNotes.current.add(at);
      void commentarySource.load(surah).then((entries) => {
        setCommentaryBySurah((m) => new Map(m).set(at, entries));
      });
    },
    [commentarySource],
  );

  // On-demand load for the selection's surah (covers taps AND deep-link
  // restores — both go through setSelectedKey)…
  useEffect(() => {
    if (!selectedKey) return;
    const surah = parseAyahKey(selectedKey)?.surah;
    if (surah) {
      ensureShard(surah);
      ensurePitch(surah);
      ensureNotes(surah);
    }
  }, [selectedKey, ensureShard, ensurePitch, ensureNotes]);

  // …and for every surah the highlighted range touches (a range never spans
  // surahs today, but the loop costs nothing and is honest about the shape).
  useEffect(() => {
    if (!selectedRange) return;
    for (const key of selectedRange) {
      const surah = parseAyahKey(key)?.surah;
      if (surah) ensureShard(surah);
    }
  }, [selectedRange, ensureShard]);

  // The root lens over whatever root shards have landed (same rebuild-on-set
  // pattern as `adjacency`; a missing shard just means fewer families).
  const roots = useMemo(() => {
    if (!ROOTS || !manifest) return null;
    const lens = new Roots(manifest.edition);
    for (const [surah, shard] of rootAyahShards) lens.addAyahShard(surah, shard);
    for (const [bucket, shard] of rootBuckets) lens.addRootShard(bucket, shard);
    return lens;
  }, [manifest, rootAyahShards, rootBuckets]);

  const requestedRootShards = useRef(new Set<number>());
  const requestedRootBuckets = useRef(new Set<number>());

  useEffect(() => {
    if (!ROOTS || !manifest || !DRAFT_ROOTS_POSSIBLE) return;
    void draftRootsHere(manifest.edition).then(setDraftRoots);
  }, [manifest]);

  // A new choice of root files starts the lens afresh: nothing loaded from
  // the other folder may mix in.
  const shownRootSource = useRef(rootSource);
  useEffect(() => {
    if (shownRootSource.current === rootSource) return;
    shownRootSource.current = rootSource;
    requestedRootShards.current.clear();
    requestedRootBuckets.current.clear();
    setRootAyahShards(new Map());
    setRootBuckets(new Map());
  }, [rootSource]);

  // Wave 1 — the selection's surah shard. Cheap and always worth having: it is
  // what tells the ⬡ trigger whether this ayah has any roots at all.
  // A build without the panel (roots-in-build.ts) asks for no root file at all.
  useEffect(() => {
    if (!ROOTS || !manifest || !selectedKey) return;
    const surah = parseAyahKey(selectedKey)?.surah;
    if (!surah || requestedRootShards.current.has(surah)) return;
    requestedRootShards.current.add(surah);
    const source = rootSource;
    void loadRootAyahShard(manifest.edition, surah, source).then((shard) => {
      if (shard && shownRootSource.current === source) {
        setRootAyahShards((m) => new Map(m).set(surah, shard));
      }
    });
  }, [manifest, selectedKey, rootSource]);

  // Wave 2 — the buckets, only once the sheet is actually open. A bucket is
  // tens of KB and holds every ayah of every root in it; fetching those for a
  // lens nobody opened would be the loop's biggest wasted byte.
  useEffect(() => {
    if (!ROOTS || !manifest || !roots || !rootsOpen || !selectedKey) return;
    for (const bucket of roots.bucketsForKey(selectedKey)) {
      if (requestedRootBuckets.current.has(bucket)) continue;
      requestedRootBuckets.current.add(bucket);
      const source = rootSource;
      void loadRootBucket(manifest.edition, bucket, source).then((shard) => {
        if (shard && shownRootSource.current === source) {
          setRootBuckets((m) => new Map(m).set(bucket, shard));
        }
      });
    }
  }, [manifest, roots, rootsOpen, selectedKey, rootSource]);

  // Distinct roots on the selection — the ⬡ trigger's count (0 hides it).
  const rootCount = useMemo(() => {
    if (!roots || !selectedKey) return 0;
    return new Set(roots.rootsForKey(selectedKey).map((r) => r.r)).size;
  }, [roots, selectedKey]);

  // The open lens's families, nearest page first. Null = closed. Families whose
  // bucket is still in flight are simply absent, hence the loading flag.
  const rootFamilies = useMemo(
    () => (ROOTS && roots && rootsOpen && selectedKey ? roots.familiesForKey(selectedKey) : null),
    [roots, rootsOpen, selectedKey],
  );
  const rootsLoading = rootFamilies !== null && rootFamilies.length < rootCount;

  // The lens is about one ayah: moving the selection closes it (this covers
  // taps, hops, bead-backs and deep links in one line, without every handler
  // having to remember).
  useEffect(() => {
    setRootsOpen(false);
    setDiscussedFor(null);
    // Coming back to the verse must not open it again: that would ask the site, unpressed.
    setAnswersFor(null);
    setShareInDrawer(false);
    setListenInDrawer(false);
    setLooksFolded(false);
    setPickedTab(null);
  }, [selectedKey]);
  // Forgotten, not only hidden, or it would come back unasked as the other closes.
  useEffect(() => {
    if (!rootsOpen && openDirection === null) return;
    setDiscussedFor(null);
    setAnswersFor(null);
  }, [rootsOpen, openDirection]);
  // Moving the selection also stops any recitation: the ▶ belongs to the verse
  // you are on, so a hop or a fresh tap should not leave the last one sounding.
  // `stopAudio` is stable, so this fires only when the selection actually moves.
  // The one move that leaves it sounding is the page following a run onto the
  // next page: the chosen verse is left behind with its page, and the run is
  // what took the page there (docs/PLAN.md, item 58). The other is choosing the
  // very verse a run is reciting, its number tapped or held to open its note:
  // that is the verse already sounding, so it goes on (item 76). A kept run
  // only covers the page being left with nothing chosen, or the recited verse
  // chosen: anything else chosen on the way, a hop from a note among them, is
  // choosing that verse, and the recitation stops there (item 81).
  const stopAudio = audio.stop;
  const listenKey = audio.runKey ?? selectedKey;
  const keepRunRef = useRef(false);
  const runKeyRef = useRef(audio.runKey);
  runKeyRef.current = audio.runKey;
  useEffect(() => {
    const kept = keepRunRef.current;
    keepRunRef.current = false;
    if (selectedKey === null ? kept : selectedKey === runKeyRef.current) return;
    stopAudio();
  }, [selectedKey, stopAudio]);
  // The note for the current selection, from whichever source is on; in the
  // pitch build led by the surah's introduction on any verse a link asked to
  // see in context.
  const commentaryEntry = useMemo(() => {
    if (!COMMENTARY || !commentarySource || !selectedKey) return null;
    const surah = parseAyahKey(selectedKey)?.surah;
    const entries = surah ? commentaryBySurah.get(`${commentarySource.source.id}/${surah}`) : undefined;
    if (!surah || !entries) return null;
    const intro = PITCH && studyQuran
      ? introFor(pitchSurahs.get(surah) ?? null, selectedKey, contextFor !== null && contextFor === selectedKey)
      : null;
    return noteFor(entryForAyah(indexEntries(entries), selectedKey), commentarySource.source, selectedKey, intro);
  }, [commentarySource, studyQuran, selectedKey, commentaryBySurah, pitchSurahs, contextFor]);
  const hasCommentary = commentaryEntry !== null;
  // Whether a verse's note is up, for the page following a run: a note the
  // presenter is reading stays up when the recitation, not the presenter,
  // turns the page (docs/PLAN.md, item 78).
  const noteUpRef = useRef(false);
  noteUpRef.current = commentaryOpen && hasCommentary;

  // The surah whose introduction is open by itself, from a press on its name
  // (owner, 2026-10-04); it gives way the moment the selection moves.
  const [introSurah, setIntroSurah] = useState<number | null>(null);
  const openIntro = useCallback(
    (surah: number) => {
      ensurePitch(surah);
      setIntroSurah(surah);
    },
    [ensurePitch],
  );
  const introLabel = useCallback((surah: number) => `${t.surahIntro}${t.sep}${t.surahName(surah)}`, [t]);
  // Only the pitch build makes the names buttons, so the public bundle drops the drawing. Under
  // another book it draws none, which also takes away the ones drawn before the book changed.
  const paintIntro = useMemo(
    () => (PITCH ? (svg: SVGSVGElement) => drawIntroBadges(svg, studyQuran ? INTRO_SURAHS : NO_SURAHS, introLabel) : undefined),
    [introLabel, studyQuran],
  );
  const introSheet = useMemo(() => {
    if (!PITCH || !studyQuran || introSurah === null || !commentarySource || !resolver) return null;
    const p = pitchSurahs.get(introSurah);
    if (!p || p.intro.length === 0) return null;
    return introNote(commentarySource.source, formatAyahKey(resolver.edition, introSurah, 1), {
      title: p.title,
      paragraphs: p.intro,
    });
  }, [introSurah, commentarySource, studyQuran, resolver, pitchSurahs]);
  useEffect(() => {
    setIntroSurah(null);
  }, [selectedKey]);

  // Each verse's number is a button that opens a menu of what to read on the
  // verse (pitch build; owner, 2026-10-04): its note, its similar verses, the
  // words from the same roots, its recitation, the surah's introduction. The
  // selected verse's number is washed. Pressing a number selects its verse,
  // and the note waits to be picked from the menu rather than opening behind it.
  // It is the same small menu a hold on a verse opens, with other lines.
  const [verseMenuAt, setVerseMenuAt] = useState<({ key: string; locate: () => VerseSpot | null } & VerseSpot) | null>(
    null,
  );
  const closeNumberMenu = useCallback(() => setVerseMenuAt(null), []);
  const pickedFromNumberRef = useRef<string | null>(null);
  const verseMenuLabel = useCallback((key: string) => t.verseMenu(key), [t]);
  const paintVerses = useMemo(
    () =>
      PITCH && resolver
        ? (svg: SVGSVGElement, words: WordIndex | null) =>
            drawVerseNumbers(svg, resolver.edition, words, selectedKey, verseMenuLabel)
        : undefined,
    [resolver, selectedKey, verseMenuLabel],
  );
  useEffect(() => {
    if (verseMenuAt && verseMenuAt.key !== selectedKey) setVerseMenuAt(null);
  }, [selectedKey, verseMenuAt]);

  // A link's `?open=lookalikes` or `?open=roots`, held until its verse is
  // selected and its data has arrived (the effect that opens it is further down).
  const [pendingSheet, setPendingSheet] = useState<{
    panel: "lookalikes" | "roots";
    key: string;
  } | null>(null);
  // Moving the selection closes the commentary — except in the pitch build,
  // where a verse that carries a Study Quran note opens it on the tap itself.
  // The demo's whole point is «tap a verse, read the note»; making that a
  // second click on a footer button buried the moment. A verse with no note
  // still just closes it.
  // A link that asks for the verse's look-alikes shows the list first: while
  // the list is still on its way the note waits, or it showed for a moment and
  // was then swapped for the list. Once the list is up (or the verse turns out
  // to have none) the note is open under it, as after a tap.
  const listOnItsWay = pendingSheet?.panel === "lookalikes" && pendingSheet.key === selectedKey;
  // Another book beside the verse: the introduction that was open belonged to the one before, and
  // choosing a book asks for its note, even on a verse picked by its number. Before the effect
  // below, which reads the ref.
  const bookId = commentarySource?.source.id;
  useEffect(() => {
    if (!PITCH) return;
    setIntroSurah(null);
    pickedFromNumberRef.current = null;
  }, [bookId]);
  useEffect(() => {
    const fromNumber = pickedFromNumberRef.current === selectedKey;
    if (!fromNumber) pickedFromNumberRef.current = null;
    setCommentaryOpen(PITCH && hasCommentary && !fromNumber && !listOnItsWay);
  }, [selectedKey, hasCommentary, listOnItsWay, bookId]);

  useEffect(() => {
    if (contextFor !== null && contextFor !== selectedKey) setContextFor(null);
  }, [selectedKey, contextFor]);

  // Rail chips for the current selection (empty when nothing selected / no hops).
  // The reader's passage-rows way (item 47) goes in too, so a chip never
  // counts a row its list leaves out.
  const passageRows = usePassageRows();
  const chips = useMemo(
    () => (adjacency && selectedKey ? adjacency.chipsForKey(selectedKey, passageRows) : []),
    [adjacency, selectedKey, passageRows],
  );

  // Loop 6a — the ⬡ merge. The rail's other chips are *directions* of one edge
  // type (≈↻ same surah, ≈← earlier, ≈→ later); `root` was an edge *type* wearing a
  // direction's clothes, and it wore the same glyph as the root lens while
  // promising something narrower. So the rail drops it and the lens adopts it:
  // the curated edges are pinned above the corpus families, marked as
  // hand-verified. One glyph, one place, one count. (See `RootLensTrigger`.)
  const railChips = useMemo(() => chips.filter((c) => c.direction !== "root"), [chips]);
  // The verse's menu as a card beside it, its look-alikes first (a setting,
  // lookalike-place.ts), and where the card last found room.
  const cardPicked = useLookalikePlace() === "card" && !phone;
  const [cardRoom, setCardRoom] = useState<"desk" | "page" | null>("desk");
  const [wordTap, setWordTap] = useState<WordTap>(() => savedWordTap());
  // Two settings need the drawer: tools that open inside it, and a second tap
  // that stacks a word on it. With either on, the card is the look-alikes alone.
  const cardHasTools = !toolsInDrawer && wordTap !== "word";
  // The drawer shows the look-alikes when it holds the verse's tools and no
  // other tool is open in it, once the verse's surah has loaded (so a section
  // never says "None" only because its list has not arrived yet).
  // As tabs, they stay open beside the others.
  const looksInDrawer =
    toolsInDrawer &&
    !(cardPicked && cardRoom !== null) &&
    !discussedOpen &&
    !answersOpen &&
    !looksFolded &&
    (tabsInDrawer || (!listenInDrawer && !shareInDrawer && rootFamilies === null)) &&
    selectedKey !== null &&
    settledShards.has(parseAyahKey(selectedKey)?.surah ?? 0);
  const looksShowing = looksInDrawer;
  // The tools open as tabs, in the order their tabs stand, and the one in front.
  const openTabs: DrawerTab[] = tabsInDrawer
    ? DRAWER_TABS.filter((tab) =>
        tab === "looks"
          ? looksInDrawer
          : tab === "listen"
            ? listenInDrawer && selectedKey !== null
            : tab === "roots"
              ? rootFamilies !== null
              : shareInDrawer,
      )
    : [];
  const tabInFront = frontTab(openTabs, pickedTab);
  const setTabOpen = (tab: DrawerTab, open: boolean) => {
    if (tab === "looks") setLooksFolded(!open);
    else if (tab === "listen") setListenInDrawer(open);
    else if (tab === "roots") setRootsOpen(open);
    else setShareInDrawer(open);
  };
  const closeTab = (tab: DrawerTab) => {
    setTabOpen(tab, false);
    setPickedTab(null);
  };
  // A tool's own button, with tabs: opens it, brings it forward, or closes it.
  const pressToolTab = (tab: DrawerTab) => {
    const does = pressTab(openTabs, pickedTab, tab);
    if (does === "close") return closeTab(tab);
    if (does === "open") setTabOpen(tab, true);
    setPickedTab(tab);
  };
  // A link's `?open=lookalikes` or `?open=roots`, held until the verse it names
  // is selected and its data has arrived. It is placed after the effect above
  // that closes the roots on every new selection, so on the render that
  // selects the verse, the close runs first and this opens it after. A link
  // for a verse with no look-alikes simply opens the verse; the reader moving
  // to another verse drops the request.
  useEffect(() => {
    if (!pendingSheet || !selectedKey) return;
    if (selectedKey !== pendingSheet.key) return setPendingSheet(null);
    // Both lookups exist before the verse's surah has loaded, so "ready" is
    // that surah's own files having come back. A file that fails to load still
    // counts as back. One that never answers at all leaves the request waiting
    // until the reader moves, and in the pitch build the verse's note waits
    // with it (see `listOnItsWay`).
    const surah = parseAyahKey(selectedKey)?.surah ?? 0;
    if (pendingSheet.panel === "roots") {
      // Without the panel in this build, the link has already done all it
      // can: its verse is open.
      if (!ROOTS) return setPendingSheet(null);
      if (!rootAyahShards.has(surah)) return;
      setRootsOpen(true);
    } else {
      // Both files, not either: in the pitch build the private one (which
      // also carries the note) can land first, and opening then found no
      // look-alikes yet, so the note opened in the list's place.
      if (!settledShards.has(surah) || (PITCH && !settledPitch.has(surah))) return;
      const first = railChips[0];
      // With the verse's tools in its drawer, the look-alikes open there.
      if (first && toolsInDrawer) showLooksInDrawer();
      else if (first) setOpenDirection(first.direction);
    }
    setPendingSheet(null);
  }, [pendingSheet, selectedKey, rootAyahShards, settledShards, settledPitch, railChips, toolsInDrawer, showLooksInDrawer]);
  const curatedRoots = useMemo(
    () => (ROOTS ? (chips.find((c) => c.direction === "root")?.edges ?? []) : []),
    [chips],
  );

  // The highlighted range's merged hop list (spec §9): every member's edges,
  // deduped by (target, type), hifz-ordered, each row naming its source ayah.
  const rangeHops = useMemo(
    () => (adjacency && selectedRange ? adjacency.hopsForRange(selectedRange) : []),
    [adjacency, selectedRange],
  );

  // Whether a hop target's page is vendored (drives the disabled state, Plan Q6).
  const canHop = useCallback(
    (toKey: string) => (resolver ? resolver.resolve(toKey) !== null : false),
    [resolver],
  );

  // The roads out of the open note: the edges the rail shows, plus The Study
  // Quran's own cross-references, which the rail leaves out because they are
  // linked by meaning, not wording (`withBookRefs`). Handed to the drawer so the
  // reading and the navigation live on one surface instead of the note covering
  // a rail.
  const commentaryRoads = useMemo(() => {
    // The list says "where this book connects the verse", so another book shows none of these.
    if (!PITCH || !studyQuran || !adjacency || !commentaryOpen || !selectedKey) return [];
    const at = parseAyahKey(selectedKey);
    const book = at ? pitchSurahs.get(at.surah)?.shard[String(at.ayah)] : undefined;
    return withBookRefs(adjacency.hopsForKey(selectedKey), book);
  }, [adjacency, commentaryOpen, selectedKey, pitchSurahs, studyQuran]);
  // The book's further references from the open note, past the few it shows,
  // offered under a line that says how many. Left out of the pages kept ready
  // below: a hop to one finds its page when it is pressed.
  const commentaryMore = useMemo(() => {
    if (!PITCH || !studyQuran || !commentaryOpen || !selectedKey) return [];
    const at = parseAyahKey(selectedKey);
    const book = at ? pitchSurahs.get(at.surah)?.shard[String(at.ayah)] : undefined;
    return moreBookRefs(commentaryRoads, book);
  }, [commentaryOpen, selectedKey, pitchSurahs, commentaryRoads, studyQuran]);

  // Pages to keep mounted: the current page + the selection's vendored hop
  // targets (and the open note's), so a hop's tween has both endpoints ready
  // (spec DOM budget).
  const mountedPages = useMemo(() => {
    const pages = new Set<number>([page]);
    const hops = adjacency && selectedKey ? adjacency.hopsForKey(selectedKey) : [];
    for (const edge of [...hops, ...rangeHops, ...commentaryRoads]) {
      const loc = resolver?.resolve(edge.to);
      if (loc) pages.add(loc.page);
    }
    return [...pages];
  }, [page, adjacency, selectedKey, rangeHops, commentaryRoads, resolver]);

  // Prefetch shards for every surah visible on a mounted page, so the rail is
  // ready the moment an ayah is tapped.
  useEffect(() => {
    if (!manifest) return;
    for (const p of manifest.pages) {
      if (!mountedPages.includes(p.page)) continue;
      for (const poly of p.polygons) ensureShard(poly.surah);
    }
  }, [manifest, mountedPages, ensureShard]);

  // …and for the surahs the rail can send you to, which is a different set and
  // the one that matters for the hop (`docs/performance.md` ⑧). The loop above is
  // keyed on *pages*, so it fetches what is on screen; a mutashabihat edge is
  // by nature a resemblance across the mus'haf and usually points into another
  // surah entirely. The shard for the place the reader is one tap from going
  // was therefore the one shard nobody asked for, and the rail at the far end
  // of the hop drew empty until a fetch that started on arrival came back.
  //
  // `hopsForKey` and `rangeHops` are already computed for the rail, so this
  // costs the walk and nothing else; `ensureShard` is once-per-session and
  // remembers misses, so a shard that is already in flight or already failed
  // is not asked for twice. Targets on unvendored pages are prefetched too,
  // deliberately: `canHop` disables the chip today, but the shard is what makes
  // the *count* on the far side truthful the day Loop 4b vendors that page, and
  // filtering by `resolver` here would put the inventory's shape into a cache
  // decision where it does not belong.
  useEffect(() => {
    if (!adjacency) return;
    const hops = selectedKey ? adjacency.hopsForKey(selectedKey) : [];
    for (const edge of [...hops, ...rangeHops]) {
      const surah = parseAyahKey(edge.to)?.surah;
      if (surah) ensureShard(surah);
    }
  }, [adjacency, selectedKey, rangeHops, ensureShard]);

  /* ---- the tajweed skin (Loop 6a, spec §8) ------------------------------ */

  // Not persisted, deliberately: the skin is labelled beta until a hafiz signs
  // off, and a beta layer that silently restores itself on every cold start is
  // one a reader can forget they enabled. Opting in each session is the price of
  // shipping it early.
  const [skin, setSkin] = useState<SkinId>("plain");
  // Whether the page bar spreads apart under the pointer — the graduated fisheye
  // (option B, docs/decisions/page-bar.md). Persisted, and default on: it is the
  // behaviour the decision chose, so a fresh device gets it, and the colophon's
  // switch is only there to turn it off. Unlike the beta skin above, this is not
  // a layer a reader can be misled by — it changes how a control feels, not what
  // the mus'haf says — so restoring it on a cold start is a convenience, not a risk.
  const [fisheye, setFisheye] = useState<boolean>(() => fisheyeEnabled());
  const toggleFisheye = useCallback(() => {
    setFisheye((on) => {
      const next = !on;
      rememberFisheye(next);
      return next;
    });
  }, []);
  // How a page turn looks (docs/decisions/page-turn-curl.md, decided 2026-09-26):
  // the flat seam unless this device picked the curl or the shadow in settings.
  const [turnStyle, setTurnStyle] = useState<TurnStyle>(() => savedTurnStyle());
  const chooseTurnStyle = useCallback((style: TurnStyle) => {
    rememberTurnStyle(style);
    setTurnStyle(style);
  }, []);
  // What a tap and a hold on a verse do (docs/design/verse-tap-and-hold.md; a
  // setting since 2026-10-01, C unless this device picked another).
  const [verseGestures, setVerseGestures] = useState<VerseGestures>(() => savedVerseGestures());
  const chooseVerseGestures = useCallback((choice: VerseGestures) => {
    rememberVerseGestures(choice);
    setVerseGestures(choice);
  }, []);
  // What a second tap on the lit verse does: put it out (today), or open the
  // word under the finger above the verse's drawer (selection-drawer ①, a
  // setting since 2026-11-09). handleVerse reads it before the drawer is known.
  const chooseWordTap = useCallback((choice: WordTap) => {
    rememberWordTap(choice);
    setWordTap(choice);
  }, []);
  const openWordsOfRef = useRef<string | null>(null);
  // While a tool is open inside the drawer, where the grown drawer starts.
  const [drawerTop, setDrawerTop] = useState<number | null>(null);
  // The top of a word's drawer stacked on the verse's, so the verse lifts clear of both.
  const [wordTop, setWordTop] = useState<number | null>(null);
  // How the page shows the verse a "Play to" run is reciting (docs/PLAN.md,
  // item 57): the light moves with it unless this device picked the ring.
  const [runMark, setRunMark] = useState<RunMark>(() => savedRunMark());
  const chooseRunMark = useCallback((choice: RunMark) => {
    rememberRunMark(choice);
    setRunMark(choice);
  }, []);
  // How a note draws the parts it can be about (docs/design/scoped-notes.md,
  // step 7; a setting since 2026-10-03, the lines on their side by default).
  const [scopeLook, setScopeLook] = useState<ScopeLook>(() => savedScopeLook());
  const chooseScopeLook = useCallback((look: ScopeLook) => {
    rememberScopeLook(look);
    setScopeLook(look);
  }, []);
  // Where the page tools sit on the wide layout (docs/design/notes-style-toolbar.md,
  // ①; every home a setting since 2026-10-05; unset, the strip on a computer
  // and the Mark up button on a large iPad, the owner's pick of 2026-10-11).
  // Down the side only where the margin holds it, else the bottom row's button.
  // Unset, it follows the screen as it is now, not as it was the moment the
  // app started: on an iPad the answer to "is this a finger?" can come in late.
  const [chosenHome, setChosenHome] = useState<PenHome | null>(() => chosenPenHome());
  const penHome: PenHome = chosenHome ?? (touchScreen ? "bottom" : "strip");
  const choosePenHome = useCallback((home: PenHome) => {
    rememberPenHome(home);
    setChosenHome(home);
  }, []);
  const sideRoom = useSideRoom(desktop && penHome === "side");
  // Which side the pens down the side and the Mark up button stand on
  // (docs/PLAN.md, 95): the right by default in both languages, or the left,
  // mirrored, the owner's pick of 2026-10-12.
  const [penSide, setPenSide] = useState<PenSide>(() => savedPenSide());
  const choosePenSide = useCallback((side: PenSide) => {
    rememberPenSide(side);
    setPenSide(side);
  }, []);
  // While the margin is still unmeasured nothing is drawn, so the rail never
  // flashes over a book too wide for it.
  const penAt: PenHome | null = penHome !== "side" ? penHome : sideRoom === null ? null : sideRoom ? "side" : "bottom";
  // Where the look-alike chips go when a magnified page leaves no desk beside
  // it (rail-home.ts): the bottom row by default, or the tool row's end.
  const [railHome, setRailHome] = useState<RailHome>(() => savedRailHome());
  const chooseRailHome = useCallback((home: RailHome) => {
    rememberRailHome(home);
    setRailHome(home);
  }, []);
  const [deskRoom, setDeskRoom] = useState(true);
  // Closed to one page, the room beside it is inside the book: the stage says
  // how much the page leaves each time it draws the paper (every frame of a
  // pinch), so the width goes straight onto the book for the chips' box, and
  // only a change in whether the chips fit there re-renders anything.
  // Each side on its own: kept in the window's middle beside a card, the page
  // leaves room on the side away from it and little on the card's (⑪).
  // Unknown (null) until the stage first measures the page: taken to be there,
  // an upright iPad drew the chips in the page's top strip for its first 200 ms
  // and then moved them into the verse bar (lookalike-button-jumps-upright).
  const [slackRoom, setSlackRoom] = useState<{ left: boolean; right: boolean } | null>(null);
  const slackRoomRef = useRef<{ left: boolean; right: boolean } | null>(null);
  const slackFirstRef = useRef<number | null>(null);
  const reportSlack = useCallback((slack: { left: number; right: number }, cover: { left: number; right: number }) => {
    const book = bookRef.current?.style;
    book?.setProperty("--page-slack-left", `${slack.left}px`);
    book?.setProperty("--page-slack-right", `${slack.right}px`);
    // The chips' box starts where a card beside the page stops.
    book?.setProperty("--slack-cover-left", `${cover.left}px`);
    book?.setProperty("--slack-cover-right", `${cover.right}px`);
    const holds = { left: deskHoldsRail(slack.left), right: deskHoldsRail(slack.right) };
    const was = slackRoomRef.current;
    // The first answer waits until the page stands still: an upright iPad opens
    // its page whole and magnifies it to the window's width over some 300 ms, so
    // the room measured on the first frame is gone by the last, and the chips
    // drawn by it leapt from the page's top strip to the verse bar. Later
    // answers (a pinch, every frame) apply at once, as before.
    if (!was) {
      if (slackFirstRef.current !== null) clearTimeout(slackFirstRef.current);
      slackFirstRef.current = window.setTimeout(() => {
        slackFirstRef.current = null;
        slackRoomRef.current = holds;
        setSlackRoom(holds);
      }, SLACK_SETTLE_MS);
      return;
    }
    if (was.left === holds.left && was.right === holds.right) return;
    slackRoomRef.current = holds;
    setSlackRoom(holds);
  }, []);
  useEffect(() => () => {
    if (slackFirstRef.current !== null) clearTimeout(slackFirstRef.current);
  }, []);
  // Full screen: every bar hidden, the page alone (the same note, all options).
  const [full, setFull] = useState(false);
  // The Back button beside the slider (slider-back.ts, a rough build, off by
  // default): the page the reader left by a jump. A jump names its landing
  // page in `jumpToRef` as it sets off; a page that changes any other way (a
  // turn, a hop between verses, a link opening) records nothing.
  // When the line counting the pages under the slider shows (page-count.ts; a
  // setting since 2026-12-28, always unless this device picked the other way).
  const [pageCount, setPageCount] = useState<PageCount>(() => savedPageCount());
  const choosePageCount = useCallback((choice: PageCount) => {
    rememberPageCount(choice);
    setPageCount(choice);
  }, []);
  const [sliderBack, setSliderBack] = useState<SliderBack>(() => savedSliderBack());
  const chooseSliderBack = useCallback((choice: SliderBack) => {
    rememberSliderBack(choice);
    setSliderBack(choice);
  }, []);
  // "The new layout" (new-layout.ts, a rough build, off by default): Go to,
  // one page or two, the size buttons and Full screen move onto the page bar.
  const [newLayout, setNewLayout] = useState<NewLayout>(() => savedNewLayout());
  const chooseNewLayout = useCallback((choice: NewLayout) => {
    rememberNewLayout(choice);
    setNewLayout(choice);
  }, []);
  const onBar = newLayout === "bar";
  const [backPlace, setBackPlace] = useState<number | null>(null);
  const jumpToRef = useRef<number | null>(null);
  const backFromRef = useRef(page);
  useEffect(() => {
    const from = backFromRef.current;
    backFromRef.current = page;
    const jumped = jumpToRef.current === page;
    jumpToRef.current = null;
    setBackPlace((place) => (jumped ? placeAfterMove(place, from, page) : place === page ? null : place));
  }, [page]);
  // Whether the bars hide while reading (reading-bars.ts, a rough build, off
  // by default). Its own state, not full screen's: full screen is something
  // the reader asked for and says aloud; this comes and goes quietly.
  const [readingBars, setReadingBars] = useState<ReadingBars>(() => savedReadingBars());
  const chooseReadingBars = useCallback((choice: ReadingBars) => {
    rememberReadingBars(choice);
    setReadingBars(choice);
  }, []);
  const [barsAway, setBarsAway] = useState(false);
  const barsAwayRef = useRef(false);
  barsAwayRef.current = barsAway;
  // Where the tools go in full screen (full-screen-tools.ts): down the side by
  // default, so a mistake can be marked without leaving it; on a desktop or a
  // sideways iPad only, since a phone's tools live in its bottom line.
  const [fullTools, setFullTools] = useState<FullScreenTools>(() => savedFullScreenTools());
  const chooseFullTools = useCallback((choice: FullScreenTools) => {
    rememberFullScreenTools(choice);
    setFullTools(choice);
  }, []);
  const keepTools = full && desktop && fullTools !== "none";
  // The same on a phone or an upright iPad (touch-full-tools.ts): a Tools
  // button in the corner by default, or the bottom line kept, or nothing.
  const [touchFull, setTouchFull] = useState<TouchFullTools>(() => savedTouchFullTools());
  const chooseTouchFull = useCallback((choice: TouchFullTools) => {
    rememberTouchFullTools(choice);
    setTouchFull(choice);
  }, []);
  const touchFullNow: TouchFullTools | null = full && !desktop ? touchFull : null;
  // The tools' home as drawn: in full screen, kept tools stand down the side
  // whichever home they have outside it, since the bars they sit in are away.
  const homeNow: PenHome | null = keepTools ? "side" : penAt;
  // The verse a hold opened the small menu on (option C), and where it is.
  const [verseMenu, setVerseMenu] = useState<{ key: string; around: DOMRect } | null>(null);
  const closeVerseMenu = useCallback(() => setVerseMenu(null), []);
  // Where the held verse is now. The menu reads it again while the page
  // settles: with the note up across the foot, the note gives way to the menu
  // and the page glides down after it, and a menu left where it opened stood
  // over a verse two lines up (docs/PLAN.md, item 73).
  const followVerseMenu = useMemo(() => {
    const key = verseMenu?.key;
    return key ? () => { const around = heldVerseBox(key); return around ? { around } : null; } : undefined;
  }, [verseMenu?.key]);
  // The same small menu, for a hold on a printed corner (PLAN 27).
  const [cornerMenu, setCornerMenu] = useState<{ which: Corner; page: number; around: DOMRect } | null>(null);
  // A label's list of notes, opened from its menu, and the box of a note that
  // holds no verse (one made from a label), which has no pin to open it by.
  const [labelNotes, setLabelNotes] = useState<{ head: string; scope: NoteScope; around: DOMRect } | null>(null);
  const [labelNoteId, setLabelNoteId] = useState<string | null>(null);
  const [labelNoteFresh, setLabelNoteFresh] = useState(false);
  const closeCornerMenu = useCallback(() => setCornerMenu(null), []);
  // "Play to" is waiting for the verse to stop at: the verse it starts from.
  const playFromRef = useRef<string | null>(null);
  // The highlighter's pen (docs/design/highlight-texture-options.md ②, settled
  // 2026-09-30): green until this device picks another in the tools bar. It
  // colours the passage the highlighter paints.
  const [pen, setPen] = useState<Pen>(() => savedPen());
  useEffect(() => applyPen(pen), [pen]);
  // The pen for the words you hold (⑤, 2026-10-12) is picked and kept by the
  // pen picker itself; the remembered one goes on the page from the start.
  useEffect(() => applyWordPen(savedWordPen()), []);
  const choosePen = useCallback((next: Pen) => {
    rememberPen(next);
    setPen(next);
  }, []);
  const [legendOpen, setLegendOpen] = useState(false);
  const [tajweedShards, setTajweedShards] = useState<ReadonlyMap<number, TajweedShard>>(
    new Map(),
  );
  const requestedTajweed = useRef(new Set<number>());
  // Surahs whose shard has come back, empty or not: until every surah on the
  // page has, the key is still counting and must not say a rule is absent.
  const [settledTajweed, setSettledTajweed] = useState<ReadonlySet<number>>(new Set());
  // The vocabulary the shards are written in. Separate state from the shards
  // because it is fetched once and they are fetched per surah — and because the
  // colour settings surface needs it whether or not any shard has landed: it
  // renders one row per rule, so it needs the rule list, not the spans.
  const [tajweedVocabulary, setTajweedVocabulary] = useState<TajweedVocabulary | null>(null);

  // Same rebuild-on-set pattern as `adjacency` and `roots`: a pure index over
  // whatever has landed, so a shard arriving late re-paints the page without any
  // imperative poke at the stage.
  const tajweed = useMemo(() => {
    if (!manifest) return null;
    const lens = new Tajweed(manifest.edition, tajweedVocabulary ?? undefined);
    for (const [surah, shard] of tajweedShards) lens.addShard(surah, shard);
    return lens;
  }, [manifest, tajweedShards, tajweedVocabulary]);

  // Fetched the moment the skin goes on — or the key opens, since the key
  // counts the page's rules with the colours off too — ahead of any shard: a
  // shard whose rule ids nothing can interpret paints nothing, so this is the
  // round trip that actually gates the first colour. Once, per session, ~500 bytes.
  useEffect(() => {
    if (!manifest || (skin !== "tajweed" && !legendOpen) || tajweedVocabulary) return;
    void loadTajweedVocabulary(manifest.edition).then((v) => {
      if (v) setTajweedVocabulary(v);
    });
  }, [manifest, skin, legendOpen, tajweedVocabulary]);

  // Fetched only once the skin is actually on or its key is open, and only for
  // surahs on screen — all 114 shards are ~240KB gzipped, and a reader who
  // never opens either should not pay a byte of it.
  useEffect(() => {
    if (!manifest || (skin !== "tajweed" && !legendOpen)) return;
    for (const p of manifest.pages) {
      if (!mountedPages.includes(p.page)) continue;
      for (const poly of p.polygons) {
        const surah = poly.surah;
        if (requestedTajweed.current.has(surah)) continue;
        requestedTajweed.current.add(surah);
        void loadTajweedShard(manifest.edition, surah)
          .then((shard) => {
            if (shard) setTajweedShards((m) => new Map(m).set(surah, shard));
          })
          // No answer at all: ask again the next time the colours are switched
          // on or a page is drawn, as the look-alike files do (`ensureShard`).
          .catch(() => {
            requestedTajweed.current.delete(surah);
          })
          .finally(() => setSettledTajweed((s) => new Set(s).add(surah)));
      }
    }
  }, [manifest, mountedPages, skin, legendOpen]);

  // Every ayah key on the page in view, so the legend can say what is actually
  // in front of the reader rather than reciting seven colours in the abstract.
  // Null while any surah on the page is still on its way: not yet counted.
  const tajweedCounts = useMemo(() => {
    if (!tajweed) return null;
    const keys: string[] = [];
    for (const p of manifest?.pages ?? []) {
      if (p.page !== page) continue;
      for (const poly of p.polygons) {
        if (!settledTajweed.has(poly.surah)) return null;
        keys.push(poly.key);
      }
    }
    return tajweed.countsForKeys(keys);
  }, [tajweed, manifest, page, settledTajweed]);

  // The selected ayah's rules, spelled out as text — the channel that works
  // with no colour vision at all.
  const tajweedSelection = useMemo(() => {
    if (!tajweed || !selectedKey) return null;
    return {
      label: t.ayahLabel(selectedKey) ?? selectedKey,
      marks: tajweed.marksForKey(selectedKey),
    };
  }, [tajweed, selectedKey, t]);

  // Every vendored page in order, each with an anchor ayah (its first polygon).
  // The stage navigates to *keys*, not to pages, so turning a page means asking
  // for the first ayah on it — which is also where reading resumes.
  const pageTurns = useMemo(() => {
    const anchors = new Map<number, string>();
    for (const p of manifest?.pages ?? []) {
      const first = p.polygons[0];
      if (first) anchors.set(p.page, first.key);
    }
    return { pages: [...anchors.keys()].sort((a, b) => a - b), anchors };
  }, [manifest]);

  // How long the book is, for the page bar's track. `EditionMeta.pages` is the
  // *print's* own count (604 for the Madani mus'haf) and is absent for editions
  // nobody has counted — in which case the bar spans what is vendored rather
  // than a plausible-looking guess, because a track that runs past the end of a
  // mus'haf is a worse lie than a short one.
  const totalPages = useMemo(() => {
    const declared = manifest ? editionMeta(manifest.edition)?.pages : undefined;
    return declared ?? pageTurns.pages[pageTurns.pages.length - 1] ?? 1;
  }, [manifest, pageTurns]);

  // The surah at each page's head — its anchor ayah's surah, the same
  // `polygons[0]` the turn anchors above use — built once so a drag, which asks
  // per value, reads a map rather than re-scanning the manifest each time.
  const surahByPage = useMemo(() => {
    const byPage = new Map<number, number>();
    for (const pm of manifest?.pages ?? []) {
      const surah = pm.polygons[0]?.surah;
      if (surah !== undefined) byPage.set(pm.page, surah);
    }
    return byPage;
  }, [manifest]);

  // The juz already *running* onto each page — the lowest juz with any ayah on
  // it — computed once, the same reason `juzStarts` is a table and not a lookup:
  // the caller is the page bar's scrub readout, asked for every value a dragged
  // thumb passes over, and `juzOfPage` walks every polygon on a page to answer.
  // Paid at load, an index per scrub after. On the four pages a juz seam cuts,
  // this is the juz *above* the seam; the juz that opens *below* it is
  // `juzStarts`, and naming a boundary page for both is the bar's decided answer.
  const runningByPage = useMemo(() => {
    const byPage = new Map<number, number>();
    for (const pm of manifest?.pages ?? []) {
      let lowest: number | null = null;
      for (const poly of pm.polygons) {
        const juz = juzOf(poly.surah, poly.ayah);
        if (lowest === null || juz < lowest) lowest = juz;
      }
      if (lowest !== null) byPage.set(pm.page, lowest);
    }
    return byPage;
  }, [manifest]);

  // Land on a page. The single navigation path for every way of turning one —
  // the arrow keys, the page bar's edge buttons, and letting go of its slider —
  // so there is one place where "the stage moved" and "the header changed" can
  // get out of step, rather than three. A *turn* moves your place: the
  // highlighted ayah and the hop trail belonged to the page you left, so a
  // landed turn clears them and the address falls back to the page's own anchor
  // (`p585`). A *jump* — scrub, juz, deep link — is a deliberate move to a page
  // and never carries a selection of its own, so it needs no clearing.
  //
  // `said` is what to announce on arrival. The slider passes a different string
  // when it had to snap, because a landing the reader did not ask for has to be
  // named out loud.
  //
  // `turn` says which of the two verbs this is. Stepping is a *turn*: one leaf's
  // worth of movement, and the fold that crosses says what was between the two
  // pages — a crease, a gap, or a hole where this build skipped what the print
  // has. Everything else — a scrub across half the mus'haf, a deep link, a hop —
  // is a *jump*, and a jump draws no fold at all, because a band crossing the
  // page would assert an adjacency that the reader did not travel through
  // (docs/design/page-transition.md §3.1).
  //
  // `follow` is the page going after a run of verses as it is recited: it says
  // nothing over the run's own line, and the verse left behind is let go
  // without stopping the recitation that left it, unless its note is up: the
  // presenter may be reading it to the room, and did not turn, so the verse and
  // its note stay chosen, with a way back to the verse (item 78). So is any verse chosen while
  // a recitation plays, its note open, when the reader turns the page by hand:
  // a turn is not choosing another verse, and a turn during a recitation leaves
  // it playing (items 59, 79 and 80).
  const goToPage = useCallback(
    (next: number, said?: string, turn = false, follow = false) => {
      // Against the destination, not the visible page: two quick arrow presses
      // must be two steps, and the second one arrives while the first is still
      // in the air.
      if (next === pendingPageRef.current) return;
      const anchor = pageTurns.anchors.get(next);
      // No anchor means no vendored page — refuse rather than navigate to a
      // blank stage. Callers pick from `pageTurns.pages`, so this is the belt
      // to that braces.
      if (!anchor) return;
      setOpenDirection(null);
      pendingPageRef.current = next;
      if (!follow) announce(said ?? t.pageN(next));
      const leaveVerse = () => {
        if (follow && noteUpRef.current) return;
        const chosen = selectedKeyRef.current;
        if (chosen !== null && runKeyRef.current !== null) keepRunRef.current = true;
        setSelectedKey(null);
        setSelectedRange(null);
        setTrail([]);
      };
      if (turn) {
        // The header follows the *landing*, not the request: `page` drives the
        // page chip, the leaf's resting edge and the announcer's next line, and
        // a turn that stalls or never arrives must leave all three saying where
        // the reader still is.
        void stage.turnTo(next).then((landed) => {
          if (pendingPageRef.current !== next) return; // a newer turn owns it
          if (landed) {
            setPage(next);
            // The place you were holding was on the page you just left. Drop it
            // as the leaf lands — atomically with the header — so the highlight,
            // the back-beads and the ayah in the URL all leave together and the
            // address becomes the page you are now on.
            leaveVerse();
          } else pendingPageRef.current = pageRef.current;
        });
        return;
      }
      // A jump the reader made, for the Back button; a run following the
      // recitation is not one.
      if (!follow) jumpToRef.current = next;
      setPage(next);
      // A run's jump leaves the chosen verse behind the same way a turn does.
      if (follow) leaveVerse();
      // zoom 1 = the page as it sits, not a hop's close framing; no pulse,
      // because nothing here was selected.
      void stage.navigateTo(anchor, { pulse: false, zoom: 1 });
    },
    [pageTurns, announce, t, setPage],
  );

  // Bookmarks (docs/decisions/bookmark-fold.md, bookmark-admin.md): ribbons on
  // the page, a drawer per ribbon, and the tidy-up in the page map. Every change
  // is one core rule, then one whole-set write, then one announced line.
  // Undo and redo over every kept mark (docs/design/notes-style-toolbar.md ③):
  // each store tells the history what it held before and after a change.
  const markHistory = useRef<MarkHistory>(NO_HISTORY);
  const [undoable, setUndoable] = useState<MarkHistory>(NO_HISTORY);
  const keepHistory = useCallback((h: MarkHistory) => {
    markHistory.current = h;
    setUndoable(h);
  }, []);
  const recorders = useMemo(() => {
    const of =
      (store: MarkStore): Recorder =>
      (before, after, said, opens) =>
        keepHistory(recordStep(markHistory.current, { store, before, after, said, ...(opens ? { folds: true } : {}) }));
    return { bookmarks: of("bookmarks"), notes: of("notes"), jumps: of("jumps") };
  }, [keepHistory]);
  const {
    bookmarks,
    removed: bookmarksRemoved,
    loaded: bookmarksLoaded,
    commit: commitBookmarks,
    loadFile: loadBookmarksFile,
    restore: restoreBookmarks,
    saved: bookmarksSaved,
  } = useBookmarks(announce, t.bmNotSaved, recorders.bookmarks);
  // The red seam: where the reader left off, following the last page they stayed on.
  // Read before the router writes the address back: an open with no address
  // lands on the app's own first page, which the seam does not take as a choice.
  // A link followed afterwards is one, even to that same page.
  const [openedBare, setOpenedBare] = useState(() => !/^#\/./.test(location.hash));
  useEffect(() => {
    if (!openedBare) return;
    const chose = () => setOpenedBare(false);
    addEventListener("hashchange", chose);
    return () => removeEventListener("hashchange", chose);
  }, [openedBare]);
  const seamPage = useSeam(page, { waitForTurn: openedBare });
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const drawerBookmark = bookmarks.find((b) => b.id === drawerId) ?? null;

  /** Where a bookmark dropped on `p` points: the selected ayah if it is on that page, else the page's first. */
  const bookmarkTarget = useCallback(
    (p: number): { key: string; page: number } | null => {
      if (!resolver) return null;
      if (selectedKey && resolver.resolve(selectedKey)?.page === p) return { key: selectedKey, page: p };
      const first = resolver.keysOnPage(p)[0];
      return first ? { key: first, page: p } : null;
    },
    [resolver, selectedKey],
  );

  // Where "move it" would put the open ribbon: the selected ayah when there is
  // one it is not already on, else the page on the stage when it sits elsewhere.
  // Null when neither would change anything, and the drawer then offers no move.
  const selectedAt = selectedKey && resolver ? resolver.resolve(selectedKey)?.page : undefined;
  const moveTarget =
    drawerBookmark && selectedKey && selectedAt !== undefined && selectedKey !== drawerBookmark.key
      ? { key: selectedKey, page: selectedAt }
      : drawerBookmark && drawerBookmark.page !== page
        ? bookmarkTarget(page)
        : null;

  const dropOn = useCallback(
    (p: number, key?: string) => {
      const at = key ? { key, page: p } : bookmarkTarget(p);
      if (!at) return;
      const name = t.ayahLabel(at.key) ?? t.pageN(p);
      const next = dropBookmark(bookmarks, { ...at, name }, Date.now());
      const made = next[next.length - 1]!;
      commitBookmarks(next, t.bmDropped(made.name));
      setFreshId(made.id);
      setDrawerId(made.id);
    },
    [bookmarkTarget, bookmarks, commitBookmarks, t],
  );

  // The page toolbar's tool (docs/design/page-toolbar-plan.md, step 1). The ref
  // is for the tap handlers below: a bookmark tap puts the tool down at once,
  // and the click that follows the same tap must already see it down.
  const [tool, setToolState] = useState<PageTool>("select");
  const toolRef = useRef<PageTool>("select");
  // A tool locked on (a double-click, or a long press on a phone) is not put
  // down after one use, so a run of notes costs one tap each. Picking any tool,
  // Escape, or a click on the locked one puts it down.
  const [locked, setLocked] = useState(false);
  const lockedRef = useRef(false);
  // Note, Harakat and Word as three buttons or one (docs/design/notes-style-
  // toolbar.md, ②; the one button built as a setting on 2026-10-12, three
  // kept as the default). The one button stands for the one last used.
  const [markTools, setMarkTools] = useState<MarkTools>(() => savedMarkTools());
  const chooseMarkTools = useCallback((shape: MarkTools) => {
    rememberMarkTools(shape);
    setMarkTools(shape);
  }, []);
  // Which tools stand on the bar, and in what order (tool-choice.ts): the
  // reader's own since the owner asked for it on 2026-12-28.
  // The tool put down a moment ago (see chosenTools).
  const [putDown, setPutDown] = useState<PageTool | null>(null);
  const [toolChoice, setToolChoice] = useState<ToolChoice>(() => savedToolChoice());
  const chooseToolChoice = useCallback((choice: ToolChoice) => {
    rememberToolChoice(choice);
    setToolChoice(choice);
  }, []);
  // What a tap with the Mistake pen does (docs/PLAN.md, item 103): ask what
  // went wrong first (the default), or mark the word at once as first built.
  const [mistakeTap, setMistakeTap] = useState<MistakeTap>(() => savedMistakeTap());
  const chooseMistakeTap = useCallback((choice: MistakeTap) => {
    rememberMistakeTap(choice);
    setMistakeTap(choice);
  }, []);
  // How the question asks the kind of mistake: the kinds first, as tabs, or all at once (mistake-ask).
  const [mistakeAsk, setMistakeAsk] = useState<MistakeAsk>(() => savedMistakeAsk());
  // How the record's month draws a day; the month reads it itself when it opens.
  const [calendarLook, setCalendarLook] = useState<CalendarLook>(() => savedCalendarLook());
  const chooseCalendarLook = useCallback((choice: CalendarLook) => {
    rememberCalendarLook(choice);
    setCalendarLook(choice);
  }, []);
  // How the share menu looks; the menu reads it itself each time it opens.
  const [shareLook, setShareLook] = useState<ShareLook>(() => savedShareLook());
  const chooseShareLook = useCallback((choice: ShareLook) => {
    rememberShareLook(choice);
    setShareLook(choice);
  }, []);
  const chooseMistakeAsk = useCallback((choice: MistakeAsk) => {
    rememberMistakeAsk(choice);
    setMistakeAsk(choice);
  }, []);
  const [lastAim, setLastAim] = useState<MarkAim>("note");
  // The last tool other than plain selecting, for the pencil's double-tap swap.
  const lastToolRef = useRef<PageTool | null>(null);
  const markAim = markTools === "one" ? (isMarkAim(tool) ? tool : lastAim) : undefined;
  // Where the eraser sits on a computer (eraser-place.ts): last of the tools,
  // the default since the owner's page comment of 2026-11-07, or beside Undo.
  const [eraserPlace, setEraserPlace] = useState<EraserPlace>(() => savedEraserPlace());
  const chooseEraserPlace = useCallback((choice: EraserPlace) => {
    rememberEraserPlace(choice);
    setEraserPlace(choice);
  }, []);
  const eraserInTools = desktop && eraserPlace === "tools";
  const marksTools = toolsFor(TOOLS, markTools, markAim ?? "note");
  const allTools = useMemo(
    () => (eraserInTools ? [...marksTools, { tool: "erase" as const, letter: "E" }] : marksTools),
    [eraserInTools, marksTools],
  );
  const barTools = useMemo(() => chosenTools(allTools, toolChoice, markTools, tool, putDown), [allTools, toolChoice, markTools, tool, putDown]);
  useEffect(() => {
    if (putDown === null) return;
    const over = window.setTimeout(() => setPutDown(null), DOUBLE_CLICK_MS);
    return () => window.clearTimeout(over);
  }, [putDown]);
  const chooseTool = useCallback(
    (next: PageTool, lock = false) => {
      const keep = lock && next !== "select";
      if (toolRef.current === next && lockedRef.current === keep) return;
      const pen = USE_PENS.find((p) => p === next);
      if (pen && toolRef.current !== next) void countUse(`pen-${pen}`);
      if (toolRef.current !== next) setPutDown(toolRef.current);
      toolRef.current = next;
      lockedRef.current = keep;
      if (next !== "select") lastToolRef.current = next;
      if (isMarkAim(next)) setLastAim(next);
      setToolState(next);
      setLocked(keep);
      announce(keep ? t.toolLocked(toolName(t, next)) : t.toolOn(toolName(t, next)));
    },
    [announce, t],
  );
  /** After a tool used once: back to Select, unless the reader locked it on. */
  const putDownAfterUse = useCallback(() => {
    if (!lockedRef.current) chooseTool("select");
  }, [chooseTool]);
  // The bookmark tool is used once and put down: nobody drops five bookmarks in
  // a row (the plan's table, "after one use").
  const dropWithTool = useCallback(
    (p: number, key?: string) => {
      putDownAfterUse();
      dropOn(p, key);
    },
    [putDownAfterUse, dropOn],
  );

  const openFromShelf = useCallback(
    (id: string) => {
      const b = bookmarks.find((x) => x.id === id);
      if (!b) return;
      setRevisionOpen(false);
      // Opening one only stamps the time; Undo has nothing to take back.
      commitBookmarks(openBookmark(bookmarks, id, Date.now()), t.bmOpen(b.name, b.page), { unrecorded: true });
      goToPage(b.page, t.bmOpen(b.name, b.page));
    },
    [bookmarks, commitBookmarks, goToPage, t],
  );

  // Notes (docs/design/page-toolbar-plan.md, step 2): the note tool drops a
  // pin at a word and opens a box beside it; the pin stays and reopens the box.
  // Kept on the device beside the bookmarks, and carried in the same saved file
  // (note-persistence = B, note-export-shape = C).
  const {
    notes,
    scoped,
    removed: notesRemoved,
    loaded: notesLoaded,
    commit: commitNotes,
    commitScoped,
    loadFile: loadNotesFile,
    restore: restoreNotes,
    saved: notesSaved,
  } = useNotes(announce, t.bmNotSaved, recorders.notes);
  const [noteOpenId, setNoteOpenId] = useState<string | null>(null);
  const openNote = notes.find((n) => n.id === noteOpenId) ?? null;
  // A pin just made by the note, harakat or word tool: its box offers the
  // notes it could join instead (scoped-notes-note-tool = C). Once it has
  // joined one, `joined` holds the notes as they were, for its Undo.
  const [freshNoteId, setFreshNoteId] = useState<string | null>(null);
  const [joined, setJoined] = useState<{ before: readonly ScopedNote[]; freshId: string; pin: string } | null>(null);
  // Which page of this print a verse is on, so a note scoped to a page is offered only there.
  const pageOfKey = useCallback((key: string) => resolver?.resolve(key)?.page ?? null, [resolver]);
  /** The note a pin belongs to: its first pin carries the note's own id, the rest the id and the verse. */
  const noteOfPin = (pin: string) => scoped.find((s) => s.id === pin || pin.startsWith(`${s.id}~`)) ?? null;
  const scopeName = useCallback(
    (scope: NoteScope): string =>
      scope.type === "ayah"
      ? (t.ayahLabel(scope.key) ?? scope.key)
      : scope.type === "word"
      ? t.noteWordOf(t.ayahLabel(scope.key) ?? scope.key)
      : scope.type === "harakah"
      ? t.noteHarakahOf(t.ayahLabel(scope.key) ?? scope.key)
      : scope.type === "page"
      ? t.pageN(scope.page)
      : scope.type === "juz"
        ? t.juzN(scope.juz)
        : scope.type === "hizb"
          ? t.hizbN(scope.hizb)
          : scope.type === "surah"
            ? t.surahName(scope.surah)
            : t.noteWhole,
    [t],
  );
  // The page map's list of notes, the one worked on last first.
  const shelfItem = useCallback(
    (n: ScopedNote) => ({
      id: n.id,
      title: noteTitle(n) || t.noteUntitled,
      about: `${scopeName(n.scope)}${t.sep}${t.noteVerses(n.verses.length)}`,
    }),
    [t, scopeName],
  );
  const noteShelf = useMemo(
    () => [...scoped].sort((a, b) => b.usedAt - a.usedAt || a.id.localeCompare(b.id)).map(shelfItem),
    [scoped, shelfItem],
  );
  // The dot by a verse's number, for a verse in a note with no pin on it
  // (scoped-notes-verse-mark = A), and the list of its notes a tap on it opens.
  const verseDots = useMemo(() => countVerseDots(scoped), [scoped]);
  // The red mark by a verse the reader's memory jumped away from
  // (confusion-jumps, step 3): how many different verses it went to.
  const {
    confusions,
    removed: jumpsRemoved,
    device,
    loaded: jumpsLoaded,
    ready: jumpsReady,
    commit: commitConfusions,
    loadFile: loadConfusionsFile,
    restore: restoreConfusions,
    saved: jumpsSaved,
  } = useConfusions(announce, t.bmNotSaved, recorders.jumps);
  const confusionMarks = useMemo(() => countConfusionMarks(confusions), [confusions]);
  // And the smaller one at the next pause sign after where each jump left
  // (step 8). The page knows where its pause signs are; the jumps stay here.
  const waslMarksOf = useCallback(
    (waslOf: (key: string, seam: number) => number | null) => waslMarks(confusions, waslOf),
    [confusions],
  );
  // The Jump tool (confusion-jumps, step 4). A drag let go away from any verse
  // asks where it went (`jumpAsking`), and "Another verse…" in that list hands
  // the question to the go-to box (`jumpNaming`). A jump just marked waits in
  // `jumpUndo` for its Undo, which takes back only that change: a time added,
  // a record deleted, a destination said. Both carry the kind the reader
  // asked for: the Mistake pen's "Went into another verse…" marks a slip
  // (the record's word for a mistake of that kind), everything else a jump.
  const [jumpAsking, setJumpAsking] = useState<{
    from: JumpEnd;
    at: { top: number; bottom: number; x: number };
    kind: ConfusionKind;
  } | null>(null);
  const [jumpNaming, setJumpNaming] = useState<{ from: JumpEnd; kind: ConfusionKind } | null>(null);
  // `kept` marks a dismissal, which the page map's Bring back can also take back.
  const [jumpUndo, setJumpUndo] = useState<{
    said: string;
    undo: (set: readonly Confusion[]) => Confusion[];
    kept?: boolean;
  } | null>(null);
  // A "not sure yet" jump being named from its row in the list: the next
  // destination picked fills it in rather than marking a new jump.
  const [jumpRenaming, setJumpRenaming] = useState<string | null>(null);
  // A jump marked before the saved ones have been read in waits for them, so it
  // is counted against them: the message says the right number of times, and a
  // mistake is not turned back into a plain jump when the saved record lands.
  const waitingJumps = useRef<[JumpEnd, string | null, ConfusionKind][]>([]);
  const saveJump = useCallback(
    (from: JumpEnd, to: string | null, kind: ConfusionKind = "jump") => {
      setJumpAsking(null);
      setJumpNaming(null);
      if (!jumpsReady) {
        waitingJumps.current.push([from, to, kind]);
        return;
      }
      setJumpRenaming(null);
      const now = Date.now();
      const unsure = jumpRenaming ? confusions.find((c) => c.id === jumpRenaming) : undefined;
      if (unsure && to) {
        // The records it touches, as they were, to put back on Undo.
        const before = confusions.filter((c) => c.from.key === unsure.from.key);
        const next = setDestination(confusions, unsure.id, { key: to }, now);
        const mine = next.find((c) => c.from.key === unsure.from.key && c.to?.key === to);
        const said = t.jumpMarked(unsure.from.key, to, mine?.times.length ?? 1);
        commitConfusions(next, said);
        setJumpUndo({ said, undo: (s) => [...s.filter((c) => !before.some((b) => b.id === c.id)), ...before] });
        return;
      }
      const next = markConfusion(confusions, from, to ? { key: to } : null, now, device?.id ?? "", kind);
      const mine = to
        ? next.find((c) => c.from.key === from.key && c.to?.key === to)
        : next.find((c) => !confusions.some((x) => x.id === c.id));
      if (!mine) return;
      const slip = kindOf(mine) === "slip";
      const said = to
        ? (slip ? t.slipMarked : t.jumpMarked)(from.key, to, mine.times.length)
        : (slip ? t.slipMarkedUnsure : t.jumpMarkedUnsure)(from.key);
      commitConfusions(next, said);
      setJumpUndo({ said, undo: (s) => removeLastTime(s, mine.id, Date.now()) });
    },
    [confusions, device, commitConfusions, t, jumpRenaming, jumpsReady],
  );
  // One waiting jump per pass: each save changes the list the next counts on.
  useEffect(() => {
    const first = jumpsReady ? waitingJumps.current.shift() : undefined;
    if (first) saveJump(...first);
  }, [jumpsReady, saveJump]);
  const undoJump = () => {
    if (!jumpUndo) return;
    commitConfusions(jumpUndo.undo(confusions), "");
    setJumpUndo(null);
  };
  const endJumpUndo = useCallback(() => setJumpUndo(null), []);
  // The page map lists a dismissed jump with its own Bring back, so once it
  // opens the Undo bar for that dismissal steps aside instead of sitting over
  // the very list it points to.
  useEffect(() => {
    if (revisionOpen) setJumpUndo((u) => (u?.kept ? null : u));
  }, [revisionOpen]);
  const onJump = useCallback(
    (jump: { from: JumpEnd; to: string | null; at: { top: number; bottom: number; x: number } }) => {
      if (jump.to) saveJump(jump.from, jump.to);
      else setJumpAsking({ from: jump.from, at: jump.at, kind: "jump" });
    },
    [saveJump],
  );
  const closeJumpAsking = useCallback(() => {
    setJumpAsking(null);
    setJumpRenaming(null);
  }, []);
  // A jump said from a verse's menu rather than drawn: the list opens by the
  // verse (or by the menu that was round it). From the Mistake pen it keeps
  // the word the reader tapped, as a drawn arrow keeps its seam word.
  const askJumpFrom = useCallback((key: string, around?: DOMRect, kind: ConfusionKind = "jump", word?: number) => {
    const p = parseAyahKey(key);
    const box =
      around ??
      (p
        ? Array.from(document.querySelectorAll<SVGGraphicsElement>(`[id="verse-${toAbsoluteAyah(p.surah, p.ayah)}"]`))
            .map((el) => el.getBoundingClientRect())
            .find((r) => r.width > 0 && r.height > 0)
        : undefined);
    const at = box
      ? { top: box.top, bottom: box.bottom, x: box.left + box.width / 2 }
      : { top: window.innerHeight / 3, bottom: window.innerHeight / 3, x: window.innerWidth / 2 };
    setJumpAsking({ from: word === undefined ? { key } : { key, word }, at, kind });
  }, []);
  // The list a tap on a jump mark opens (confusion-jumps, step 6).
  const [jumpsAt, setJumpsAt] = useState<{ key: string; anchor: { top: number; bottom: number; x: number } } | null>(null);
  const openJumps = useCallback(
    (key: string, anchor: { top: number; bottom: number; x: number }) => setJumpsAt({ key, anchor }),
    [],
  );
  const closeJumps = useCallback(() => setJumpsAt(null), []);
  // The saved arrows on the page (step 10): they stay, faint, or show only
  // while you ask for them, as this device chose in settings.
  const [arrowShowing, setArrowShowing] = useState<ArrowShowing>(() => savedArrowShowing());
  const chooseArrowShowing = useCallback((choice: ArrowShowing) => {
    rememberArrowShowing(choice);
    setArrowShowing(choice);
  }, []);
  const allArrows = useMemo(() => jumpArrows(confusions), [confusions]);
  const shownArrows = useMemo(
    () => arrowsShown(allArrows, arrowShowing, { toolOn: tool === "jump", open: jumpsAt?.key ?? null }),
    [allArrows, arrowShowing, tool, jumpsAt],
  );
  // A dismissed jump leaves no mark, so it is listed apart, folded, with a
  // way to bring it back.
  const [jumpShelf, jumpsDismissed] = useMemo(() => {
    const item = (c: Confusion) => ({
      id: c.id,
      from: c.from.key,
      to: c.to?.key ?? null,
      times: c.times.length,
      lastAt: c.times[c.times.length - 1]!.at,
      beaten: c.state === "beaten",
      slip: kindOf(c) === "slip",
    });
    return [allConfusions(confusions).map(item), dismissedConfusions(confusions).map(item)];
  }, [confusions]);
  const jumpRows = useMemo(
    () =>
      jumpsAt
        ? confusionsFrom(confusions, jumpsAt.key)
            .filter((c) => c.state !== "dismissed")
            .map((c) => {
              // Compare is offered only where the two verses share a run of
              // words to line up; a swapped order has none.
              const found = c.to ? adjacency?.hopsForKey(jumpsAt.key).find((h) => h.to === c.to!.key) : undefined;
              const edge = found && wordDiff(found, jumpsAt.key) ? found : undefined;
              return {
                id: c.id,
                to: c.to?.key ?? null,
                label: c.to ? (t.ayahLabel(c.to.key) ?? c.to.key) : t.jumpNotSure,
                times: c.times.length,
                lastAt: c.times[c.times.length - 1]!.at,
                beaten: c.state === "beaten",
                slip: kindOf(c) === "slip",
                ...(edge ? { edge } : {}),
              };
            })
        : [],
    [jumpsAt, confusions, adjacency, t],
  );
  const againJump = (id: string) => {
    const c = confusions.find((x) => x.id === id);
    if (!c?.to) return;
    const next = againConfusion(confusions, id, Date.now(), device?.id ?? "");
    const said = (kindOf(c) === "slip" ? t.slipMarked : t.jumpMarked)(c.from.key, c.to.key, c.times.length + 1);
    commitConfusions(next, said);
    setJumpUndo({ said, undo: (s) => removeLastTime(s, id, Date.now()) });
  };
  const beatJump = (id: string, beaten: boolean) =>
    commitConfusions(setConfusionState(confusions, id, beaten ? "beaten" : "sometimes", Date.now()), "");
  const slipJump = (id: string, slip: boolean) =>
    commitConfusions(setConfusionKind(confusions, id, slip ? "slip" : "jump", Date.now()), "");
  const dismissJump = (id: string) => {
    const c = confusions.find((x) => x.id === id);
    if (!c) return;
    const said = c.to ? t.jumpDismissed(c.from.key, c.to.key) : t.jumpDismissedUnsure(c.from.key);
    commitConfusions(setConfusionState(confusions, id, "dismissed", Date.now()), said);
    if (jumpRows.length <= 1) closeJumps();
    setJumpUndo({ said, undo: (s) => setConfusionState(s, id, c.state, Date.now()), kept: true });
  };
  const bringBackJump = (id: string) =>
    commitConfusions(setConfusionState(confusions, id, "sometimes", Date.now()), "");
  const deleteJump = (id: string) => {
    const c = confusions.find((x) => x.id === id);
    if (!c) return;
    const said = c.to ? t.jumpDeleted(c.from.key, c.to.key) : t.jumpDeletedUnsure(c.from.key);
    commitConfusions(removeConfusion(confusions, id), said);
    // The last row gone, the list has nothing left to say.
    if (jumpRows.length <= 1) closeJumps();
    setJumpUndo({ said, undo: (s) => restoreConfusion(s, c) });
  };
  const [verseNotesAt, setVerseNotesAt] = useState<{ key: string; anchor: { top: number; bottom: number; x: number } } | null>(null);
  const openVerseNotes = useCallback(
    (key: string, anchor: { top: number; bottom: number; x: number }) => setVerseNotesAt({ key, anchor }),
    [],
  );
  const closeVerseNotes = useCallback(() => setVerseNotesAt(null), []);
  const verseNotes = useMemo(() => {
    if (!verseNotesAt) return [];
    const byId = new Map(noteShelf.map((s) => [s.id, s]));
    return notesOfVerse(scoped, verseNotesAt.key).flatMap((n) => byId.get(n.id) ?? []);
  }, [verseNotesAt, scoped, noteShelf]);
  const noteChoices = useMemo(() => {
    if (!openNote || openNote.id !== freshNoteId || joined) return null;
    const s = suggestNotes(
      scoped.filter((n) => n.id !== freshNoteId),
      openNote.key,
      pageOfKey,
    );
    if (s.offered.length === 0) return null;
    const named = (n: ScopedNote) => ({ id: n.id, title: noteTitle(n) || t.noteUntitled });
    return { offered: s.offered.map(named), more: s.more.map(named) };
  }, [openNote, freshNoteId, joined, scoped, pageOfKey, t]);
  const openFresh = useCallback((id: string) => {
    setJoined(null);
    setFreshNoteId(id);
    setNoteOpenId(id);
  }, []);
  const joinOpenNote = (intoId: string) => {
    const n = openNote;
    if (!n) return;
    const got = joinNote(scoped, n.id, intoId, Date.now(), pageOfKey);
    if (!got) return;
    commitScoped(got.notes, "", { opens: true });
    setJoined({ before: scoped, freshId: n.id, pin: got.pin });
    setNoteOpenId(got.pin);
  };
  // What the open pin's note is about, and the parts it could be about instead
  // (scoped-notes step 7): every part that holds its first verse, narrowest
  // first. Widening always works; narrowing past a verse it holds names that
  // verse and changes nothing, since the app never drops a verse to make a fit.
  // The verse the choices are drawn around: the note's first, or for a note
  // with no verse yet, the page open now when it lies inside, else where its part starts.
  const aboutAnchor = (of: (typeof scoped)[number]): string | null => {
    if (of.verses[0]) return of.verses[0].key;
    const here = resolver?.keysOnPage(page)[0] ?? null;
    if (!here || scopeContains(of.scope, here, pageOfKey)) return here;
    const edition = parseAyahKey(here)?.edition;
    const s = of.scope;
    if (s.type === "ayah" || s.type === "word" || s.type === "harakah") return s.key;
    if (s.type === "page") return resolver?.keysOnPage(s.page)[0] ?? null;
    const [surah, ayah] =
      s.type === "juz" ? JUZ_STARTS[s.juz - 1]! : s.type === "hizb" ? HIZB_STARTS[s.hizb - 1]! : s.type === "surah" ? [s.surah, 1] : [1, 1];
    return edition ? formatAyahKey(edition, surah, ayah) : null;
  };
  const aboutOf = (of: (typeof scoped)[number] | null): NoteAbout | null => {
    const key = of ? aboutAnchor(of) : null;
    const ref = key ? parseAyahKey(key) : null;
    if (!of || !key || !ref) return null;
    const page = pageOfKey(key);
    // The three narrowest need a verse to be part of, and a word or a harakah
    // needs the pin to be on one; without that they stand greyed in the pyramid.
    const s = of.scope;
    const spot = of.verses[0]?.spot;
    const verse = of.verses[0]?.key ?? (s.type === "ayah" || s.type === "word" || s.type === "harakah" ? s.key : null);
    const word = s.type === "word" || s.type === "harakah" ? s.word : (spot?.word ?? null);
    const mark = s.type === "harakah" ? s.mark : spot?.onHarakah && typeof spot.mark === "number" ? spot.mark : null;
    const tiers: [NoteScope | null, string, string][] = [
      [verse && word !== null && mark !== null ? { type: "harakah", key: verse, word, mark } : null, "H", t.noteTierHarakah],
      [verse && word !== null ? { type: "word", key: verse, word } : null, "W", t.noteTierWord],
      [verse ? { type: "ayah", key: verse } : null, "A", t.noteTierAyah],
      [page !== null ? { type: "page", edition: ref.edition, page } : null, "P", ""],
      [{ type: "hizb", hizb: hizbOf(ref.surah, ref.ayah) }, "Z", ""],
      [{ type: "juz", juz: juzOf(ref.surah, ref.ayah) }, "J", ""],
      [{ type: "surah", surah: ref.surah }, "S", ""],
      [{ type: "whole" }, "Q", t.noteTierWhole],
    ];
    // The same part has one id however its fields were ordered when it was saved.
    const idOf = (x: NoteScope) => JSON.stringify(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)));
    const parts = tiers.flatMap(([x]) => (x ? [x] : []));
    const narrow = s.type === "ayah" || s.type === "word" || s.type === "harakah";
    return {
      name: scopeName(s),
      ...(narrow ? { short: tiers.find(([x]) => x?.type === s.type)?.[2] ?? scopeName(s) } : {}),
      count: of.verses.length,
      current: idOf(s),
      options: tiers.flatMap(([x, letter, short], i) =>
        x
          ? [{ id: idOf(x), name: scopeName(x), short: short || scopeName(x), letter }]
          : i < 3
            ? [{ id: `none-${letter}`, name: short, short, letter, disabled: true }]
            : [],
      ),
      onPick: (id) => {
        const scope = parts.find((x) => idOf(x) === id);
        if (!scope || id === idOf(of.scope)) return null;
        const got = changeScope(scoped, of.id, scope, Date.now(), pageOfKey);
        if (!got.ok) {
          const [one] = got.outside;
          return t.noteOutside(t.ayahLabel(one!) ?? one!, got.outside.length, scopeName(scope));
        }
        commitScoped(got.notes, t.noteAboutNow(scopeName(scope)));
        return null;
      },
    };
  };
  const openAbout = aboutOf(openNote ? noteOfPin(openNote.id) : null);
  const undoJoin = () => {
    if (!joined) return;
    commitScoped(joined.before, "");
    openFresh(joined.freshId);
  };
  // A deleted note (or a cleared mistake) waits here for a few seconds so
  // "Undo" can put it back; `said` and `restored` are what the bar and the undo say.
  // A verse taken out of a note of several keeps `owner`, the note as it was, so
  // Undo puts the verse back in that note rather than making it a note of its own.
  const [deletedNote, setDeletedNote] = useState<{
    /** The pin taken out; none when the note deleted held no verse. */
    note?: Note;
    said: string;
    restored: string;
    owner?: ScopedNote;
    /** A note with no verse, deleted whole: Undo puts it back as it was. */
    whole?: ScopedNote;
  } | null>(null);

  // The file carries the notes that gather verses and, apart from them, the
  // marked mistakes, which are still the old kind of note, and the jumps. The
  // same text is what the carry to hifth.app sends (moved.ts). It also names
  // the notes taken away, by id and time only, so a device that merges it
  // takes them away too (removals.ts).
  const bookmarkFileText = useCallback(
    () =>
      JSON.stringify(
        toBookmarkFile(
          bookmarks,
          Date.now(),
          notes.filter(isMistake),
          [...scoped],
          confusions,
          copyRemovals([bookmarksRemoved, notesRemoved, jumpsRemoved], [...bookmarks, ...scoped, ...notes, ...confusions]),
        ),
        null,
        2,
      ),
    [bookmarks, notes, scoped, confusions, bookmarksRemoved, notesRemoved, jumpsRemoved],
  );

  const saveBookmarkFile = useCallback(() => {
    const blob = new Blob([bookmarkFileText()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hifth-bookmarks.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [bookmarkFileText]);

  // Returns how many items the file added, or null when it was not a bookmark file.
  const loadBookmarkFile = useCallback(
    (text: string, from: "file" | "carry" = "file"): number | null => {
      const file = parseBookmarkFile(text);
      if (!file) {
        announce(t.bmLoadBad);
        return null;
      }
      // The one list of what was taken away goes to each kind by its id's first letter.
      const gone = file.removed ?? [];
      const noteGone = removalsOf(gone, "note");
      const newNotes =
        file.notes || file.scopedNotes || noteGone.length > 0
          ? loadNotesFile(file.notes ?? [], file.scopedNotes ?? [], noteGone)
          : 0;
      const jumpGone = removalsOf(gone, "jump");
      const newJumps = file.confusions || jumpGone.length > 0 ? loadConfusionsFile(file.confusions ?? [], jumpGone) : 0;
      // Say what the file brought; "nothing new" only when it brought nothing at all.
      // A file loaded is not a step Undo hears, for any of the three kinds.
      return loadBookmarksFile(file.bookmarks, removalsOf(gone, "bookmark"), (newBookmarks) => {
        const parts = [
          ...(newBookmarks > 0 ? [t.bmLoaded(newBookmarks)] : []),
          ...(newNotes > 0 ? [t.noteLoaded(newNotes)] : []),
          ...(newJumps > 0 ? [t.jumpLoaded(newJumps)] : []),
        ];
        const added = newBookmarks + newNotes + newJumps;
        return from === "carry" ? t.carryArrived(added) : parts.length > 0 ? parts.join(t.sep) : t.bmLoaded(0);
      }) + newNotes + newJumps;
    },
    [announce, loadBookmarksFile, loadNotesFile, loadConfusionsFile, t],
  );
  // The account section's "Keep a copy of my marks on hifth.app" (sign-in step
  // 21c): it sends this file, and loads what comes back the way a saved file is
  // loaded, so the reader hears what the copy brought.
  const copyMarks = useMemo(
    () => ({ file: bookmarkFileText, load: (text: string) => void loadBookmarkFile(text) }),
    [bookmarkFileText, loadBookmarkFile],
  );
  // Opened by the old address to carry the reader's marks here (moved.ts).
  // Ready only once all three kinds of mark are read in: the notes and the jumps
  // refuse to save before their own read lands, and a carried file loaded then
  // would stay in memory and never reach disk.
  useCarryIn(
    // The page list too: a place carried before the pages are known would be
    // refused as a page this edition does not have.
    bookmarksLoaded && notesLoaded && jumpsLoaded && pageTurns.pages.length > 0,
    (text) => loadBookmarkFile(text, "carry"),
    (p) => {
      if (!pageTurns.anchors.has(p)) return false;
      goToPage(p);
      return true;
    },
    CARRY_PLACE,
    () => Promise.all([bookmarksSaved(), notesSaved(), jumpsSaved()]),
    (n, looks) => announce(looks === null ? t.carryArrived(n) : `${t.carryArrived(n)}${t.sep}${t.carryRecordArrived(looks)}`),
    takeRecord,
  );

  // Unfolding a corner lifts every bookmark on the page at once, with no
  // question first; the bookmarks it lifted wait here for a few seconds so one
  // tap on "Undo" puts them back (docs/decisions/bookmark-fold.md, 2026-09-25).
  // A ribbon pushed back up by hand (bookmark-hand.ts) waits here the same way,
  // and says its own name when it is put back.
  const [unfolded, setUnfolded] = useState<{ lifted: Bookmark[]; said: string; restored?: string } | null>(null);
  const unfold = useCallback(
    (p: number) => {
      const lifted = bookmarksOnPage(bookmarks, p);
      if (lifted.length === 0) return;
      const gone = new Set(lifted.map((b) => b.id));
      const said = t.bmUnfolded(lifted.length);
      commitBookmarks(
        bookmarks.filter((b) => !gone.has(b.id)),
        said,
      );
      if (drawerId && gone.has(drawerId)) setDrawerId(null);
      setUnfolded({ lifted, said });
    },
    [bookmarks, commitBookmarks, drawerId, t],
  );
  const undoUnfold = () => {
    if (!unfolded) return;
    const held = new Set(bookmarks.map((b) => b.id));
    commitBookmarks([...bookmarks, ...unfolded.lifted.filter((b) => !held.has(b.id))], unfolded.restored ?? t.bmRestored);
    setUnfolded(null);
  };
  const pushUp = (id: string) => {
    const b = bookmarks.find((x) => x.id === id);
    if (!b) return;
    const said = t.bmLifted(b.name);
    commitBookmarks(liftBookmark(bookmarks, id), said);
    if (drawerId === id) setDrawerId(null);
    setUnfolded({ lifted: [b], said, restored: t.bmPutBack(b.name) });
  };
  const endUndo = useCallback(() => setUnfolded(null), []);

  // The note tool's tap: pin a fresh note, put the tool down (it is used once,
  // like the bookmark tool) and open the box to type in.
  const placeNote = useCallback(
    (at: { page: number; key: string; word: number | null; x: number; y: number }) => {
      const next = addNote(notes, at, Date.now());
      commitNotes(next, "", { opens: true });
      putDownAfterUse();
      openFresh(next[next.length - 1]!.id);
    },
    [notes, commitNotes, putDownAfterUse, openFresh],
  );
  // The harakat tool's click: pin a note on the sign the magnifier rings, and
  // open the box. The tool stays up, so the next sign is one more click.
  const pickSignNote = useCallback(
    (at: { page: number; key: string; word: number; mark: number; x: number; y: number }) => {
      const next = addNote(notes, at, Date.now());
      commitNotes(next, "", { opens: true });
      openFresh(next[next.length - 1]!.id);
    },
    [notes, commitNotes, openFresh],
  );
  // The word tool's tap opens the word into its parts; a part picked drops a
  // note on it (a sign, or the whole word).
  // `stacked`: opened by a second tap on the lit verse, on top of its drawer,
  // so it lives only as long as that drawer stays on that verse.
  const [wordOpen, setWordOpen] = useState<{
    page: number;
    key: string;
    word: number;
    rect: WordRect;
    stacked?: boolean;
  } | null>(null);
  const openWord = useCallback(
    (at: { page: number; key: string; word: number; rect: WordRect }) =>
      setWordOpen({ ...at, stacked: openWordsOfRef.current === at.key }),
    [],
  );
  // The crop tool's box, in the page's own units, while its sheet is open.
  const [crop, setCrop] = useState<CropBox | null>(null);
  const pickWordPart = (at: {
    x: number;
    y: number;
    mark?: number | null;
    marks?: readonly number[];
    letter?: number;
  }) => {
    const w = wordOpen;
    setWordOpen(null);
    if (!w) return;
    const next = addNote(notes, { page: w.page, key: w.key, word: w.word, ...at }, Date.now());
    commitNotes(next, "", { opens: true });
    openFresh(next[next.length - 1]!.id);
  };
  /** Put focus back on a pin after its box closes, so the keyboard is not lost. */
  const focusPin = (id: string) =>
    requestAnimationFrame(() =>
      document.querySelector<SVGElement>(`[data-note-id="${CSS.escape(id)}"]`)?.focus(),
    );
  // Closing keeps what was typed; a note closed empty was never written, and
  // goes away without a word.
  const closeNote = (text: string) => {
    const n = openNote;
    setNoteOpenId(null);
    setFreshNoteId(null);
    setJoined(null);
    // The harakat and word tools stay up for the next sign; the note tool is
    // used once, unless it is locked on.
    if (toolRef.current !== "sign" && toolRef.current !== "word") putDownAfterUse();
    if (!n) return;
    if (text.trim() === "") {
      commitNotes(removeNote(notes, n.id), "");
      return;
    }
    const next = editNote(notes, n.id, text, Date.now());
    if (next.some((x, i) => x !== notes[i])) commitNotes(next, t.noteSaved);
    focusPin(n.id);
  };
  // A new note about a juz, surah or page starts empty and with no verse; it is
  // kept only once something is typed in it.
  const closeLabelNotes = useCallback(() => setLabelNotes(null), []);
  const newNoteAbout = useCallback(
    (scope: NoteScope) => {
      const next = addScopedNote(scoped, scope, Date.now());
      commitScoped(next, "", { opens: true });
      setLabelNoteId(next[next.length - 1]!.id);
      setLabelNoteFresh(true);
    },
    [commitScoped, scoped],
  );
  const labelNote = scoped.find((s) => s.id === labelNoteId) ?? null;
  const closeLabelNote = (text: string) => {
    const n = labelNote;
    setLabelNoteId(null);
    setLabelNoteFresh(false);
    if (!n) return;
    if (text.trim() === "" && labelNoteFresh) {
      commitScoped(scoped.filter((s) => s.id !== n.id), "");
      return;
    }
    const next = editScopedNote(scoped, n.id, text, Date.now());
    if (next.some((x, i) => x !== scoped[i])) commitScoped(next, t.noteSaved);
  };
  const deleteLabelNote = () => {
    const n = labelNote;
    setLabelNoteId(null);
    setLabelNoteFresh(false);
    if (!n) return;
    commitScoped(scoped.filter((s) => s.id !== n.id), t.noteDeleted);
    if (!labelNoteFresh) setDeletedNote({ said: t.noteDeleted, restored: t.noteRestored, whole: n });
  };
  // A pin taken off, from its box or by the eraser: the note goes, or only
  // this verse when the note gathers others too.
  const takeOutPin = (n: Note) => {
    const owner = noteOfPin(n.id);
    const gathers = owner !== null && owner.verses.length > 1;
    commitNotes(removeNote(notes, n.id), gathers ? t.noteVerseTakenOut : t.noteDeleted);
    return gathers ? owner : null;
  };
  const deleteNote = () => {
    const n = openNote;
    setNoteOpenId(null);
    setFreshNoteId(null);
    setJoined(null);
    if (!n) return;
    const owner = takeOutPin(n);
    if (owner) setDeletedNote({ note: n, said: t.noteVerseTakenOut, restored: t.noteRestored, owner });
    else setDeletedNote({ note: n, said: t.noteDeleted, restored: t.noteRestored });
  };
  const undoDelete = () => {
    if (!deletedNote) return;
    if (deletedNote.whole) {
      commitScoped([...scoped, deletedNote.whole], deletedNote.restored);
      setDeletedNote(null);
      return;
    }
    const { owner, note } = deletedNote;
    if (!note) return;
    const verse = owner?.verses.find((v) => v.key === note.key);
    if (owner && verse) {
      // Back into the same note; or, if the note has gone since, the note as it was.
      const kept = scoped.some((s) => s.id === owner.id);
      commitScoped(
        kept ? addVerse(scoped, owner.id, verse, Date.now(), pageOfKey) : [...scoped, owner],
        deletedNote.restored,
      );
      setDeletedNote(null);
      return;
    }
    commitNotes(restoreNote(notes, note), deletedNote.restored);
    setDeletedNote(null);
  };
  const endNoteUndo = useCallback(() => setDeletedNote(null), []);

  // One step back, or forward again, over every kept mark. The one-change
  // Undo bars are put away first: theirs would now take back something
  // already taken back.
  const stepMarks = useCallback(
    (back: boolean) => {
      const got = back ? undoStep(markHistory.current) : redoStep(markHistory.current);
      if (!got) {
        announce(back ? t.markNothingToUndo : t.markNothingToRedo);
        return;
      }
      keepHistory(got.history);
      setUnfolded(null);
      setDeletedNote(null);
      setJumpUndo(null);
      setJoined(null);
      setPickingId(null);
      const { step } = got;
      const said = back ? t.markUndone(step.said) : t.markRedone(step.said);
      const put = step.store === "bookmarks" ? restoreBookmarks : step.store === "notes" ? restoreNotes : restoreConfusions;
      // Only what this step changed: a mark a file or another device's copy
      // brought in since is kept, not taken away for every device (㉒).
      put(back ? step.before : step.after, said, back ? step.after : step.before);
    },
    [announce, keepHistory, restoreBookmarks, restoreNotes, restoreConfusions, t],
  );
  const markUndo = useMemo(
    () => ({
      canUndo: undoable.past.length > 0,
      canRedo: undoable.future.length > 0,
      onUndo: () => stepMarks(true),
      onRedo: () => stepMarks(false),
      erasing: tool === "erase",
      onErase: () => chooseTool(toolRef.current === "erase" ? "select" : "erase"),
      eraserInTools,
    }),
    [undoable, stepMarks, tool, chooseTool, eraserInTools],
  );
  // The eraser (notes-style-toolbar ③): one mark off per tap, no question
  // asked, since Undo puts it back. A mistake comes off through `markWord`.
  const erase = (what: Erased) => {
    if ("pin" in what) {
      const n = notes.find((x) => x.id === what.pin);
      if (n) takeOutPin(n);
      return;
    }
    const next = eraseJumps(confusions, what.jumps, what.word);
    if (next.length !== confusions.length) commitConfusions(next, t.jumpsErased(what.jumps));
  };
  const liftRibbon = (id: string) => {
    const b = bookmarks.find((x) => x.id === id);
    if (b) commitBookmarks(liftBookmark(bookmarks, id), t.bmLifted(b.name));
  };
  // Ctrl+Z (⌘Z on a Mac) and Shift with it, or Ctrl+Y. Not while a box is
  // being typed in, where the keys belong to the text, and not under a sheet.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || !(e.ctrlKey || e.metaKey)) return;
      const z = e.code === "KeyZ";
      const y = e.code === "KeyY" && e.ctrlKey && !e.shiftKey;
      if (!z && !y) return;
      if (typingIn(document.activeElement) || document.querySelector('[role="dialog"]') !== null) return;
      e.preventDefault();
      stepMarks(z && !e.shiftKey);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepMarks]);

  // The mistake tool (docs/design/page-toolbar-plan.md, step 3, reshaped by
  // the owner on 2026-10-13 as docs/PLAN.md item 103): a tap on a word asks
  // what went wrong, the harakat (pick the sign), the whole word, or another
  // verse it went into, and nothing is marked until the reader says. The tool
  // stays up for the next one; a tap on a word already marked opens the same
  // question to change or clear it. Set to "mark at once", the first tap marks
  // the whole word, as first built. A mistake is a note of kind "correction",
  // so it is kept and saved with the notes (notes-export = C).
  const [pickingId, setPickingId] = useState<string | null>(null);
  const picking = notes.find((n) => n.id === pickingId) ?? null;
  // The word asked about, before anything is marked on it.
  const [askingMistake, setAskingMistake] = useState<{
    page: number;
    key: string;
    word: number;
    x: number;
    y: number;
    rect: WordRect | null;
  } | null>(null);
  const markWord = useCallback(
    (at: { page: number; key: string; word: number; x: number; y: number; rect: WordRect | null }) => {
      const held = mistakeOn(notes, at.page, at.key, at.word);
      // The eraser takes a mistake off with no question; a word with none is left.
      if (toolRef.current === "erase") {
        if (held) commitNotes(removeNote(notes, held.id), t.mistakeCleared);
        return;
      }
      if (held) {
        setPickingId(held.id);
        return;
      }
      if (mistakeTap === "ask") {
        setAskingMistake(at);
        return;
      }
      const { rect: _rect, ...where } = at;
      commitNotes(markMistake(notes, where, Date.now()), t.mistakeMarked(t.ayahLabel(at.key) ?? at.key));
      // Into the revision record too, so the calendar can show where the reader
      // went wrong. Only when it is first marked: picking the sign or clearing
      // the mark later is the same mistake, not another one.
      void recordLook({ key: at.key, page: at.page, slip: true });
    },
    [notes, commitNotes, t, mistakeTap],
  );
  /** What is said once an answer is picked: which sign, which letter, which rule. */
  const saidForMistake = (a: MistakeAnswer, name: string | null) =>
    a.what === "sign"
      ? name
        ? t.mistakeSignPicked(name)
        : t.mistakeWordPicked
      : a.what === "letter"
        ? a.letter !== undefined
          ? t.mistakeLetterPicked(a.letter + 1)
          : t.mistakeAnyLetterPicked
        : a.what === "rule"
          ? t.mistakeRulePicked(name ?? a.rule)
          : t.mistakeWordPicked;
  // The question answered for a word not marked yet: one change, one Undo.
  const answerFreshMistake = (answer: MistakeAnswer, name: string | null) => {
    const a = askingMistake;
    setAskingMistake(null);
    if (!a) return;
    const { rect: _rect, ...where } = a;
    const now = Date.now();
    let next = markMistake(notes, where, now);
    const made = mistakeOn(next, a.page, a.key, a.word);
    if (made) next = setMistakeAnswer(next, made.id, answer, now);
    commitNotes(
      next,
      answer.what === "word" ? t.mistakeMarked(t.ayahLabel(a.key) ?? a.key) : saidForMistake(answer, name),
    );
    void recordLook({ key: a.key, page: a.page, slip: true, ...(answer.what !== "word" ? { what: answer.what } : {}) });
  };
  // "Went into another verse…": no red on the word, which was read right;
  // the mistake is the turn, said the way a jump is, look-alikes first.
  const mistakeIntoAnother = (key: string, page: number, word: number, first: boolean) => {
    if (first) void recordLook({ key, page, slip: true, what: "verse" });
    askJumpFrom(key, heldVerseBox(key), "slip", word);
  };
  const answerAnother = () => {
    const a = askingMistake;
    setAskingMistake(null);
    if (a) mistakeIntoAnother(a.key, a.page, a.word, true);
  };
  // A word marked wrong that was really a turn into another verse: the red
  // comes off, and the turn is asked for instead.
  const turnMistakeIntoAnother = () => {
    const n = picking;
    setPickingId(null);
    if (!n || n.word === null) return;
    commitNotes(removeNote(notes, n.id), t.mistakeCleared);
    mistakeIntoAnother(n.key, n.page, n.word, false);
  };
  // The question answered again for a word already marked: what went wrong is changed.
  const answerMarkedMistake = (answer: MistakeAnswer, name: string | null) => {
    const n = picking;
    setPickingId(null);
    if (!n) return;
    commitNotes(setMistakeAnswer(notes, n.id, answer, Date.now()), saidForMistake(answer, name));
  };
  /** What a mark already says, in the question's own terms, so it opens at that kind. */
  const answeredOf = (n: Note): MistakeAnswer => {
    const kind = mistakeKindOf(n);
    if (kind === "sign" && n.mark !== null && n.mark !== undefined) return { what: "sign", mark: n.mark };
    if (kind === "letter") return { what: "letter", letter: n.letter };
    if (kind === "rule" && n.rule) return { what: "rule", rule: n.rule };
    return { what: "word" };
  };
  const clearMistake = () => {
    const n = picking;
    setPickingId(null);
    if (!n) return;
    commitNotes(removeNote(notes, n.id), t.mistakeCleared);
    setDeletedNote({ note: n, said: t.mistakeCleared, restored: t.mistakeRestored });
  };
  const noteLabel = useCallback((n: Note) => t.notePin(t.ayahLabel(n.key) ?? n.key), [t]);

  // The pens that point at one word or one sign: the bookmark corner and the strip that
  // turns the page step aside for them, since the first word of every line sits under them.
  const pointsAtWords = tool === "sign" || tool === "word" || tool === "mistake";
  const ribbonsFor = (p: number) => (
    <BookmarkRibbons
      bookmarks={bookmarksOnPage(bookmarks, p)}
      onDrop={() => dropOn(p)}
      onUnfold={() => unfold(p)}
      onOpen={tool === "erase" ? liftRibbon : setDrawerId}
      onLift={pushUp}
      // Upright, one page and no edge strip: a corner carried across turns the
      // page by the swipe's own rule, as the edge would on an open book.
      onCarriedAcross={(dx, velocityX) => {
        const stage = stageRef.current;
        if (!stage || dx === 0) return;
        stage.beginEdgeTurn(dx > 0 ? 1 : -1);
        stage.releaseEdgeTurn(dx, velocityX, false);
      }}
      freshId={freshId}
      seam={seamPage === p}
      aside={pointsAtWords}
    />
  );

  // Where one page's worth of movement lands, or null if it lands nowhere.
  //
  // "The next page" means the next page we actually *have*: this walks
  // `pageTurns.pages` — the **inventory**, not the print. With 7, 9 and 19
  // vendored that meant 7 → 9, stepping clean over page 8, and every turn in the
  // shipped build crossed a gap. Loop 4b vendored all 604, so the inventory and
  // the print now agree and the walk is `page ± 1` everywhere. It stays a walk
  // because the inventory is the thing that is true — the next edition arrives
  // partial the way this one did, and `page ± 1` would then be a guess.
  //
  // It is its own function, rather than a step inside `stepPage`, because the
  // dragged turn has to ask the question without answering it — a fold under a
  // finger is drawn for the pair it *would* land on, and that is this walk and
  // no other. Two implementations of "the next page we have" would be two
  // answers the moment 4b changes the inventory, and the one the reader would
  // notice is a fold that draws a crease and then lands on a hole.
  const pageAfter = useCallback(
    (step: 1 | -1): number | null => {
      const { pages } = pageTurns;
      if (pages.length === 0) return null;
      // From the destination, so a held arrow walks the book rather than
      // bouncing off the page that has not finished turning yet.
      const here = pendingPageRef.current;
      // With two pages open a turn moves a whole opening: one page from 5 is 6,
      // already open beside it, so the turn would play and change nothing.
      if (bookOpenRef.current) return openingAfter(here, step, pages);
      const at = pages.indexOf(here);
      const i = at === -1 ? 0 : Math.min(pages.length - 1, Math.max(0, at + step));
      const next = pages[i]!;
      return next === here ? null : next;
    },
    [pageTurns],
  );

  // Move one page — and say where it landed if that is not the page next door
  // (`page-turning.md` §7 ④). The sibling `handleScrubTo` below already got this
  // right, and this is the same string for the same reason: a landing the reader
  // did not ask for has to be named out loud.
  const stepPage = useCallback(
    (step: 1 | -1) => {
      if (pageTurns.pages.length === 0) return;
      const here = pendingPageRef.current;
      const next = pageAfter(step);
      if (peelLandingRef.current) peelLandingRef.current = false;
      else if (bookOpenRef.current && next !== null && playTurnRef.current?.(step)) return;
      if (next === null) {
        // Naming the page matters most here, where nothing moved: without it
        // the reader has a gesture that did nothing and no idea where they are.
        announce(step > 0 ? t.lastPage(here) : t.firstPage(here));
        return;
      }
      const nextDoor = bookOpenRef.current ? (here % 2 === 0 ? here - 1 : here) + 2 * step : here + step;
      goToPage(next, next === nextDoor ? undefined : t.nearestPageN(next), true);
    },
    [pageAfter, pageTurns, announce, t, goToPage],
  );

  // A run of verses that reaches a verse on a page not showing takes the page
  // there: a turn when it is the next page (or opening), a jump otherwise — the
  // whole surah played from its corner starts on the surah's first page. The
  // room hears the verse and sees it. A page the reader turned to by hand while
  // it plays stays turned, unless they chose to be brought back, until the
  // recitation reaches the page they are showing (docs/PLAN.md, item 59).
  const runKey = audio.runKey;
  const runNo = audio.runNo;
  const runFollow = useRunFollow();
  // The opening the run last had on screen; a new run starts with none.
  const runShownRef = useRef<{ run: number; opening: number } | null>(null);
  // The run that last took the page along, if any.
  const followedRunRef = useRef<number | null>(null);
  useEffect(() => {
    if (!runKey || runNo === null) {
      runShownRef.current = null;
      return;
    }
    if (!resolver) return;
    const at = resolver.resolve(runKey)?.page;
    if (at === undefined) return;
    const here = pendingPageRef.current;
    const book = bookOpenRef.current;
    const openingOf = (p: number) => (book && p % 2 === 0 ? p - 1 : p);
    const shown = openingOf(here);
    const there = openingOf(at);
    if (there === shown) {
      runShownRef.current = { run: runNo, opening: shown };
      return;
    }
    const last = runShownRef.current;
    const turnedAway = last !== null && last.run === runNo && last.opening !== shown;
    if (turnedAway && runFollow === "stay") return;
    const to = book && pageTurns.anchors.has(there) ? there : at;
    const nextDoor = Math.abs(there - shown) === (book ? 2 : 1);
    goToPage(to, undefined, nextDoor, true);
    runShownRef.current = { run: runNo, opening: there };
    followedRunRef.current = runNo;
  }, [runKey, runNo, resolver, pageTurns, goToPage, runFollow]);

  // A note kept up while the recitation took the page along (item 78) is the
  // one way a verse stays chosen off the page shown. Once that note is closed,
  // nothing holds the verse there, so it is let go as a turn by hand lets it
  // go: the app then says the reader is on the page the room is watching, and
  // the recitation plays on (native-shell.md, item 34).
  const noteWasUpRef = useRef(false);
  useEffect(() => {
    const was = noteWasUpRef.current;
    noteWasUpRef.current = commentaryOpen;
    if (!was || commentaryOpen) return;
    const chosen = selectedKeyRef.current;
    const at = chosen === null ? undefined : resolver?.resolve(chosen)?.page;
    if (at === undefined) return;
    const book = bookOpenRef.current;
    const openingOf = (p: number) => (book && p % 2 === 0 ? p - 1 : p);
    if (openingOf(at) === openingOf(pendingPageRef.current)) return;
    if (runKeyRef.current !== null) keepRunRef.current = true;
    setSelectedKey(null);
    setSelectedRange(null);
    setTrail([]);
  }, [commentaryOpen, resolver]);

  // A run that took the page along left nothing lit behind it, so when it ends
  // by itself the verse it ended on is lit, with its tools, rather than the
  // page going dark under the room (docs/PLAN.md, item 60). Only while that
  // verse is still on the page shown: a reader who turned elsewhere, or lit a
  // verse of their own, keeps what they chose. A run that never left its page
  // gives back the selection it started from, as before (item 57). On the
  // pitch build the verse's note stays shut, as for a verse picked by its
  // number: the room was listening, not asking for the note, and the tools
  // keep Play in reach (item 61).
  useEffect(() => {
    runEndRef.current = (key, run) => {
      if (followedRunRef.current !== run || selectedKeyRef.current !== null) return;
      const at = resolver?.resolve(key)?.page;
      if (at === undefined) return;
      const book = bookOpenRef.current;
      const openingOf = (p: number) => (book && p % 2 === 0 ? p - 1 : p);
      if (openingOf(at) !== openingOf(pendingPageRef.current)) return;
      setOpenDirection(null);
      setSelectedRange(null);
      setDrawerAway(false);
      pickedFromNumberRef.current = key;
      setSelectedKey(key);
    };
  }, [resolver]);

  /*
   * Where each juz opens in this build — thirty entries, computed once.
   *
   * Once, because the caller is a wheel. `juzPageIndex` walks every polygon on
   * every page, and a reader flicking `Shift`+wheel through the book would pay
   * that scan per flick; memoised on the manifest it is paid at load and every
   * jump after it is an array index.
   */
  const juzStarts = useMemo(() => juzPageIndex(manifest?.pages ?? []), [manifest]);
  /** The same for the sixty hizbs, so the magnifier can mark where each begins. */
  const hizbStarts = useMemo(() => hizbPageIndex(manifest?.pages ?? []), [manifest]);

  // Where a page sits in the book, for the page bar's scrub readout: its surah
  // (above), the juz already *running* onto it, and the juz that *begins* on it
  // if one does. The bar names a boundary page for both — "juz 3 → 4" — which is
  // the decided answer (docs/decisions/page-bar.md §"which juz is a boundary
  // page"), so it is handed both numbers and lets the shared boundary rule
  // (`labelBoth`) decide when to show one and when to show two. On the 600 pages
  // no seam cuts, `beginsHere` is `null` unless the juz opens at the very top, in
  // which case it equals `running` and the rule collapses to one number anyway.
  // A juz no page vendored never appears: `runningByPage` skips a page with no
  // ayahs, and `beginsHere` is only set from an opening this build actually holds.
  const pageContext = useCallback(
    (p: number): { surah: number; running: number; beginsHere: number | null } | null => {
      const surah = surahByPage.get(p);
      const running = runningByPage.get(p);
      if (surah === undefined || running === undefined) return null;
      let beginsHere: number | null = null;
      for (let i = 0; i < juzStarts.length; i++) {
        if (juzStarts[i] === p) {
          beginsHere = i + 1;
          break;
        }
      }
      return { surah, running, beginsHere };
    },
    [surahByPage, runningByPage, juzStarts],
  );

  // Open a juz from its marker: a tap on the bar's detent jumps to the page that
  // juz opens on and says so, exactly as the juz jump and the map cell do. A
  // jump, not a turn — `goToPage`'s third argument stays false, so no fold is
  // drawn across a move the reader did not travel page by page. A juz this build
  // did not vendor has no opening and no marker, so this is only ever asked of a
  // juz that has one; the guard is the belt to that brace.
  const goToJuz = useCallback(
    (juz: number) => {
      const opens = juzStarts[juz - 1];
      if (opens === null || opens === undefined) return;
      goToPage(opens, t.arrivedJuz(juz, opens));
    },
    [juzStarts, t, goToPage],
  );

  /*
   * Jump a whole juz — `Shift`+wheel over either leaf.
   *
   * The question is asked **in pages, not in juz numbers**: the next opening
   * strictly past where we are, in the direction of travel. That one phrasing
   * disposes of three special cases at once. A leaf can carry the end of one juz
   * and the start of the next — page 22 is both juz 1's last and juz 2's first —
   * and a jump computed as `here + 1` would land on the page it started from and
   * do nothing, silently. A build can be missing a juz entirely (`null`), and
   * this simply passes over it rather than dead-ending. And "back" from the
   * middle of a juz lands on that juz's own opening, which is the rule every
   * media player uses for a track and the one a reader already expects.
   *
   * A jump, not a turn: `goToPage`'s third argument stays false, so no fold is
   * drawn. A band crossing from page 22 to page 42 would assert an adjacency the
   * reader did not travel through (`page-transition.md` §3.1).
   */
  const stepJuz = useCallback(
    (step: 1 | -1) => {
      const at = pendingPageRef.current;
      let want: number | null = null;
      // `juzStarts` is ascending by construction, so the first match walking
      // the right way is the nearest one.
      for (let i = 0; i < juzStarts.length; i++) {
        const juz = step > 0 ? i + 1 : juzStarts.length - i;
        const opens = juzStarts[juz - 1];
        if (opens === null || opens === undefined) continue;
        if (step > 0 ? opens > at : opens < at) {
          want = juz;
          break;
        }
      }
      if (want === null) {
        // Nothing moved, so say where they still are — the same reason
        // `stepPage` names the page when it refuses.
        announce(t.juzEdge(juzOfPage(at, manifest?.pages ?? []) ?? 1));
        return;
      }
      goToPage(juzStarts[want - 1]!, t.arrivedJuz(want, juzStarts[want - 1]!));
    },
    [juzStarts, manifest, announce, t, goToPage],
  );

  // The slider hands back both numbers: where it landed and where the thumb was
  // let go. They differ whenever the reader aimed into the un-vendored gap, and
  // when they do the announcement names the page they actually got.
  const handleScrubTo = useCallback(
    (landed: number, asked: number) => {
      const said = landed === asked ? undefined : t.nearestPageN(landed);
      // Snapping back onto the page already showing moves nothing, so `goToPage`
      // would say nothing — and silence is the wrong answer to a drag across
      // half the mus'haf. Say where they are.
      if (landed === page) {
        if (said) announce(said);
        return;
      }
      goToPage(landed, said);
    },
    [goToPage, page, announce, t],
  );

  // The origin ayah keeps its breadcrumb until the trail is empty.
  const breadcrumbKey = trail.length > 0 ? trail[trail.length - 1]!.key : null;
  // A note kept up while the recitation took the page on: its verse is off the
  // page shown, and the note offers the way back to it (docs/PLAN.md, item 78).
  const noteAwayKey = useMemo(() => {
    if (!commentaryOpen || !selectedKey || !resolver) return null;
    const at = resolver.resolve(selectedKey)?.page;
    if (at === undefined) return null;
    const book = desktop && pageMode === "two";
    const openingOf = (p: number) => (book && p % 2 === 0 ? p - 1 : p);
    return openingOf(at) === openingOf(page) ? null : selectedKey;
  }, [commentaryOpen, selectedKey, resolver, desktop, pageMode, page]);
  const backToNote = useCallback(() => {
    if (!noteAwayKey) return;
    const at = resolver?.resolve(noteAwayKey)?.page;
    if (at === undefined) return;
    setPage(at);
    announce(t.hoppedTo(t.ayahLabel(noteAwayKey) ?? noteAwayKey, at));
    void stage.navigateTo(noteAwayKey, { pulse: true });
  }, [noteAwayKey, resolver, announce, t]);

  // Tapping the same ayah again clears it (toggle); otherwise select it. The
  // announcement is a side effect, so it lives outside the state updater (React
  // may invoke updaters twice in dev to check purity — announcing there would
  // fire the toggle branch spuriously). We read the live value via a ref.
  const handleSelect = useCallback(
    (key: string) => {
      // Under the bookmark tool a tap on an ayah drops the ribbon at that ayah
      // instead of selecting it.
      if (toolRef.current === "bookmark") {
        const at = resolver?.resolve(key)?.page;
        if (at !== undefined) dropWithTool(at, key);
        return;
      }
      // Under the note, harakat, word and mistake tools the stage pins a note,
      // takes a sign, opens the word or marks it instead (`onPlaceNote`,
      // `onPickSign`, `onOpenWord`, `onMarkWord`).
      if (toolRef.current !== "select" && toolRef.current !== "highlight") return;
      setOpenDirection(null);
      setSelectedRange(null); // a tap replaces a highlight — never both at once
      // A lit verse whose drawer is down (after a hop, or its ×) is asking for
      // its tools, not to be put out: raise the drawer and keep the light.
      if (selectedKeyRef.current === key && drawerAwayRef.current) {
        setDrawerAway(false);
        return;
      }
      const toggledOff = selectedKeyRef.current === key;
      setSelectedKey(toggledOff ? null : key);
      announce(toggledOff ? t.selectionCleared : t.selected(t.ayahLabel(key) ?? key));
      // The revision record, and the reason this sits inside the toggle branch:
      // the second tap on the same ayah means "dismiss", and counting it as a
      // second look would double the score of every ayah the reader changed
      // their mind about. Fire and forget — a lost row is not worth a hitch in
      // the gesture, and `recordLook` never rejects.
      const loc = toggledOff ? null : resolver?.resolve(key);
      if (loc) void recordLook({ key, page: loc.page });
    },
    [announce, dropWithTool, resolver, t],
  );

  // A press on a verse's number: select the verse (unless it already is) and
  // open the menu beside the number. Only where a tap on a verse selects it.
  const openVerseMenu = useCallback(
    (key: string, locate: () => VerseSpot | null) => {
      if (toolRef.current !== "select" && toolRef.current !== "highlight") return;
      const spot = locate();
      if (!spot) return;
      pickedFromNumberRef.current = key;
      if (selectedKeyRef.current !== key) handleSelect(key);
      else setCommentaryOpen(false);
      setVerseMenuAt({ key, locate, ...spot });
    },
    [handleSelect],
  );
  const verseMenuItems = useMemo((): VerseMenuItem[] => {
    if (!PITCH || !verseMenuAt || verseMenuAt.key !== selectedKey) return [];
    const key = verseMenuAt.key;
    const items: VerseMenuItem[] = [];
    if (hasCommentary)
      items.push({
        id: "note",
        caption: commentarySource ? `${t.vdCommentary}${t.sep}${commentarySource.source.label}` : t.vdCommentary,
        glyph: "✎",
        onPick: () => {
          setDiscussedFor(null);
          setAnswersFor(null);
          setCommentaryOpen(true);
        },
      });
    for (const chip of railChips)
      items.push({
        id: `looks-${chip.direction}`,
        caption: `${t.railDirection[chip.direction]}${t.sep}${t.num(chip.count)}`,
        // The rail's own sign: "looks like" with a small mark for which way.
        glyph: chip.glyph,
        onPick: () => (toolsInDrawer ? showLooksInDrawer() : setOpenDirection(chip.direction)),
      });
    if (rootCount > 0)
      items.push({
        id: "roots",
        caption: t.vdRoots,
        glyph: "⬡",
        onPick: () => setRootsOpen(true),
      });
    if (RECITATION)
      items.push({
        id: "listen",
        caption: listenCaption(audio.phaseFor(key), t),
        glyph: listenGlyph(audio.phaseFor(key)),
        onPick: () => {
          if (audio.phaseFor(key) === "idle") void countUse("listen");
          audio.toggle(key);
        },
      });
    const surah = parseAyahKey(key)?.surah;
    if (studyQuran && surah && INTRO_SURAHS.has(surah))
      items.push({
        id: "intro",
        caption: t.surahIntro,
        glyph: "ⓘ",
        onPick: () => openIntro(surah),
      });
    return items;
  }, [verseMenuAt, selectedKey, hasCommentary, commentarySource, studyQuran, railChips, rootCount, audio, openIntro, t]);

  // A marquee released over ayahs (Loop 5). The passage replaces the selection —
  // one open hop list at a time — and the stage keeps the amber marks while L3
  // holds the keys the merged hop list is built from.
  const handleSelectRange = useCallback(
    (fromKey: string, toKey: string, keys: readonly string[]) => {
      // In Read mode nothing a hand does on the page opens anything.
      if (keys.length === 0 || toolRef.current === "read") return;
      setOpenDirection(null);
      setSelectedKey(null);
      setSelectedRange(keys);
      const span =
        fromKey === toKey
          ? (t.ayahLabel(fromKey) ?? fromKey)
          : `${t.ayahLabel(fromKey) ?? fromKey}–${t.ayahLabel(toKey) ?? toKey}`;
      announce(t.highlighted(span));
      // One event for the whole passage, not one per ayah: a marquee across
      // twelve ayahs is a single look, and counting it twelve times would let
      // one drag outweigh a page read carefully.
      const loc = resolver?.resolve(fromKey);
      if (loc) void recordLook({ key: fromKey, endKey: toKey, page: loc.page });
    },
    [announce, resolver, t],
  );

  /**
   * A run of words settled inside the selected ayah (word-D) — said out loud as
   * the *outcome*, never as the selection.
   *
   * "You selected «ذكر نعمتي»" would be the app reading scripture back at the
   * reader through a UI string, which is the one thing the word feature is built
   * not to do; "seven similar places" is the answer they dragged for. It changes
   * no state: the band is already on the page and the ayah is still the
   * selection, so this is a question asked and answered, not a navigation.
   *
   * The roots are handed in rather than looked up inside `Adjacency`, which holds
   * no root shards — without them a shared-root edge lands in `unplaced` (nobody
   * asked the roots) instead of silently passing, and the count would overstate
   * what the run actually matched.
   */
  const handleSelectWords = useCallback(
    (wordKey: string, ayahKey: string) => {
      const words = parseWordKey(wordKey);
      setMarkedWords(words ? { key: ayahKey, from: words.from, to: words.to } : null);
      if (!adjacency || toolRef.current === "read") return;
      const hops = adjacency.hopsForWords(
        wordKey,
        roots ? { roots: roots.rootsForWords(wordKey) } : {},
      );
      announce(t.wordHops(hops.about.length, hops.unplaced.length));
    },
    [adjacency, roots, announce, t],
  );

  // Forward hop: push the origin onto the trail, move to the target, pulse.
  // `origin` overrides the breadcrumb source — a merged range hop leaves from the
  // range member that actually produced the edge, not from the whole highlight.
  // Go to a verse, leaving a bead on the trail to come back by. A hop along an
  // edge is this; so is a tap on a verse the pitch note's prose cites.
  const hopTo = useCallback(
    (to: string, origin?: string) => {
      if (!resolver) return;
      const toLoc = resolver.resolve(to);
      if (!toLoc) return; // unvendored — the button is disabled, defensive here
      const fromKey = origin ?? selectedKey;
      const fromLoc = fromKey ? resolver.resolve(fromKey) : null;
      if (fromKey && fromLoc) {
        setTrail((beads) => [...beads, { key: fromKey, page: fromLoc.page }]);
      }
      setOpenDirection(null);
      setSelectedRange(null);
      arrivedByHop.current = to !== selectedKey;
      setSelectedKey(to);
      setPage(toLoc.page);
      announce(t.hoppedTo(t.ayahLabel(to) ?? to, toLoc.page));
      void stage.navigateTo(to, { pulse: true });
    },
    [resolver, selectedKey, announce, t],
  );
  // Following a note: its verses one at a time, in mus'haf order. Going to one
  // is a hop without the bead: the bar is the way back, not the trail.
  const [following, setFollowing] = useState<{ id: string; at: number } | null>(null);
  const showVerse = useCallback(
    (key: string) => {
      const loc = resolver?.resolve(key);
      if (!loc) return;
      setOpenDirection(null);
      setSelectedRange(null);
      arrivedByHop.current = key !== selectedKey;
      setSelectedKey(key);
      setPage(loc.page);
      announce(t.hoppedTo(t.ayahLabel(key) ?? key, loc.page));
      void stage.navigateTo(key, { pulse: true });
    },
    [resolver, selectedKey, announce, t],
  );
  const followNote = useCallback(
    (id: string, at = 0) => {
      const key = scoped.find((n) => n.id === id)?.verses[at]?.key;
      if (!key) return;
      setRevisionOpen(false);
      setFollowing({ id, at });
      showVerse(key);
    },
    [scoped, showVerse],
  );
  // A note with a verse is followed; one with none (made from a label) opens its words.
  const openNoteOf = useCallback(
    (id: string) => {
      if (scoped.find((n) => n.id === id)?.verses.length === 0) {
        setRevisionOpen(false);
        setLabelNoteId(id);
        setLabelNoteFresh(false);
        return;
      }
      followNote(id);
    },
    [followNote, scoped],
  );
  // A row in the page map's list of jumps goes to the verse the jump left from.
  const goToJumpFrom = useCallback(
    (from: string) => {
      setRevisionOpen(false);
      showVerse(from);
    },
    [showVerse],
  );
  const stopFollowing = useCallback(() => setFollowing(null), []);
  const followed = following ? scoped.find((n) => n.id === following.id) : undefined;

  // A passage lands on the verse inside it that is most alike, unless the
  // reader chose its first verse (lookalike-rows item 17); a verse it cannot
  // open falls back to the first.
  const passageHop = usePassageHop();
  const handleHop = useCallback(
    (edge: Edge, origin?: string) => {
      const to = passageLanding(edge, passageHop);
      hopTo(canHop(to) ? to : edge.to, origin);
    },
    [hopTo, canHop, passageHop],
  );

  // Bead-back: rewind to a trail origin (pops everything after it) — same path.
  const handleBeadBack = useCallback(
    (index: number) => {
      const target = trail[index];
      if (!target) return;
      setTrail((beads) => beads.slice(0, index));
      setOpenDirection(null);
      arrivedByHop.current = target.key !== selectedKey;
      setSelectedKey(target.key);
      setPage(target.page);
      announce(t.backTo(t.ayahLabel(target.key) ?? target.key, target.page));
      void stage.navigateTo(target.key, { pulse: true });
    },
    [trail, selectedKey, announce, t],
  );

  const handleClearCurrent = useCallback(() => {
    setOpenDirection(null);
    setSelectedKey(null);
    setSelectedRange(null);
    announce(t.selectionCleared);
  }, [announce, t]);

  // A root-lens row hops like any other edge — the lens already carries the
  // target's page and direction, so it maps straight onto the §6 Edge shape and
  // reuses one navigation path (trail bead, pulse, announcement).
  const handleRootHop = useCallback(
    (hop: RootHop) =>
      handleHop({
        type: "shared-root",
        to: hop.key,
        page: hop.page,
        dir: { dSurah: hop.dSurah, dPage: hop.dPage, sameJuz: hop.sameJuz },
      }),
    [handleHop],
  );

  // A merged range row hops from the member that produced the edge (its diff's
  // "here"), so the trail bead points at a real ayah, not at the passage.
  const handleRangeHop = useCallback(
    (edge: MergedEdge) => handleHop(edge, edge.from),
    [handleHop],
  );

  /* ---- the field (?field=) ---------------------------------------------- */

  // The desk the mus'haf lies on. It comes from the link and from nowhere else
  // — there is deliberately no control for it (packages/core/src/field.ts says
  // why), so this is state only so that it can be *kept*: the hash is rewritten
  // on every hop, and a field that was not re-serialized would vanish from the
  // address bar the first time the reader touched anything.
  //
  // Seeded from the URL rather than the default, because `main.tsx` has already
  // painted the document from the same reading and React must agree with what
  // is on screen.
  const [field, setField] = useState<FieldId>(() => fieldFromHash(window.location.hash));

  useEffect(() => {
    applyFieldToDocument(field);
  }, [field]);

  // The current view as a spec-§7 AppState — what the URL encodes and Share
  // serializes. `via` is the immediate breadcrumb origin; `trail` is the rest of
  // the chain (all but the top, which is `via`) so a deep link restores both.
  const currentState = useMemo<AppState | null>(() => {
    if (!resolver) return null;
    const edition = resolver.edition;
    // A highlighted range serializes through the §7 range form (`2:47-2:48`);
    // a single ayah through the plain form. Never both — they are exclusive.
    const select = selectedRange
      ? rangeSelect(selectedRange)
      : selectedKey
        ? refOf(selectedKey)
        : null;
    // Only when it is not the default: every link this app hands out would
    // otherwise carry `field=tan`, which says nothing and invites the reader to
    // think the desk is part of the address.
    const desk = field === DEFAULT_FIELD ? {} : { field };
    if (!select) {
      return { edition, select: null, page, ...desk };
    }
    const trailRefs = trail
      .map((b) => keyToRef(b.key))
      .filter((r): r is NonNullable<typeof r> => r !== null);
    const via = trailRefs.length > 0 ? trailRefs[trailRefs.length - 1] : undefined;
    const rest = trailRefs.slice(0, -1);
    return {
      edition,
      select,
      ...desk,
      ...(via ? { via } : {}),
      ...(rest.length > 0 ? { trail: rest } : {}),
    };
  }, [resolver, selectedKey, selectedRange, page, trail, field]);

  /*
   * What a tap and a hold on a verse do (docs/design/verse-tap-and-hold.md),
   * by the reader's setting:
   *
   *   A  a tap hides or shows the bars; a hold opens the fuller drawer.
   *   B  a tap or a hold opens the fuller drawer.
   *   C  a tap opens the drawer as before; a hold opens the small menu.
   *
   * On a computer a click always opens the drawer, so A's tap does not hide the
   * bars there: the bars cover nothing on a wide screen, and F switches full
   * screen instead. A held mouse button still does what a hold does.
   */
  const lightVerse = useCallback(
    (key: string, drawerUp: boolean) => {
      setOpenDirection(null);
      setSelectedRange(null);
      setDrawerAway(!drawerUp);
      if (selectedKeyRef.current !== key) {
        // A new verse raises its drawer; the small menu wants it down.
        arrivedByHop.current = !drawerUp;
        setSelectedKey(key);
        announce(t.selected(t.ayahLabel(key) ?? key));
        const loc = resolver?.resolve(key);
        if (loc) void recordLook({ key, page: loc.page });
      }
    },
    [announce, resolver, t],
  );
  // Recite a run of verses and say which: "Playing Al-Baqarah · 2:1 to 2:286".
  const playBetween = useCallback(
    (from: string, to: string) => {
      const run = versesBetween(from, to);
      if (run.length === 0) return;
      void countUse("listen");
      audio.playRun(run);
      // Picking where to stop set the verse's tools aside; bring them back, so
      // the recitation has its Pause in reach.
      setDrawerAway(false);
      const first = run[0]!;
      const last = run[run.length - 1]!;
      const lastName = t.ayahLabel(last) ?? last;
      const sameSurah = parseAyahKey(first)?.surah === parseAyahKey(last)?.surah;
      announce(t.playingRun(t.ayahLabel(first) ?? first, sameSurah ? (t.ayahRef(last) ?? lastName) : lastName));
    },
    [announce, audio, t],
  );
  const handleVerse = useCallback(
    (key: string, how: PressKind) => {
      const tooled = toolRef.current !== "select" && toolRef.current !== "highlight";
      // "Play to" is waiting: this verse is where the run stops.
      const from = playFromRef.current;
      if (from && !tooled) {
        playFromRef.current = null;
        playBetween(from, key);
        return;
      }
      if (tooled || how === "key") {
        handleSelect(key);
        return;
      }
      if (how === "hold") {
        if (verseGestures === "c") {
          lightVerse(key, false);
          const shape = heldVerseBox(key);
          if (shape) setVerseMenu({ key, around: shape });
        } else lightVerse(key, true);
        return;
      }
      // The page opens the word instead; the verse stays lit.
      if (openWordsOfRef.current === key) return;
      if (verseGestures === "a" && !desktop) {
        // With the bars away while reading, this tap is spent bringing them
        // back; it does not also ask for full screen.
        if (!barsAwayRef.current) setFull((f) => !f);
        return;
      }
      handleSelect(key);
    },
    [announce, desktop, handleSelect, lightVerse, playBetween, verseGestures],
  );

  // The four things the fuller drawer (A, B) and the small menu (C) add.
  const startPlayTo = useCallback(
    (key: string) => {
      playFromRef.current = key;
      setDrawerAway(true);
      announce(touchScreen ? t.playToPick : t.playToPickClick);
    },
    [announce, t, touchScreen],
  );
  const markVerse = useCallback((key: string) => handleSelectRange(key, key, [key]), [handleSelectRange]);
  const noteOnVerse = useCallback(
    (key: string) => {
      const loc = resolver?.resolve(key);
      const p = parseAyahKey(key);
      if (!loc || !p) return;
      // The pin goes at the middle of the verse, in the page's own units.
      const shape = Array.from(
        document.querySelectorAll<SVGGraphicsElement>(`[id="verse-${toAbsoluteAyah(p.surah, p.ayah)}"]`),
      ).find((el) => el.getBoundingClientRect().width > 0);
      const box = shape?.getBBox();
      setDrawerAway(true);
      placeNote({
        page: loc.page,
        key,
        word: null,
        x: box ? box.x + box.width / 2 : 0,
        y: box ? box.y + box.height / 2 : 0,
      });
    },
    [placeNote, resolver],
  );
  // The verse's name and its link; never its words. The link is the whole view, so after
  // a hop between look-alikes it carries the verses hopped through, and the message says
  // so, as the Share button does ("trail"). It said only "Copied a link" until 2026-12-22.
  const copyVerse = useCallback(
    (key: string) => {
      if (!currentState) return;
      const name = t.ayahLabel(key) ?? key;
      const text = `${name}: ${linksFor(currentState, "", shareBase()).site}`;
      const said = trail.length > 0 ? t.copiedLinkTrail(name) : t.copiedLink(name);
      void navigator.clipboard?.writeText(text).then(
        () => announce(said),
        () => undefined,
      );
    },
    [announce, currentState, t, trail.length],
  );

  // Restore a parsed deep link through the SAME select/navigateTo path a live
  // hop uses (spec §7: no separate deep-link logic to drift). Rebuilds the trail
  // from `trail`+`via`, sets the selection, and pans to it.
  // `origin` only chooses the wording of the announcement — a jump lands by the
  // same code as a shared link, and must keep doing so.
  const restoreState = useCallback(
    (state: AppState, origin: "link" | "jump" = "link"): boolean => {
      if (!resolver) return true;
      // A verse past the end of its surah, or a page past the last, is no
      // place at all: turned away before the link changes anything else, so
      // the router can say it points nowhere (backlog app-link-it-cannot-place).
      // A verse that exists but is not drawn yet keeps its own message below.
      const sel = state.select;
      const past = sel === null ? (state.page ?? 0) > totalPages : sel.ayah > (AYAH_COUNTS[sel.surah - 1] ?? 0);
      if (past) return false;
      if (origin === "link") setNowhere(false);
      const edition = resolver.edition;
      // A *link* says which desk it wants, and says it by omission too: pasting a
      // plain link while sitting on a dark field puts you back on the default,
      // because that link is a whole view and it does not include one. A *jump*
      // is a move inside the session and inherits the desk it was made from —
      // which is also why `handleJump` need not thread the field through.
      if (origin === "link") setField(state.field ?? DEFAULT_FIELD);
      // A panel the link asks for (`?open=`), opened as its own button opens
      // it. The address then goes back to naming only the view, because
      // `currentState` never carries a panel.
      if (origin === "link" && state.open) {
        const panel = state.open;
        if (panel === "jump") setJumperOpen(true);
        else if (panel === "about") setColophonOpen(true);
        else if (panel === "key") setLegendOpen(TAJWEED);
        else if (panel === "editions") setEditionOpen(true);
        else if (panel === "tips") setCoachUp(true);
        else if (panel === "lookalikes" || panel === "roots") {
          // The verse's own sheets wait for the verse: see `pendingSheet`.
          if (state.select) setPendingSheet({ panel, key: refToKey(edition, state.select) });
        } else if (panel === "commentary" || panel === "context") {
          // The verse's note opens on the selection itself in the pitch build
          // (see the effect on `selectedKey`); `context` also leads it with the
          // surah's introduction, on whichever verse the link names.
          if (PITCH && state.select && panel === "context") {
            setContextFor(refToKey(edition, state.select));
          }
        } else {
          setRevisionAt(panel === "shelf" ? "juz" : undefined);
          setRevisionOpen(true);
        }
      }
      // A tool the link puts in hand (`?tool=`), named by its button's word;
      // the harakat button is the code's `sign` tool.
      // One page or two (`?view=`), as the chrome's switch sets it; a phone has
      // one page whatever it is set to.
      if (origin === "link" && state.view) handlePageMode(state.view);
      if (origin === "link" && state.tool) chooseTool(state.tool === "harakat" ? "sign" : state.tool);
      // Rebuild the trail beads from the link's trail + via (oldest → newest).
      const chain = [...(state.trail ?? []), ...(state.via ? [state.via] : [])];
      const beads: TrailBead[] = [];
      for (const ref of chain) {
        const key = refToKey(edition, ref);
        const loc = resolver.resolve(key);
        if (loc) beads.push({ key, page: loc.page });
      }
      setTrail(beads);
      setOpenDirection(null);

      if (state.select === null) {
        setSelectedKey(null);
        setSelectedRange(null);
        // A page link (`#/hafs-kfqc/p9`) has to move the stage, not just the
        // header. Setting `page` alone renumbered the chrome while the reader
        // kept looking at whatever page was already mounted — the one case
        // where the app said one thing and showed another.
        if (state.page) {
          if (origin === "jump") jumpToRef.current = state.page;
          setPage(state.page);
          announce(t.arrivedPage(origin, state.page));
          void stage.showPage(state.page);
        }
        return true;
      }

      // A range link (`2:47-2:48`) restores the highlight + its merged menu, on
      // the same path the gesture takes — expand it to its member keys.
      if ("toAyah" in state.select) {
        const { surah, ayah, toAyah } = state.select;
        const keys: string[] = [];
        for (let a = ayah; a <= toAyah; a++) keys.push(refToKey(edition, { surah, ayah: a }));
        const head = resolver.resolve(keys[0]!);
        if (!head) {
          setSelectedKey(null);
          setSelectedRange(null);
          announce(t.rangeUnavailable);
          return true;
        }
        setSelectedKey(null);
        setSelectedRange(keys);
        if (origin === "jump") jumpToRef.current = head.page;
        setPage(head.page);
        announce(t.arrivedRange(origin, `${surah}:${ayah}-${toAyah}`, head.page));
        // No pulse: the stage paints the passage from `rangeKeys`, and a drag
        // leaves no single-verse mark on the first verse, so a link must not
        // either — the two roads land on one look.
        void stage.navigateTo(keys[0]!, { pulse: false });
        return true;
      }

      const key = refToKey(edition, state.select);
      const loc = resolver.resolve(key);
      if (!loc) {
        // Link points at an un-vendored ayah — keep the trail, don't pan to a ghost.
        setSelectedKey(null);
        setSelectedRange(null);
        announce(t.ayahUnavailable);
        return true;
      }
      setSelectedRange(null);
      setSelectedKey(key);
      const words = origin === "link" && state.word ? state.word : null;
      setMarkedWords(words ? { key, from: words[0], to: words[1] } : null);
      if (origin === "jump") jumpToRef.current = loc.page;
      setPage(loc.page);
      announce(t.arrivedAyah(origin, t.ayahLabel(key) ?? key, loc.page));
      // Words the link names (`?w=3-7`) are laid as word ink on arrival. The
      // address then names the verse only, as it does after `?tool=`.
      void stage.navigateTo(key, { pulse: true, ...(origin === "link" && state.word ? { words: state.word } : {}) });
      return true;
    },
    [resolver, announce, t, chooseTool, handlePageMode, totalPages],
  );

  // The surah menu's line for keeping its recitation on the device
  // (docs/PLAN.md, item 101). Picked, it stays open and counts the verses as
  // they are saved, and a second pick stops it; once kept, it offers to remove it.
  const keepRecitationItem = useCallback(
    (surah: number, name: string): VerseMenuItem => {
      const saving = keepInProgress();
      if (saving?.surah === surah) {
        return { id: "keep-recitation", caption: t.recKeeping(saving.done, saving.total), onPick: stopKeeping, stay: true };
      }
      const kept = keptSurahs().find((k) => k.surah === surah);
      if (kept) {
        return {
          id: "keep-recitation",
          caption: t.recRemove(kept.bytes / 1_000_000),
          onPick: () => void forgetSurah(surah),
        };
      }
      return {
        id: "keep-recitation",
        caption: t.recKeep,
        stay: true,
        onPick: () =>
          void startKeeping(surah).then((done) => {
            if (done) announce(t.recKeptSaid(name));
          }),
      };
    },
    [announce, t],
  );

  // What a held corner offers: the page, the surah or the juz it names, each
  // played whole, its link copied or shared, and the page bookmarked or the
  // surah and juz opened where they start. A link to a surah or a juz is a link
  // to its first verse; a link never carries the words.
  const cornerItems = useCallback(
    (which: Corner, page: number, around: DOMRect): { name: string; items: VerseMenuItem[]; play: string } | null => {
      if (!resolver) return null;
      const edition = resolver.edition;
      const span = pageSpan(resolver, page);
      if (!span) return null;
      const key = (surah: number, ayah: number) => refToKey(edition, { surah, ayah });
      let name: string;
      let first: { surah: number; ayah: number };
      let last: { surah: number; ayah: number };
      if (which === "page") {
        name = t.pageN(page);
        ({ first, last } = span);
      } else if (which === "surah") {
        const s = span.first.surah;
        name = t.surahName(s);
        first = { surah: s, ayah: 1 };
        last = { surah: s, ayah: AYAH_COUNTS[s - 1]! };
      } else {
        const j = juzOf(span.first.surah, span.first.ayah);
        name = t.juzN(j);
        const [s, a] = JUZ_STARTS[j - 1]!;
        first = { surah: s, ayah: a };
        const next = JUZ_STARTS[j];
        last = next
          ? fromAbsoluteAyah(toAbsoluteAyah(next[0], next[1]) - 1)
          : { surah: 114, ayah: AYAH_COUNTS[113]! };
      }
      const state: AppState =
        which === "page" ? { edition, select: null, page } : { edition, select: first };
      const url = linksFor(state, "", shareBase()).site;
      const copy = () =>
        void navigator.clipboard?.writeText(`${name}: ${url}`).then(
          () => announce(t.copiedLink(name)),
          () => undefined,
        );
      const share = async () => {
        const data = { title: t.shareTitle, text: name, url };
        if (nativeShare(data)) return;
        const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
        if (typeof nav.share === "function") {
          try {
            await nav.share(data);
            return;
          } catch (err) {
            if (err instanceof DOMException && err.name === "AbortError") return;
          }
        }
        copy();
      };
      // The notes about this part (docs/design/scoped-notes.md, step 6): those
      // about it or a part inside it, and those holding one of its verses.
      const scope: NoteScope =
        which === "page"
          ? { type: "page", edition, page }
          : which === "surah"
            ? { type: "surah", surah: first.surah }
            : { type: "juz", juz: juzOf(first.surah, first.ayah) };
      const about = notesAbout(scoped, scope, pageOfKey);
      const items: VerseMenuItem[] = [
        // A build without the recitation (the App Store's) has nothing to play or keep.
        ...(RECITATION
          ? [{ caption: t.cornerPlay, onPick: () => playBetween(key(first.surah, first.ayah), key(last.surah, last.ayah)) }]
          : []),
        ...(RECITATION && which === "surah" && keepSupported() ? [keepRecitationItem(first.surah, name)] : []),
        which === "page"
          ? { caption: t.vdBookmark, onPick: () => dropOn(page) }
          : { caption: t.cornerStart, onPick: () => restoreState({ edition, select: first }, "jump") },
        ...(about.length > 0
          ? [{ caption: t.cornerNotes(about.length), onPick: () => setLabelNotes({ head: t.cornerNotesHead(which, name), scope, around }) }]
          : []),
        { caption: t.cornerNewNote, onPick: () => newNoteAbout(scope) },
        { caption: t.vdCopy, onPick: copy },
        { caption: t.vdShare, onPick: () => void share() },
      ];
      return { name, items, play: key(first.surah, first.ayah) };
    },
    [announce, dropOn, keepRecitationItem, newNoteAbout, pageOfKey, playBetween, resolver, restoreState, scoped, t],
  );
  const cornerMenuOf = cornerMenu ? cornerItems(cornerMenu.which, cornerMenu.page, cornerMenu.around) : null;
  // The first verse a held corner's Play would recite is asked for as the
  // menu opens, so the press finds it in hand (docs/PLAN.md, item 65).
  const prepareAudio = audio.prepare;
  const cornerPlay = cornerMenuOf?.play ?? null;
  useEffect(() => {
    if (cornerPlay) prepareAudio(cornerPlay);
  }, [cornerPlay, prepareAudio]);

  // Gate cold-open restore on the resolver: a deep link parsed before the
  // manifest loads must not be dropped (restoreState no-ops without a resolver).
  useHashRouter(currentState, restoreState, resolver !== null, () => setNowhere(true));
  // The Mac shell's Page menu turns the page through this; nothing outside
  // the shell can see it.
  // And the iPad app hands it the Apple Pencil's double-tap and squeeze, with
  // the reader's own pencil setting (docs/PLAN.md, 96; pencil.ts says what each
  // setting does here). The pens open at the tip, or where the pencil last
  // hovered when it was not near, or mid-screen.
  const [pencilPens, setPencilPens] = useState<{ x: number; y: number } | null>(null);
  // As rings round the tip, the default, or the row first built (pen-ring.ts).
  const [tipPens, setTipPens] = useState<TipPens>(() => savedTipPens());
  const chooseTipPens = useCallback((choice: TipPens) => {
    rememberTipPens(choice);
    setTipPens(choice);
  }, []);
  const closePencilPens = useCallback(() => setPencilPens(null), []);
  const hoverRef = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!isNative()) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "pen" && e.buttons === 0) hoverRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  const onPencil = useCallback(
    (raw: unknown) => {
      const g = pencilGesture(raw);
      if (!g) return;
      const spot = g.at ?? hoverRef.current ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      const action = pencilAction(g.pref);
      if (action === "none") return;
      if (action === "previous") {
        const next = swapTool(toolRef.current, lastToolRef.current);
        if (next) {
          setPencilPens(null);
          chooseTool(next);
          return;
        }
      }
      if (action === "pens") chooseTool("highlight");
      setPencilPens(spot);
    },
    [chooseTool],
  );
  useEffect(() => exposeToShell({ stepPage, pencil: onPencil }), [stepPage, onPencil]);

  // A jump lands through `restoreState` — the same path a live hop and a
  // cold-opened link take (spec §7; Loop 3's record says why a second navigation
  // path drifts). It also leaves a bead: "go to الكهف" is as undoable as a chip,
  // so the chain is the existing trail plus the ayah we are leaving.
  const handleJump = useCallback(
    (target: JumpTarget) => {
      if (!resolver) return;
      const chain = [...trail.map((b) => b.key), ...(selectedKey ? [selectedKey] : [])]
        .map(keyToRef)
        .filter((r): r is AyahRef => r !== null);
      const via = chain.length > 0 ? chain[chain.length - 1] : undefined;
      const rest = chain.slice(0, -1);
      restoreState(
        {
          edition: resolver.edition,
          select: { surah: target.surah, ayah: target.ayah },
          ...(via ? { via } : {}),
          ...(rest.length > 0 ? { trail: rest } : {}),
        },
        "jump",
      );
    },
    [resolver, trail, selectedKey, restoreState],
  );

  // The cross-edition mapping table. Empty today — only `hafs-kfqc` is vendored
  // — and deliberately not filled with an identity guess: with no table, a
  // position does not travel (spec §1 forbids cross-edition index arithmetic).
  // The picker shows that, per row, instead of hiding the gap.
  const concordance = useMemo(() => new Concordance(), []);

  // Unreachable today (the only vendored edition is the current one, and the
  // picker disables its own row), so this is the seam rather than a feature:
  // when a second mushaf is vendored, this is where the switch lands, and it
  // refuses rather than guesses while the table is missing.
  const handleEditionSelect = useCallback(
    (edition: string) => {
      setEditionOpen(false);
      const mapped = selectedKey ? concordance.map(selectedKey, edition) : null;
      announce(mapped ? (t.ayahLabel(mapped) ?? mapped) : t.noConcordance);
    },
    [selectedKey, concordance, announce, t],
  );

  // The app-level keyboard map (arrows = pages, `/` = the jumper), applied
  // through core's `appKeyAction` — the precedence ladder and its reasoning live
  // there, tested, so this listener only has to describe the DOM honestly.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const action = appKeyAction({
        key: e.key,
        modified: e.altKey || e.ctrlKey || e.metaKey,
        defaultPrevented: e.defaultPrevented,
        inTextField: typingIn(el),
        // Any open sheet owns the keyboard while it is up — it is modal, and its
        // own Escape/Tab handling is the contract. Asking the DOM instead of
        // OR-ing this loop's flags keeps that true for sheets other loops add.
        // A panel that says it is not modal — the note card beside the spread,
        // which leaves the page in use — does not: the arrows still turn.
        inDialog: document.querySelector('[role="dialog"]:not([aria-modal="false"])') !== null,
        // The polygons live inside the page <svg>; Loop 3 gives them the arrows.
        onAyah: el?.closest?.("svg") != null,
      });
      if (!action) return;
      e.preventDefault();
      if (action.kind === "jumper") {
        setJumperOpen(true);
        return;
      }
      // Escape off a focused ayah (§7 ⑤). Blur rather than move focus anywhere
      // in particular: focus goes back to `BODY`, which is exactly the state
      // `onAyah: false` describes, so the very next arrow reaches rule 6 and
      // turns the page. Sending it to the stage instead would leave a focus
      // ring on a thing the reader did not ask to select.
      if (action.kind === "release") {
        el?.blur?.();
        // The same Escape puts the verse drawer away: it is marked handled
        // here, so the drawer's own listener never sees it.
        setDrawerAway(true);
        return;
      }
      stepPage(action.step);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepPage]);

  // The page toolbar's keys: V, H and B by their place on the keyboard, and
  // Escape to put a tool down. Desktop only, like the bar, and never while the
  // reader is typing or a sheet is open — the same fences as the map above.
  useEffect(() => {
    if (!desktop) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (typingIn(document.activeElement) || document.querySelector('[role="dialog"]') !== null) return;
      if (e.key === "Escape") {
        if (toolRef.current !== "select") chooseTool("select");
        return;
      }
      const next = TOOL_KEYS[e.code];
      if (!next) return;
      e.preventDefault();
      // E puts the eraser down again, as a second press on its button does:
      // it has no place in the row of tools to click away from.
      if (next === "erase" && toolRef.current === "erase") {
        chooseTool("select");
        return;
      }
      // The letter of a locked tool leaves it locked.
      chooseTool(next, next === toolRef.current && lockedRef.current);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [desktop, chooseTool]);

  // F switches full screen and Escape leaves it, on any keyboard, with the same
  // fences as the maps above.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (typingIn(document.activeElement) || document.querySelector('[role="dialog"]') !== null) return;
      if (e.code === "KeyF") {
        e.preventDefault();
        setFull((f) => !f);
      } else if (e.key === "Escape") setFull(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  // On a desktop, full screen is an icon at the end of the tool bar, beside
  // undo and redo (owner's page comment, 2026-11-07); a phone keeps the word in
  // the bottom line. Gesture option A has no button either way.
  const toggleFull = useCallback(() => setFull((f) => !f), []);
  // With the new layout, Full screen is entered from the page bar; the tool
  // row keeps only the way back, since the page bar is away in full screen.
  const fullInBar = useMemo(
    () => (desktop && verseGestures !== "a" && (!onBar || full) ? { full, toggle: toggleFull } : null),
    [desktop, verseGestures, full, toggleFull, onBar],
  );
  const fullSaid = useRef(false);
  useEffect(() => {
    if (full === fullSaid.current) return;
    fullSaid.current = full;
    announce(full ? t.fullScreenOn : t.fullScreenOff);
  }, [full, announce, t]);

  const openChip = railChips.find((c) => c.direction === openDirection) ?? null;
  /*
   * Which side of the desk the ayah's sheets land on, when the book is open.
   *
   * On a spread the ayah's sheets (the hop list, the highlighted passage's
   * menu, the root lens, and in the pitch build the commentary) are all *about*
   * one ayah, and they open on the **opposite** leaf from that ayah — press on
   * the right-hand page and the card lands on the left, press on the left and it
   * lands on the right. That is the one thing a card must never do: cover the
   * verse it is about. This is Option D of the ayah-drawer decision
   * (docs/design/ayah-drawer.md). It was briefly graduated as Option C
   * (same leaf, so the card sits beside the verse it belongs to), but building
   * that live showed the flaw a still drawing hid: on a surah that fills its own
   * leaf — al-Fātiḥah is the whole demo — a same-leaf card wide enough to read
   * lands on top of the verse, and because the script runs right-to-left it
   * hides where each line begins. Opening on the facing leaf keeps the pressed
   * verse fully visible with its tools across the gutter, so C and D are this
   * one memo with its returns swapped, and D is the one that keeps the promise.
   * The side is physical, not logical — the leaf is on a physical side of the
   * gutter whatever language the chrome reads in — which is why this is not left
   * to the sheets' `dir`. Below the breakpoint, or with the book closed to one
   * leaf, there is no second leaf, and `null` lets the sheet keep its
   * chrome-direction default (a phone's bottom sheet, or a single leaf's corner
   * card). A range is anchored by its first ayah — the ayah the reader started
   * from. A surah's introduction, opened from its name with no verse picked, is
   * anchored by the surah's first verse, on the page its name heads; with no
   * anchor it came up from the foot like a phone's card and lifted its page out
   * of line with the facing one. Opened from a verse's number pages past the
   * surah's start, the first verse is not on the spread, so the picked verse
   * places it instead; with neither, it floated past the book's edge. A note
   * kept up while a recitation has taken the book on past its verse
   * (docs/PLAN.md, item 78) is placed by the verse being recited: left to the
   * chrome's side, in Arabic it lay over the very page being read to the room.
   */
  const sheetSide = useMemo<"left" | "right" | null>(() => {
    if (!desktop || pageMode !== "two" || !resolver) return null;
    const { right, left } = spreadOf(page, totalPages);
    const sideOf = (anchor: string | null | undefined) => {
      const loc = anchor ? resolver.resolve(anchor) : null;
      if (loc?.page === right) return "left";
      if (loc?.page === left) return "right";
      return null;
    };
    const picked = selectedRange?.[0] ?? selectedKey;
    const own = introSheet ? (sideOf(formatAyahKey(resolver.edition, introSurah!, 1)) ?? sideOf(picked)) : sideOf(picked);
    return own ?? sideOf(runKey);
  }, [desktop, pageMode, resolver, introSheet, introSurah, selectedRange, selectedKey, page, totalPages, runKey]);
  // A phone held sideways is wide enough for the share card to stand in a
  // corner, as on a laptop, but is no laptop: the page stayed put under it and
  // the card covered the verse it shares, with the look-alike chips half behind
  // its edge (plan item 38). The page moves clear of it as on a laptop, and the
  // chips ride the card's own top row, as they ride a phone's tray: crossed to
  // the free corner instead, they kept a band over the page so tall the verse's
  // last line ran off its foot.
  const shareCorner = !desktop && !upright && shareTop === null ? shareSide : null;
  const selectedSurah = selectedKey ? parseAyahKey(selectedKey)?.surah : null;

  // The sheets that load on first open are mounted from their first opening on,
  // so their files are not fetched before anyone asks and a sheet that keeps
  // state between openings still does (see components/later.tsx).
  const rootsMounted = useOpenedOnce(rootFamilies !== null);
  const highlightMounted = useOpenedOnce(selectedRange !== null && selectedRange.length > 0);
  const editionMounted = useOpenedOnce(editionOpen);
  const settingsPage = appPages === "row" && appPage === "settings";
  const colophonMounted = useOpenedOnce(colophonOpen || settingsPage);
  const revisionMounted = useOpenedOnce(revisionOpen);
  const drawerMounted = useOpenedOnce(drawerBookmark !== null);
  const jumperMounted = useOpenedOnce(jumperOpen || jumpNaming !== null);
  const legendMounted = useOpenedOnce(legendOpen);

  /* The look-alike chips. One rail, placed by whoever renders it: the stage's
     corner on a phone, the desk beside the live page above the breakpoint. */
  // With the verse's tools in its drawer, the look-alikes are listed there, so no chips.
  const hopRail = (beside?: "left" | "right", home?: "bar" | "tools") => toolsInDrawer || railWaits || cardUp ? null : (
    <HopRail
      chips={railChips}
      openDirection={openDirection}
      onOpenChip={(chip) =>
        setOpenDirection((d) => (d === chip.direction ? null : chip.direction))
      }
      // The pitch note for a left-leaf verse lands on the right, over the
      // rail's corner; the chips cross to the left while it is up. Beside the
      // book there is no corner to share: the note rises over the other leaf.
      crossed={
        !beside &&
        !home &&
        ((COMMENTARY && commentaryOpen && hasCommentary && sheetSide === "right") ||
          // Seated on the share card, the chips go where the card stands:
          // the chrome's end, which is the left when it reads right to left.
          // So on a list in a small corner, inside its top row as on the
          // share card's: the page moved aside stands under their own corner
          // (plan item 90). The same for a note the page moved aside for:
          // in Arabic it stands on the left, and the chips had stayed on the
          // right, over the page (plan item 92).
          ((shareCorner !== null || listCorner !== null || noteCorner !== null) && dir === "rtl"))
      }
      onBand={setRailBottom}
      beside={beside}
      seat={
        beside || home || noteTall
          ? null
          : (highestTop(coverTop, shareTop, listTop) ??
            (shareCorner !== null ? shareCardTop : listCorner === null ? noteStandTop : null))
      }
      onCard={
        (highestTop(coverTop, shareTop, listTop) === null && shareCorner !== null) ||
        listCorner !== null ||
        noteCorner !== null
      }
      away={!beside && !home && noteTall}
      home={home}
    />
  );
  // No desk beside a page magnified to fill the window: the chips go to a bar,
  // never over the paper (docs/design/lookalike-rows.md, ⑧). Closed to one
  // page, the room is what the page leaves inside the book, not the desk (⑨).
  // Closed to one page there is no facing leaf for a tall list to rise over:
  // the roots list, or a note too tall for its corner, stands at the chrome's
  // end, on the chips beside a page on that side. They cross to the page's
  // other side while it is up (⑨).
  const soloAside: "left" | "right" | undefined =
    desktop && pageMode === "one" && (rootsOpen || discussedOpen || answersOpen || (noteTall && commentaryOpen))
      ? dir === "rtl" ? "right" : "left"
      : undefined;
  // By the chosen verse's page, the side its note does not cover.
  const besideSide = sheetSide === "left" ? "right" : sheetSide === "right" ? "left" : soloAside;
  const liveSide = page === spreadOf(page, totalPages).right ? "right" : "left";
  const roomBeside = pageMode === "one" ? (slackRoom?.[besideSide ?? liveSide] ?? true) : deskRoom;
  // Beside one page the chips' place hangs on that room, so they wait for the
  // first measure rather than appear in one place and leap to another. That
  // holds in the laptop layout too: the largest iPads held upright are in it,
  // and there the chips slid past the screen's edge before they leapt.
  const railWaits = pageMode === "one" && slackRoom === null;
  // A list or the note in the corner beside one page, on a window wide enough
  // to stand it there; held upright, it lies across the page's foot instead,
  // and covers that (⑩). The share card opens over either, in the same corner
  // (⑫), so the page clears whichever reaches further in.
  // On a screen wide enough for the note's corner card but too short for the
  // laptop layout (an iPad mini on its side), the note grown to the full height
  // of its corner lay over its verse: the page had lifted the verse above the
  // short card, and nothing moved it aside for the tall one. Grown, the note
  // covers the page's side, as the share card does there (plan item 89).
  // A verse too long to lift whole above the freshly opened note (2:255) is the
  // same: the page moves aside at once, rather than leave the ends of its lines
  // under the card until the note is read to its end (plan item 92).
  // On a phone on its side the note stands beside the page from the start, the
  // full height of the screen, so the page moves clear of it at once
  // (docs/design/iphone-app.md, item 3).
  const noteStanding = sidewaysPhone && noteSideways === "beside";
  const noteCorner =
    !desktop && !upright && ((cardWide && (noteTall || noteShort)) || noteStanding) && commentaryOpen ? noteSide : null;
  // The roots list stands there the full height of its corner from the start,
  // and lay over its verse the same way: the lift above its top is no lift on
  // a card that tall. A look-alike list is shorter, but in the iPad app, whose
  // own bars take some 40 pixels of that short screen, the room above it is
  // too little for the verse as well. So any list there covers the page's side,
  // and the chips ride its top row, as on the share card's, or they sat on its
  // close button and half past its edge (plan item 90).
  const listCorner = !desktop && !upright && cardWide && (rootsOpen || discussedOpen || answersOpen || openDirection !== null) ? listSide : null;
  const smallCorner = useMemo(
    () => spanOfAll([noteCorner, listCorner, shareCorner]),
    [noteCorner, listCorner, shareCorner],
  );
  const sideCard = desktop && pageMode === "one" && !upright ? cornerSpan : smallCorner;
  // The verse's drawer, while it is up (its own rule, below).
  // A run keeps it up, with its Pause, once the page has followed the run away
  // from the verse it started on; it is then named for the verse being recited.
  const drawerKey = selectedKey ?? audio.runKey;
  const [drawerWhole, setDrawerWhole] = useState(false);
  // With the tools in the drawer, the look-alikes open inside it, and their
  // list arrives a moment after the verse is lit, on the first verse of a
  // surah. Risen before it, the drawer grew upward when it landed and its row
  // of tools jumped out from under a reader's finger: a press on its way to
  // Same roots hit the list's heading instead (found 2026-11-13, 336 px on an
  // iPad on its side). So a rising drawer waits for that surah's list, which
  // is quick from the device, and stops waiting after a short while, so a list
  // that never comes back cannot keep the tools away. A drawer already up
  // stays up: moving to another verse changes its size anyway.
  const lookSurah = (toolsInDrawer || cardPicked) && selectedKey ? (parseAyahKey(selectedKey)?.surah ?? 0) : 0;
  const lookSettled = lookSurah !== 0 && settledShards.has(lookSurah);
  const [looksWaitOver, setLooksWaitOver] = useState<number | null>(null);
  useEffect(() => {
    // Keyed on this surah's list alone: another surah's landing must not start the wait again.
    if (!lookSurah || lookSettled) return;
    const stop = window.setTimeout(() => setLooksWaitOver(lookSurah), LOOKS_WAIT_MS);
    return () => window.clearTimeout(stop);
  }, [lookSurah, lookSettled]);
  const drawerWasUp = useRef(false);
  const waitingForLooks = lookSurah !== 0 && !lookSettled && looksWaitOver !== lookSurah && !drawerWasUp.current;
  const toolsFree =
    !waitingForLooks &&
    !drawerAway &&
    !full &&
    (tool === "select" || tool === "highlight") &&
    !discussedOpen &&
    !answersOpen &&
    !introSheet &&
    openDirection === null &&
    verseMenuAt === null;
  // The card stands by the verse, so unlike the drawer it stays
  // while a note is open on the facing page. With no desk beside the page it is
  // a slim list and the drawer keeps the tools. A verse with no look-alikes, or
  // with no room around it, keeps the buttons and the drawer.
  const cardOpen = cardPicked && toolsFree && !rootsOpen && !verseMenu && selectedKey !== null && railChips.length > 0;
  const cardUp = cardOpen && cardRoom !== null;
  const drawerUp =
    toolsFree && !(cardUp && cardRoom === "desk" && cardHasTools) && drawerKey !== null && (!rootsOpen || toolsInDrawer) && !commentaryOpen;
  // Only under the plain pointer: the highlighter keeps its own second tap.
  const openWordsOf = wordTap === "word" && drawerUp && tool === "select" ? selectedKey : null;
  openWordsOfRef.current = openWordsOf;
  useEffect(() => {
    drawerWasUp.current = drawerUp;
  }, [drawerUp]);
  // The bars leave while reading (reading-bars.ts): after a few quiet seconds,
  // and never with a pen in hand, a verse chosen, a panel open, the keyboard in
  // a bar or a finger still down. A tap brings them back; a swipe that turns
  // the page, or an arrow key, does not.
  const fullRef = useRef(full);
  fullRef.current = full;
  useEffect(() => {
    if (readingBars !== "hide") {
      setBarsAway(false);
      return;
    }
    let quiet = performance.now();
    let held = false;
    let downAt: { x: number; y: number } | null = null;
    const mayHide = () => {
      const focus = document.activeElement;
      const inBar = focus?.closest('header, footer, nav, [role="toolbar"]') != null && focus.matches(":focus-visible");
      const open =
        selectedKeyRef.current !== null ||
        document.querySelector('[role="dialog"], [role="menu"], [aria-modal="true"]') !== null;
      return barsMayHide({ way: "hide", tool: toolRef.current, open, full: fullRef.current, inBar });
    };
    const onDown = (e: PointerEvent) => {
      held = true;
      downAt = { x: e.clientX, y: e.clientY };
      quiet = performance.now();
    };
    const onUp = () => {
      held = false;
      quiet = performance.now();
    };
    const onClick = (e: MouseEvent) => {
      quiet = performance.now();
      const from = downAt;
      downAt = null;
      if (!barsAwayRef.current) return;
      if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) return;
      setBarsAway(false);
    };
    const onKey = (e: KeyboardEvent) => {
      quiet = performance.now();
      if (barsAwayRef.current && (e.key === "Escape" || e.key === "Tab")) setBarsAway(false);
    };
    const tick = window.setInterval(() => {
      if (barsAwayRef.current) {
        // Something else took a pen up or opened a panel: the bars come back.
        if (!mayHide()) setBarsAway(false);
        return;
      }
      if (held || performance.now() - quiet < BARS_HIDE_MS) return;
      if (mayHide()) setBarsAway(true);
    }, 500);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [readingBars]);
  // The address moving the verse on (the back button, a link from another app)
  // takes no tap on the page, so nothing else closed a stacked word's drawer:
  // it was left over the next verse's, or over no drawer at all (2026-11-10).
  useEffect(() => {
    if (wordOpen?.stacked && wordOpen.key !== openWordsOf) setWordOpen(null);
  }, [wordOpen, openWordsOf]);
  // The drawer's Play, the Listen in a verse number's menu and the Play to in
  // a held verse's menu have their verse asked for as they come into reach
  // (docs/PLAN.md, item 65). Declared after the effect that stops a recitation
  // when the selection moves, so that one runs first and does not let the new
  // copy go.
  const reachKey = verseMenuAt?.key ?? verseMenu?.key ?? (drawerUp ? listenKey : null);
  useEffect(() => {
    if (reachKey) prepareAudio(reachKey);
  }, [reachKey, prepareAudio]);
  // Narrower than a laptop but wider than a phone (an iPad mini upright), a
  // page magnified to the window's width leaves no room either side either,
  // and the chips stood in its top corner on the first letters of its top two
  // lines (plan item 43). Unless a sheet or card is carrying them, they go to
  // the drawer's head while it is up, the tool row there, and to the bar once
  // it is put away; the drawer covers the bar while it is up.
  const railAt: "bar" | "tools" | null = desktop
    ? roomBeside
      ? null
      : railHome === "tools" && penAt === "strip"
        ? "tools"
        : "bar"
    : phone || roomBeside || noteTall || shareCorner !== null || highestTop(coverTop, shareTop, listTop) !== null
      ? null
      : drawerUp
        ? "tools"
        : "bar";
  // The row under the page holds the trail, and on some screens buttons too.
  // With the tools' help said once there is nothing in it on a laptop until a
  // hop starts a trail, so it is drawn as desk: no strip and no words. Its room
  // stays, or the chosen verse's drawer would cover the page's last line. On two
  // pages the chosen verse is not repeated in it either, since that made the row
  // taller and the page smaller on every first click; while a note is followed
  // no drawer names the verse, so there the row still does. A row that has been needed
  // for the look-alike buttons at a window's size stays: taking it back could
  // make room beside the page for them, and the two would swap for ever.
  const [footNeeded, setFootNeeded] = useState(false);
  useEffect(() => {
    if (desktop && !roomBeside) setFootNeeded(true);
  }, [desktop, roomBeside]);
  useEffect(() => {
    const again = () => setFootNeeded(false);
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);
  const footIdle =
    toolHelp === "once" && !PITCH && desktop && homeNow !== "bottom" && trail.length === 0 &&
    (!selectedKey || (pageMode !== "one" && roomBeside && !footNeeded && !following));
  // A tool's help, said once (tool-tips.ts): the first time it is picked, over
  // the top bar and never over the page. Where the open tray already prints the
  // help, or the pitch's own line says what a tap does, it is not said twice.
  const [tip, setTip] = useState<string | null>(null);
  // A tool locked on says once, for all of them, how it is put down.
  const tipFor =
    toolHelp === "once" &&
    resolver !== null &&
    !coachUp &&
    !full &&
    (tool === "select" ? !PITCH : desktop ? homeNow !== "bottom" : phoneBar !== "c") &&
    toolHint(t, tool, touchScreen) !== t.toolOn(toolName(t, tool))
      ? locked ? "locked" : tool
      : null;
  const tipWords = locked
    ? (touchScreen ? t.toolLockedHintTouch : t.toolLockedHint)(toolName(t, tool))
    : `${toolName(t, tool)}${t.sep}${toolHint(t, tool, touchScreen)}`;
  const tipWordsRef = useRef(tipWords);
  tipWordsRef.current = tipWords;
  useEffect(() => {
    if (tipFor === null || tipTold(tipFor)) return;
    setTip(tipFor);
    if (tipFor !== "select") announce(tipWordsRef.current);
    const read = window.setTimeout(() => markTipTold(tipFor), TIP_READ_MS);
    const over = window.setTimeout(() => setTip(null), TIP_MS);
    return () => {
      window.clearTimeout(read);
      window.clearTimeout(over);
      setTip(null);
    };
  }, [tipFor, announce, t]);
  // At a desk the bar is the buttons' home, but on a large iPad upright the
  // drawer can cover the whole bar (plan item 94); while it does they ride its
  // head, as on the iPad mini, rather than vanish under it.
  const railOnDrawer = desktop && drawerUp && drawerWhole && railAt === "bar";

  // The verse's tools, held by its drawer, or by its card when that is the setting.
  const verseToolButtons = (
    <>
      {/* While a "Play to" run lasts, the button speaks for the verse being
          recited, not the one the run started from. */}
      <PlayTrigger
        selectedKey={listenKey}
        label={listenKey ? (t.ayahLabel(listenKey) ?? listenKey) : null}
        phase={audio.phaseFor(listenKey)}
        onToggle={(k) => {
          audio.toggle(k);
          // With the setting on, the press also opens the play options
          // under the drawer's buttons, folding any other tool open there.
          if (tabsInDrawer) {
            setListenInDrawer(true);
            setPickedTab("listen");
          } else if (toolsInDrawer && !listenInDrawer) {
            setRootsOpen(false);
            setShareInDrawer(false);
            setListenInDrawer(true);
          }
        }}
        expanded={toolsInDrawer ? listenInDrawer : undefined}
        caption={listenCaption(audio.phaseFor(listenKey), t)}
      />
      {COMMENTARY && (
        <CommentaryTrigger
          source={commentarySource?.source.label ?? ""}
          has={hasCommentary}
          open={commentaryOpen && !discussedOpen && !answersOpen}
          onToggle={() => {
            // The list stands in the note's place, so a press brings the note, never shuts it unseen.
            setDiscussedFor(null);
            setAnswersFor(null);
            setCommentaryOpen((o) => discussedOpen || answersOpen || !o);
          }}
          caption={t.vdCommentary}
        />
      )}
      {REFERENCES && discussedCount > 0 && selectedKey && (
        <Later>
          <DiscussedInTrigger verseKey={selectedKey} count={discussedCount} onOpen={() => {
            setOpenDirection(null);
            setRootsOpen(false);
            setAnswersFor(null);
            setDiscussedFor(selectedKey);
          }} />
        </Later>
      )}
      {TEACHERS && selectedKey && (
        <Later>
          <TeacherAnswersTrigger verseKey={selectedKey} onOpen={() => {
            setOpenDirection(null);
            setRootsOpen(false);
            setDiscussedFor(null);
            setAnswersFor(selectedKey);
          }} />
        </Later>
      )}
      {ROOTS && (
        <RootLensTrigger
          count={rootCount}
          curated={curatedRoots.length}
          open={rootsOpen}
          onToggle={() => {
            if (tabsInDrawer) return pressToolTab("roots");
            setShareInDrawer(false);
            setListenInDrawer(false);
            setRootsOpen((o) => !o);
          }}
          caption={t.vdRoots}
        />
      )}
      <ShareSheet
        state={selectedKey ? currentState : null}
        hasTrail={trail.length > 0}
        pitch={PITCH}
        onCover={setShareTop}
        onTop={setShareCardTop}
        onSide={setShareSide}
        side={sheetSide}
        inDrawer={
          toolsInDrawer
            ? {
                open: shareInDrawer,
                onToggle: () => {
                  if (tabsInDrawer) return pressToolTab("share");
                  setRootsOpen(false);
                  setListenInDrawer(false);
                  setShareInDrawer((o) => !o);
                },
              }
            : undefined
        }
      />
      {selectedKey && (
        <DrawerTool
          glyph="⚑"
          caption={t.vdBookmark}
          label={t.vdBookmarkAria(t.ayahLabel(selectedKey) ?? selectedKey)}
          onClick={() => {
            const at = resolver?.resolve(selectedKey)?.page;
            if (at !== undefined) dropOn(at, selectedKey);
          }}
        />
      )}
      <QulTrigger
        selectedKey={selectedKey}
        label={selectedKey ? (t.ayahLabel(selectedKey) ?? selectedKey) : null}
        caption={t.vdQul}
      />
      {/* The fuller drawer of options A and B: what C keeps for its hold. */}
      {selectedKey && verseGestures !== "c" && (
        <>
          {RECITATION && (
          <DrawerTool glyph={"⏭\uFE0E"} caption={t.vdPlayTo} label={t.vdPlayToAria(t.ayahLabel(selectedKey) ?? selectedKey)} onClick={() => startPlayTo(selectedKey)} />
          )}
          <DrawerTool glyph="✎" caption={t.vdMark} label={t.vdMarkAria(t.ayahLabel(selectedKey) ?? selectedKey)} onClick={() => markVerse(selectedKey)} />
          <DrawerTool glyph={"✍\uFE0E"} caption={t.vdNote} label={t.vdNoteAria(t.ayahLabel(selectedKey) ?? selectedKey)} onClick={() => noteOnVerse(selectedKey)} />
          <DrawerTool glyph="⧉" caption={trail.length > 0 ? t.vdCopyTrail : t.vdCopy} label={(trail.length > 0 ? t.vdCopyTrailAria : t.vdCopyAria)(t.ayahLabel(selectedKey) ?? selectedKey)} onClick={() => copyVerse(selectedKey)} />
          <DrawerTool glyph="↝" caption={t.vdJump} label={t.vdJumpAria(t.ayahLabel(selectedKey) ?? selectedKey)} onClick={() => askJumpFrom(selectedKey)} />
        </>
      )}
    </>
  );

  // The owner's own count of what gets used (docs/design/feature-usage.md):
  // one use each time a thing opens, by name only, kept on this device.
  useCountChange("turn-page", page);
  useCountUse(openDirection !== null ? "lookalikes" : null);
  useCountUse(commentaryOpen ? "commentary" : null);
  useCountUse(rootsOpen ? "roots" : null);
  useCountUse(shareCardTop !== null ? "share" : null);
  useCountUse(jumperOpen ? "go-to" : null);
  useCountUse(zoom > 1.01 ? "zoom" : null);
  useCountUse(verseMenu !== null || verseMenuAt !== null ? "verse-menu" : null);
  useCountUse(wordOpen !== null ? "word-parts" : null);
  useCountUse(revisionOpen ? "opened-map" : null);
  useCountUse(legendOpen ? "tajweed-key" : null);
  useCountUse(editionOpen ? "edition" : null);
  useCountUse(colophonOpen ? "info-panel" : null);

  // The calendar's review and meaning rings (docs/design/calendar-look.md): a
  // page stayed on with the mistake pen in hand, a verse with its meaning open.
  // An open book holds two pages, so the second is due after twice the stay.
  const reviewing = (p: number | null | undefined): string | null =>
    (p && tool === "mistake" && manifest?.pages.find((m) => m.page === p)?.polygons[0]?.key) || null;
  const beside = bookOpen ? spreadOf(page, totalPages) : null;
  const facingPage = beside ? (beside.right === page ? beside.left : beside.right) : null;
  useWork("review", reviewing(page), page, REVIEW_MS);
  useWork("review", reviewing(facingPage), facingPage ?? 0, 2 * REVIEW_MS);
  // What takes the note's place in the drawer while it waits beneath.
  const noteWaits = openChip || rootsOpen || discussedOpen || answersOpen || verseMenuAt || (verseMenu && !sheetSide);
  const noteShown = COMMENTARY && commentaryOpen && hasCommentary && !noteWaits && !introSheet;
  useWork("meaning", noteShown ? selectedKey : null, page, MEANING_MS);

  // What each tool shows inside the verse's drawer, as a tab.
  const drawerTool = (tab: DrawerTab): ReactNode =>
    tab === "listen" && selectedKey ? (
      <ListenOptions
        label={t.ayahLabel(selectedKey) ?? selectedKey}
        way={listenWay}
        onWay={(way) => {
          setListenWay(way);
          rememberListenWay(way);
        }}
        onPlayTo={() => startPlayTo(selectedKey)}
      />
    ) : tab === "share" ? (
      <Later>
        <ShareInDrawer state={selectedKey ? currentState : null} hasTrail={trail.length > 0} pitch={PITCH} />
      </Later>
    ) : tab === "roots" && rootFamilies !== null ? (
      <Later>
        <RootLens
          draft={rootSource === "draft"}
          inline
          families={rootFamilies}
          loading={rootsLoading}
          curated={curatedRoots}
          canHop={canHop}
          onHop={handleRootHop}
          onHopEdge={handleHop}
          onClose={() => closeTab("roots")}
        />
      </Later>
    ) : tab === "looks" && selectedKey ? (
      <LookalikeSections chips={railChips} fromKey={selectedKey} canHop={canHop} onHop={handleHop} onClose={() => closeTab("looks")} />
    ) : null;

  return (
    // The chrome reads in the UI language's direction — every offset in the
    // stylesheet is a logical property, so the flip is the whole change. What
    // does *not* flip is below: the stage, the rail and the trail are pinned
    // RTL because they are furniture around a mus'haf, not around a sentence.
    <MarkUndoContext.Provider value={markUndo}>
    <FullScreenContext.Provider value={fullInBar}>
    <div className={styles.app} dir={dir} data-full={full || undefined} data-bars-away={(barsAway && !full) || undefined}data-full-tools={keepTools ? fullTools : undefined} data-full-side={keepTools ? penSide : undefined} data-full-touch={touchFullNow ?? undefined} data-pages={appPages === "row" ? "" : undefined} data-note-stands={(noteStanding && noteCorner !== null) || undefined}>
      <header className={styles.chrome} data-top-bar>
        {/* The wordmark is the colophon's opener. Publishing this app conveys
            it (GPL §6), so the source offer and the four source credits have to
            be reachable from the running page — and the chrome already carries
            ⌖, ▤, the skin switch and its legend. A fifth button would
            take thumb-width from navigation to say "about"; the wordmark was
            decoration, and "about" is what a wordmark is always allowed to be. */}
        <button
          type="button"
          className={styles.brand}
          aria-label={spokenName(t.about, t.tagline, t.sep)}
          aria-haspopup="dialog"
          onClick={() => setColophonOpen(true)}
        >
          {/* The name and the tagline follow the UI language: «حفظ · مِلاحة
              للحُفّاظ» in Arabic, "Hifth · Navigation for huffaz" in English. The
              wordmark is chrome, not scripture — the note under the language
              switch already promises only the mus'haf and the verse text stay
              Arabic — and English prose throughout the app (the colophon, its
              title) already calls it "Hifth". No `lang`/`dir` override here, so
              each inherits the header's own direction. The golden images are
              recorded in Arabic (playwright's default locale), so the wordmark
              there is unchanged; `lang.spec.ts` is where the English wordmark is
              asserted. */}
          <span className={styles.mark} aria-hidden="true">
            {t.wordmark}
          </span>
          <span className={styles.tagline}>{t.tagline}</span>
        </button>
        {/* The chip already meant *where am I*; pressing it now also answers
            *where have I been*. It opens the revision map rather than a sixth
            header button because the chrome has no room for one — `e2e/chrome-fit`
            holds this header inside 320px with seventeen pixels to spare, which
            is the same constraint that put the colophon behind the wordmark. It
            still shows the page, unchanged, at the same width. */}
        <button
          type="button"
          className={styles.pageId}
          aria-label={t.mapOpen(page)}
          aria-haspopup="dialog"
          onClick={() => {
            setRevisionAt(undefined);
            setRevisionOpen(true);
          }}
        >
          <span className={styles.pageLabel}>{t.pageWord}</span>
          <span className={`${styles.pageNum} numeric`}>{t.num(page)}</span>
        </button>
        {/* Wayfinding lives in the chrome because it is always available: the
            keyboard has `/`, and a touch device needs something to press. */}
        {!onBar && (
          <button
            type="button"
            className={styles.chromeBtn}
            aria-label={t.goToLong}
            aria-haspopup="dialog"
            onClick={() => setJumperOpen(true)}
          >
            ⌖
          </button>
        )}
        {/* In English on a narrow screen (a small phone, an iPad's split view)
            the bar has no room for this one, so it steps aside and the info
            panel's "Choose the mus'haf" is the way there (launch item 41,
            e2e/chrome-fit.spec.ts). */}
        <button
          type="button"
          className={`${styles.chromeBtn} ${styles.mushafBtn}`}
          aria-label={t.mushaf}
          aria-haspopup="dialog"
          onClick={() => setEditionOpen(true)}
        >
          ▤
        </button>
        {/* The skin switch sits in the chrome, next to the other always-on
            controls: it is a way of *reading* the page, not a per-selection
            action, and its beta badge has to be visible before it is used. */}
        {settingsAt === "drawer" ? (
          // The same two controls, behind one button (ayah-drawer ①). Stacked,
          // since a drawer is a column, not a row.
          <SettingsDrawer open={settingsOpen} onOpen={setSettingsOpen} tag={drawerMarks === "tag"}>
            <SkinToggle skin={skin} onChange={setSkin} onOpenLegend={() => setLegendOpen(true)} />
            <DesktopChrome
              pageMode={pageMode}
              onPageMode={handlePageMode}
              zoom={zoom}
              onZoom={handleZoom}
              zoomNow={zoomNow}
              stacked
              part={onBar ? "lang" : "all"}
            />
          </SettingsDrawer>
        ) : (
          <SkinToggle
            skin={skin}
            onChange={setSkin}
            onOpenLegend={() => setLegendOpen(true)}
          />
        )}
        {/* The controls a phone had no room for — the language switch (buried in
            the colophon sheet because the header has seventeen pixels of slack
            at 320px) and the keyboard map (which a phone cannot reach at all).
            Hidden by CSS below the breakpoint, so it costs this row nothing:
            `display: none` keeps it out of both the intrinsic width and the
            accessibility tree, which is what chrome-fit and the aria snapshots
            measure. See docs/decisions/desktop-vs-mobile.md rows 3 and 13. */}
        {settingsAt === "bar" && (
          <DesktopChrome
            pageMode={pageMode}
            onPageMode={handlePageMode}
            zoom={zoom}
            onZoom={handleZoom}
            zoomNow={zoomNow}
            part={onBar ? "lang" : "all"}
          />
        )}
        {/* No install button here. There used to be one, and it was a ~126px
            text pill in a row that could not afford 126px on any phone — on
            Android, the one platform where it ever rendered, it was the single
            largest thing in the chrome. It also said nothing OfflineNotice does
            not already say better: the `install-prompt` notice fires the same
            `promptInstall()`, gives the reason (the pages you visited stay on
            your device), and can be dismissed. A permanent navigation row is
            the wrong lane for a promo that disappears the moment it is used. */}
      </header>

      {/* Offline durability, when there is something honest to say about it:
          a capped quota, a missing install, a denied persist(). Silent when
          storage is persisted — the good case earns no chrome.

          Held while the coach strip is up. Both are strips in the layout, and
          both were right to be: neither may cover an ayah. Stacked they cost
          226px on a 412×839 phone — the stage drops from 713px to 487px, a
          third of it, on exactly the visit where a reader is deciding what
          this app is. So they take turns, and the teaching goes first: one
          asks for a tap now, the other warns about eviction that may never
          come.

          Always held in the pitch build: it is shown to visitors in a room,
          who are judging the page, and storage that may be cleared next week is
          nothing they need to hear about.

          Held in full screen too (2026-11-14, backlog full-screen-install-notice):
          on an iPhone before install it took about 160 points of the page the
          reader had asked to see whole. It is a notice they can act on, so it
          comes back with the bars rather than being dismissed. */}
      <OfflineNotice
        // Larger text (rough build): on a phone, the grown top bar, this banner and
        // the grown verse drawer left no room for the verse on the iPhone SE
        // (2026-11-20), so the banner waits while a verse's drawer is open.
        hold={coachUp || PITCH || full || (!!import.meta.env.VITE_TEXT_GROW && phone && drawerUp && document.documentElement.dataset.textGrow !== undefined)}
        onShowPacks={() => {
          setRevisionAt("juz");
          setRevisionOpen(true);
        }}
      />

      {/* A link that went nowhere. Not held by the tips strip, the pitch or full
          screen like the strip above: it answers what the reader just did, and
          without it the tap looks ignored. It never repeats the link's words.
          Drawn in the offline strip's own styles, so it adds one sentence and
          no stylesheet. */}
      {nowhere && (
        <div className={`${noticeStyles.notice} ${noticeStyles.oneLine}`} role="status" data-notice="link-nowhere">
          <div className={noticeStyles.text}>
            <span className={noticeStyles.body}>{t.linkNowhere}</span>
          </div>
          <div className={noticeStyles.actions}>
            <button
              type="button"
              className={noticeStyles.dismiss}
              onClick={() => setNowhere(false)}
              aria-label={t.dismissNotice}
            >
              {t.dismiss}
            </button>
          </div>
        </div>
      )}

      {tip && (
        <p className={styles.toolTip} dir={dir} data-tool-tip={tip}>
          <ToolIcon tool={tool} />
          <span>{tipWords}</span>
        </p>
      )}

      {/* The three verbs, once, in the layout rather than over the page — the
          first tap it teaches has to land while the strip is still up. */}
      <CoachMarks
        ready={resolver !== null}
        open={coachUp}
        onDismiss={() => setCoachUp(false)}
      />

      {/* Pinned RTL, in both languages. The mus'haf is read right-to-left, the
          page-turn convention follows it (Loop 1's decision), and the hop rail
          anchors to `inset-inline-start` — under an LTR chrome the rail would
          swap to the side the reader's thumb is not on and the arrow keys would
          argue with the page. */}
      {/* Its own row above the book, not floated over it: floated, it sat on
          the page's first line. */}
      {resolver && desktop && homeNow === "strip" && (
        <PageToolbar
          tool={tool}
          locked={locked}
          onTool={chooseTool}
          pen={pen}
          onPen={choosePen}
          tools={barTools}
          aim={markAim}
          end={railAt === "tools" ? hopRail(undefined, "tools") : undefined}
          helpLine={toolHelp === "line" || (toolHelp === "hover" && touchScreen)}
        />
      )}
      {resolver && pencilPens && (
        <Later>
        <PenHomeAt
          at={pencilPens}
          onClose={closePencilPens}
          layout={tipPens}
          tool={tool}
          locked={locked}
          onTool={chooseTool}
          pen={pen}
          onPen={choosePen}
          tools={barTools}
          aim={markAim}
        />
        </Later>
      )}
      {resolver && desktop && homeNow === "float" && <Later><PenHomeFloat tool={tool} locked={locked} onTool={chooseTool} pen={pen} onPen={choosePen} tools={barTools} aim={markAim} /></Later>}
      {resolver && desktop && homeNow === "side" && <Later><PenHomeSide tool={tool} locked={locked} onTool={chooseTool} pen={pen} onPen={choosePen} tools={barTools} aim={markAim} side={penSide} full={keepTools ? fullTools : undefined} /></Later>}
      {resolver && !desktop && phoneBar === "a" && <PhoneToolbarA tool={tool} locked={locked} onTool={chooseTool} />}
      <main
        ref={roomRef}
        className={styles.main}
        dir="rtl"
        /* The bookmark tool's tap on a page's margin, where there is no ayah to
           hear it. A tap on an ayah has already been taken by `handleSelect`,
           which put the tool down, so this sees "select" and does nothing. */
        onClick={(e) => {
          if (toolRef.current !== "bookmark") return;
          const leaf = (e.target as Element).closest?.("[data-page]");
          const p = Number(leaf?.getAttribute("data-page"));
          if (p > 0) dropWithTool(p);
        }}
      >
        {resolver && (
          <>
            {/* At desktop width the stage is one leaf of an open mus'haf: the
                lower page number on the right, the next page to its left, and
                the facing leaf drawn as *absent* when this build does not hold
                it — which for hafs-kfqc is now never, since Loop 4b vendored all
                604. Below the breakpoint this renders the stage alone and
                nothing else changes. docs/design/desktop.md. */}
            <PageSpread
              enabled={desktop}
              page={page}
              total={totalPages}
              available={pageTurns.pages}
              bookRef={bookRef}
              /* `desktop &&` is belt and braces — below the breakpoint the
                 spread renders its child alone and never reads this. It stays
                 because the mode is now the reader's own standing answer rather
                 than a flag a gesture sets: it survives a trip down to phone
                 width and back, which is what an explicit control should do, and
                 which is exactly why the guard has to be here rather than in the
                 state. */
              solo={desktop && pageMode === "one"}
              /* The grabbable fore-edges. Only above the breakpoint is there a
                 book with two outer edges to grab; the phone still turns by
                 swiping the leaf itself, so it gets no rails and keeps its
                 gesture. */
              /* The look-alike chips, on the desk just outside the live page's
                 outer edge rather than out at the window's corner. */
              beside={roomBeside ? (side) => hopRail(side) : undefined}
              onDeskRoom={setDeskRoom}
              besideSide={besideSide}
              edgeRails={
                desktop ? (
                  <Later>
                  <EdgeGrabRails
                    driver={edgeTurn}
                    aside={pointsAtWords}
                    peel={
                      manifest
                        ? peelPagesOf(manifest.edition, page, totalPages, pageTurns.pages, (p) => {
                            // The same words the page prints above and below itself
                            // (PageStage's printRunningHeads), for the real-page turn.
                            const opens = resolver ? (pageSpan(resolver, p)?.first ?? null) : null;
                            return {
                              surah: opens ? t.surahName(opens.surah) : "",
                              juz: opens ? t.juzN(juzOf(opens.surah, opens.ayah)) : "",
                              page: t.num(p),
                            };
                          }, (p) => bookmarksOnPage(bookmarks, p).map((b) => b.name))
                        : undefined
                    }
                    turnStyle={turnStyle}
                    opening={page}
                    playRef={playTurnRef}
                    // A turn begun on a card over the edge puts every card over
                    // the facing page away (settings: grab the edge through it).
                    onGrabThrough={() => {
                      setOpenDirection(null);
                      setSelectedRange(null);
                      setRootsOpen(false);
                      setDiscussedFor(null);
                      setAnswersFor(null);
                      if (introSheet) setIntroSurah(null);
                      else setCommentaryOpen(false);
                    }}
                  />
                  </Later>
                ) : undefined
              }
              renderFacing={(facing) => (
                /* The facing leaf gets its own stage rather than a second
                   visible host inside the current one: PageStage's whole
                   correctness argument is that there is exactly one imperative
                   write path to one visible host, and two transforms inside it
                   is a bigger change than two instances beside each other.
                   Its ref carries one thing only — magnification, so the opening
                   grows as a pair (`facingStageRef`). It is still not how the
                   book is *steered*: a hop or a turn goes through the live stage,
                   and a landing on this leaf would relocate the reader here
                   anyway, at which point the two swap roles through `page`.
                   Handlers are shared so an ayah on the facing leaf is as
                   tappable as one on this leaf. */
                <PageStage
                  key={facing}
                  ref={facingStageRef}
                  resolver={resolver}
                  page={facing}
                  total={totalPages}
                  mountedPages={[facing]}
                  /* Its share of the book's DOM budget, not a budget of its
                     own: two stages each holding the full cap is a desktop
                     reader holding twice what a phone reader does, silently
                     (`docs/performance.md` ④). It asks for one page and never
                     receives hop targets, so its share is the smaller one. */
                  pageBudget={spreadBudget().facing}
                  label={t.pageN(facing)}
                  selectedKey={selectedKey}
                  heardKey={audio.runKey}
                  runMark={runMark}
                  breadcrumbKey={breadcrumbKey}
                  rangeKeys={selectedRange}
                  onSelect={handleVerse}
                  onCornerHold={setCornerMenu}
                  onSelectRange={handleSelectRange}
                  /* Both leaves, unlike `dragToTurn`: a word run is a question
                     about the ayah that is selected, and on a spread that ayah
                     is as often printed on this leaf as on the other one. */
                  onSelectWords={handleSelectWords}
                  markedWords={markedWords}
                  onClearWords={clearMarkedWords}
                  onTurn={stepPage}
                  onPinchZoom={pinchedFacing}
                  onPan={pannedFacing}
                  onPinchWheel={pinchedWheel}
                  startZoom={facingStartZoom}
                  /* Both leaves, for the same reason `onTurn` is on both: a
                     wheel over the facing page that did nothing would read as a
                     dead half of the book. */
                  onJuzTurn={stepJuz}
                  /* The wheel, yes; a drag, no. Only the stage App holds a ref
                     to can be handed a tracked band, and a second fold drawn
                     into the same book is the one thing §3.4 forbids. */
                  dragToTurn={false}
                  bound
                  tool={tool}
                  notes={notes}
                  noteLabel={noteLabel}
                  verseDots={verseDots}
                  verseDotLabel={t.verseInNotes}
                  paintIntro={paintIntro}
                  onOpenIntro={openIntro}
                  paintVerses={paintVerses}
                  onOpenVerseMenu={openVerseMenu}
                  confusionMarks={confusionMarks}
                  confusionMarkLabel={t.jumpsFrom}
                  waslMarksOf={waslMarksOf}
                  waslMarkLabel={t.jumpsAtWasl}
                  jumpArrows={shownArrows}
                  jumpArrowLabel={t.jumpArrowLabel}
                  jumpArrowEnd={t.jumpArrowEnd}
                  onJump={onJump}
                  onOpenVerseNotes={openVerseNotes}
                  onOpenJumps={openJumps}
                  onPlaceNote={placeNote}
                  onOpenNote={setNoteOpenId}
                  onErase={erase}
                  onMarkWord={markWord}
                onPickSign={pickSignNote}
                onOpenWord={openWord}
                openWordsOf={openWordsOf}
                onCrop={setCrop}
                  labelFor={(key) => t.ayahAria(t.ayahLabel(key) ?? key)}
                  skin={skin}
                  tajweedLookup={tajweed?.lookup ?? null}
                  overlay={ribbonsFor(facing)}
                />
              )}
            >
              <PageStage
                ref={stageRef}
                onSlack={reportSlack}
                onOpened={pageOpened}
                // A card beside one page covers its side, not its foot: the
                // page moves clear of it, and lifting it as well left a band
                // of empty stage under the page. Held upright on a screen wide
                // enough for the share card to stand in the corner (an iPad), it
                // still covers the page's foot, so the page lifts the verse
                // above it: told nothing, it left the verse under the card, its
                // first word included (plan item 40).
                coverTop={
                  desktop && sideCard
                    ? null
                    : highestTop(noteCorner ? null : coverTop, shareTop ?? (upright ? shareCardTop : null), listCorner ? null : listTop, drawerTop, wordTop)
                }
                coverSide={sideCard}
                onLiftShort={liftShort}
                railBottom={railBottom}
                resolver={resolver}
                page={page}
                total={totalPages}
                mountedPages={mountedPages}
                /* Only on a spread is there a second leaf to share with; below
                   the breakpoint this stage is the whole book, so it is the
                   whole budget. */
                pageBudget={desktop ? spreadBudget().reading : MOUNTED_PAGE_CAP}
                label={t.pageN(page)}
                selectedKey={selectedKey}
                heardKey={audio.runKey}
                runMark={runMark}
                introSurah={introSheet ? introSurah : null}
                breadcrumbKey={breadcrumbKey}
                rangeKeys={selectedRange}
                onSelect={handleVerse}
                onCornerHold={setCornerMenu}
                onSelectRange={handleSelectRange}
                onSelectWords={handleSelectWords}
                markedWords={markedWords}
                onClearWords={clearMarkedWords}
                /* Every turn ends where the arrow keys end — one `stepPage`, so
                   a wheel turn, a dragged turn and a keyed turn cannot drift
                   apart. Both stages get it: on a spread the facing leaf is as
                   much the book as this one, and a wheel over it that did
                   nothing would read as a dead half of the page. */
                onTurn={stepPage}
                onPinchZoom={pinchedLive}
                onPan={pannedLive}
                onPinchWheel={pinchedWheel}
                onJuzTurn={stepJuz}
                /* And the drag needs to know where it *would* land before it
                   lands, so the fold under the finger is drawn for the pair the
                   release will actually produce — the inventory's pair. With
                   7/9/19 that was not `page ± 1`; with all 604 vendored it is,
                   and this stays because the next edition will be partial. */
                turnTargetOf={pageAfter}
                labelFor={(key) => t.ayahAria(t.ayahLabel(key) ?? key)}
                skin={skin}
                tajweedLookup={tajweed?.lookup ?? null}
                overlay={ribbonsFor(page)}
                /* On the desktop spread the page turns by its fore-edge, not by
                   a swipe across its middle: the edge rails drive the fold, and
                   the stage's own swipe-to-turn is off so a drag through the
                   text is free to pan and select. The phone keeps the swipe —
                   it has no rails and no edge to spare — and so does one page
                   on a touch screen, such as a large iPad held upright: one
                   page has no rails either, and a finger expects to swipe. */
                dragToTurn={!desktop || (pageMode === "one" && touchScreen)}
                /* Only the live stage turns pages, and only on a desktop
                   spread does the fold belong to something wider than it. */
                foldTarget={desktop ? bookRef : null}
                turnStyle={turnStyle}
                bound={desktop && pageMode === "two"}
                tool={tool}
                notes={notes}
                noteLabel={noteLabel}
                verseDots={verseDots}
                verseDotLabel={t.verseInNotes}
                paintIntro={paintIntro}
                onOpenIntro={openIntro}
                paintVerses={paintVerses}
                onOpenVerseMenu={openVerseMenu}
                confusionMarks={confusionMarks}
                confusionMarkLabel={t.jumpsFrom}
                waslMarksOf={waslMarksOf}
                waslMarkLabel={t.jumpsAtWasl}
                jumpArrows={shownArrows}
                jumpArrowLabel={t.jumpArrowLabel}
                jumpArrowEnd={t.jumpArrowEnd}
                onJump={onJump}
                onOpenVerseNotes={openVerseNotes}
                onOpenJumps={openJumps}
                onPlaceNote={placeNote}
                onOpenNote={setNoteOpenId}
                  onErase={erase}
                onMarkWord={markWord}
                onPickSign={pickSignNote}
                onOpenWord={openWord}
                openWordsOf={openWordsOf}
                onCrop={setCrop}
              />
            </PageSpread>
            {/* On a phone the chips float in the stage's top corner. Above the
                breakpoint the spread places them itself, on the desk beside the
                live page (`beside`, above). */}
            {!desktop && railAt === null && hopRail()}
            <HopPopover
              chip={openChip}
              fromKey={selectedKey}
              side={sheetSide}
              canHop={canHop}
              onHop={handleHop}
              onClose={() => setOpenDirection(null)}
              onCover={setListTop}
              onSide={setListSide}
            />
            {highlightMounted && (
            <Later>
            <HighlightMenu
              rangeKeys={selectedRange}
              hops={rangeHops}
              side={sheetSide}
              canHop={canHop}
              onHop={handleRangeHop}
              shareState={currentState}
              onClear={handleClearCurrent}
              // Dismissing the menu drops the highlight with it: a wash with no
              // menu would be a dead end (nothing re-opens it but a fresh drag).
              onClose={() => setSelectedRange(null)}
            />
            </Later>
            )}
            {REFERENCES && discussedOpen && selectedKey && (
              <Later>
                <DiscussedIn
                  verseKey={selectedKey}
                  side={sheetSide}
                  onClose={() => setDiscussedFor(null)}
                  onCover={setListTop}
                  onSide={setListSide}
                  shelf={PITCH ? bookShelf : undefined}
                />
              </Later>
            )}
            {TEACHERS && answersOpen && selectedKey && (
              <Later>
                <TeacherAnswers verseKey={selectedKey} side={sheetSide} onClose={() => setAnswersFor(null)} onCover={setListTop} onSide={setListSide} />
              </Later>
            )}
            {rootsMounted && !toolsInDrawer && (
              <Later>
                <RootLens
                  draft={rootSource === "draft"}
                  families={rootFamilies}
                  loading={rootsLoading}
                  side={sheetSide}
                  curated={curatedRoots}
                  canHop={canHop}
                  onHop={handleRootHop}
                  onHopEdge={handleHop}
                  onClose={() => setRootsOpen(false)}
                  onCover={setListTop}
                  onSide={setListSide}
                />
              </Later>
            )}
            {COMMENTARY && (
              <CommentarySheet
                // One drawer for a verse at a time: a chip's list or the root
                // lens takes the note's place, and closing it brings the note
                // back (commentaryOpen stays true underneath). Both used to
                // stack, squeezing the page on a phone and hiding the list
                // under the note on a spread. A long press's menu waits the
                // same way where the note is a card over the page's foot.
                entry={
                  noteWaits
                    ? null
                    : (introSheet ?? (commentaryOpen ? commentaryEntry : null))
                }
                side={sheetSide}
                roads={introSheet ? [] : commentaryRoads}
                moreRoads={introSheet ? [] : commentaryMore}
                canHop={canHop}
                onHop={handleHop}
                onGo={hopTo}
                onCover={setCoverTop}
                onSide={setNoteSide}
                onTall={setNoteTall}
                onStandTop={setNoteStandTop}
                onClose={() => (introSheet ? setIntroSurah(null) : setCommentaryOpen(false))}
                creditNote={studyQuran ? t.pitchCredit : undefined}
                sigla={studyQuran ? pitchKey : NO_SIGLA}
                discussed={
                  PITCH && REFERENCES && discussedCount > 0 && selectedKey && !introSheet ? (
                    <Later>
                      <DiscussedInTrigger inNote verseKey={selectedKey} count={discussedCount} onOpen={() => setDiscussedFor(selectedKey)} />
                    </Later>
                  ) : null
                }
                library={PITCH ? <Later><LibraryDoor change onOpen={() => setLibraryOpen(true)} /></Later> : null}
                back={
                  breadcrumbKey && !introSheet
                    ? {
                        label: t.ayahLabel(breadcrumbKey) ?? breadcrumbKey,
                        onBack: () => handleBeadBack(trail.length - 1),
                      }
                    : noteAwayKey && !introSheet
                      ? { label: t.ayahLabel(noteAwayKey) ?? noteAwayKey, onBack: backToNote }
                      : null
                }
                listen={
                  audio.runKey
                    ? {
                        label: t.ayahLabel(audio.runKey) ?? audio.runKey,
                        playing: audio.phaseFor(audio.runKey) !== "idle" && audio.phaseFor(audio.runKey) !== "error",
                        glyph: listenGlyph(audio.phaseFor(audio.runKey)),
                        onToggle: () => audio.runKey && audio.toggle(audio.runKey),
                      }
                    : null
                }
              />
            )}
          </>
        )}
      </main>

      {jumperMounted && (
        <Later>
          <Jumper
            open={jumperOpen || jumpNaming !== null}
            onJump={(target) => {
              if (!jumpNaming) return handleJump(target);
              if (!resolver) return;
              saveJump(jumpNaming.from, formatAyahKey(resolver.edition, target.surah, target.ayah), jumpNaming.kind);
            }}
            onClose={() => {
              setJumperOpen(false);
              setJumpNaming(null);
              setJumpRenaming(null);
            }}
          />
        </Later>
      )}
      {jumpAsking && (
        <JumpPicker
          head={(jumpAsking.kind === "slip" ? t.slipWhere : t.jumpWhere)(jumpAsking.from.key)}
          anchor={jumpAsking.at}
          choices={jumpChoices(adjacency?.hopsForKey(jumpAsking.from.key) ?? [], jumpAsking.from.key, t)}
          notSure={t.jumpNotSure}
          another={t.jumpAnother}
          onPick={(to) => saveJump(jumpAsking.from, to, jumpAsking.kind)}
          onNotSure={() => saveJump(jumpAsking.from, null, jumpAsking.kind)}
          onAnother={() => {
            setJumpNaming({ from: jumpAsking.from, kind: jumpAsking.kind });
            setJumpAsking(null);
          }}
          onClose={closeJumpAsking}
        />
      )}
      {/* CC BY 4.0's condition, discharged where a reader can see it — the
          licence the rule spans ship under requires the credit to travel with
          the work, not just with the repo. */}
      {legendMounted && TAJWEED && (
        <Later>
          <TajweedLegend
            open={legendOpen}
            counts={tajweedCounts}
            page={page}
            selection={tajweedSelection}
            onSide={setKeySide}
            side={sheetSide}
            credit={{
              text: t.tajweedCredit,
              href: "https://github.com/cpfair/quran-tajweed",
            }}
            onClose={() => setLegendOpen(false)}
          />
        </Later>
      )}
      {editionMounted && (
        <Later>
          <EditionPicker
            open={editionOpen}
            current={manifest?.edition ?? ""}
            currentKey={selectedKey}
            concordance={concordance}
            onSelect={handleEditionSelect}
            onClose={() => setEditionOpen(false)}
          />
        </Later>
      )}
      {colophonMounted && (
        <Later>
          <Colophon
            open={colophonOpen || settingsPage}
            asPage={settingsPage && !colophonOpen}
            marks={copyMarks}
            teachers={
              TEACHERS
                ? (look) => (
                    <Later>
                      <MyTeachers notes={notes} jumps={confusions} {...look} onGo={closeInfo} />
                    </Later>
                  )
                : undefined
            }
            contributors={REFERENCES ? (look) => <Later><Contributors {...look} /></Later> : undefined}
            library={PITCH ? <Later><LibraryDoor onOpen={() => setLibraryOpen(true)} /></Later> : undefined}
            onClose={closeInfo}
            appPages={appPages}
            onAppPages={chooseAppPages}
            fisheye={fisheye}
            onToggleFisheye={toggleFisheye}
            draftRoots={draftRoots}
            turnStyle={turnStyle}
            onTurnStyle={chooseTurnStyle}
            verseGestures={verseGestures}
            onVerseGestures={chooseVerseGestures}
            drawerTools={drawerTools}
            onDrawerTools={chooseDrawerTools}
            beatenOffer={beatenOffer}
            onBeatenOffer={chooseBeatenOffer}
            drawerGlow={drawerGlow}
            onDrawerGlow={chooseDrawerGlow}
            fullScreenTools={desktop ? fullTools : undefined}
            onFullScreenTools={chooseFullTools}
            touchFullTools={desktop ? undefined : touchFull}
            onTouchFullTools={chooseTouchFull}
            toolHelp={toolHelp}
            onToolHelp={chooseToolHelp}
            settingsAt={settingsAt}
            onSettingsAt={chooseSettingsAt}
            drawerMarks={drawerMarks}
            onDrawerMarks={chooseDrawerMarks}
            wordTap={wordTap}
            onWordTap={chooseWordTap}
            runMark={runMark}
            onRunMark={chooseRunMark}
            arrowShowing={arrowShowing}
            onArrowShowing={chooseArrowShowing}
            sliderBack={sliderBack}
            onSliderBack={chooseSliderBack}
            pageCount={pageCount}
            onPageCount={choosePageCount}
            newLayout={newLayout}
            onNewLayout={chooseNewLayout}
            readingBars={readingBars}
            onReadingBars={chooseReadingBars}
            scopeLook={scopeLook}
            onScopeLook={chooseScopeLook}
            markTools={markTools}
            onMarkTools={chooseMarkTools}
            toolChoice={toolChoice}
            onToolChoice={chooseToolChoice}
            allTools={allTools}
            eraserPlace={desktop ? eraserPlace : undefined}
            onEraserPlace={desktop ? chooseEraserPlace : undefined}
            mistakeTap={mistakeTap}
            onMistakeTap={chooseMistakeTap}
            mistakeAsk={mistakeAsk}
            onMistakeAsk={chooseMistakeAsk}
            calendarLook={calendarLook}
            onCalendarLook={chooseCalendarLook}
            shareLook={shareLook}
            onShareLook={chooseShareLook}
            penHome={desktop ? penHome : undefined}
            onPenHome={desktop ? choosePenHome : undefined}
            // Only the iPad app has a pencil to squeeze: the same app on an
            // iPhone, or one that names no device, offers no setting for it.
            tipPens={nativeInfo()?.device === "ipad" ? tipPens : undefined}
            onTipPens={chooseTipPens}
            pensLayout={tipPens}
            penSide={desktop ? penSide : undefined}
            onPenSide={desktop ? choosePenSide : undefined}
            railHome={desktop ? railHome : undefined}
            onRailHome={desktop ? chooseRailHome : undefined}
            spread={desktop}
            onShowTips={() => {
              setColophonOpen(false);
              setCoachUp(true);
            }}
            onOpenEditions={() => {
              setColophonOpen(false);
              setEditionOpen(true);
            }}
          />
        </Later>
      )}
      {/* `onGoToPage` is the app's own page-turner, handed over unchanged: a
          press on a map cell is a jump, and everything a jump owes — refusing an
          unvendored page, cancelling one in flight, saying where it landed —
          already lives in `goToPage`. A second route to a page would be a second
          announcer, and the two would drift. */}
      {revisionMounted && (
        <Later>
          <RevisionMap
            open={revisionOpen}
            onClose={() => setRevisionOpen(false)}
            pages={manifest?.pages ?? []}
            edition={manifest?.edition ?? ""}
            totalPages={totalPages}
            page={page}
            onGoToPage={goToPage}
            openAt={revisionAt}
            withMeaning={COMMENTARY}
          onGoToVerse={goToJumpFrom}
          >
            <BookmarkShelf
              bookmarks={bookmarks}
              onOpen={openFromShelf}
              onClearSurah={(surah) => {
                const next = clearSurah(bookmarks, surah);
                commitBookmarks(next, t.bmCleared(bookmarks.length - next.length));
              }}
              onClearAll={() => commitBookmarks([], t.bmCleared(bookmarks.length))}
              onSave={saveBookmarkFile}
              hasNotes={notes.length > 0 || confusions.length > 0}
              onLoad={loadBookmarkFile}
            />
            <NoteShelf notes={noteShelf} onFollow={openNoteOf} />
            <JumpShelf jumps={jumpShelf} dismissed={jumpsDismissed} onGo={goToJumpFrom} onBringBack={bringBackJump} />
          </RevisionMap>
        </Later>
      )}

      {drawerMounted && (
        <Later>
          <BookmarkDrawer
            bookmark={drawerBookmark}
            moveLabel={moveTarget ? (t.ayahLabel(moveTarget.key) ?? t.pageN(moveTarget.page)) : null}
            onRename={(name) => {
              if (!drawerBookmark) return;
              const next = renameBookmark(bookmarks, drawerBookmark.id, name, Date.now());
              const renamed = next.find((b) => b.id === drawerBookmark.id);
              if (renamed && renamed.name !== drawerBookmark.name)
                commitBookmarks(next, t.bmRenamed(renamed.name));
              setDrawerId(null);
            }}
            onMoveHere={() => {
              if (!drawerBookmark || !moveTarget) return;
              commitBookmarks(
                moveBookmark(bookmarks, drawerBookmark.id, moveTarget, Date.now()),
                t.bmMoved(drawerBookmark.name, moveTarget.page),
              );
              setDrawerId(null);
            }}
            onLift={() => {
              if (!drawerBookmark) return;
              commitBookmarks(liftBookmark(bookmarks, drawerBookmark.id), t.bmLifted(drawerBookmark.name));
              setDrawerId(null);
            }}
            onAddAnother={() => {
              if (drawerBookmark) dropOn(drawerBookmark.page);
            }}
            onClose={() => setDrawerId(null)}
          />
        </Later>
      )}

      {/* Pinned RTL with the stage, and for the same reason: the trail reads
          oldest-to-newest in the mus'haf's own direction, and its beads sit
          under the rail they came from. */}
      {/* A row of its own above the bottom line while following a note: it
          takes its height from the page, so it covers no tool and no verse. */}
      {following && followed && (
        <NoteFollow
          title={noteTitle(followed) || t.noteUntitled}
          words={followed.text.split("\n").slice(1).join("\n").trim()}
          at={Math.min(following.at, followed.verses.length - 1)}
          count={followed.verses.length}
          onStep={(at) => followNote(followed.id, at)}
          onStop={stopFollowing}
        />
      )}
      {/* "Hifth has moved": a row of its own above the trail, like the note
          bar, so it covers neither the page bar nor the trail. */}
      <MovedSheet file={bookmarkFileText} onSave={saveBookmarkFile} readPlace={readSeam} readRecord={readRecord} />
      <footer className={styles.trail} aria-label={t.trail} dir="rtl" data-idle={footIdle ? "" : undefined} data-keep-clear="" data-full-keep={touchFullNow === "row" || undefined}>
        {resolver && desktop && homeNow === "bottom" && <Later><PenHomeBottom tool={tool} locked={locked} onTool={chooseTool} pen={pen} onPen={choosePen} tools={barTools} aim={markAim} side={penSide} /></Later>}
        {resolver && !desktop && phoneBar === "b" && <PhoneToolbarB tool={tool} locked={locked} onTool={chooseTool} />}
        {resolver && !desktop && phoneBar === "c" && <PhoneToolbarC tool={tool} locked={locked} onTool={chooseTool} pen={pen} onPen={choosePen} tools={barTools} aim={markAim} />}
        {railAt === "bar" && !railOnDrawer && hopRail(undefined, "bar")}
        {!footIdle && <TrailBeads
          trail={trail}
          currentKey={selectedKey}
          onBeadBack={handleBeadBack}
          onClearCurrent={handleClearCurrent}
          hint={
            toolHelp === "once" && !PITCH
              ? ""
              : tool === "read" || (!desktop && phoneBar !== "c" && tool !== "select")
              ? toolHint(t, tool, touchScreen)
              : // The pitch build's tap opens a Study Quran note, and this line
                // is all a first visit is told (the tips open only from
                // settings), so it says so, in the app's language. Only the
                // book's name is pitch copy; dropped from the public build
                // with PITCH. A mouse is told to click, a finger to tap.
                // Quiet while the tips are up: the first one teaches the same
                // tap, and the screen said it twice.
                PITCH && !coachUp
                ? touchScreen
                  ? t.tapForNote("Study Quran")
                  : t.clickForNote("Study Quran")
                : // The public line was left saying tap to a mouse.
                  touchScreen
                  ? undefined
                  : t.clickHint
          }
        />}
        {verseGestures !== "a" && !desktop && (!onBar || full) && (
          // With the bottom line kept in full screen, its own button is the way back.
          // Under the new layout, Full screen is entered from the page bar and this
          // button stays only as the way back.
          <button type="button" className={styles.fullBtn} data-full-enter="" onClick={() => setFull((f) => !f)}>
            {full ? t.showBars : t.fullScreen}
          </button>
        )}
        {/* Screen-reader-only summary of what the rail is offering. It used to
            read «السورة 2 · 1 روابط» — the surah as a bare number a listener has
            no way to map back to a name, and Latin digits inside an Arabic
            phrase. Every other label in the app says «البقرة» and «٢:٤٨»; the
            one string nobody could see was the one that drifted. */}
        {selectedSurah && (
          <span className="sr-only">
            {t.railSummary(t.surahName(selectedSurah), chips.length)}
          </span>
        )}
      </footer>

      {/* The verse's tools, in one drawer over the bar and the slider (selection
          = D). It steps aside while a sheet it opened is up, and comes back when
          that sheet closes; its × or Escape puts it away until the next verse.
          The number's menu is one of those: it lists the same things, so the
          two never show at once. */}
      <VerseDrawer
        tag={drawerMarks === "tag"}
        label={drawerKey ? (t.ayahLabel(drawerKey) ?? drawerKey) : null}
        open={drawerUp}
        onClose={putDrawerAway}
        end={(!desktop && railAt === "tools") || railOnDrawer ? hopRail(undefined, "tools") : undefined}
        onWhole={setDrawerWhole}
        onPointerRest={restOnDrawer}
        onPointerAway={leaveDrawer}
        tabbed={tabsInDrawer}
        panel={
          tabsInDrawer ? (
            tabInFront && (
              <DrawerTabs
                tabs={openTabs.map((tab) => ({
                  key: tab,
                  name: tab === "looks" ? t.lookalikesTitle : tab === "listen" ? t.vdListen : tab === "roots" ? t.vdRoots : t.vdShare,
                  content: drawerTool(tab),
                }))}
                front={tabInFront}
                onPick={setPickedTab}
                onClose={closeTab}
              />
            )
          ) : toolsInDrawer && listenInDrawer && selectedKey ? (
            <ListenOptions
              label={t.ayahLabel(selectedKey) ?? selectedKey}
              way={listenWay}
              onWay={(way) => {
                setListenWay(way);
                rememberListenWay(way);
              }}
              onPlayTo={() => startPlayTo(selectedKey)}
            />
          ) : toolsInDrawer && shareInDrawer ? (
            <Later>
              <ShareInDrawer state={selectedKey ? currentState : null} hasTrail={trail.length > 0} pitch={PITCH} />
            </Later>
          ) : toolsInDrawer && rootFamilies !== null ? (
            <Later>
              <RootLens
                draft={rootSource === "draft"}
                inline
                families={rootFamilies}
                loading={rootsLoading}
                curated={curatedRoots}
                canHop={canHop}
                onHop={handleRootHop}
                onHopEdge={handleHop}
                onClose={() => setRootsOpen(false)}
              />
            </Later>
          ) : looksInDrawer && selectedKey ? (
            <LookalikeSections
              chips={railChips}
              fromKey={selectedKey}
              canHop={canHop}
              onHop={handleHop}
              onClose={() => setLooksFolded(true)}
            />
          ) : null
        }
        onPanelClose={() => {
          // As tabs, Escape closes the tab in front, one at a time.
          if (tabsInDrawer) return tabInFront && closeTab(tabInFront);
          // Escape folds the tool on show: another tool first, then the look-alikes.
          if (looksShowing) setLooksFolded(true);
          setRootsOpen(false);
          setShareInDrawer(false);
          setListenInDrawer(false);
        }}
        onCover={setDrawerTop}
        keepClear={() => litVerse(railBottom)}
        clearKey={selectedKey}
        panelKey={
          tabsInDrawer
            ? tabInFront
            : toolsInDrawer && listenInDrawer && selectedKey
            ? "listen"
            : toolsInDrawer && shareInDrawer
              ? "share"
              : toolsInDrawer && rootFamilies !== null
                ? "roots"
                : looksInDrawer && selectedKey
                  ? "looks"
                  : null
        }
      >
        {verseToolButtons}
      </VerseDrawer>
      {cardOpen && selectedKey && (
        <Later>
          <VerseCard
            label={t.ayahLabel(selectedKey) ?? selectedKey}
            fromKey={selectedKey}
            chips={railChips}
            side={besideSide ?? liveSide}
            canHop={canHop}
            onHop={handleHop}
            onClose={putDrawerAway}
            onRoom={setCardRoom}
            floor={highestTop(coverTop, shareTop, listTop, noteStandTop)}
          >
            {cardHasTools ? verseToolButtons : null}
          </VerseCard>
        </Later>
      )}

      {verseMenu && (
        <Later>
        <VerseMenu
          name={t.verseMore(t.ayahLabel(verseMenu.key) ?? verseMenu.key)}
          around={verseMenu.around}
          follow={followVerseMenu}
          onClose={closeVerseMenu}
          items={[
            ...(RECITATION ? [{ caption: t.vdPlayTo, onPick: () => startPlayTo(verseMenu.key) }] : []),
            { caption: t.vdMark, onPick: () => markVerse(verseMenu.key) },
            { caption: t.vdNote, onPick: () => noteOnVerse(verseMenu.key) },
            // After a hop the link carries the hops, and the button says so before it is pressed.
            { caption: trail.length > 0 ? t.vdCopyTrail : t.vdCopy, onPick: () => copyVerse(verseMenu.key) },
            // Straight to "where did it take you?", with no arrow to draw: the
            // phone's way in, where a finger is already resting on the verse.
            // A link noticed, not a mistake: mistakes are the Mistake pen's.
            { caption: t.vdJump, onPick: () => askJumpFrom(verseMenu.key, heldVerseBox(verseMenu.key) ?? verseMenu.around) },
          ]}
        />
        </Later>
      )}
      {cornerMenu && cornerMenuOf && (
        <Later>
        <VerseMenu
          name={t.verseMore(cornerMenuOf.name)}
          around={cornerMenu.around}
          onClose={closeCornerMenu}
          items={cornerMenuOf.items}
        />
        </Later>
      )}
      {/* The way back from full screen, for B and C; A's way back is a tap. */}
      {full && verseGestures !== "a" && touchFullNow !== "row" && (
        <button type="button" className={styles.showBars} data-show-bars="" onClick={() => setFull(false)}>
          {t.showBars}
        </button>
      )}
      {/* The tools kept in full screen on a phone or an upright iPad: the
          bottom line's Tools button on its own, in the corner across from the
          way back. Its tray folds back once a tool is picked, since the line
          it covers outside full screen is not there to cover. */}
      {resolver && touchFullNow === "button" && phoneBar === "c" && (
        <div className={styles.fullTouchTools} data-full-touch-tools="" data-keep-clear="">
          <PhoneToolbarC tool={tool} locked={locked} onTool={chooseTool} pen={pen} onPen={choosePen} tools={barTools} aim={markAim} foldOnPick />
        </div>
      )}

      {/* The bottom-most chrome, and the second way through the book after the
          jumper: a track the length of the whole mus'haf with a page turn on
          each edge. Pinned RTL like the stage and the trail — page 1 is on the
          right, and the button that moves forward is on the left. */}
      <PageSlider
        total={totalPages}
        available={pageTurns.pages}
        countShown={showsPageCount(pageCount, pageTurns.pages.length, totalPages)}
        page={page}
        onStep={stepPage}
        onGoTo={handleScrubTo}
        onJuzTap={goToJuz}
        juzStarts={juzStarts}
        hizbStarts={hizbStarts}
        pageContext={pageContext}
        fisheye={fisheye}
        behind={drawerUp}
        back={sliderBack === "on" ? backPlace : undefined}
        onBack={() => {
          if (backPlace !== null) goToPage(backPlace, t.sliderBackTo(backPlace));
        }}
        keyed={onBar}
        lead={
          onBar ? (
            <BarGoTo page={page} context={pageContext(page)} onOpen={() => setJumperOpen(true)} />
          ) : undefined
        }
        tail={
          // One page or two and the size buttons only where the top bar showed
          // them (an upright iPad pinches); Full screen at every width.
          onBar ? (
            <>
              {desktop && (
                <DesktopChrome
                  pageMode={pageMode}
                  onPageMode={handlePageMode}
                  zoom={zoom}
                  onZoom={handleZoom}
                  zoomNow={zoomNow}
                  part="view"
                />
              )}
              {verseGestures !== "a" && <BarFullScreen onToggle={toggleFull} />}
            </>
          ) : undefined
        }
      />

      {PITCH && libraryOpen && shelf && (
        <Later>
          <Library addOns={DEMO_BOOKS} shelf={shelf} onShelf={chooseShelf} onClose={() => setLibraryOpen(false)} />
        </Later>
      )}
      {PITCH && verseMenuAt && verseMenuItems.length > 0 && (
        <Later>
        <VerseMenu
          name={t.verseMenu(verseMenuAt.key)}
          around={verseMenuAt.around}
          clear={verseMenuAt.clear}
          follow={verseMenuAt.locate}
          items={verseMenuItems}
          onClose={closeNumberMenu}
          stacked
        />
        </Later>
      )}

      {verseNotesAt && verseNotes.length > 0 && (
        <Later>
          <VerseNotes
            head={t.verseInNotes(verseNotesAt.key, verseNotes.length)}
            notes={verseNotes}
            anchor={verseNotesAt.anchor}
            onFollow={(id) => {
              const key = verseNotesAt.key;
              closeVerseNotes();
              followNote(id, Math.max(0, scoped.find((n) => n.id === id)?.verses.findIndex((v) => v.key === key) ?? 0));
            }}
            onClose={closeVerseNotes}
          />
        </Later>
      )}

      {jumpsAt && jumpRows.length > 0 && (
        <Later>
          <JumpList
            head={t.jumpList(jumpsAt.key)}
            fromKey={jumpsAt.key}
            rows={jumpRows}
            anchor={jumpsAt.anchor}
            onGo={(to) => {
              const from = jumpsAt.key;
              closeJumps();
              hopTo(to, from);
            }}
            onAgain={againJump}
            onBeaten={beatJump}
            offerAfter={beatenOffer}
            onSlip={slipJump}
            onDismiss={dismissJump}
            onDelete={deleteJump}
            onSayWhere={(id) => {
              const from = jumpsAt.key;
              closeJumps();
              askJumpFrom(from);
              setJumpRenaming(id);
            }}
            onClose={closeJumps}
          />
        </Later>
      )}

      {labelNotes && (
        <Later>
          <VerseNotes
            head={labelNotes.head}
            notes={notesAbout(scoped, labelNotes.scope, pageOfKey).map(shelfItem)}
            anchor={{ top: labelNotes.around.top, bottom: labelNotes.around.bottom, x: labelNotes.around.left + labelNotes.around.width / 2 }}
            onFollow={(id) => {
              setLabelNotes(null);
              openNoteOf(id);
            }}
            onClose={closeLabelNotes}
          />
        </Later>
      )}
      {labelNote && (
        <Later>
          <NoteBox
            key={labelNote.id}
            note={labelNote}
            label={scopeName(labelNote.scope)}
            about={aboutOf(labelNote)}
            scopeLook={scopeLook}
            onClose={closeLabelNote}
            onDelete={deleteLabelNote}
          />
        </Later>
      )}
      {openNote && (
        <Later>
          <NoteBox
            key={openNote.id}
            note={openNote}
            label={t.ayahLabel(openNote.key) ?? openNote.key}
            about={openAbout}
            extra={
              TEACHERS
                ? (typed) => (
                    <Later>
                      <AskTeacher verse={openNote.key} word={openNote.word} words={typed} />
                    </Later>
                  )
                : undefined
            }
            scopeLook={scopeLook}
            deleteLabel={(noteOfPin(openNote.id)?.verses.length ?? 0) > 1 ? t.noteVerseOut : undefined}
            onClose={closeNote}
            onDelete={deleteNote}
            choices={noteChoices}
            onJoin={joinOpenNote}
            joined={
              joined && joined.pin === openNote.id
                ? { said: t.noteJoined(t.ayahLabel(openNote.key) ?? openNote.key), onUndo: undoJoin }
                : null
            }
          />
        </Later>
      )}
      {crop && manifest && (
        <Later>
          <CropHost key={`${crop.page}:${crop.x}:${crop.y}`} manifest={manifest} box={crop} onClose={() => setCrop(null)} />
        </Later>
      )}
      {wordOpen && manifest && (
        <Later>
          <WordPartsHost
            key={`${wordOpen.key}#${wordOpen.word}`}
            manifest={manifest}
            page={wordOpen.page}
            verseKey={wordOpen.key}
            word={wordOpen.word}
            label={t.ayahLabel(wordOpen.key) ?? wordOpen.key}
            anchor={() => wordOpen.rect}
            mode="note"
            docked
            stackAbove={verseDrawerBox}
            marks={wordOpen.stacked ? drawerMarks : undefined}
            onCover={setWordTop}
            onPick={(mark, _name, at) => pickWordPart({ ...at, mark })}
            onPickMany={(marks, at) => pickWordPart({ ...at, marks })}
            onPickLetter={(letter, at) => pickWordPart({ ...at, letter })}
            onClose={() => setWordOpen(null)}
          />
        </Later>
      )}
      {picking && manifest && picking.word !== null && (
        <Later>
          <WordPartsHost
            key={picking.id}
            manifest={manifest}
            page={picking.page}
            verseKey={picking.key}
            word={picking.word}
            label={t.ayahLabel(picking.key) ?? picking.key}
            anchor={() => {
              const r = [...document.querySelectorAll(`[data-mistake-word="${CSS.escape(picking.id)}"]`)]
                .map((el) => el.getBoundingClientRect())
                .find((b) => b.width > 0);
              return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null;
            }}
            mode="mistake"
            answered={answeredOf(picking)}
            ask={mistakeAsk}
            onAnswer={(answer, name) => answerMarkedMistake(answer, name)}
            onPick={(mark, name) => answerMarkedMistake(mark === null ? { what: "word" } : { what: "sign", mark }, name)}
            onClear={clearMistake}
            onAnother={turnMistakeIntoAnother}
            onClose={() => setPickingId(null)}
          />
        </Later>
      )}
      {askingMistake && manifest && (
        <Later>
          <WordPartsHost
            key={`${askingMistake.key}#${askingMistake.word}`}
            manifest={manifest}
            page={askingMistake.page}
            verseKey={askingMistake.key}
            word={askingMistake.word}
            label={t.ayahLabel(askingMistake.key) ?? askingMistake.key}
            anchor={() => askingMistake.rect}
            mode="mistake"
            ask={mistakeAsk}
            onAnswer={(answer, name) => answerFreshMistake(answer, name)}
            onPick={(mark, name) => answerFreshMistake(mark === null ? { what: "word" } : { what: "sign", mark }, name)}
            onAnother={answerAnother}
            onClose={() => setAskingMistake(null)}
          />
        </Later>
      )}
      {unfolded ? (
        <UndoBar said={unfolded.said} onUndo={undoUnfold} onDone={endUndo} />
      ) : jumpUndo ? (
        <UndoBar key={jumpUndo.said} said={jumpUndo.said} onUndo={undoJump} onDone={endJumpUndo} />
      ) : (
        deletedNote && <UndoBar said={deletedNote.said} onUndo={undoDelete} onDone={endNoteUndo} />
      )}
      {DeveloperPage && appPages === "row" && appPage === "developer" && (
        <Later>
          <DeveloperPage onClose={() => setAppPage("mushaf")} />
        </Later>
      )}
      {appPages === "row" && (
        <PageRow page={appPage} onPage={setAppPage} developer={DeveloperPage ? "Developer" : undefined} />
      )}
      <LiveAnnouncer message={message} />
    </div>
    </FullScreenContext.Provider>
    </MarkUndoContext.Provider>
  );
}

/**
 * The verses a jump from `from` most likely went to, for the list that asks:
 * its look-alikes, once each, the word-for-word twins first.
 */
function jumpChoices(hops: readonly Edge[], from: string, t: Strings): JumpChoice[] {
  const seen = new Set<string>([from]);
  const twins: JumpChoice[] = [];
  const rest: JumpChoice[] = [];
  for (const h of hops) {
    if (seen.has(h.to) || !parseAyahKey(h.to)) continue;
    seen.add(h.to);
    const choice = { key: h.to, label: t.ayahLabel(h.to) ?? h.to, ...(h.twin ? { about: t.jumpTwin } : {}) };
    (h.twin ? twins : rest).push(choice);
  }
  return [...twins, ...rest];
}

/** The crop tool's sheet, given the page's drawing and its size. */
function CropHost({
  manifest,
  box,
  onClose,
}: {
  manifest: AssetManifest;
  box: CropBox;
  onClose: () => void;
}): JSX.Element {
  const [, , w, h] = (manifest.pages.find((p) => p.page === box.page)?.viewBox ?? "0 0 345 550")
    .split(/\s+/)
    .map(Number);
  return (
    <CropSheet
      box={box}
      pageSrc={pageUrl(manifest.edition, box.page)}
      pageSize={{ w: w || 345, h: h || 550 }}
      onClose={onClose}
    />
  );
}
