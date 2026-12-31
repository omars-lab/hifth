/* GENERATED — do not edit. The names of this pack's words, shared by every language.
 * Source: apps/web/src/messages/account/*.json. Regenerate: `pnpm i18n:build`.
 * `gate:i18n` fails the build if this file and the catalogs disagree. */


import type { Catalog } from "./catalog.gen";

const KEYS = [
  "accountCopyBusy",
  "accountCopyDone",
  "accountCopyDrop",
  "accountCopyDropAsk",
  "accountCopyDropFailed",
  "accountCopyDropNo",
  "accountCopyDropSignedOut",
  "accountCopyDropYes",
  "accountCopyDropped",
  "accountCopyFailed",
  "accountCopyKeep",
  "accountCopyKept",
  "accountCopyLeaves",
  "accountCopySignedOut",
  "accountCopyTooBig",
  "accountDelete",
  "accountDeleteAsk",
  "accountDeleteFailed",
  "accountDeleteNo",
  "accountDeleteOffline",
  "accountDeleteShared",
  "accountDeleteSignedOut",
  "accountDeleteYes",
  "accountDeletedCut",
  "accountDeletedLeft",
  "accountDevHelp",
  "accountDevLabel",
  "accountDevRefused",
  "accountDevSignIn",
  "accountDevSignedIn",
  "accountFailed",
  "accountForgetInvite",
  "accountHeld",
  "accountHeldNoMarks",
  "accountInviteHelp",
  "accountInviteKept",
  "accountInviteLabel",
  "accountInviteRefused",
  "accountLeaves",
  "accountLede",
  "accountOffline",
  "accountOptional",
  "accountSignIn",
  "accountSignOut",
  "accountSignOutFailed",
  "accountSignedIn",
  "accountTitle",
  "accountTooMany",
] as const;

type Words<K extends readonly (keyof Catalog)[]> = { readonly [I in keyof K]: Catalog[K[I]] };

/** One language's words, given in the order of the names above, as a catalog. */
export const named = (words: Words<typeof KEYS>): Catalog =>
  Object.fromEntries(KEYS.map((key, i) => [key, words[i]])) as unknown as Catalog;
