import { describe, expect, it } from "vitest";
import type { Confusion } from "./confusions.js";
import type { Note } from "./notes.js";
import { fitsTheDoor, teacherCopy } from "./teacher-copy.js";

const V = (s: string): string => `quran/hafs-kfqc/${s}`;
const note = (over: Partial<Note>): Note => ({ id: "n-1", key: V("2:30"), page: 6, word: 4, x: 1, y: 2, onHarakah: false, kind: "correction", text: "I rush here.", createdAt: 1_790_000_000_000, updatedAt: 1_790_000_000_001, ...over });
const jump = (over: Partial<Confusion>): Confusion => ({ id: "j-1", from: { key: V("2:58"), word: 3 }, to: { key: V("7:161") }, kind: "slip", times: [{ at: 1_790_000_000_002, device: "ipad" }, { at: 1_790_000_000_003, device: "mac" }], state: "sometimes", createdAt: 1_790_000_000_004, updatedAt: 1_790_000_000_005, ...over });

describe("the copy a hafiz sends a teacher", () => {
  it("says where and what, and nothing about when, on what device, or under which id", () => {
    const copy = teacherCopy([note({ what: "word" })], [jump({})], { withNotes: true });
    expect(copy).toEqual({ mistakes: [{ verse: V("2:30"), word: 4, what: "word", note: "I rush here." }], jumps: [{ from: V("2:58"), to: V("7:161"), times: 2 }] });
    expect(JSON.stringify(copy)).not.toMatch(/17900|ipad|mac|n-1|j-1|page|At"/);
  });

  it("leaves the reader's words out unless they ticked them", () => {
    expect(teacherCopy([note({})], [], { withNotes: false }).mistakes).toEqual([{ verse: V("2:30"), word: 4, what: "word" }]);
  });

  it("sends mistakes alone, never a comment, a question or a note to the developers", () => {
    const others = (["comment", "question", "developers"] as const).map((kind) => note({ kind }));
    expect(teacherCopy(others, [], { withNotes: true }).mistakes).toEqual([]);
  });

  it("puts rows in the mus'haf's order, not the order they were made in", () => {
    const rows = ["10:2", "2:30", "2:4"].map((s) => note({ key: V(s) }));
    expect(teacherCopy(rows, [], { withNotes: false }).mistakes.map((m) => m.verse)).toEqual([V("2:4"), V("2:30"), V("10:2")]);
  });

  it("leaves out a mix-up the reader has beaten, put away, or never finished", () => {
    const gone = [jump({ state: "beaten" }), jump({ state: "dismissed" }), jump({ to: null })];
    expect(teacherCopy([], gone, { withNotes: false }).jumps).toEqual([]);
    expect(teacherCopy([], [jump({}), jump({ id: "j-2" })], { withNotes: false }).jumps[0]!.times).toBe(4);
  });

  it("leaves out a link the reader only noticed: it is not a mistake", () => {
    const { kind: _slip, ...noticed } = jump({});
    expect(teacherCopy([], [noticed], { withNotes: false }).jumps).toEqual([]);
  });

  it("gives every marked word a kind the site knows, and a whole verse none", () => {
    const what = (over: Partial<Note>) => teacherCopy([note(over)], [], { withNotes: false }).mistakes[0]!.what;
    expect(what({ mark: 2 } as Partial<Note>)).toBe("sign");
    expect(what({ what: "pause" as never })).toBe("word");
    expect(what({ word: null })).toBeUndefined();
  });

  it("knows when it is too much for the site to read", () => {
    const many = Array.from({ length: 1200 }, (_, i) => note({ id: `n-${i}`, text: "ب".repeat(500) }));
    expect(fitsTheDoor(teacherCopy(many, [], { withNotes: true }))).toBe(false);
    expect(fitsTheDoor(teacherCopy(many, [], { withNotes: false }))).toBe(true);
  });

  it("does not grow when a mark gains a field", () => {
    const later = { ...note({}), secret: "x" } as Note;
    expect(JSON.stringify(teacherCopy([later], [], { withNotes: true }))).not.toContain("secret");
  });
});
