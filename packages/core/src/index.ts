/**
 * @hifth/core — L2, framework-free.
 *
 * Loop 0 exports the canonical types and the ayah-key helpers used by the asset
 * pipeline and the shell. The resolver, highlighter, router, gestures and
 * adjacency modules (spec §2–§7) are Loop 1+ and are added here as they land.
 */

export type {
  EditionId,
  PageNumber,
  PolygonMeta,
  PageMeta,
  AssetManifest,
} from "./types.js";

export {
  formatAyahKey,
  parseAyahKey,
  decodeAyahNumber,
  type AyahKey,
} from "./keys.js";

// word-C — the `#w3` / `#w3-7` half of the key grammar, and the shard reader
// that gives it referents. The index inside a `#w` key is the *print's*: it
// counts pause marks as words, and `WordIndex` is where the rule that a mark can
// be inside a selection but never an end of one is enforced.
export { formatWordKey, parseWordKey, ayahKeyOf, type WordKey } from "./keys.js";

// Bookmarks — many named ribbons, cleared one surah or all at once, saved to a
// file and loaded back (decisions bookmark-model, bookmark-store, bookmark-admin).
export {
  BOOKMARK_NAME_MAX,
  bookmarkChangedAt,
  bookmarksOnPage,
  clearSurah,
  dropBookmark,
  droppedAt,
  groupBySurah,
  liftBookmark,
  mergeBookmarkFile,
  mergeBookmarks,
  touchBookmark,
  moveBookmark,
  openBookmark,
  parseBookmarkFile,
  renameBookmark,
  surahOf,
  toBookmarkFile,
  type Bookmark,
  type BookmarkEvent,
  type BookmarkFile,
  type SurahGroup,
} from "./bookmarks.js";

// Notes — the reader's words pinned to a word on the page, carried in the same
// saved file as the bookmarks (decisions note-persistence, note-export-shape).
export {
  NOTE_TEXT_MAX,
  addNote,
  answerMistake,
  mistakeKindOf,
  signsOfNote,
  editNote,
  isMistake,
  isNote,
  markMistake,
  mergeNotes,
  mistakeOn,
  notesOnPage,
  pickMistakeSign,
  removeNote,
  restoreNote,
  type MistakeAnswer,
  type MistakeKind,
  type Note,
  type NoteKind,
} from "./notes.js";
export {
  addScopedNote,
  addVerse,
  canTake,
  changeScope,
  dropUnwritten,
  editScopedNote,
  fromPins,
  isScopedNote,
  joinNote,
  mergeNotesFile,
  mergeScopedNotes,
  migrateV1Notes,
  noteTitle,
  outsideScope,
  pinsOf,
  removeVerse,
  scopeContains,
  scopeSize,
  suggestNotes,
  notesAbout,
  notesOfVerse,
  verseDots,
  type NoteScope,
  type NoteSpot,
  type NoteVerse,
  type PageOf,
  type ScopedNote,
  type ScopedNoteKind,
} from "./scoped-notes.js";
// removals — the bookmarks, notes and jumps a reader took away, by id and time,
// so a copy merged in from another device does not bring them back
// (docs/design/sign-in.md, steps 21a and ㉒)
export {
  REMOVAL_KEEP_MS,
  copyRemovals,
  dropRemoved,
  isRemoval,
  joinRemovals,
  removalsOf,
  trackRemovals,
  type Removal,
  type RemovalKind,
} from "./removals.js";
// confusion jumps — where your memory jumped from one verse to another, kept
// as one record per pair with every time it happened (docs/design/confusion-jumps.md)
export {
  againConfusion,
  confusionMarks,
  allConfusions,
  dismissedConfusions,
  confusionsFrom,
  confusionChangedAt,
  eraseJumps,
  isConfusion,
  markConfusion,
  mergeConfusions,
  mergeConfusionsFile,
  touchConfusion,
  nextWasl,
  removeConfusion,
  removeLastTime,
  restoreConfusion,
  setConfusionState,
  setConfusionKind,
  kindOf,
  setDestination,
  squiggle,
  waslMarks,
  jumpArrows,
  arrowsShown,
  type Confusion,
  type ConfusionMark,
  type ConfusionState,
  type ConfusionKind,
  type JumpEnd,
  type JumpTime,
  type WaslMark,
  type JumpArrow,
  type ArrowShowing,
} from "./confusions.js";
// marks copy: this device's marks and the copy kept on hifth.app put together,
// all four kinds and both sides' deletions (sign-in step 21c).
export { mergeMarkFiles } from "./marks-copy.js";
// tafsir seam — commentary is its own node in the reserved `tafsir/<name>/S:A`
// namespace, behind a provider contract so a live open source and a side-loaded
// private edition are swapped without the UI knowing which (decision
// `tafsir-provider`). Core owns the key grammar, the contract, and the registry;
// the data and I/O live in the app.
export { formatTafsirKey, parseTafsirKey, type TafsirKey } from "./keys.js";
export {
  registerTafsirProvider,
  getTafsirProvider,
  listTafsirProviders,
  unregisterTafsirProvider,
  tafsirKeyFor,
  type TafsirSource,
  type TafsirBlock,
  type TafsirEntry,
  type TafsirProvider,
} from "./tafsir.js";

export { rectsOf } from "./ink.js";
export {
  WordIndex,
  isWordShard,
  printedVerseNumbers,
  verseNumberGap,
  verseNumberSpot,
  type WireBox,
  type WireAyahWords,
  type NumberPoint,
  type WordShard,
  type WordSpanRange,
} from "./words.js";

export {
  AYAH_COUNTS,
  TOTAL_AYAHS,
  JUZ_STARTS,
  HIZB_STARTS,
  ayahCount,
  toAbsoluteAyah,
  fromAbsoluteAyah,
  juzOf,
  hizbOf,
} from "./quran-meta.js";

// The verses The Study Quran's prose cites ("5:15–16", "2:42, 140", "v. 5"),
// read the same way by the reader's panel, which draws them as links, and by
// the pitch extractor, which lists them among a note's related verses.
export { otherBookCitations, splitCitations, type Citation } from "./citations.js";

// The "links back to it" half of the qul-reliance decision — a per-verse
// reference page on the outside library, built from the verse's absolute
// ordinal and nothing downloaded. Ships a URL, not bytes.
export { QUL_VERSE_BASE, qulVerseUrl, qulVerseUrlFromKey } from "./qul-link.js";

export { Resolver, type ResolvedLocation } from "./resolver.js";

// Loop 6b — what a pinned juz is made of. The pack's page list is read off the
// manifest rather than off JUZ_STARTS, and its shard list follows the pages
// rather than the juz, so a pack is closed under what it puts on screen.
export {
  JUZ_COUNT,
  juzSpan,
  juzOfPage,
  juzPageIndex,
  hizbPageIndex,
  planPack,
  type PackPlan,
} from "./packs.js";

// Loop 4b — the manifest's wire form. 604 pages of `AssetManifest` is ~109 KB
// gzipped fetched before the first paint; the compact form is an ayah→page
// table, ~1.1 KB, and `expandManifest` rebuilds the rest at load.
export {
  expandManifest,
  compactManifest,
  isCompactManifest,
  type CompactManifest,
  type WireManifest,
} from "./manifest.js";

// Loop 4b — the DOM budget. With the whole print vendored, "the current page
// plus every vendored hop target" is no longer bounded by what we happen to
// hold (`docs/performance.md` ③); this is the ceiling and the recency rule.
export { MOUNTED_PAGE_CAP, retainPages, spreadBudget } from "./mounted-set.js";

export {
  Highlighter,
  type GroupId,
  type StyleToken,
  type LabelFor,
  type PressKind,
  type Rect,
  type Resolved,
} from "./highlighter.js";

export {
  frameBboxToView,
  hopZoomFor,
  hopZoomOnLargeType,
  isShortScreen,
  nearFitRoom,
  nearFitShare,
  shortNoteGive,
  nearFitZoom,
  bboxToScreen,
  clampView,
  clampViewWithSlack,
  outsideClamp,
  clampZoom,
  easeInOutCubic,
  lerpView,
  viewFitsAcross,
  DEFAULT_HOP_ZOOM,
  type View,
  type FrameContext,
  type StageFit,
} from "./view.js";

export {
  wordDiff,
  divergentRuns,
  type CompareWay,
  type DiffSide,
  type WordDiff,
  type WordRange,
} from "./verse-diff.js";

export {
  unmatchedMarks,
  isMarkShard,
  type WireMark,
  type MarkShard,
  type MarkSide,
  type MarkDiff,
} from "./mark-diff.js";

export {
  serializeState,
  parseHash,
  refToKey,
  keyToRef,
  OPEN_PANELS,
  type OpenPanel,
  LINK_TOOLS,
  type LinkTool,
  type AppState,
  type AyahRef,
  type AyahRange,
} from "./router.js";

export {
  FIELDS,
  DEFAULT_FIELD,
  isFieldId,
  parseField,
  type FieldId,
} from "./field.js";

export {
  Adjacency,
  EDGE_TYPES,
  RAIL_GLYPH,
  isActiveEdgeType,
  bucketEdges,
  orderForHifz,
  arrangePassages,
  type PassageRows,
  type ArrangedRow,
  buildShards,
  type EdgeTypeId,
  type EdgeStatus,
  type EdgeType,
  type EdgeDir,
  type WordSpan,
  type Edge,
  type AyahAdjacency,
  type AdjacencyShard,
  type RailDirection,
  type RailChip,
  type CuratedEdge,
  type CuratedAdjacency,
} from "./adjacency.js";

// Loop 5 — merged range adjacency (spec §9 highlight menu).
export {
  mergeRangeEdges,
  type MergedEdge,
  type RangeSource,
} from "./adjacency.js";

// word-D — a run of words refines the hop list. Three outcomes, not two: the
// edges the words are about, the edges that name no words and so cannot be
// judged by a selection, and a count of what the refinement removed.
export {
  refineByWords,
  type WordRun,
  type WordHops,
  type WordHopOptions,
} from "./adjacency.js";

// Loop 5 — the drag-to-highlight gesture split (pan vs marquee vs pinch) and
// the range side of the highlighter it feeds.
export {
  LONG_PRESS_MS,
  TAP_SLOP_PX,
  PINCH_POINTER_COUNT,
  pointerIntent,
  nextIntent,
  movementDistance,
  isMarqueeIntent,
  isViewportIntent,
  marqueeRect,
  type PointerIntent,
  type PointerSample,
} from "./gestures.js";

// Every finger on the glass, for the open book: a pinch across the fold reaches
// each page as one lone finger, and only the whole window can see it is a pinch.
export { FingerCount, fingersOnGlass, spreadScale, type Finger } from "./fingers.js";

// word-C — the fifth verdict on the same ladder. The hold that paints a marquee
// means *words* when it began inside the ayah already selected, so this is not a
// new gesture the reader has to learn; it is the one they already know, read
// against one bit of context (`PointerSample.insideSelection`).
export { isWordIntent } from "./gestures.js";

// The fourth gesture on the same surface — drag-to-turn (`page-turning.md` §4,
// tracking/retreating from `page-transition.md` §3.2). It is exported from the
// same file as the other three because it is decided by the same ladder: one
// verdict wins the stroke, and a turn is what the ladder says when a finger
// moved sideways across a page with nowhere sideways to go.
export {
  TURN_AXIS_RATIO,
  TURN_EDGE_GUARD_PX,
  TURN_COMMIT_FRACTION,
  TURN_FLICK_PX_PER_MS,
  isTurnIntent,
  turnCommit,
  type TurnStroke,
} from "./gestures.js";

// The wheel — the desktop's page turn (`page-transition.md` §3.2 ④). Same file
// and same shape as the pointer split: one sample in, one decision out.
export {
  WHEEL_GAP_MS,
  WHEEL_TURN_PX,
  WHEEL_TURN_REST,
  normalizeWheelDelta,
  nextWheelTurn,
  type WheelSample,
  type WheelTurnState,
} from "./gestures.js";

export {
  MARQUEE_MIN_SIZE,
  rectsIntersect,
  type ResolvedRange,
} from "./highlighter.js";

// Loop 5 — the ⬡ root lens (page-distance sort, lemma sub-groups).
export {
  Roots,
  orderByPageDistance,
  groupByLemma,
  type RootOccurrence,
  type RootEntry,
  type RootIndexShard,
  type AyahRootRef,
  type AyahRootsShard,
  type RootHop,
  type LemmaGroup,
  type RootFamily,
  type RootLensOptions,
} from "./roots.js";

// Loop 6a — the tajweed skin (spec §8): the rule registry, the shard lens, and
// the geometry fingerprint that proves a skin swap moved nothing.
export {
  TAJWEED_RULES,
  TAJWEED_CLASS_PREFIX,
  Tajweed,
  tajweedRule,
  isTajweedRuleId,
  tajweedClass,
  tajweedMarkClass,
  marksForAyah,
  leadingRule,
  parseTajweedVocabulary,
  tajweedFamilyIndex,
  geometrySignature,
  type SkinId,
  type TajweedRule,
  type TajweedRuleId,
  type TajweedShard,
  type TajweedMark,
  type TajweedLookup,
  type TajweedVocabulary,
  type TajweedVocabularyEntry,
} from "./skins.js";

// The print's own mark vocabulary — what the ligature corpus draws above and
// below a letter, and the integer sub-word geometry calls each one by. Not the
// tajweed rules above: these are marks the print draws, those are rules a
// reader applies, and the two are indexed against different corpora.
export {
  DIACRITICS,
  diacriticId,
  diacriticName,
  isDiacriticName,
  type DiacriticName,
} from "./diacritics.js";

// Loop 6a — wayfinding: the jumper's query language, the app-level keyboard
// precedence rule, and the edition registry + cross-edition concordance seam.
export {
  MAX_JUMP_RESULTS,
  parseJump,
  normalizeArabic,
  toWesternDigits,
  targetAyahCount,
  type JumpTarget,
} from "./jump.js";

export {
  JUMPER_KEY,
  PAGE_KEYS,
  appKeyAction,
  type KeyAction,
  type KeyContext,
} from "./keymap.js";

// The print's pagination vs. the pages we hold — the seam a page scrubber
// stands on.
export {
  nearestPage,
  pageFraction,
  pageRuns,
  spreadOf,
  openingAfter,
  leafSideOf,
  foldBetween,
  type PageRun,
  type Spread,
  type LeafSide,
  type Fold,
} from "./pages.js";

export {
  EDITIONS,
  Concordance,
  editionMeta,
  shippedEdition,
  type EditionMeta,
  type EditionStatus,
  type ConcordanceTable,
} from "./concordance.js";

// The link builder: what the Mac and iPad shell will do with a `hifth://` link,
// and the three links a filled-in form makes. A JavaScript copy of the shell's
// rules, held to it by the contract's examples; the contract page inlines its
// compiled form, so it imports nothing.
export {
  composeLinks,
  describeOutcome,
  editionProblem,
  listsFromSpec,
  predictLink,
  routeHash,
  type ComposedLinks,
  type LinkEdition,
  type LinkForm,
  type LinkLists,
  type LinkOutcome,
} from "./link-builder.js";

// The revision record: deliberate looks, rolled up by day and by scope. Pure and
// clockless — the time and the reader's UTC offset ride on each event.
export {
  comparableEvents,
  dayOf,
  daysBetween,
  editionOf,
  lastSeen,
  rollUp,
  scopesOf,
  slipsIn,
  type DayStamp,
  MISTAKE_WHATS,
  type MistakeWhat,
  WORK_KINDS,
  type WorkKind,
  type RevisionEvent,
  type RevisionScope,
} from "./revision.js";
export { daysOf, type DayCount } from "./revision-days.js";

// Open decisions, built as interchangeable components (the "felt, so built"
// tenet). Each option is a real, self-contained strategy the decision page mounts
// live; the winner graduates into the app and the losers are deleted. Kept in
// their own folder so it is obvious they are provisional — a choice not yet made,
// not a settled part of the app.
//
// juz-detents: when a reader releases the page bar near a juz marker, does the bar
// pull the release onto the juz, leave it under the thumb, or make the marker a
// button? (docs/decisions/page-bar.md)
export {
  DETENT_STRATEGIES,
  markOnlyDetent,
  pullNearbyDetent,
  tapButtonDetent,
  resolveMarkOnly,
  resolvePullNearby,
  resolveTapButton,
  markerEmphasis,
  markerEmphasisDock,
  fisheyeSpread,
  pageBarFisheye,
  focusSpread,
  pageBarFocus,
  pageTickStep,
  type DetentContext,
  type DetentStrategy,
  type FisheyeLens,
  type FocusLens,
  type Landing,
} from "./decision-options/detent-strategy.js";

// boundary-juz: a boundary page carries the end of one juz and the start of the
// next; which juz number does it wear — the one beginning, the one running, or
// both? (docs/decisions/page-bar.md)
export {
  BOUNDARY_JUZ_RULES,
  beginsHereRule,
  runningRule,
  bothRule,
  labelBeginsHere,
  labelRunning,
  labelBoth,
  type BoundaryContext,
  type BoundaryJuzRule,
  type BoundaryLabel,
} from "./decision-options/boundary-juz-rule.js";

// mark-placement: every mark's rectangle ships a little off the letter it belongs
// to; which correction ships — none, per-page, per-line (tilt or bend), marks-only,
// or each mark on its own found ink? (docs/decisions/mark-placement.md)
export {
  PLACEMENT_RULES,
  leaveAsIsRule,
  perPageRule,
  perLineTiltRule,
  marksOnlyRule,
  perLineBendRule,
  onOwnInkRule,
  placeBy,
  placeMark,
  placeWord,
  type Grain,
  type PlaceableRect,
  type PlacedRect,
  type PlacementRule,
} from "./decision-options/placement-rule.js";

// phone-scrub: on a phone, how does a thumb land on one exact page of 604 — slow
// the knob by sliding up and away, show a strip of page marks, both, or neither?
// (docs/decisions/page-bar-phone-scrub.md)
export {
  APPLE_SCRUB_BANDS,
  SCRUB_STRATEGIES,
  fullSpeedScrub,
  slowAwayScrub,
  tickStripScrub,
  slowAndStripScrub,
  scrubRateFull,
  scrubRateSlowAway,
  scrubAdvance,
  stripPxPerPage,
  type ScrubBand,
  type ScrubStrategy,
} from "./decision-options/scrub-rate.js";

// Reaching one vowel-sign on a page: the sign tool's magnifier and the word
// tool's copies (harakah-pick = D).
export { nearestSignOnPage, signsOfWord, type ReachedSign } from "./sign-reach.js";
export { LETTER_PAD, isLetterShard, lettersOfWord, type LetterShard, type WireLine } from "./letter-parts.js";
export {
  isTajweedLetterShard,
  tajweedLetterShapes,
  type TajweedLetterShape,
  type TajweedLetterShard,
} from "./tajweed-letter-shapes.js";

// How does a reader pick one vowel-sign when it is smaller than a fingertip?
// The three pickers tried on the decision page; the owner chose D, two tools
// built from B and a fuller A (docs/decisions/harakah-pick.md).
export {
  HARAKAH_PICKERS,
  HARAKAH_PICK_DEFAULT,
  OptionA as HarakahPickA,
  OptionB as HarakahPickB,
  OptionC as HarakahPickC,
  signsOnWord,
  trayChoices,
  namedChoices,
  noChoices,
  nearestSign,
  noSnap,
  type HarakahPicker,
  type PickChoice,
  type PickSign,
} from "./decision-options/harakah-pick.js";

// Where a verse is discussed outside the mus'haf, who gave each reference and who checked it.
export { checkState, fingerprint, referencesOn } from "./references.js";
export type {
  Added,
  Check,
  CheckState,
  Contributor,
  Import,
  Place,
  Printing,
  Recording,
  Reference,
  ReferenceSet,
  ReferenceShard,
  Relation,
  ShownPerson,
  ShownReference,
  ShownWork,
  Spot,
  Step,
  VerseRef,
  Withdrawn,
  Work,
} from "./references.js";
// The rules a set must keep are a door of their own, @hifth/core/references-check: the app never
// checks a set, and through this one they reached every reader's download (1.2 KB, 2026-12-28).
