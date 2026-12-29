/* GENERATED — do not edit. The en chrome, compiled from ICU MessageFormat.
 * Source: apps/web/src/messages/teachers/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import { plural } from "../plural";
import type { Catalog } from "./catalog.gen";

/** The tag Intl.PluralRules resolves its CLDR categories from. */
const LC = "en";

const messages: Catalog = {
  tchAdd: "Add a teacher",
  tchAlready: "You have already asked this teacher.",
  tchBack: "Take it back",
  tchCancel: "Cancel",
  tchCodeLabel: "Your teacher's code",
  tchEnded: "This has ended, so nothing was sent.",
  tchExactWord: "the exact word",
  tchFailed: "Something went wrong. Nothing was changed.",
  tchGoes: (d) => "This goes to " + d.name + ": " + plural(LC, d.mistakes, { "0": "no mistakes", one: "1 mistake", other: d.mistakesText + " mistakes" }) + " and " + plural(LC, d.jumps, { "0": "no verses you mix up", one: "1 pair of verses you mix up", other: d.jumpsText + " pairs of verses you mix up" }) + ".",
  tchHas: (d) => "They have " + plural(LC, d.mistakes, { "0": "no mistakes", one: "1 mistake", other: d.mistakesText + " mistakes" }) + " and " + plural(LC, d.jumps, { "0": "no verses you mix up", one: "1 pair of verses you mix up", other: d.jumpsText + " pairs of verses you mix up" }) + ", sent on " + d.day + ".",
  tchHasNone: "They can't see anything of yours.",
  tchHasNotes: (d) => plural(LC, d.n, { one: "1 of your notes is", other: d.nText + " of your notes are" }) + " with them.",
  tchJoin: "Ask to join",
  tchJoinGoes: (d) => "If you ask to join, " + d.name + " sees your name and that you asked. Nothing else goes.",
  tchJoined: "You asked to join. Your teacher sees your name, and nothing else.",
  tchLeave: "Leave this teacher",
  tchLeaveAsk: (d) => "Leave " + d.name + "? Everything you sent them is deleted.",
  tchLeaveYes: "Yes, leave",
  tchLede: "You can send a teacher the mistakes you marked. Nothing goes until you press Send, and you can take it back.",
  tchLeft: (d) => "You left " + d.name + ". Everything you sent them is deleted.",
  tchLook: "Look up the code",
  tchNever: "When you read is never sent.",
  tchNoCode: "No registered teacher has that code. Check it with your teacher.",
  tchNone: "You have no teacher here yet.",
  tchNotes: (d) => "Send my notes on them too (" + d.nText + ")",
  tchNothing: "You have marked no mistakes yet, so there is nothing to send.",
  tchOffline: "The teachers' site did not answer. Nothing was sent.",
  tchPair: (d) => "From " + d.from + " to " + d.to + ", " + plural(LC, d.times, { one: "1 time", other: d.timesText + " times" }),
  tchRegistered: "Registered with Hifth: we checked who they are. That says nothing about their scholarship.",
  tchReplaces: "It takes the place of what you sent before.",
  tchSee: "See exactly what goes",
  tchSend: (d) => "Send to " + d.name,
  tchSent: (d) => "Sent to " + d.name + ".",
  tchShare: "Send my mistakes",
  tchShareAgain: "Send again",
  tchSignedOut: "You are not signed in to the teachers' site.",
  tchStale: "Close this panel and open it again to see how things stand now.",
  tchTaken: (d) => "Taken back. " + d.name + " can't see it any more.",
  tchTitle: "My teachers",
  tchTooMuch: "This is too much to send at once. Leave your notes out and it will fit.",
  tchWaiting: "Waiting for them to accept. They can't see anything of yours.",
  tchWhatLetter: "a letter",
  tchWhatRule: "a tajweed rule",
  tchWhatSign: "a sign",
  tchWhatWord: "a word",
  tchWhose: (d) => "This code belongs to " + d.name + ".",
};

export default messages;
