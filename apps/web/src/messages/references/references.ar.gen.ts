/* GENERATED — do not edit. The ar chrome, compiled from ICU MessageFormat.
 * Source: apps/web/src/messages/references/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import { plural } from "../plural";
import { named } from "./references.keys.gen";

/** The tag Intl.PluralRules resolves its CLDR categories from. */
const LC = "ar";

export default named([
  /* refBack */ "رجوع",
  /* refCaption */ "ذُكرت في",
  /* refChecked */ (d) => "تحقق من " + plural(LC, d.n, { zero: "لا شيء", one: "مرجع واحد", two: "مرجعين", few: d.nText + " مراجع", many: d.nText + " مرجعًا", other: d.nText + " مرجع" }) + " قدّمها غيره",
  /* refCheckedBy */ "تحقق من الصفحات",
  /* refCites */ "يستشهد بها",
  /* refDiscusses */ "يتحدث عنها",
  /* refEveryone */ "كل المساهمين",
  /* refExplains */ "يشرحها",
  /* refFailed */ "تعذّر تحميل المراجع. تحقق من الاتصال ثم افتح هذه القائمة من جديد.",
  /* refGave */ "المراجع المقدَّمة",
  /* refGaveCount */ (d) => plural(LC, d.n, { zero: "لا مراجع", one: "مرجع واحد", two: "مرجعان", few: d.nText + " مراجع", many: d.nText + " مرجعًا", other: d.nText + " مرجع" }),
  /* refGivenBy */ "أضافه",
  /* refInLibrary */ "اعرضه في المكتبة",
  /* refInLibraryName */ (d) => "اعرض «" + d.title + "» في المكتبة",
  /* refKindArticle */ "مقالات",
  /* refKindBook */ "كتب",
  /* refKindLecture */ "دروس",
  /* refKindPost */ "منشورات على الشبكة",
  /* refKindTafsir */ "كتب التفسير",
  /* refLede */ "هنا مواضع حديث كل كتاب عن الآية، من غير حكم على ما فيه.",
  /* refOpen */ (d) => "مواضع ذكر " + d.verse + ": " + plural(LC, d.n, { zero: "لا مراجع", one: "مرجع واحد", two: "مرجعان", few: d.nText + " مراجع", many: d.nText + " مرجعًا", other: d.nText + " مرجع" }),
  /* refOpenWork */ (d) => "افتح «" + d.title + "» في موقعه",
  /* refOpenWorkShort */ "افتح موقعه",
  /* refPage */ (d) => "الصفحة " + d.from,
  /* refPages */ (d) => "الصفحات " + d.from + " إلى " + d.to,
  /* refPanel */ (d) => "مواضع ذكر " + d.verse,
  /* refPeople */ "المساهمون",
  /* refPerson */ "مساهم",
  /* refPersonLink */ "الموقع الشخصي",
  /* refPrinting */ (d) => "طبعة " + d.name,
  /* refReadHere */ "اقرأه بجانب الآية",
  /* refReadHereName */ (d) => "اقرأ «" + d.title + "» بجانب الآية",
  /* refSomeone */ "مساهم معروف لدى حفظ",
  /* refStory */ "يذكر قصتها",
  /* refTime */ (d) => "من " + d.from + " إلى " + d.to,
  /* refTitle */ "مواضع ذكر الآية",
  /* refUnder */ (d) => "عند " + d.verse,
  /* refVolume */ (d) => "المجلد " + d.volume,
  /* refWholeWork */ "العمل كله",
  /* refYearAh */ (d) => d.year + " هـ",
]);
