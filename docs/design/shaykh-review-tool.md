# What tool would a shaykh use to check the app's roots and tajweed, and how do we know their answers went in right?

*Written 2026-12-21 for the owner's ask of that day: "how can we build an annotation tool a shaykh could use, and validate". It goes with [the design for the two left-out features](left-out-features.md) and [what to ask a shaykh](shaykh-consultation-guide.md).*

*This note is the record. Its page is [shaykh-review-tool.html](shaykh-review-tool.html), on the site at <https://design.hifth.app/docs/design/shaykh-review-tool.html>, rebuilt from this note by `scripts/build-design-note.mjs`.*

> [!tip] Short version
> **A review page for roots exists today.** It was built for the owner, on a laptop, in English. The picture below is the real page.
> **A shaykh needs five things it lacks:** the word shown in its verse on the printed page, Arabic on the page, a way to say "not sure" or "both are right" and to name the book relied on, a link they can open on their own phone, and a second reviewer.
> **The same page shape works for tajweed:** one case at a time, shown on the printed page, with a small set of answers.
> **We know an answer went in right** when three things hold: nothing is changed by hand after the shaykh answers, a second person's answers agree or the difference goes back to the shaykh, and the public checker passes on the result.
> **Recommended first step:** a rough build of the root card for a shaykh, tried by the owner on a phone, before anyone is asked to use it.

```mermaid
flowchart TD
  q["Cases to check<br/>made by the build: only the ones<br/>the open sources could not settle"] --> card["One case at a time,<br/>on the printed page"]
  card --> a{"The reviewer answers"}
  a -- "this root / this rule" --> save["Saved at once, with who,<br/>when and which book"]
  a -- "both are right" --> save
  a -- "not sure" --> later["Kept for the shaykh's<br/>second pass"]
  save --> two{"Second reviewer's<br/>answer the same?"}
  two -- "yes" --> table["Into our table.<br/>No hand edits after this"]
  two -- "no" --> third["Back to the shaykh to rule,<br/>with both answers shown"]
  third --> table
  table --> check["The public checker runs.<br/>A flag goes back as a new case"]
  check -- "flag" --> q
  check -- "passes" --> app["A build for the shaykh's last look,<br/>then the app"]
```

## What does the review page look like today?

![The root review page: word 1 of 1,601, its eight possible roots as buttons, a box for another root, and a "this word has no root" button](shaykh-review-tool/today.png)

*The real page, from the public root validator, as it stands on 2026-12-21. Nothing was answered to take this picture.*

> [!note]- The same on a phone
> ![The same page at phone width](shaykh-review-tool/today-phone.png)

It works, and it has taught us the shape: one word at a time, a few buttons, saved at once, keys for speed.

## What does a shaykh need that it lacks?

| Today | What a shaykh needs | Why |
|---|---|---|
| The word itself is not on the page. Each place is a link into the reader. | The word, marked in its verse on the printed page, on the card. | A root is judged in context. Opening 376 links is not a review. |
| English only. | Arabic first, with English beside it. | It is their subject, in its own language. |
| The answers are: one root, another root, or no root. | Also: "both can be defended", "not sure, come back to it", and a box for the book and page relied on. | The disputed words are the point of asking a scholar. |
| Runs on the owner's laptop only. | A link the shaykh opens on their own phone or tablet, with their own name on each answer. | No one reviews 1,601 words in one sitting at someone else's desk. |
| One reviewer. | Two reviewers who do not see each other's answers, and a third who rules where they differ. | Each project the research read used more than one person, and none says how often they agreed ([the research](../research/2026-12-21-roots-tajweed-sources-consolidated.md)). Two reviewers and a third to rule is what both researchers recommend. |
| Words in sheet order. | Grouped: the same spelling together, the most frequent first, and a count of what is left. | The first hour should settle the most places. |

## How would the same page work for tajweed?

The case is a letter, not a word.

- **The card shows** the line of the printed page, with one letter marked and the rule's colour on it.
- **The question is** "is this rule here?", with the rule named in Arabic.
- **The answers are** yes, no, "a different rule" (pick it), and "not sure".
- **The cases are** not every letter. They are the ones worth a reciter's time: a sample of each rule, every place where our own working-out and today's data differ, and the list of known exceptions.
- **Then** a plain read: a page with all its colours on, and one button, "this page is right" or "mark what is wrong".

## How do we know an answer went in right?

| Check | What it catches |
|---|---|
| Each answer is saved the moment it is given, with who gave it and when. | A lost sitting. |
| The table is built from the saved answers by a command. No row is typed in by hand afterwards. | A slip between the shaykh's answer and the app. |
| A blind sample: the reviewer answers words whose draft answer is hidden, and the two are compared. | A draft that is wrong in a way no one would notice by reading it. This exists today for 88 words. |
| Two reviewers, and the share of cases where they agree is written down. | One person's habit taken for a fact. |
| The public checker runs on the finished table. It needs no outside answer key. | A root whose letters are not in the word, the same stem given two roots, a root the open analyser never proposed, a root that is not a known Arabic root ([the four checks](own-root-table.md#what-does-the-validator-check)). |
| The shaykh sees their own answers in a build of the app before it ships. | An answer that was recorded right and drawn wrong. |

## What does it take to build?

| Part | Where it lives | Size |
|---|---|---|
| The word in its verse on the card | the reader already draws any word's box; the card shows that piece of the page | small |
| Arabic on the page, right-to-left roots, the new answers and the book box | the review page, in the public root validator | small |
| A link a shaykh can open away from the laptop | **a choice for the owner.** The review page would be hosted, and each reviewer would sign in. Nothing private is in it, but answers must not be open to the world to change | medium |
| A second reviewer and the compare step | the validator: a second answers file and a command that lists the differences | small |
| The tajweed card | new. It needs the tajweed rules tied to printed letters first ([the design page](left-out-features.md), open question ①) | medium, after that step |

## Open questions, and what would answer each

### ① Does a rough build of the root card work for a reviewer on a phone? · **open**

Build the first three rows of the table above, try it on a phone, and fix what the trying shows. Backlog row `shaykh-review-card`.

### ② Where does a shaykh open the review page? · **blocked**

On the owner's laptop over a private link, or hosted with a sign-in. It waits on knowing who the reviewer is. Backlog row `shaykh-review-hosting`.

## What is this not settling?

- **Who reviews,** what they are paid, and whether they are named.
- **Which book is the reference.** That is the first question in [the guide](shaykh-consultation-guide.md).
- **Any change to the root table's own steps.** They are on [its page](own-root-table.md).
