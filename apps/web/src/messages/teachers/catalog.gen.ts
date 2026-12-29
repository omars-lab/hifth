/* GENERATED — do not edit. The shape every locale must fill. Keys from ar.json.
 * Source: apps/web/src/messages/teachers/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


export interface Catalog {
  readonly tchAdd: string;
  readonly tchAlready: string;
  readonly tchAnswers: string;
  readonly tchAsk: string;
  readonly tchAskGoes: (d: { readonly name: string | number }) => string;
  readonly tchAskGoesVerse: (d: { readonly name: string | number }) => string;
  readonly tchAskNone: string;
  readonly tchAskWho: string;
  readonly tchAsked: (d: { readonly name: string | number }) => string;
  readonly tchBack: string;
  readonly tchBlock: (d: { readonly name: string | number }) => string;
  readonly tchBlockMeans: (d: { readonly name: string | number }) => string;
  readonly tchBlocked: (d: { readonly name: string | number }) => string;
  readonly tchCancel: string;
  readonly tchCaption: string;
  readonly tchCodeLabel: string;
  readonly tchContact: string;
  readonly tchEnded: string;
  readonly tchExactWord: string;
  readonly tchFailed: string;
  readonly tchGoes: (d: { readonly name: string | number; readonly mistakes: number; readonly mistakesText: string | number; readonly jumps: number; readonly jumpsText: string | number }) => string;
  readonly tchHas: (d: { readonly mistakes: number; readonly mistakesText: string | number; readonly jumps: number; readonly jumpsText: string | number; readonly day: string | number }) => string;
  readonly tchHasNone: string;
  readonly tchHasNotes: (d: { readonly n: number; readonly nText: string | number }) => string;
  readonly tchJoin: string;
  readonly tchJoinGoes: (d: { readonly name: string | number }) => string;
  readonly tchJoined: string;
  readonly tchLeave: string;
  readonly tchLeaveAsk: (d: { readonly name: string | number }) => string;
  readonly tchLeaveYes: string;
  readonly tchLede: string;
  readonly tchLeft: (d: { readonly name: string | number }) => string;
  readonly tchLook: string;
  readonly tchNever: string;
  readonly tchNew: string;
  readonly tchNoAnswer: (d: { readonly name: string | number }) => string;
  readonly tchNoCode: string;
  readonly tchNoQuestions: string;
  readonly tchNone: string;
  readonly tchNotes: (d: { readonly nText: string | number }) => string;
  readonly tchNothing: string;
  readonly tchOffline: string;
  readonly tchOpen: (d: { readonly verse: string | number }) => string;
  readonly tchOpenNew: (d: { readonly verse: string | number }) => string;
  readonly tchPair: (d: { readonly from: string | number; readonly to: string | number; readonly times: number; readonly timesText: string | number }) => string;
  readonly tchQuestionBack: string;
  readonly tchQuestionGone: string;
  readonly tchReason: string;
  readonly tchRegistered: string;
  readonly tchReplaces: string;
  readonly tchReport: string;
  readonly tchReportSees: string;
  readonly tchReportSeesReason: string;
  readonly tchReportSend: string;
  readonly tchReported: string;
  readonly tchSee: string;
  readonly tchSend: (d: { readonly name: string | number }) => string;
  readonly tchSent: (d: { readonly name: string | number }) => string;
  readonly tchShare: string;
  readonly tchShareAgain: string;
  readonly tchSignedOut: string;
  readonly tchStale: string;
  readonly tchTaken: (d: { readonly name: string | number }) => string;
  readonly tchTitle: string;
  readonly tchTooMany: string;
  readonly tchTooMuch: string;
  readonly tchWaiting: string;
  readonly tchWhatLetter: string;
  readonly tchWhatRule: string;
  readonly tchWhatSign: string;
  readonly tchWhatWord: string;
  readonly tchWhose: (d: { readonly name: string | number }) => string;
}
