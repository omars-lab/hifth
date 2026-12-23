import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Walking the Arabic iPad app, 2026-10-09: the arrow on every "go to this
// verse" button, in a note's related verses and in the look-alike list, drew
// as a blue emoji tile where the browser drew a plain arrow. These marks have
// an emoji form as well as a text one, and Apple's fonts pick the emoji unless
// the mark is followed by the text-form selector, U+FE0E. The two-way arrow in
// the look-alike notes was fixed alone (edge-note.ts); this holds every mark
// the app draws to it, so a new button cannot bring the tile back.

// Marks with an emoji form that the app could draw. Unicode's own list is asked
// (the Emoji property, which the JavaScript engine carries), not a list kept by
// hand: the hand list missed the gear, and on 2026-12-23 the iPad app drew the
// settings icon in the row of page icons as a colour emoji. Plain digits, # and
// * are on Unicode's list only as the base of a keycap and are left alone.
// A mark in a comment is not drawn and is skipped.
const emojiCapable = (mark: string): boolean => mark.codePointAt(0)! > 0x7f && /\p{Emoji}/u.test(mark);
const TEXT_FORM = /^(\uFE0E|\\uFE0E|\\ufe0e)/;

/** Source with its comments blanked out, keeping every other offset. */
function withoutComments(source: string): string {
  const blank = (m: string) => m.replace(/[^\n]/g, " ");
  return source.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[\s;{}(),])\/\/[^\n]*/g, blank);
}

/** Every drawn emoji-capable mark not asked for as text: "file:line U+XXXX". */
function bareMarks(source: string, file: string): string[] {
  const code = withoutComments(source);
  const out: string[] = [];
  let i = 0;
  for (const mark of code) {
    const at = i;
    i += mark.length;
    if (!emojiCapable(mark)) continue;
    if (TEXT_FORM.test(code.slice(i, i + 6))) continue;
    const line = code.slice(0, at).split("\n").length;
    out.push(`${file}:${line} U+${mark.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`);
  }
  return out;
}

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return sources(path);
    if (!/\.(tsx?|json)$/.test(e.name) || /\.(test|spec)\.tsx?$/.test(e.name) || e.name.includes(".gen.")) return [];
    return [path];
  });
}

describe("marks with an emoji form are drawn as text", () => {
  it("finds a bare mark and passes one asked for as text, in either spelling", () => {
    expect(bareMarks('<span>↪</span>', "a.tsx")).toEqual(["a.tsx:1 U+21AA"]);
    expect(bareMarks('<span>↪︎</span>', "a.tsx")).toEqual([]);
    expect(bareMarks('const hop = "↪\\uFE0E";', "a.ts")).toEqual([]);
  });

  it("finds the gear, and a mark that is an emoji whatever follows it, and leaves digits alone", () => {
    expect(bareMarks("<b>\u2699</b>", "a.tsx")).toEqual(["a.tsx:1 U+2699"]);
    expect(bareMarks('const g = "\u2699\\uFE0E";', "a.ts")).toEqual([]);
    expect(bareMarks('const s = "\u{1F50D}";', "a.ts")).toEqual(["a.ts:1 U+1F50D"]);
    expect(bareMarks('const n = "0123456789 # *";', "a.ts")).toEqual([]);
  });

  it("skips a mark that is only in a comment, and not a web address before it", () => {
    expect(bareMarks("// the ▶ button\n/* a ↗ link */ const x = 1;", "a.ts")).toEqual([]);
    expect(bareMarks('const u = "https://x.test"; const g = "▶";', "a.ts")).toEqual(["a.ts:1 U+25B6"]);
  });

  it("holds every mark the app draws to its text form", () => {
    const root = resolve(__dirname);
    const bare = sources(root).flatMap((p) => bareMarks(readFileSync(p, "utf8"), relative(root, p)));
    expect(bare).toEqual([]);
  });
});
