/**
 * Which books this reader may open, and which one stands beside the verse
 * (docs/design/books-and-references.md, ②).
 *
 * A screen asks only "may this reader open it?" ({@link mayOpen}) and never how
 * they came by it. Today the only way to a yes is the demo's own button, which
 * takes no money. A book the reader loads and an App Store purchase join here
 * later, and no screen changes.
 *
 * An add-on is a book to read, never code: Apple forbids fetching code that adds
 * features. And it is never the Qur'an, which nobody pays for (owner, 2026-11-08).
 */
import type { TafsirProvider } from "@hifth/core";

export interface AddOn {
  /** The book, as the note card reads it; its source id is the add-on's id. */
  readonly book: TafsirProvider;
  readonly by: string;
  /** What the reader gets, in one line. */
  readonly about: string;
  readonly aboutAr: string;
  /** Open from the start, before anyone presses anything. */
  readonly startsOpen?: boolean;
}

export interface Shelf {
  /** The books the reader has, by id. */
  readonly open: readonly string[];
  /** The one beside the verse. */
  readonly reading: string | null;
}

/** Versioned: a shape that later changes what it does gets a new key. */
export const SHELF_KEY = "hifth.library.demo.v1";

export function startingShelf(addOns: readonly AddOn[]): Shelf {
  const open = addOns.filter((a) => a.startsOpen).map((a) => a.book.source.id);
  return { open, reading: open[0] ?? null };
}

export function savedShelf(addOns: readonly AddOn[]): Shelf {
  try {
    const raw = JSON.parse(localStorage.getItem(SHELF_KEY) ?? "null") as Partial<Shelf> | null;
    if (!raw || !Array.isArray(raw.open)) return startingShelf(addOns);
    const open = addOns.map((a) => a.book.source.id).filter((id) => raw.open!.includes(id));
    return { open, reading: open.find((id) => id === raw.reading) ?? open[0] ?? null };
  } catch {
    // Private mode, or a value that is not ours.
    return startingShelf(addOns);
  }
}

export function rememberShelf(shelf: Shelf): void {
  try {
    localStorage.setItem(SHELF_KEY, JSON.stringify(shelf));
  } catch {
    /* nothing to do: see savedShelf */
  }
}

export const mayOpen = (shelf: Shelf, id: string): boolean => shelf.open.includes(id);

/** Take a book: it opens, and stands beside the verse at once. */
export const take = (shelf: Shelf, id: string): Shelf => ({ open: [...new Set([...shelf.open, id])], reading: id });

/** Put a book back. Another open book, if there is one, takes its place. */
export function putBack(shelf: Shelf, id: string): Shelf {
  const open = shelf.open.filter((o) => o !== id);
  return { open, reading: shelf.reading === id ? (open[0] ?? null) : shelf.reading };
}

/** Stand an open book beside the verse. One the reader doesn't have changes nothing. */
export const read = (shelf: Shelf, id: string): Shelf => (mayOpen(shelf, id) ? { ...shelf, reading: id } : shelf);

/** The book beside the verse, or null when none is open. */
export const bookBeside = (shelf: Shelf, addOns: readonly AddOn[]): TafsirProvider | null =>
  addOns.find((a) => a.book.source.id === shelf.reading && mayOpen(shelf, a.book.source.id))?.book ?? null;
