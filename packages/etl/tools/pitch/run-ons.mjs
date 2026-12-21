/**
 * A note whose sentence names a verse by number ("… as told in vv. 30–33 the
 * child …") where the capture took that number for the label of a new note.
 * The note then stops at "v." or "vv.", and the rest sits in a second note
 * filed under the verses the number names: a verse of the first note that the
 * number leaves out shows a note that stops mid-sentence, and a verse only the
 * number names shows paragraphs that are not its own.
 *
 * The words alone cannot tell how the print goes on after the number, so each
 * place is read on the printed page and listed in print-run-ons.json (verse
 * numbers and the page, never the words):
 *   "sentence"  the sentence runs straight on past the number: the two pieces
 *               are one paragraph with the number back between them, the
 *               second note's other paragraphs follow it under every verse
 *               that holds the first note, and the second note is shown nowhere;
 *   "settled"   the sentence ends at the number and the rest is the note's
 *               next paragraph; print-refiles.json and the hand-read tails
 *               already put that place right, so it is left as captured.
 *
 * A place with no row stops the build: read the page and add the row.
 */
const ENDS_ON_VERSE_WORD = /(?:^|[\s(])vv?\.\s*$/;
const LABEL = /^\s*(\d+(?:[–-]\d+)?)\s+/;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const id = (note) => JSON.stringify([note.lemma, note.blocks?.[0]?.text]);

/** Every place in one surah's captured entries where a note stops at "v." and the next opens on a number. */
export function runOns(entries) {
  const found = new Map();
  for (const entry of entries) {
    const notes = entry.commentary ?? [];
    for (let i = 0; i + 1 < notes.length; i++) {
      const last = notes[i].blocks?.at(-1)?.text ?? "";
      const first = notes[i + 1].blocks?.[0]?.text ?? "";
      if (!ENDS_ON_VERSE_WORD.test(last) || !LABEL.test(first)) continue;
      const key = id(notes[i]) + id(notes[i + 1]);
      if (!found.has(key)) found.set(key, { verse: String(entry.key).split("/").pop(), note: notes[i], taken: notes[i + 1] });
    }
  }
  return [...found.values()];
}

/** The surah's entries with each listed place read as the print has it. */
export function mendRunOns(entries, rows) {
  const places = runOns(entries);
  const rowFor = (place) => rows.find((r) => same(r.note, place.note.lemma) && same(r.taken, place.taken.lemma));
  const unread = places.filter((place) => !rowFor(place));
  if (unread.length)
    throw new Error(
      `a note stops at "v." and the next opens on a number, at ${unread.map((p) => `${p.verse} (verses ${p.note.lemma?.join("–")} then ${p.taken.lemma?.join("–")})`).join(", ")}: ` +
        "read the printed page and add a row for each to print-run-ons.json (see run-ons.mjs).",
    );
  const stale = rows.filter((r) => !places.some((place) => rowFor(place) === r));
  if (stale.length)
    throw new Error(
      `print-run-ons.json lists ${stale.map((r) => `surah ${r.surah} verses ${r.note.join("–")} then ${r.taken.join("–")}`).join(", ")}, which the capture no longer has: remove the row, or read the page again.`,
    );
  const whole = new Map();
  const gone = new Set();
  for (const place of places) {
    const { note, taken } = place;
    const row = rowFor(place);
    if (row.reads === "settled") continue;
    if (row.reads !== "sentence")
      throw new Error(`print-run-ons.json, surah ${row.surah} verses ${row.note.join("–")}: reads must be "sentence" or "settled", not ${JSON.stringify(row.reads)}.`);
    const [, label] = taken.blocks[0].text.match(LABEL);
    const rest = taken.blocks[0].text.replace(LABEL, "");
    const head = note.blocks.at(-1).text.trimEnd();
    const blocks = [...note.blocks.slice(0, -1), { ...note.blocks.at(-1), text: `${head} ${label} ${rest}` }, ...taken.blocks.slice(1)];
    whole.set(id(note), { ...note, blocks });
    gone.add(id(taken));
  }
  if (!whole.size) return entries;
  return entries.map((entry) => ({
    ...entry,
    commentary: (entry.commentary ?? []).filter((c) => !gone.has(id(c))).map((c) => whole.get(id(c)) ?? c),
  }));
}
