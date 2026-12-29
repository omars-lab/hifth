/* GENERATED — do not edit. The shape every locale must fill. Keys from ar.json.
 * Source: apps/web/src/messages/references/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


export interface Catalog {
  readonly refBack: string;
  readonly refCaption: string;
  readonly refChecked: (d: { readonly n: number; readonly nText: string | number }) => string;
  readonly refCheckedBy: string;
  readonly refCites: string;
  readonly refDiscusses: string;
  readonly refEveryone: string;
  readonly refExplains: string;
  readonly refFailed: string;
  readonly refGave: string;
  readonly refGaveCount: (d: { readonly n: number; readonly nText: string | number }) => string;
  readonly refGivenBy: string;
  readonly refInLibrary: string;
  readonly refInLibraryName: (d: { readonly title: string | number }) => string;
  readonly refKindArticle: string;
  readonly refKindBook: string;
  readonly refKindLecture: string;
  readonly refKindPost: string;
  readonly refKindTafsir: string;
  readonly refLede: string;
  readonly refOpen: (d: { readonly verse: string | number; readonly n: number; readonly nText: string | number }) => string;
  readonly refOpenWork: (d: { readonly title: string | number }) => string;
  readonly refOpenWorkShort: string;
  readonly refPage: (d: { readonly from: string | number }) => string;
  readonly refPages: (d: { readonly from: string | number; readonly to: string | number }) => string;
  readonly refPanel: (d: { readonly verse: string | number }) => string;
  readonly refPeople: string;
  readonly refPerson: string;
  readonly refPersonLink: string;
  readonly refPrinting: (d: { readonly name: string | number }) => string;
  readonly refReadHere: string;
  readonly refReadHereName: (d: { readonly title: string | number }) => string;
  readonly refSomeone: string;
  readonly refStory: string;
  readonly refTime: (d: { readonly from: string | number; readonly to: string | number }) => string;
  readonly refTitle: string;
  readonly refUnder: (d: { readonly verse: string | number }) => string;
  readonly refVolume: (d: { readonly volume: string | number }) => string;
  readonly refWholeWork: string;
  readonly refYearAh: (d: { readonly year: string | number }) => string;
}
