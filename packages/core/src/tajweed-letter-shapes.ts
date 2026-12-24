import { LETTER_PAD, lettersOfWord, type LetterShard } from "./letter-parts.js";

/**
 * Which printed letters each tajweed rule covers on one page, as the build
 * writes it (`build-tajweed-letters.mjs`): verse → the source's rule name →
 * a flat list of [word, letter, kind, …].
 *
 *   word    the print word's number in its verse
 *   letter  the letter's number in that word, as the letter cut counts them
 *   kind    two flags added together: 1, the place covers only a sign that
 *           sits on that letter (a vowel, a small madd letter); 2, the word's
 *           letters cannot be told apart (the cut left it whole, or a person
 *           found its cut wrong), so only the whole word can be drawn
 *
 * The file says what the source says and nothing about how to draw it.
 */
export interface TajweedLetterShard {
  readonly page: number;
  readonly v: 1;
  readonly verses: Readonly<Record<string, Readonly<Record<string, readonly number[]>>>>;
}

export function isTajweedLetterShard(value: unknown): value is TajweedLetterShard {
  if (typeof value !== "object" || value === null) return false;
  const v = value as { page?: unknown; v?: unknown; verses?: unknown };
  return typeof v.page === "number" && v.v === 1 && typeof v.verses === "object" && v.verses !== null;
}

type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
type Point = readonly [number, number];

/** One letter a rule covers, with where it is on the page. */
export interface TajweedLetterShape {
  readonly rule: string;
  readonly ayah: string;
  readonly word: number;
  readonly letter: number;
  /** The place covers only a sign on this letter, not the letter itself. */
  readonly signOnly: boolean;
  /**
   * The letter's outline in page units. Null when the build says the word's
   * letters cannot be told apart, or the page's letter data did not arrive;
   * `box` is then all that is known.
   */
  readonly outline: readonly Point[] | null;
  /** The whole word's box. */
  readonly box: Box;
}

/**
 * Every letter the page's tajweed places cover, as shapes to draw. A word the
 * page has no box for is left out: there is nowhere to draw it. A word of one
 * letter has no dividing lines by nature, and its outline is its whole box.
 */
export function tajweedLetterShapes(
  shard: TajweedLetterShard,
  letters: LetterShard | null,
  boxOf: (ayah: string, word: number) => Box | null,
): TajweedLetterShape[] {
  const out: TajweedLetterShape[] = [];
  const outlines = new Map<string, readonly (readonly Point[])[] | null>();
  for (const [ayah, rules] of Object.entries(shard.verses)) {
    for (const [rule, flat] of Object.entries(rules)) {
      for (let i = 0; i + 2 < flat.length; i += 3) {
        const word = flat[i]!;
        const letter = flat[i + 1]!;
        const box = boxOf(ayah, word);
        if (!box) continue;
        const id = `${ayah}#${word}`;
        if (!outlines.has(id)) outlines.set(id, outlinesOf(letters, ayah, word, box));
        const known = outlines.get(id) ?? null;
        const kind = flat[i + 2]!;
        const whole = (kind & 2) !== 0;
        out.push({ rule, ayah, word, letter, signOnly: (kind & 1) !== 0, outline: whole ? null : (known?.[letter] ?? null), box });
      }
    }
  }
  return out;
}

/** A word's letter outlines; null when the letter data does not have the word. */
function outlinesOf(letters: LetterShard | null, ayah: string, word: number, box: Box): readonly (readonly Point[])[] | null {
  const lines = letters?.words[ayah]?.[String(word)];
  if (!letters || !lines) return null;
  if (lines.length > 0) return lettersOfWord(letters, ayah, word, box);
  const top = box.y - LETTER_PAD;
  const bottom = box.y + box.height + LETTER_PAD;
  const right = box.x + box.width + LETTER_PAD;
  const left = box.x - LETTER_PAD;
  return [[[right, top], [right, bottom], [left, bottom], [left, top]]];
}
