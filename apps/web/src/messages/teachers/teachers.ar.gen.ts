/* GENERATED — do not edit. The ar chrome, compiled from ICU MessageFormat.
 * Source: apps/web/src/messages/teachers/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import { plural } from "../plural";
import type { Catalog } from "./catalog.gen";

/** The tag Intl.PluralRules resolves its CLDR categories from. */
const LC = "ar";

const messages: Catalog = {
  tchAdd: "أضف معلّمًا",
  tchAlready: "سبق أن طلبت الانضمام إلى هذا المعلّم.",
  tchBack: "استرجع ما أرسلت",
  tchCancel: "إلغاء",
  tchCodeLabel: "رمز معلّمك",
  tchEnded: "انتهى هذا، فلم يُرسَل شيء.",
  tchExactWord: "الكلمة نفسها",
  tchFailed: "حدث خطأ ما. لم يتغيّر شيء.",
  tchGoes: (d) => "سيُرسَل إلى " + d.name + ": " + plural(LC, d.mistakes, { zero: "لا أخطاء", one: "خطأ واحد", two: "خطآن", few: d.mistakesText + " أخطاء", many: d.mistakesText + " خطأً", other: d.mistakesText + " خطأ" }) + "، و" + plural(LC, d.jumps, { zero: "لا آيات تخلط بينها", one: "زوج واحد من الآيات التي تخلط بينها", two: "زوجان من الآيات التي تخلط بينها", few: d.jumpsText + " أزواج من الآيات التي تخلط بينها", many: d.jumpsText + " زوجًا من الآيات التي تخلط بينها", other: d.jumpsText + " زوج من الآيات التي تخلط بينها" }) + ".",
  tchHas: (d) => "لدى معلّمك " + plural(LC, d.mistakes, { zero: "لا أخطاء", one: "خطأ واحد", two: "خطآن", few: d.mistakesText + " أخطاء", many: d.mistakesText + " خطأً", other: d.mistakesText + " خطأ" }) + "، و" + plural(LC, d.jumps, { zero: "لا آيات تخلط بينها", one: "زوج واحد من الآيات التي تخلط بينها", two: "زوجان من الآيات التي تخلط بينها", few: d.jumpsText + " أزواج من الآيات التي تخلط بينها", many: d.jumpsText + " زوجًا من الآيات التي تخلط بينها", other: d.jumpsText + " زوج من الآيات التي تخلط بينها" }) + "، أُرسلت في " + d.day + ".",
  tchHasNone: "لا يُرى شيء مما لديك.",
  tchHasNotes: (d) => "ومعها " + plural(LC, d.n, { zero: d.nText + " ملاحظة لك", one: "ملاحظة واحدة لك", two: "ملاحظتان لك", few: d.nText + " ملاحظات لك", many: d.nText + " ملاحظة لك", other: d.nText + " ملاحظة لك" }) + ".",
  tchJoin: "اطلب الانضمام",
  tchJoinGoes: (d) => "إذا طلبت الانضمام رأى " + d.name + " اسمك وأنك طلبت، ولا يُرسَل شيء غير ذلك.",
  tchJoined: "طلبت الانضمام. يرى معلّمك اسمك فقط.",
  tchLeave: "اترك هذا المعلّم",
  tchLeaveAsk: (d) => "أتترك " + d.name + "؟ سيُحذف كل ما أرسلته.",
  tchLeaveYes: "نعم، اتركه",
  tchLede: "يمكنك أن ترسل إلى معلّمك الأخطاء التي وضعت عليها علامة. لا يُرسَل شيء حتى تضغط «أرسل»، ويمكنك استرجاعه.",
  tchLeft: (d) => "تركت " + d.name + "، وحُذف كل ما أرسلته.",
  tchLook: "ابحث عن الرمز",
  tchNever: "لا تُرسَل أوقات قراءتك أبدًا.",
  tchNoCode: "لا يوجد معلّم مسجّل بهذا الرمز. راجع معلّمك.",
  tchNone: "ليس لديك معلّم هنا بعد.",
  tchNotes: (d) => "أرسل ملاحظاتي عليها أيضًا (" + d.nText + ")",
  tchNothing: "لم تضع علامة على أي خطأ بعد، فلا شيء يُرسَل.",
  tchOffline: "لم يُجب موقع المعلّمين. لم يُرسَل شيء.",
  tchPair: (d) => "من " + d.from + " إلى " + d.to + "، " + plural(LC, d.times, { zero: "ولا مرة", one: "مرة واحدة", two: "مرتين", few: d.timesText + " مرات", many: d.timesText + " مرة", other: d.timesText + " مرة" }),
  tchRegistered: "مسجّل لدى حِفظ: تحقّقنا من هويته، وليس في ذلك حكم على علمه.",
  tchReplaces: "ويحلّ محلّ ما أرسلته من قبل.",
  tchSee: "انظر ما سيُرسَل بالضبط",
  tchSend: (d) => "أرسل إلى " + d.name,
  tchSent: (d) => "أُرسل إلى " + d.name + ".",
  tchShare: "أرسل أخطائي",
  tchShareAgain: "أرسل من جديد",
  tchSignedOut: "لم تسجّل الدخول إلى موقع المعلّمين.",
  tchStale: "أغلق هذه اللوحة وافتحها من جديد لترى ما هو الحال الآن.",
  tchTaken: (d) => "استُرجع. لم يعد " + d.name + " يرى شيئًا منه.",
  tchTitle: "معلّميّ",
  tchTooMuch: "هذا أكثر مما يُرسَل دفعة واحدة. اترك ملاحظاتك فيتّسع.",
  tchWaiting: "في انتظار القبول. لا يُرى شيء مما لديك.",
  tchWhatLetter: "حرف",
  tchWhatRule: "حكم تجويد",
  tchWhatSign: "حركة",
  tchWhatWord: "كلمة",
  tchWhose: (d) => "هذا الرمز لـ " + d.name + ".",
};

export default messages;
