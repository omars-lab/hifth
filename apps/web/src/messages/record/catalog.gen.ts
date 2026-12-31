/* GENERATED — do not edit. The shape every locale must fill. Keys from ar.json.
 * Source: apps/web/src/messages/record/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


export interface Catalog {
  readonly calendarDotsFull: string;
  readonly calendarDotsMistakes: string;
  readonly calendarDotsOpened: string;
  readonly dayKindVerse: string;
  readonly dayNothing: (d: { readonly dayText: string | number }) => string;
  readonly dayOpened: (d: { readonly dayText: string | number }) => string;
  readonly dayOutside: (d: { readonly dayText: string | number }) => string;
  readonly dayPick: string;
  readonly daysNone: string;
  readonly mapAbsent: string;
  readonly mapActiveIn: (d: { readonly monthText: string | number }) => string;
  readonly mapCaveat: string;
  readonly mapCellAbsent: (d: { readonly label: string | number }) => string;
  readonly mapCellNever: (d: { readonly label: string | number }) => string;
  readonly mapCellSeen: (d: { readonly label: string | number; readonly when: "today" | "yesterday" | "other"; readonly daysText: string | number }) => string;
  readonly mapCellSlips: (d: { readonly cell: string | number; readonly n: number; readonly nText: string | number }) => string;
  readonly mapGrid: string;
  readonly mapHeld: (d: { readonly haveText: string | number; readonly totalText: string | number; readonly scope: "page" | "hizb" | "other" }) => string;
  readonly mapLegend: string;
  readonly mapLoading: string;
  readonly mapNeverOpened: string;
  readonly mapNoStore: string;
  readonly mapRangeAll: string;
  readonly mapRangeGroup: string;
  readonly mapRangeLastMonth: string;
  readonly mapRangeThisMonth: string;
  readonly mapRecent: string;
  readonly mapScopeGroup: string;
  readonly mapSince: (d: { readonly dayText: string | number }) => string;
  readonly mapSlips: string;
  readonly mapTitle: string;
  readonly mapViewDays: string;
  readonly mapViewGroup: string;
  readonly mapViewMap: string;
  readonly mapViewMonth: string;
  readonly mapWentTo: (d: { readonly label: string | number; readonly page: string | number }) => string;
  readonly monthEarlier: string;
  readonly monthLater: string;
  readonly ringLess: (d: { readonly ring: string | number }) => string;
  readonly ringMeaning: string;
  readonly ringMeaningNote: string;
  readonly ringMore: (d: { readonly ring: string | number }) => string;
  readonly ringPages: (d: { readonly doneText: string | number; readonly nText: string | number; readonly n: number }) => string;
  readonly ringReading: string;
  readonly ringReadingNote: string;
  readonly ringReview: string;
  readonly ringReviewNote: string;
  readonly ringTargets: string;
  readonly ringTargetsDone: string;
  readonly ringVerses: (d: { readonly doneText: string | number; readonly nText: string | number; readonly n: number }) => string;
  readonly scopeHizb: string;
  readonly scopeJuz: string;
  readonly scopePage: string;
}
