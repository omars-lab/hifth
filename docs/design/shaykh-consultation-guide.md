# What do we ask a shaykh, if one agrees to help shape this app?

*Written 2026-12-21 for the owner's ask of that day: "if we were to work with a shaykh to flesh this app out, what should we ask them". It goes with [the design for the two left-out features](left-out-features.md) and [the review tool](shaykh-review-tool.md). The questions were gathered by two researchers working apart and merged by a third ([the research](../research/2026-12-21-roots-tajweed-sources-consolidated.md)).*

*This note is the record. Its page is [shaykh-consultation-guide.html](shaykh-consultation-guide.html), on the site at <https://design.hifth.app/docs/design/shaykh-consultation-guide.html>, rebuilt from this note by `scripts/build-design-note.mjs`.*

> [!tip] Short version
> **Ask about the reader first, the data second.** A shaykh knows what a hafiz gets wrong and how a teacher tests it. That shapes the whole app. The roots and the colours are two features.
> **Show, do not describe.** Every question below comes with something to put in their hand: the app on an iPad, a page with colours on, a list of words.
> **Each answer changes something we build.** If a question has no "what a yes or a no changes", it is not asked.
> **Ask what they would refuse to put their name to.** It is the most useful answer, and the one people forget to ask for.
> **Three sittings, not one:** the app as a whole (an hour), then roots, then tajweed. The two review sittings use [the review tool](shaykh-review-tool.md).

```mermaid
flowchart LR
  before["Before: send one page.<br/>What the app is, what we ask of them,<br/>what we will do with the answers"] --> s1["Sitting 1: the app as a whole.<br/>They use it; we watch"]
  s1 --> s2["Sitting 2: roots.<br/>The reference book, the disputed words"]
  s1 --> s3["Sitting 3: tajweed.<br/>The rule list, the exceptions, sample pages"]
  s2 --> rec["The same day: each answer is written<br/>where the work is tracked"]
  s3 --> rec
  rec --> back["They see their answers<br/>in the app before it ships"]
```

## What do the words on this page mean?

- **Shaykh:** here, a scholar qualified in the subject asked about. For tajweed that is a reciter who holds an *ijazah*, a licence to teach recitation passed from teacher to student. For roots it is someone trained in Arabic word structure.
- **Hafiz:** a person who has memorised the Qur'an. *Huffaz* is the plural.
- **Root:** the three or four letters a family of Arabic words is built on.
- **Tajweed:** the rules of reciting the Qur'an correctly.
- **Hafs:** the way of reciting most of the world follows. It has more than one accepted route, and they differ in small ways, such as how long some vowels are held.

## Sitting 1: the app as a whole

Hand them the iPad with the app open on a page they know well. Say little. Watch what they reach for.

| # | Question | What we show | What a yes or a no changes |
|---|---|---|---|
| 1 | What does a hafiz get wrong most when revising, and how do you test for it? | Nothing first. Then the look-alike verses and the mistake pen. | The order of everything we build. If their list is not what the app marks today, the mistake pen's kinds change. |
| 2 | When two verses resemble each other, how do you teach a student to keep them apart? | A verse and its look-alikes in the app. | Whether the app shows the differing words, the neighbouring verses, or something we have not built. |
| 3 | What do apps for huffaz get wrong? | The app in their hand. | A list of things to remove. Each is a backlog row the same day. |
| 4 | What must the app say so that no one takes it for a teacher? | The app's own words about itself, in Arabic and English. | The wording on the first screen and in the store listing. |
| 5 | What would make you refuse to recommend this app? | The whole app. | Whatever they name is fixed, or the feature goes. |
| 6 | How should a reader report a suspected error, and who rules on it? | The app's "report a problem" screen. | Whether a report about the text or a rule goes to them, to us, or nowhere without a scholar. |

## Sitting 2: the roots

| # | Question | What we show | What a yes or a no changes |
|---|---|---|---|
| 7 | Which book should be our reference when two sources differ on a root? | The short list of concordances and dictionaries from the research. | The "from which book" column of our table, and what we buy. |
| 8 | When a word has two roots a scholar could defend, does a hafiz see one family, or both? | Three such words in the review tool. | Whether the panel shows a word under two roots. Our table gives each word one. |
| 9 | Should the names of Allah, the prophets' names and the small joining words appear in the panel at all? | The panel on a verse that has each. | Which words the table leaves without a root on purpose. |
| 10 | Does "same root" wrongly suggest "same meaning"? | The panel's heading and a root whose words mean unlike things. | The panel's name and the one line under it. |
| 11 | Here is our list of words with two roots a scholar could defend. Is it right, and what is missing? | The list, on paper. | The list becomes a fixed set handled by hand, each with its ruling. |
| 12 | Will you check a sample, and how large must it be before you trust the rest? | The blind sample: 88 words whose draft answer is hidden. | The size of the review, and whether one reviewer is enough. |

## Sitting 3: the tajweed colours

| # | Question | What we show | What a yes or a no changes |
|---|---|---|---|
| 13 | Which book should be our written reference for the tajweed rules? | The short list from the research. | Each rule in the app cites that book. With no single book, each rule records the reciter's own ruling. |
| 14 | Which route of Hafs should the colours follow, and what should the app call it? | The Madinah print the app shows. | How long each lengthened vowel is said to be, and one line in the key. |
| 15 | Which rules help a hafiz who is revising, and which only add noise? | A page with all seven colour families on. | Which families are on by default. Fewer may be better. |
| 16 | Is it right to colour by rule at all, and is our own set of colours acceptable? | The colour key beside the page. | The colours, or whether marks other than colour carry the rule. |
| 17 | Should the colours show the rule for reciting on, or for stopping at the end of a verse? | The last word of three verses. | A rule we have not built: what changes at a stop. |
| 18 | Here is our list of the words no general rule covers. What is missing? | The exception list, on paper. | The list itself. Each addition is a test. |
| 19 | Will you read these sample pages with the colours on and mark every error? | Twenty pages chosen to hold every rule at least twice. | The error rate decides whether the colours ship as checked, ship as unchecked, or wait. |

## Their name

| # | Question | What a yes or a no changes |
|---|---|---|
| 20 | May we name you in the app? | A "reviewed by" line, or none. |
| 21 | What must you see before we may say "reviewed by"? | The list of checks that must pass before a release carries their name. |
| 22 | What wording would you sign? | The exact line, in their words, in Arabic and English. |

## What do we not ask?

- **A ruling on a licence or a contract.** That is a lawyer's question.
- **Whether a publisher's colours may be copied.** We do not copy them.
- **Anything we could look up.** Their time goes on judgement, not on facts a book holds.

## What happens to each answer?

- It is written down the same day where the work is tracked: a choice in the decision index, a thing to build in the backlog, a word's root in the table through the review tool.
- Nothing is typed into the data by hand afterwards. The review tool saves their answer with their name and the date.
- They see their answers in a build of the app before it ships.
- If the app says "reviewed by", it says what was reviewed and when, and nothing more.

## What is this not settling?

- **Who the shaykh is,** how they are found, and what they are paid.
- **Whether one person can answer all three sittings.** A reciter and a scholar of word structure may be two people.
- **The Study Quran team's own part.** If they join, their scholars may be the ones asked; this guide is the same either way.
