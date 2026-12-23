/**
 * The last three touches to a surah's notes, in the one order every hand-read
 * row is written against: the book's quotes and dashes set first
 * (typography.mjs), then the misread marks mended (misreads.mjs), then the
 * slant laid on (italics.mjs), the hand-read rows and then, in the notes nobody
 * read, the slant read off the page pictures (picture-slant.mjs) and the
 * transliterated terms the pictures did not reach. A misread or slanted-words row is copied off the
 * page as a reader sees it, curly quotes and all, so the rule that sets the
 * quotes runs before either looks for its words.
 */
import { slantMarkedTerms, slantSurah } from "./italics.mjs";
import { mendSurah } from "./misreads.mjs";
import { slantFromPictures } from "./picture-slant.mjs";
import { setSurahTypography } from "./typography.mjs";

/**
 * Letter one surah's notes in place; returns which misread and italics rows
 * matched. `pictureWords` are the words read off the surah's page pictures.
 * `readUpright` lists the verses a reader read and found nothing slanted in:
 * such a verse has no row, so only this list tells it from one nobody read.
 */
export function letterSurah(surah, verses, { misreads, italics, readUpright = [], pictureWords = [] }) {
  setSurahTypography(verses);
  const mended = mendSurah(surah, verses, misreads);
  const slanted = slantSurah(surah, verses, italics);
  // The notes read by hand, as slanted: every note of a verse with a row, and
  // every note of a verse a reader found nothing slanted in.
  const read = new Set(
    italics.filter((row) => Number(row.verse.split(":")[0]) === surah).flatMap((row) => verses[row.verse]?.commentary ?? []),
  );
  const upright = new Set();
  readUpright.forEach((verse, i) => {
    const notes = Number(verse.split(":")[0]) === surah ? verses[verse]?.commentary : undefined;
    if (!notes?.length) return;
    upright.add(i);
    for (const note of notes) read.add(note);
  });
  slantFromPictures(verses, pictureWords, read);
  slantMarkedTerms(verses, read);
  return { misreads: mended, italics: slanted, readUpright: upright };
}

/**
 * What is wrong with the list of verses read with nothing slanted, once every
 * surah in `built` has been lettered: `stale` are listed verses of a built
 * surah that have no note (`used` holds the list's entries a surah took, as
 * `letterSurah` reports them); `slanted` are listed verses that also have
 * slanted rows in `italics`, which cannot both be true of one page.
 */
export function readUprightFaults(readUpright, { used, built, italics }) {
  return {
    stale: readUpright.filter((verse, i) => built.includes(Number(verse.split(":")[0])) && !used.has(i)),
    slanted: readUpright.filter((verse) => italics.some((row) => row.verse === verse)),
  };
}
