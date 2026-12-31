/* GENERATED — do not edit. The names of this pack's words, shared by every language.
 * Source: apps/web/src/messages/record/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import type { Catalog } from "./catalog.gen";

const KEYS = [
  "calendarDotsFull",
  "calendarDotsMistakes",
  "calendarDotsOpened",
  "dayKindVerse",
  "dayNothing",
  "dayOpened",
  "dayOutside",
  "dayPick",
  "daysNone",
  "mapAbsent",
  "mapActiveIn",
  "mapCaveat",
  "mapCellAbsent",
  "mapCellNever",
  "mapCellSeen",
  "mapCellSlips",
  "mapGrid",
  "mapHeld",
  "mapLegend",
  "mapLoading",
  "mapNeverOpened",
  "mapNoStore",
  "mapRangeAll",
  "mapRangeGroup",
  "mapRangeLastMonth",
  "mapRangeThisMonth",
  "mapRecent",
  "mapScopeGroup",
  "mapSince",
  "mapSlips",
  "mapTitle",
  "mapViewDays",
  "mapViewGroup",
  "mapViewMap",
  "mapViewMonth",
  "mapWentTo",
  "monthEarlier",
  "monthLater",
  "ringLess",
  "ringMeaning",
  "ringMeaningNote",
  "ringMore",
  "ringPages",
  "ringReading",
  "ringReadingNote",
  "ringReview",
  "ringReviewNote",
  "ringTargets",
  "ringTargetsDone",
  "ringVerses",
  "scopeHizb",
  "scopeJuz",
  "scopePage",
] as const;

type Words<K extends readonly (keyof Catalog)[]> = { readonly [I in keyof K]: Catalog[K[I]] };

/** One language's words, given in the order of the names above, as a catalog. */
export const named = (words: Words<typeof KEYS>): Catalog =>
  Object.fromEntries(KEYS.map((key, i) => [key, words[i]])) as unknown as Catalog;
