/**
 * The demo's shelf: the real book the pitch is for, and a made-up one beside it,
 * so there is something to get and something to switch to. Only the pitch build
 * holds these books: the list is empty in any other, so the bundler drops them
 * (gate:budget fails if one is found).
 */
import { tafsirKeyFor, type TafsirEntry, type TafsirSource } from "@hifth/core";
import { makePitchProvider, PITCH } from "../pitch/pitch";
import type { AddOn } from "./add-ons";

/** Made up, and says so: no such book or author exists. */
export const SAMPLE_BOOK: TafsirSource = {
  id: "sample-lamp",
  label: "The Sample Lamp",
  license: "A made-up book, to show how a second one looks",
  edition: "hafs-kfqc",
  lang: "en",
};

const NOTES: Readonly<Record<number, Readonly<Record<number, string>>>> = {
  1: {
    1: "Sample note. A second commentary would open here, in its own author's words.",
    5: "Sample note. This is a made-up line about the verse, not a real commentary.",
  },
  2: {
    30: "Sample note. A real book would tell here how it reads this verse.",
    255: "Sample note. A real book would take this verse sentence by sentence.",
  },
};

const sampleEntries = (surah: number): TafsirEntry[] =>
  Object.entries(NOTES[surah] ?? {}).map(([ayah, text]) => ({
    key: tafsirKeyFor(SAMPLE_BOOK, surah, Number(ayah)),
    commentary: [{ text }],
    refs: [],
  }));

export const DEMO_BOOKS: readonly AddOn[] = !PITCH ? [] : [
  {
    book: makePitchProvider(),
    by: "Seyyed Hossein Nasr, editor-in-chief",
    about: "A translation and commentary on every verse, in English.",
    aboutAr: "ترجمة وتعليق على كل آية، بالإنجليزية.",
    // The demo is about this book, so it is there on the first tap.
    startsOpen: true,
  },
  {
    book: { source: SAMPLE_BOOK, has: (surah) => surah in NOTES, load: async (surah) => sampleEntries(surah) },
    by: "Sample Author (made up)",
    about: "A made-up second book, with notes on 1:1, 1:5, 2:30 and 2:255.",
    aboutAr: "كتاب ثانٍ للمثال فقط، فيه ملاحظات على ١:١ و١:٥ و٢:٣٠ و٢:٢٥٥.",
  },
];
