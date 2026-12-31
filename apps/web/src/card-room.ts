import { keptChoice } from "./kept-choice";

/**
 * How one page makes room for a card standing beside it — the roots list, a
 * note grown into the corner, the share card — and where the reader's choice
 * is kept.
 *
 * A laptop window closed to one page puts those cards in its corner, over
 * where the page's lines begin. Both ways of clearing them were built
 * (docs/design/lookalike-rows.md, items ⑩ and ⑪); sliding the page aside is
 * the default, and the other stays here as a setting:
 *
 *   aside    the page slides into the room the card leaves, at its own size
 *   smaller  the page stays in the middle of the window, drawn smaller
 *
 * Its own module, free of CSS, so the e2e tier imports the key rather than
 * retyping it — the discipline `card-edge.ts` keeps.
 */
export type CardRoom = "aside" | "smaller";

/** In settings order. */
export const CARD_ROOMS: readonly CardRoom[] = ["aside", "smaller"];

/** Versioned: a way that later changes what it does gets a new key. */
export const CARD_ROOM_KEY = "hifth.card-room.v1";

/** The way this device chose, or the slide aside when it never chose. */
export const [savedCardRoom, rememberCardRoom, useCardRoom] = keptChoice<CardRoom>(CARD_ROOM_KEY, CARD_ROOMS, "aside");
