import type { TafsirProvider } from "@hifth/core";
import { afterEach, expect, test } from "vitest";
import { bookBeside, mayOpen, putBack, read, rememberShelf, savedShelf, SHELF_KEY, take, type AddOn } from "./add-ons";

const addOn = (id: string, startsOpen = false): AddOn => ({
  book: { source: { id, label: id, license: "", edition: "hafs-kfqc" }, has: () => true, load: async () => [] } satisfies TafsirProvider,
  by: "", about: "", aboutAr: "", startsOpen,
});
const BOOKS = [addOn("one", true), addOn("two")];
const beside = (shelf: Parameters<typeof bookBeside>[0]) => bookBeside(shelf, BOOKS)?.source.id ?? null;
afterEach(() => localStorage.clear());

test("a book that starts open is beside the verse, and a locked one can't be read", () => {
  const shelf = savedShelf(BOOKS);
  expect(beside(shelf)).toBe("one");
  expect(mayOpen(shelf, "two")).toBe(false);
  expect(read(shelf, "two")).toEqual(shelf);
});

test("getting a book opens it at once, and the reader can switch back", () => {
  const got = take(savedShelf(BOOKS), "two");
  expect(beside(got)).toBe("two");
  expect(beside(read(got, "one"))).toBe("one");
});

test("putting back the book beside the verse brings the other one; with none left there is no note", () => {
  const got = take(savedShelf(BOOKS), "two");
  const left = putBack(got, "two");
  expect(beside(left)).toBe("one");
  expect(beside(putBack(left, "one"))).toBe(null);
});

test("the shelf is kept, a book put back stays back, and a value that is not ours is ignored", () => {
  rememberShelf(putBack(savedShelf(BOOKS), "one"));
  expect(savedShelf(BOOKS)).toEqual({ open: [], reading: null });
  localStorage.setItem(SHELF_KEY, JSON.stringify({ open: ["gone", "two"], reading: "gone" }));
  expect(savedShelf(BOOKS)).toEqual({ open: ["two"], reading: "two" });
  localStorage.setItem(SHELF_KEY, "{");
  expect(beside(savedShelf(BOOKS))).toBe("one");
});
