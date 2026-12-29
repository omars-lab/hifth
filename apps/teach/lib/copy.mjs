// What a student's copy may hold: where a mistake is and what kind, and which verse was mixed up
// with which. The list is closed. Anything else is refused by name, so a time of reading, a
// device or an id can't ride along when the app's own records grow a field.

import { AYAH_COUNTS } from "@hifth/core";

const VERSE = /^quran\/hafs-kfqc\/([1-9]\d{0,2}):([1-9]\d{0,2})$/;
const KINDS = ["word", "sign", "letter", "rule"];
export const MOST_ROWS = 5000;
export const MOST_NOTE = 500;

/** A verse that is really in the mus'haf: 2:286 is, 2:287 is not. */
export const isVerse = (v) => {
  const m = typeof v === "string" ? VERSE.exec(v) : null;
  return m !== null && Number(m[2]) <= (AYAH_COUNTS[m[1] - 1] ?? 0);
};
export const isWord = (w) => Number.isInteger(w) && w >= 1 && w <= 200;

const FIELDS = {
  mistakes: { verse: isVerse, word: isWord, what: (w) => KINDS.includes(w), note: (n) => typeof n === "string" && n.length <= MOST_NOTE },
  jumps: { from: isVerse, to: isVerse, times: (n) => Number.isInteger(n) && n >= 1 && n <= 9999 },
};
const NEEDED = { mistakes: ["verse"], jumps: ["from", "to"] };

/**
 * Whether words carry a way to reach someone elsewhere: a link, a mail address, or a phone number
 * in any digits. Questions and answers stay here, where either side can report or block, so nobody
 * is drawn away to where they can't. A person can still write around it; a report is for that.
 */
export const hasContact = (words) => /https?:|www\.|[\p{L}\p{N}_-]\.(com|net|org|app|me|io)\b|\S@\S/iu.test(words) || /\p{Nd}(?:[\s().-]*\p{Nd}){9}/u.test(words);

/** What is wrong with a copy, in words, or null. `notes` is the student's separate yes to notes. */
export function copyProblem(copy, { notes }) {
  if (!copy || typeof copy !== "object" || Array.isArray(copy)) return "There is nothing to send.";
  const extra = Object.keys(copy).find((k) => !Object.hasOwn(FIELDS, k));
  if (extra) return `A copy never holds "${extra}".`;
  for (const [list, fields] of Object.entries(FIELDS)) {
    const rows = copy[list] ?? [];
    if (!Array.isArray(rows) || rows.length > MOST_ROWS) return `Send ${list} as a list of ${MOST_ROWS} at most.`;
    for (const row of rows) {
      if (!row || typeof row !== "object") return `One of the ${list} is not a record.`;
      for (const [k, v] of Object.entries(row)) {
        if (!Object.hasOwn(fields, k)) return `A copy never holds "${k}".`;
        if (!fields[k](v)) return `One of the ${list} has a "${k}" that can't be read.`;
      }
      if (NEEDED[list].some((k) => !Object.hasOwn(row, k))) return `One of the ${list} doesn't say which verse.`;
      if (row.note !== undefined && !notes) return "Notes go only when you tick them.";
    }
  }
  return null;
}
