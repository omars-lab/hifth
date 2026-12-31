/* GENERATED — do not edit. The en chrome, compiled from ICU MessageFormat.
 * Source: apps/web/src/messages/references/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import { plural } from "../plural";
import { named } from "./references.keys.gen";

/** The tag Intl.PluralRules resolves its CLDR categories from. */
const LC = "en";

export default named([
  /* refBack */ "Back",
  /* refCaption */ "Discussed in",
  /* refChecked */ (d) => "Checked " + plural(LC, d.n, { one: "1 reference", other: d.nText + " references" }) + " given by others",
  /* refCheckedBy */ "Pages checked by",
  /* refCites */ "Brings it in to support a point",
  /* refDiscusses */ "Speaks about it",
  /* refEveryone */ "Everyone who contributed",
  /* refExplains */ "Explains it",
  /* refFailed */ "The references could not be loaded. Check your connection, then open this again.",
  /* refGave */ "References given",
  /* refGaveCount */ (d) => plural(LC, d.n, { one: "1 reference", other: d.nText + " references" }),
  /* refGivenBy */ "Added by",
  /* refInLibrary */ "See it in the library",
  /* refInLibraryName */ (d) => "See “" + d.title + "” in the library",
  /* refKindArticle */ "Articles",
  /* refKindBook */ "Books",
  /* refKindLecture */ "Talks",
  /* refKindPost */ "Online posts",
  /* refKindTafsir */ "Commentaries",
  /* refLede */ "This shows where each book speaks of the verse. It does not judge what the book says.",
  /* refOpen */ (d) => "Where " + d.verse + " is discussed: " + plural(LC, d.n, { one: "1 reference", other: d.nText + " references" }),
  /* refOpenWork */ (d) => "Open “" + d.title + "” on its website",
  /* refOpenWorkShort */ "Open its website",
  /* refPage */ (d) => "page " + d.from,
  /* refPages */ (d) => "pages " + d.from + " to " + d.to,
  /* refPanel */ (d) => "Where " + d.verse + " is discussed",
  /* refPeople */ "Contributors",
  /* refPerson */ "Contributor",
  /* refPersonLink */ "Their website",
  /* refPrinting */ (d) => "In the " + d.name + " printing",
  /* refReadHere */ "Read it beside the verse",
  /* refReadHereName */ (d) => "Read “" + d.title + "” beside the verse",
  /* refSomeone */ "A contributor known to Hifth",
  /* refStory */ "Tells its story",
  /* refTime */ (d) => d.from + " to " + d.to,
  /* refTitle */ "Discussed in",
  /* refUnder */ (d) => "Under " + d.verse,
  /* refVolume */ (d) => "Volume " + d.volume,
  /* refWholeWork */ "The whole work",
  /* refYearAh */ (d) => d.year + " AH",
]);
