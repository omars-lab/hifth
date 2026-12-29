import type { Catalog } from "../messages/teachers/catalog.gen";
import type { Trouble } from "./teach-site";

/** Each thing that can go wrong with the teachers' site, as the reader is told it. */
export const TROUBLE = {
  "signed-out": "tchSignedOut",
  "no-code": "tchNoCode",
  already: "tchAlready",
  ended: "tchEnded",
  contact: "tchContact",
  "too-many": "tchTooMany",
  "too-long": "tchTooLong",
  offline: "tchOffline",
  failed: "tchFailed",
} as const satisfies Record<Trouble, keyof Catalog>;

/** Two things were asked for and not both were done. It carries the words that say which. */
export class Halfway extends Error {}
