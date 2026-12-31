/*
 * The words of the record of what a reader has opened: the map, the month and
 * the days (components/RevisionMap.tsx).
 *
 * The panel loads the first time it is opened, so its words do too: they are a
 * pack of their own (messages/record/*.json), like the account section's
 * (account-words.ts), and not part of what every reader downloads before the
 * first page shows. The service worker keeps them for offline use.
 */
import { useEffect, useState } from "react";
import { digits, longDay, longMonth, weekOf } from "./format";
import { stringsFor, useT, type Strings } from "./i18n";
import type { Lang } from "./lang";
import type { Catalog } from "./messages/record/catalog.gen";
import { CATALOG_LOADERS } from "./messages/record/catalogs.gen";

interface RecordStrings {
  /**
   * The sheet's title, and it is deliberately not "revision calendar". The record
   * behind it is a log of taps; a tap is evidence someone *looked at* an ayah and
   * not that they recited it. Naming the picture after what it can prove is the
   * whole difference between an instrument and a flattering one.
   */
  mapTitle: string;
  /** Said once, plainly, under the title. Never repeated per cell. */
  mapCaveat: string;
  mapScopeGroup: string;
  scopePage: string;
  scopeHizb: string;
  scopeJuz: string;
  /**
   * How much of the book this build actually holds, at the chosen scope. The
   * page bar's `pagesVendored` for divisions — same fact, same honesty, counted
   * in the unit on screen.
   */
  mapHeld(have: number, total: number, scope: "page" | "hizb" | "juz"): string;
  /**
   * "recording since 2026-07-14". The one line that keeps an emptied record from
   * reading as an idle one: iOS deletes script-writable storage after seven days
   * untouched, and a record that resets to empty says "you have revised nothing"
   * to someone about their own worship. A record that says how old it is cannot
   * tell that lie — an empty map dated this morning is visibly a new record.
   */
  mapSince(day: string): string;
  /** The time-range switch's accessible name, beside the division switch. */
  mapRangeGroup: string;
  /** Colour by every look on record. */
  mapRangeAll: string;
  /** Colour by this calendar month's looks only. */
  mapRangeThisMonth: string;
  /** Colour by the previous calendar month's looks only. */
  mapRangeLastMonth: string;
  /**
   * Which month the colouring is scoped to, when it is scoped to one:
   * "Activity in Sept 2026" / «نشاط سبتمبر ٢٠٢٦». It replaces the "active since"
   * line under a bounded range, because that line dates the *record* and a
   * bounded picture is dating the *window* instead. `month` is 1–12.
   */
  mapActiveIn(year: number, month: number): string;
  /**
   * The grid's own name. Sixty unlabelled squares inside a dialog are sixty
   * anonymous list items to a screen reader; naming the list is what separates
   * the map from the legend beside it, which is also a list of cells.
   */
  mapGrid: string;
  /** No IndexedDB at all — a private window, or a browser that refuses. */
  mapNoStore: string;
  mapLoading: string;
  /** Legend, and the three things a cell can be. */
  mapLegend: string;
  mapAbsent: string;
  mapNeverOpened: string;
  mapRecent: string;
  /** Legend row for the red dot: a division where a mistake was marked. */
  mapSlips: string;
  /** A cell's accessible name with its count of marked mistakes added. */
  mapCellSlips(cell: string, n: number): string;
  /* ---- the record, day by day (RevisionDays) ---- */
  /** The switch between the map of the book and the two by-day layouts. */
  mapViewGroup: string;
  mapViewMap: string;
  mapViewMonth: string;
  mapViewDays: string;
  /** A day as a reader writes it, and a month with its year. */
  dayLong(day: string): string;
  monthLong(year: number, month: number): string;
  /** The week's first day (0 is Sunday) and its seven short day names from there. */
  weekStart: number;
  weekdays: readonly string[];
  /** The third kind of mistake; the other two reuse the question's own names. */
  dayKindVerse: string;
  daysNone: string;
  /** A month square's name: a day outside the record, an idle day, a day with no mistake. */
  dayOutside(day: string): string;
  dayNothing(day: string): string;
  dayOpened(day: string): string;
  monthEarlier: string;
  monthLater: string;
  dayPick: string;
  /** The calendar's three rings, their targets, and "12 of 30 verses". */
  ringReading: string;
  ringReview: string;
  ringMeaning: string;
  ringVerses(done: number, target: number): string;
  ringPages(done: number, target: number): string;
  ringTargets: string;
  ringTargetsDone: string;
  ringLess(ring: string): string;
  ringMore(ring: string): string;
  /** What each ring counts, one sentence each. */
  ringReadingNote: string;
  ringReviewNote: string;
  ringMeaningNote: string;
  /** A cell's accessible name, one per state. */
  mapCellAbsent(label: string): string;
  mapCellNever(label: string): string;
  mapCellSeen(label: string, days: number): string;
  /**
   * What the announcer says when a cell on the map is pressed.
   *
   * A sentence rather than two strings joined in the component, because the two
   * halves are not in the same order in every language and a `${a} · ${b}` is a
   * word order decided in TypeScript. The page number in the chrome's digits,
   * following `pageN`, as printed on the leaf the reader is about to see.
   */
  mapWentTo(label: string, page: number): string;
  /** What the marks on the calendar's dots look stand for. */
  calendarDotsOpened: string;
  calendarDotsFull: string;
  calendarDotsMistakes: string;
}

/** The panel's own words, and beside them the start-up ones it shares. */
export type RecordWords = Strings & RecordStrings;

function buildRecordWords(lang: Lang, m: Catalog): RecordWords {
  const n = (value: number): string => digits(value, lang);
  return {
    ...stringsFor(lang),
    ...m,
    // "juz" is spelled `other` for the same reason "link" is above: ICU requires
    // an `other` case, and a fourth case that merely repeats the third is a
    // branch that can drift out of agreement with it.
    mapHeld: (have, total, scope) =>
      m.mapHeld({
        haveText: n(have),
        totalText: n(total),
        scope: scope === "juz" ? "other" : scope,
      }),
    // The stored day is an ISO stamp — a fact for a computer. `longDay` turns it
    // into the date a reader recognises as theirs: "Sept 1st, 2026" / «١ سبتمبر
    // ٢٠٢٦», in the reader's own month names and digits.
    mapSince: (day) => m.mapSince({ dayText: longDay(day, lang) }),
    // `longMonth` names the month in the reader's own month names and digits —
    // "Sept 2026" / «سبتمبر ٢٠٢٦» — the same table `longDay` draws from.
    mapActiveIn: (year, month) => m.mapActiveIn({ monthText: longMonth(year, month, lang) }),
    mapCellSlips: (cell, count) => m.mapCellSlips({ cell, n: count, nText: n(count) }),
    dayLong: (day) => longDay(day, lang),
    monthLong: (year, month) => longMonth(year, month, lang),
    ...weekOf(lang),
    ringVerses: (done, target) => m.ringVerses({ n: target, nText: n(target), doneText: n(done) }),
    ringPages: (done, target) => m.ringPages({ n: target, nText: n(target), doneText: n(done) }),
    ringLess: (ring) => m.ringLess({ ring }),
    ringMore: (ring) => m.ringMore({ ring }),
    dayOutside: (day) => m.dayOutside({ dayText: longDay(day, lang) }),
    dayNothing: (day) => m.dayNothing({ dayText: longDay(day, lang) }),
    dayOpened: (day) => m.dayOpened({ dayText: longDay(day, lang) }),
    mapCellAbsent: (label) => m.mapCellAbsent({ label }),
    mapCellNever: (label) => m.mapCellNever({ label }),
    // Not a plural: "today" and "yesterday" are not categories any CLDR rule
    // produces, they are three different sentences. So the app's own vocabulary
    // is mapped to a closed `select` here — the same move `via` makes above —
    // and only the third case carries a number.
    mapCellSeen: (label, days) =>
      m.mapCellSeen({
        label,
        when: days <= 0 ? "today" : days === 1 ? "yesterday" : "other",
        daysText: n(days),
      }),
    mapWentTo: (label, page) => m.mapWentTo({ label, page: n(page) }),
  };
}

const READY: Partial<Record<Lang, RecordWords>> = {};

export async function loadRecordWords(lang: Lang): Promise<RecordWords> {
  return (READY[lang] ??= buildRecordWords(lang, (await CATALOG_LOADERS[lang]()).default));
}

/** Whether the words are here, in the reader's language. Fetched the first time they are `wanted`. */
export function useRecordWordsReady(wanted: boolean): boolean {
  const { lang } = useT();
  const [, loaded] = useState(0);
  useEffect(() => {
    if (!wanted || READY[lang]) return;
    let live = true;
    loadRecordWords(lang).then(
      () => live && loaded((n) => n + 1),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [lang, wanted]);
  return READY[lang] !== undefined;
}

/** `useT` for the panel's parts. Only drawn once `useRecordWordsReady` says so. */
export function useRecordT(): Omit<ReturnType<typeof useT>, "t"> & { t: RecordWords } {
  const base = useT();
  const t = READY[base.lang];
  if (!t) throw new Error(`record words: "${base.lang}" read before loadRecordWords("${base.lang}") finished`);
  return { ...base, t };
}
