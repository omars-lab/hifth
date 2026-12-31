/*
 * The words of the info panel: its settings, the sources, the pens' page, the
 * feature count, the kept recitation and the problem report (components/Colophon.tsx).
 *
 * The panel loads the first time it is opened, so its words do too: they are a
 * pack of their own (messages/info/*.json), like the record panel's
 * (record-words.ts), and not part of what every reader downloads before the
 * first page shows. The service worker keeps them for offline use.
 *
 * The language switch is in this panel. While the other language is fetched the
 * panel goes on in the one it had, so it never goes blank under the reader's finger.
 */
import { useEffect, useState } from "react";
import { digits, longDay, tenths } from "./format";
import { stringsFor, useT, type Strings } from "./i18n";
import type { Lang } from "./lang";
import type { Catalog } from "./messages/info/catalog.gen";
import { CATALOG_LOADERS } from "./messages/info/catalogs.gen";

interface InfoStrings {
  langSectionNote: string;
  pagebarSectionTitle: string;
  pagebarFisheyeLabel: string;
  pagebarFisheyeNote: string;
  turnSectionTitle: string;
  turnStyleSeam: string;
  turnStyleCurl: string;
  turnStyleLift: string;
  turnStylePage: string;
  turnStyleNote: string;
  tipsSectionTitle: string;
  tipsShow: string;
  tipsNote: string;
  /** The info panel's way to the mus'haf picker, for when the top bar has no room for ▤. */
  mushafChoose: string;
  /** On/off, for the state word beside a two-state switch. */
  stateOn: string;
  stateOff: string;
  /** Settings: the Back button beside the slider. */
  sliderBackTitle: string;
  sliderBackOff: string;
  sliderBackOn: string;
  sliderBackNote: string;
  pageCountTitle: string;
  pageCountAlways: string;
  pageCountMissing: string;
  pageCountNote: string;
  /** Settings: "the new layout" (new-layout.ts). */
  newLayoutTitle: string;
  newLayoutToday: string;
  newLayoutBar: string;
  newLayoutNote: string;
  /** Settings: whether the bars hide while reading (reading-bars.ts). */
  readingBarsTitle: string;
  readingBarsStay: string;
  readingBarsHide: string;
  readingBarsNote: string;
  reportSectionTitle: string;
  /** hifth.app's support and privacy pages, linked under the report (launch item 43). */
  supportLink: string;
  privacyLink: string;
  reportOpen: string;
  reportTitle: string;
  reportBody: string;
  reportTo: string;
  reportTextLabel: string;
  reportSend: string;
  reportCopy: string;
  reportCopied: string;
  reportClose: string;
  reportMailIntro: string;
  aboutTitle: string;
  aboutLede: string;
  aboutCaveat: string;
  licenceHead: string;
  licenceBody: string;
  sourceLink: string;
  designsLink: string;
  devBuild: string;
  devBuildNote: string;
  sourcesHead: string;
  aboutFoot: string;
  mistakeAskTitle: string;
  mistakeAskSteps: string;
  mistakeAskTabs: string;
  mistakeAskList: string;
  mistakeAskNote: string;
  calendarLookTitle: string;
  calendarLookThree: string;
  calendarLookShades: string;
  calendarLookRings: string;
  calendarLookCards: string;
  calendarLookDots: string;
  calendarLookNote: string;
  shareLookTitle: string;
  shareLookPreview: string;
  shareLookTiles: string;
  shareLookPlain: string;
  shareLookNote: string;
  verseGesturesTitle: string;
  verseGesturesA: string;
  verseGesturesB: string;
  verseGesturesC: string;
  verseGesturesNote: string;
  drawerToolsTitle: string;
  drawerToolsSheet: string;
  drawerToolsDrawer: string;
  drawerToolsTabs: string;
  drawerToolsNote: string;
  drawerGlowTitle: string;
  drawerGlowBrighten: string;
  drawerGlowRing: string;
  drawerGlowNone: string;
  drawerGlowNote: string;
  beatenOfferTitle: string;
  beatenOfferSixWeeks: string;
  beatenOfferThreeMonths: string;
  beatenOfferNever: string;
  beatenOfferNote: string;
  fullScreenToolsTitle: string;
  fullScreenToolsSide: string;
  fullScreenToolsEdge: string;
  fullScreenToolsDock: string;
  fullScreenToolsNone: string;
  fullScreenToolsNote: string;
  touchFullToolsButton: string;
  touchFullToolsRow: string;
  touchFullToolsNote: string;
  toolHelpTitle: string;
  toolHelpOnce: string;
  toolHelpLine: string;
  toolHelpHover: string;
  toolHelpNote: string;
  settingsAtTitle: string;
  settingsAtBar: string;
  settingsAtDrawer: string;
  settingsAtNote: string;
  appPagesTitle: string;
  appPagesNote: string;
  drawerMarksTitle: string;
  drawerMarksPath: string;
  drawerMarksTag: string;
  drawerMarksNote: string;
  /** Settings: what a second tap on the lit verse does (selection-drawer ①). */
  wordTapTitle: string;
  wordTapOff: string;
  wordTapWord: string;
  wordTapNote: string;
  /** Settings: how the page shows the verse a "Play to" run is reciting. */
  runMarkTitle: string;
  runMarkLight: string;
  runMarkRing: string;
  runMarkNote: string;
  runFollowTitle: string;
  runFollowStay: string;
  runFollowBack: string;
  runFollowNote: string;
  zoomAnchorTitle: string;
  zoomAnchorVerse: string;
  zoomAnchorMiddle: string;
  zoomAnchorNote: string;
  zoomAcrossTitle: string;
  zoomAcrossStarts: string;
  zoomAcrossFold: string;
  zoomAcrossNote: string;
  noteLeaveTitle: string;
  noteLeaveSlide: string;
  noteLeaveAtOnce: string;
  noteLeaveNote: string;
  runAheadTitle: string;
  runAheadHold: string;
  runAheadAsk: string;
  runAheadOff: string;
  runAheadNote: string;
  /** Settings: how the saved jump arrows show. */
  jumpArrowsTitle: string;
  jumpArrowsStays: string;
  jumpArrowsAsked: string;
  jumpArrowsNote: string;
  /** What a card over the facing page does at its outer edge (card-edge.ts). */
  cardEdgeTitle: string;
  cardEdgeCovers: string;
  cardEdgeClear: string;
  cardEdgeTurns: string;
  cardEdgeNote: string;
  openingTextTitle: string;
  openingTextLarge: string;
  openingTextEven: string;
  openingTextNote: string;
  /** The owner's own count of what gets used (usage.ts, docs/design/feature-usage.md). */
  useTitle: string;
  useNote: string;
  useSince(day: string): string;
  useTimes(count: number): string;
  useLast(day: string): string;
  useStripAria: string;
  useForget: string;
  useEmpty: string;
  useNeverHead(count: number): string;
  usePen(name: string): string;
  useTurnPage: string;
  useLookalikes: string;
  useCommentary: string;
  useRoots: string;
  useListen: string;
  useGoTo: string;
  useZoom: string;
  useVerseMenu: string;
  useOpenedMap: string;
  useTajweedKey: string;
  useEdition: string;
  useInfoPanel: string;
  /** How many related verses a note lists before asking (related-list.ts). */
  longVerseTitle: string;
  longVerseSmaller: string;
  longVerseShorter: string;
  longVerseNote: string;
  /** How the note sits on a phone (phone-note.ts). */
  noteLeadTitle: string;
  noteLeadClamp: string;
  noteLeadWhole: string;
  noteLeadTall: string;
  noteLeadNote: string;
  noteSidewaysTitle: string;
  noteSidewaysBeside: string;
  noteSidewaysFoot: string;
  noteSidewaysNote: string;
  lookalikeCompareTitle: string;
  lookalikeCompareEvery: string;
  lookalikeComparePlain: string;
  lookalikeCompareNote: string;
  passageRowsTitle: string;
  passageRowsBoth: string;
  passageRowsGroup: string;
  passageRowsDrop: string;
  passageRowsNote: string;
  passageHopTitle: string;
  passageHopAlike: string;
  passageHopFirst: string;
  passageHopNote: string;
  lookalikeArrowsTitle: string;
  lookalikeArrowsBook: string;
  lookalikeArrowsReading: string;
  lookalikeArrowsNote: string;
  lookalikeSignTitle: string;
  lookalikeSignToday: string;
  lookalikeSignLines: string;
  lookalikeSignRings: string;
  lookalikeSignPages: string;
  lookalikeSignNote: string;
  lookalikePlaceTitle: string;
  lookalikePlaceButtons: string;
  lookalikePlaceCard: string;
  lookalikePlaceNote: string;
  turnLandingTitle: string;
  turnLandingTop: string;
  turnLandingSame: string;
  turnLandingNote: string;
  openSizeTitle: string;
  openSizeCloser: string;
  openSizeWhole: string;
  openSizeNote: string;
  uprightAgainTitle: string;
  uprightAgainOpening: string;
  uprightAgainWhole: string;
  uprightAgainNote: string;
  ribbonLengthTitle: string;
  ribbonLengthShort: string;
  ribbonLengthLong: string;
  ribbonLengthNote: string;
  bookmarkHandTitle: string;
  bookmarkHandBoth: string;
  bookmarkHandPull: string;
  bookmarkHandCorner: string;
  bookmarkHandClicks: string;
  bookmarkHandNote: string;
  leftOffTitle: string;
  leftOffLabel: string;
  leftOffMark: string;
  leftOffTabs: string;
  leftOffRibbons: string;
  leftOffNote: string;
  lookalikePreviewTitle: string;
  lookalikePreviewPicture: string;
  lookalikePreviewCount: string;
  lookalikePreviewNone: string;
  lookalikePreviewNote: string;
  relatedListTitle: string;
  relatedListLine: string;
  relatedListAll: string;
  relatedListNote: string;
  penHomeTitle: string;
  penHomeStrip: string;
  penHomeFloat: string;
  penHomeBottom: string;
  penHomeSide: string;
  penHomeNote: string;
  tipPensTitle: string;
  tipPensRings: string;
  tipPensRow: string;
  tipPensNote: string;
  penGuideSection: string;
  penGuideOpen: string;
  penGuideNote: string;
  penGuideBack: string;
  penGuideHowTitle: string;
  penGuideHowSqueeze: string;
  penGuideHowDoubleTap: string;
  penGuideHowSettings: string;
  penGuideTryTitle: string;
  penGuideTry: string;
  penGuideListTitle: string;
  penGuideWhenRead: string;
  penGuideWhenSelect: string;
  penGuideWhenHighlight: string;
  penGuideWhenBookmark: string;
  penGuideWhenNote: string;
  penGuideWhenSign: string;
  penGuideWhenWord: string;
  penGuideWhenMistake: string;
  penGuideWhenCrop: string;
  penGuideWhenJump: string;
  penGuidePens: string;
  penGuideWordPens: string;
  penSideTitle: string;
  penSideRight: string;
  penSideLeft: string;
  penSideNote: string;
  toolChoiceTitle: string;
  toolChoiceNote: string;
  toolSetsLabel: string;
  toolSetAll: string;
  toolSetRevise: string;
  toolSetStudy: string;
  toolSetTeach: string;
  toolTrio: string;
  toolAlwaysShown: string;
  toolEarlier(name: string): string;
  toolLater(name: string): string;
  markToolsTitle: string;
  markToolsThree: string;
  markToolsOne: string;
  markToolsNote: string;
  eraserPlaceTitle: string;
  eraserPlaceTools: string;
  eraserPlaceUndo: string;
  eraserPlaceNote: string;
  mistakeTapTitle: string;
  mistakeTapAsk: string;
  mistakeTapQuiet: string;
  mistakeTapNote: string;
  railHomeTitle: string;
  railHomeBar: string;
  railHomeTools: string;
  railHomeNote: string;
  cardRoomTitle: string;
  cardRoomAside: string;
  cardRoomSmaller: string;
  cardRoomNote: string;
  scopeLookTitle: string;
  scopeLookSide: string;
  scopeLookLines: string;
  scopeLookTall: string;
  scopeLookSlim: string;
  scopeLookSteps: string;
  scopeLookTrail: string;
  scopeLookNote: string;
  recShelfHead: string;
  recShelfHint: string;
  recShelfNone: string;
  recShelfUnsupported: string;
  recSaving(name: string, done: number, total: number): string;
  recWhole(name: string, mb: number): string;
  recTorn(name: string, present: number, total: number): string;
  recRepin: string;
  recGone(name: string): string;
  recRemoveSurah(name: string): string;
  keepWhenTitle: string;
  keepWhenAsked: string;
  keepWhenHeard: string;
  keepWhenNote(mb: number): string;
}

/** The panel's own words, and beside them the start-up ones it shares. */
export type InfoWords = Strings & InfoStrings;

function buildInfoWords(lang: Lang, m: Catalog): InfoWords {
  const n = (value: number): string => digits(value, lang);
  return {
    ...stringsFor(lang),
    ...m,
    toolEarlier: (name) => m.toolEarlier({ name }),
    toolLater: (name) => m.toolLater({ name }),
    useSince: (day) => m.useSince({ dayText: longDay(day, lang) }),
    useTimes: (count) => m.useTimes({ n: count, nText: n(count) }),
    useLast: (day) => m.useLast({ dayText: longDay(day, lang) }),
    useNeverHead: (count) => m.useNeverHead({ n: count, nText: n(count) }),
    usePen: (name) => m.usePen({ name }),
    recSaving: (name, done, total) => m.recSaving({ name, doneText: n(done), totalText: n(total) }),
    recWhole: (name, mb) => m.recWhole({ name, sizeText: tenths(mb, lang) }),
    recTorn: (name, present, total) => m.recTorn({ name, presentText: n(present), totalText: n(total) }),
    recGone: (name) => m.recGone({ name }),
    recRemoveSurah: (name) => m.recRemoveSurah({ name }),
    keepWhenNote: (mb) => m.keepWhenNote({ sizeText: tenths(mb, lang) }),
  };
}

const READY: Partial<Record<Lang, InfoWords>> = {};
/** The words the panel was last drawn in. */
let shown: InfoWords | undefined;

export async function loadInfoWords(lang: Lang): Promise<InfoWords> {
  return (READY[lang] ??= buildInfoWords(lang, (await CATALOG_LOADERS[lang]()).default));
}

/** Whether there are words to draw the panel in. Fetched the first time they are `wanted`. */
export function useInfoWordsReady(wanted: boolean): boolean {
  const { lang } = useT();
  const [, loaded] = useState(0);
  useEffect(() => {
    if (!wanted || READY[lang]) return;
    let live = true;
    loadInfoWords(lang).then(
      () => live && loaded((n) => n + 1),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [lang, wanted]);
  return (READY[lang] ?? shown) !== undefined;
}

/** `useT` for the panel's parts. Only drawn once `useInfoWordsReady` says so. */
export function useInfoT(): Omit<ReturnType<typeof useT>, "t"> & { t: InfoWords } {
  const base = useT();
  const t = READY[base.lang] ?? shown;
  if (!t) throw new Error(`info words: "${base.lang}" read before loadInfoWords("${base.lang}") finished`);
  shown = t;
  return { ...base, t };
}
