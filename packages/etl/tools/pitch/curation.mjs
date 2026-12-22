/**
 * Al-Fātiḥah's hand-written roads — the demo's centrepiece, kept by hand because
 * every `note` is our own plain-language line about WHY the two verses connect,
 * never a quote of the held translation: this file is public and the book's
 * words are not (curation.test.mjs holds it to that). The rest of the Qur'an
 * takes its roads from the source's own cross-references instead (see
 * `refShard` in extract.mjs).
 */
export const CURATION = {
  "1:1": [
    {
      to: [27, 30],
      kind: "xref",
      twin: true,
      note: "The one other place these exact words open a text in the whole Qur'an — Solomon's letter to the Queen of Sheba.",
    },
  ],
  "1:2": [
    {
      to: [10, 10],
      kind: "meaning",
      note: "The last words of the people of Paradise are this same praise — the opening of the Book becomes the close of the journey.",
    },
    {
      to: [6, 45],
      kind: "xref",
      note: "Study Quran cross-reference: the same praise seals the account of the wrongdoers.",
    },
  ],
  "1:3": [
    {
      to: [2, 163],
      kind: "meaning",
      note: "The two Names paired here — the Compassionate, the Merciful — name the one God alone.",
    },
  ],
  "1:4": [
    {
      to: [82, 19],
      kind: "meaning",
      note: "What the Day of Judgment is: nobody will have any power to help anybody else, and every decision that Day belongs to God.",
    },
  ],
  "1:5": [
    {
      to: [51, 56],
      kind: "meaning",
      note: "Why we worship at all: humankind and jinn were created for nothing else. No words shared — the link is the meaning.",
    },
  ],
  "1:6": [
    {
      to: [6, 153],
      kind: "meaning",
      note: "The straight path, named again as God's own, with the order to keep to it and leave the other roads.",
    },
    {
      to: [36, 61],
      kind: "meaning",
      note: "The straight path as the covenant: to worship God alone is itself the straight path.",
    },
  ],
  "1:7": [
    {
      to: [4, 69],
      kind: "xref",
      note: "Study Quran cross-reference: who the blessed ones are — prophets, people of truth, witnesses and the upright.",
    },
  ],
};
