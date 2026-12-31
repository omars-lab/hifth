/* GENERATED — do not edit. The en chrome, compiled from ICU MessageFormat.
 * Source: apps/web/src/messages/record/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import { plural, select } from "../plural";
import { named } from "./record.keys.gen";

/** The tag Intl.PluralRules resolves its CLDR categories from. */
const LC = "en";

export default named([
  /* calendarDotsFull */ "two pages or more",
  /* calendarDotsMistakes */ "mistakes marked",
  /* calendarDotsOpened */ "opened",
  /* dayKindVerse */ "Into another verse",
  /* dayNothing */ (d) => d.dayText + " · nothing opened",
  /* dayOpened */ (d) => d.dayText + " · no mistake marked",
  /* dayOutside */ (d) => d.dayText + " · not in the record",
  /* dayPick */ "Press a day to see what was opened and marked on it.",
  /* daysNone */ "No day has anything on it yet. Tap a verse or mark a mistake, and its day shows here.",
  /* mapAbsent */ "Not available yet",
  /* mapActiveIn */ (d) => "Activity in " + d.monthText,
  /* mapCaveat */ "A tap is evidence you opened an ayah, not that you revised it.",
  /* mapCellAbsent */ (d) => d.label + " · not available yet",
  /* mapCellNever */ (d) => d.label + " · never opened",
  /* mapCellSeen */ (d) => d.label + " · " + select(d.when, { today: "opened today", yesterday: "opened yesterday", other: "opened " + d.daysText + " days ago" }),
  /* mapCellSlips */ (d) => d.cell + " · " + plural(LC, d.n, { one: d.nText + " mistake marked", other: d.nText + " mistakes marked" }),
  /* mapGrid */ "Map of the mus'haf",
  /* mapHeld */ (d) => d.haveText + " of " + d.totalText + " " + select(d.scope, { page: "pages", hizb: "hizb", other: "juz" }) + " available",
  /* mapLegend */ "Key",
  /* mapLoading */ "Opening the record…",
  /* mapNeverOpened */ "Here, never opened",
  /* mapNoStore */ "This browser cannot keep the record, so there is nothing here to show.",
  /* mapRangeAll */ "All time",
  /* mapRangeGroup */ "Time range",
  /* mapRangeLastMonth */ "Last month",
  /* mapRangeThisMonth */ "This month",
  /* mapRecent */ "Opened recently",
  /* mapScopeGroup */ "Division",
  /* mapSince */ (d) => "Active since " + d.dayText,
  /* mapSlips */ "Where you marked a mistake",
  /* mapTitle */ "What you have opened",
  /* mapViewDays */ "Days",
  /* mapViewGroup */ "What to show",
  /* mapViewMap */ "Map",
  /* mapViewMonth */ "Month",
  /* mapWentTo */ (d) => d.label + " · page " + d.page,
  /* monthEarlier */ "Earlier month",
  /* monthLater */ "Later month",
  /* ringLess */ (d) => d.ring + ": lower the target",
  /* ringMeaning */ "Meaning",
  /* ringMeaningNote */ "Meaning counts verses whose commentary you kept open.",
  /* ringMore */ (d) => d.ring + ": raise the target",
  /* ringPages */ (d) => plural(LC, d.n, { one: d.doneText + " of " + d.nText + " page", other: d.doneText + " of " + d.nText + " pages" }),
  /* ringReading */ "Reading",
  /* ringReadingNote */ "Reading counts verses you opened.",
  /* ringReview */ "Review",
  /* ringReviewNote */ "Review counts pages you stayed on with the Mistake pen, or marked a mistake on.",
  /* ringTargets */ "Change daily targets",
  /* ringTargetsDone */ "Done",
  /* ringVerses */ (d) => plural(LC, d.n, { one: d.doneText + " of " + d.nText + " verse", other: d.doneText + " of " + d.nText + " verses" }),
  /* scopeHizb */ "Hizb",
  /* scopeJuz */ "Juz",
  /* scopePage */ "Page",
]);
