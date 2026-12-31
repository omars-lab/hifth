/* GENERATED — do not edit. The names of this pack's words, shared by every language.
 * Source: apps/web/src/messages/references/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import type { Catalog } from "./catalog.gen";

const KEYS = [
  "refBack",
  "refCaption",
  "refChecked",
  "refCheckedBy",
  "refCites",
  "refDiscusses",
  "refEveryone",
  "refExplains",
  "refFailed",
  "refGave",
  "refGaveCount",
  "refGivenBy",
  "refInLibrary",
  "refInLibraryName",
  "refKindArticle",
  "refKindBook",
  "refKindLecture",
  "refKindPost",
  "refKindTafsir",
  "refLede",
  "refOpen",
  "refOpenWork",
  "refOpenWorkShort",
  "refPage",
  "refPages",
  "refPanel",
  "refPeople",
  "refPerson",
  "refPersonLink",
  "refPrinting",
  "refReadHere",
  "refReadHereName",
  "refSomeone",
  "refStory",
  "refTime",
  "refTitle",
  "refUnder",
  "refVolume",
  "refWholeWork",
  "refYearAh",
] as const;

type Words<K extends readonly (keyof Catalog)[]> = { readonly [I in keyof K]: Catalog[K[I]] };

/** One language's words, given in the order of the names above, as a catalog. */
export const named = (words: Words<typeof KEYS>): Catalog =>
  Object.fromEntries(KEYS.map((key, i) => [key, words[i]])) as unknown as Catalog;
