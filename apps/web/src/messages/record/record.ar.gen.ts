/* GENERATED — do not edit. The ar chrome, compiled from ICU MessageFormat.
 * Source: apps/web/src/messages/record/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import { plural, select } from "../plural";
import { named } from "./record.keys.gen";

/** The tag Intl.PluralRules resolves its CLDR categories from. */
const LC = "ar";

export default named([
  /* calendarDotsFull */ "صفحتان أو أكثر",
  /* calendarDotsMistakes */ "أخطاء علّمتها",
  /* calendarDotsOpened */ "فتحت",
  /* dayKindVerse */ "انتقال إلى آية أخرى",
  /* dayNothing */ (d) => d.dayText + "، لم يُفتح شيء",
  /* dayOpened */ (d) => d.dayText + "، لا خطأ معلَّم",
  /* dayOutside */ (d) => d.dayText + "، خارج السجل",
  /* dayPick */ "اضغط يومًا لترى ما فُتح وما عُلِّم فيه.",
  /* daysNone */ "لا يوم فيه شيء بعد. انقر آية أو علِّم خطأً فيظهر يومه هنا.",
  /* mapAbsent */ "غير متوفّر في هذه النسخة",
  /* mapActiveIn */ (d) => "نشاط " + d.monthText,
  /* mapCaveat */ "النقر دليل على أنّك فتحت الآية، لا على أنّك راجعتها.",
  /* mapCellAbsent */ (d) => d.label + "، غير متوفّر في هذه النسخة",
  /* mapCellNever */ (d) => d.label + "، لم يُفتح",
  /* mapCellSeen */ (d) => d.label + "، " + select(d.when, { today: "فُتح اليوم", yesterday: "فُتح أمس", other: "فُتح قبل " + d.daysText + " يومًا" }),
  /* mapCellSlips */ (d) => d.cell + "، " + plural(LC, d.n, { zero: "لا أخطاء", one: "خطأ واحد معلَّم", two: "خطآن معلَّمان", few: d.nText + " أخطاء معلَّمة", many: d.nText + " خطأً معلَّمًا", other: d.nText + " خطأ معلَّم" }),
  /* mapGrid */ "خريطة المصحف",
  /* mapHeld */ (d) => "المتوفّر " + d.haveText + " من " + d.totalText + " " + select(d.scope, { page: "صفحة", hizb: "حزبًا", other: "جزءًا" }),
  /* mapLegend */ "الدليل",
  /* mapLoading */ "جارٍ فتح السجلّ…",
  /* mapNeverOpened */ "متوفّر ولم يُفتح",
  /* mapNoStore */ "لا يمكن حفظ السجلّ في هذا المتصفّح، فلا شيء هنا لعرضه.",
  /* mapRangeAll */ "كل الوقت",
  /* mapRangeGroup */ "المدة",
  /* mapRangeLastMonth */ "الشهر الماضي",
  /* mapRangeThisMonth */ "هذا الشهر",
  /* mapRecent */ "فُتح حديثًا",
  /* mapScopeGroup */ "التقسيم",
  /* mapSince */ (d) => "نشِط منذ " + d.dayText,
  /* mapSlips */ "حيث علّمتَ خطأً",
  /* mapTitle */ "ما فتحتَه من المصحف",
  /* mapViewDays */ "الأيام",
  /* mapViewGroup */ "ما يُعرض",
  /* mapViewMap */ "الخريطة",
  /* mapViewMonth */ "الشهر",
  /* mapWentTo */ (d) => d.label + "، صفحة " + d.page,
  /* monthEarlier */ "الشهر السابق",
  /* monthLater */ "الشهر التالي",
  /* ringLess */ (d) => d.ring + ": خفّض الهدف",
  /* ringMeaning */ "المعنى",
  /* ringMeaningNote */ "المعنى يعدّ الآيات التي أبقيت تفسيرها مفتوحًا.",
  /* ringMore */ (d) => d.ring + ": ارفع الهدف",
  /* ringPages */ (d) => "الصفحات: " + d.doneText + " من " + d.nText,
  /* ringReading */ "القراءة",
  /* ringReadingNote */ "القراءة تعدّ الآيات التي فتحتها.",
  /* ringReview */ "المراجعة",
  /* ringReviewNote */ "المراجعة تعدّ الصفحات التي بقيت فيها وقلم الأخطاء بيدك، أو علّمت فيها خطأ.",
  /* ringTargets */ "غيّر أهداف اليوم",
  /* ringTargetsDone */ "تم",
  /* ringVerses */ (d) => "الآيات: " + d.doneText + " من " + d.nText,
  /* scopeHizb */ "حزب",
  /* scopeJuz */ "جزء",
  /* scopePage */ "صفحة",
]);
