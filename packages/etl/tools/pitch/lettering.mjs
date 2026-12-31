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
 * The first half of lettering one surah's notes, in place: everything but the
 * slant of the notes nobody read. Returns which misread and italics rows
 * matched, and `read`, the notes a reader read.
 * `readUpright` lists the verses a reader read and found nothing slanted in:
 * such a verse has no row, so only this list tells it from one nobody read.
 */
export function letterByHand(surah, verses, { misreads, italics, readUpright = [] }) {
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
  return { misreads: mended, italics: slanted, readUpright: upright, read };
}

/**
 * The second half: the slant of the notes not in `read`. `pictureWords` are
 * the words read off the surah's page pictures, and `lean` what the notes read
 * by hand taught about each word's usual lean (word-lean.mjs), across the whole
 * book, which is why every surah's first half is done before any second.
 */
export function letterUnread(verses, { read, pictureWords = [], lean = null }) {
  slantFromPictures(verses, pictureWords, read, lean);
  slantMarkedTerms(verses, read);
}

/** The flags that list something on the terminal; a run with any of them writes no surah file. */
const LISTINGS = ["--seams", "--splits", "--ends", "--orphans", "--suspects", "--indents", "--refiles"];

/**
 * Whether these arguments ask for a listing. One answer for both what is
 * prepared and what is written: `--ends` once prepared only the surahs asked
 * for, as a listing does, and then wrote them, slanted with too little learned.
 */
export const isListing = (argv) => LISTINGS.some((flag) => argv.includes(flag));

/**
 * Which surahs the build works through when `asked` for some. All of them, since
 * every surah's hand-read notes teach the slant of the rest; but only the ones
 * asked for when it is `listing` faults, which prints as each is worked through.
 */
export const surahsToPrepare = (asked, listing) => (listing ? asked : Array.from({ length: 114 }, (_, i) => i + 1));

/**
 * What is wrong with the list of verses read with nothing slanted, once every
 * surah in `built` has been lettered: `stale` are listed verses of a built
 * surah that have no note (`used` holds the list's entries a surah took, as
 * `letterByHand` reports them); `slanted` are listed verses that also have
 * slanted rows in `italics`, which cannot both be true of one page.
 */
export function readUprightFaults(readUpright, { used, built, italics }) {
  return {
    stale: readUpright.filter((verse, i) => built.includes(Number(verse.split(":")[0])) && !used.has(i)),
    slanted: readUpright.filter((verse) => italics.some((row) => row.verse === verse)),
  };
}
