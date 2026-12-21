# How do we give every word of the Qur'an a root without the GPL grammar data?

*Written 2026-12-09, on the owner's direction that day: "what would it take to build a
replacement ourselves … and build a root validator … the validator is public source, separate
repo". It follows [the research](../research/2026-12-09-morphology-licence.md), which found no
ready replacement.*

## The short version

- **What we are building:** our own table that gives each word of the Qur'an its root (the
  three or four letters a family of words is built on), so the "same root" panel can come back
  in every build and the source can go private.
- **Today (since 2026-12-15):** the panel is switched off in every build until the table is
  checked and swapped in. [How it comes back](#the-panel-is-off-for-now-how-does-it-come-back)
  lists the steps.
- **Where its roots come from:** openly licensed sources only. An open grammar of the Qur'an
  splits each word into its pieces, an open analyser proposes roots, and a person who knows
  Arabic roots settles what the two cannot.
- **How we know it is right:** a root validator, published as its own public repository, runs
  checks that need no outside answer key.
- **What it never reads:** the Quranic Arabic Corpus, our current root shards, or QUL's word
  roots. QUL's roots are the corpus's own (the same 1,642 roots, and QUL's code says so), so
  reading them would bring the corpus back in.
- **How long:** the first step is a measurement, which takes a day: how many words the open
  sources settle on their own. Everything after it is sized from that number.

```mermaid
flowchart LR
  M[Open grammar<br/>MASAQ v5, CC BY 4.0<br/>splits each word] --> P[Propose roots<br/>Camel Morph MSA, CC BY 4.0]
  P -->|one root| T[Our root table<br/>word position → root]
  P -->|none or several| H[A person settles it]
  H --> T
  T --> V[Public root validator<br/>own repository]
  V -->|flags| H
  T --> S[Root shards in the app<br/>replace today's]
```

## The panel is off for now: how does it come back?

**2026-12-15, the owner's call:** "remove root based functionality for now and add plan to get
the root review done, etc to re-enable the feature". So the "same root" panel is switched off
in every build: the website, the store builds and the private pitch build. Off means no ⬡
button, no "Same roots" line in the verse's menu, no root files in the build (2.8 MB) and none
downloaded, and no choice between today's roots and our draft. A link that asks for the panel
still opens its verse. The code stays; one build setting, `VITE_ROOTS=1` (`ROOTS=1` for the
apps), puts it all back. Each step below is someone's, and each says what shows it is done.

```mermaid
flowchart TD
  A["① Answer the 88-word blind check<br/>owner · page on port 4181"] --> B{"How many of the 60<br/>differ from the draft?"}
  B -->|none or one| C["② Review the 1,601 words left<br/>owner, or someone who knows Arabic roots · port 4180"]
  B -->|several| R["Fix the draft's narrowing rule, re-run the draft<br/>Claude · validator"] --> A
  C --> D["③ Fold the answers into the table<br/>Claude · make table, validator passes"]
  D --> E["④ Merge the validator's two pull requests<br/>owner · #1, then #2"]
  E --> F["⑤ A scholar looks at the draft<br/>in a build made with VITE_ROOTS=1"]
  F --> G["⑥ Swap the app's root files to our table<br/>Claude · today's files and their credit go"]
  G --> H["⑦ Switch the panel back on<br/>Claude · VITE_ROOTS on by default, its tests run again"]
```

| Step | Whose | Done when |
|---|---|---|
| ① blind check | owner | all 88 answered; the page's count of differences is written here |
| ② root review | owner or a helper | `make review` in the validator lists no word left |
| ③ fold in | Claude | `make table` writes the table and the validator's checks pass |
| ④ validator merges | owner | both pull requests on main |
| ⑤ scholar's look | a scholar, arranged by the owner | their notes answered in the table |
| ⑥ swap | Claude | the app's root files come from our table; nothing shipped reads the corpus's roots |
| ⑦ switch on | Claude | the switch defaults to on, and every root test runs again in the local checks |

<details><summary>What this switch does not change</summary>

- **The corpus's credit stays, for now.** With the panel off, no corpus bytes ship. But the
  look-alike verses that repeat word for word are still found with the corpus's spelling when
  the app is built (only verse numbers ship). Whether that alone still owes a credit and the
  offer of the source code is a question for the licence reader, so both stay; a credit costs
  nothing.
- **The review tools still work.** The review pages link to each word by its position in the
  reader, not through the panel.
- **Where it lives:** `apps/web/src/roots-in-build.ts` is the switch; the build leaves out
  `assets/roots` and the draft's folder, and the apps' copy step fails if either comes along.
  The in-browser tests about the panel skip themselves unless the build has it.

</details>

## What does a word need, and what does the panel use?

The panel needs one thing per word: its root, keyed by the word's position (chapter, verse,
word). The lemma (the word's dictionary form) is a nice extra for sub-headings and is not
needed at first. Part of speech and grammar are not needed. The table holds positions and
root letters only, never the words themselves, so it carries no Qur'an text.

## How big is the job?

Two counts so far, made two different ways:

| Count | What it counts | How it was got |
|---|---|---|
| about 7,400 distinct bare stems, 100 with more than one root, about 2,700 places | the work if splitting is solved | counted from the corpus's own splitting and answers (researcher B), so it only shows the shape of the job |
| about 19,000 distinct word forms | the forms to settle | QuranMorph's count (researcher A) |

The number that sizes the job is still missing: **how many words get exactly one root from the
open sources alone.** That is step 1, below.

## What does the validator check?

Each check needs only the table, the open grammar's word pieces and rules about Arabic; none
needs an answer key.

1. **The root's letters are in the word, in order**, allowing for the known changes: a weak
   letter (alif, waw, ya) swapped or dropped, the forms of hamza, a doubled letter written
   once, and the letter changes some verb patterns make.
2. **The same stem gets the same root everywhere.** A stem with two roots is flagged, so a
   person can confirm the word really does differ.
3. **The open analyser agrees**: the root is one of its candidates for that word.
4. **The root is a known root**, from an open list of Arabic roots.
5. **Totals** (roots, words with a root) are printed for a person to compare. Comparing them
   with the corpus's totals is a question for the licence reader (question 7 in
   [the licence brief](testflight-licence-brief.md)); until that is answered, the validator
   does not read the corpus at all.

A test in the validator fails if any of its code opens the corpus file, our current root
shards, or QUL's roots, the way the notices check guards the look-alike builder.

## Why is the validator a public repository of its own?

The owner's call. It is a tool anyone building a Qur'an app could use, it holds no Qur'an
text (it downloads the open grammar when run, and its tests use made-up words), and keeping it
outside the private repository means its checks can be read by the scholars who are asked to
trust the table.

## The steps, in order

1. **Measure** (a day): run the open grammar's word forms through the open analyser, and count
   the words that get no root, one root, or several. Backlog row `own-root-table`.
2. **Start the validator repository** with checks 1 to 4 and their tests on made-up words.
   **Done 2026-12-09:** https://github.com/omars-lab/quran-root-validator (MIT), eight checks,
   inputs pinned by hash, a test that fails if any file names the GPL data or holds an Arabic
   phrase.
3. **Build the first table** from the words the open sources settle, and run the validator.
   **First draft 2026-12-09:** 31,840 words get a root (1,407 roots); the validator flags 16,047
   content words still without one, and 115 places where one spelling got two roots. About a
   minute a run.
   **Second draft 2026-12-09:** a word is now its vowelled stem and its word class, and each
   word gets the one root all of its places allow, everywhere it occurs. 40,608 words get a root
   (1,416 roots); no word has two roots; 7,279 content words are still without one, about 1,600
   distinct words: 1,368 where the analyser offers several roots, 216 where it offers none, 17
   whose places disagree. `make setup`, `make draft`, `make report` in the validator.
   How each root was reached: the analyser offered it alone at that place for 31,697 places;
   it offered several and the word's other places narrowed them to one for 8,906; it offered
   nothing there for 5. The check's "no word has two roots" uses the same idea of a word as the
   draft, so it cannot fail on the draft; what a person should sample is the 8,906 narrowed
   places and the 12 spellings without vowels that now carry two roots (two different words,
   or a slip).
4. **A person settles the rest**, with the validator's flags as the work list: about 1,600
   words, each decided once for all its places. **The review sheet is built (2026-12-10,
   validator d993805):** `make review` writes one row per word left without a root, 1,601 words
   over 7,279 places, each with its places and candidate roots by position only, so the person
   reads the words in their own copy and the sheet carries no text. **Waits on a person** to go
   through it. **2026-12-12: each place is now a link.** `make own-roots-review` writes a page
   (in a folder git ignores) with one row per word on the sheet and a numbered link per place,
   which opens hifth.app's reader at that verse with the word marked. The sheet numbers words
   as the grammar source does and the page as the print does, so the links go through the same
   lining-up as step 5: all 7,279 places land on a printed word. Checked by eye on the first
   one: the print skips a number for a pause mark, and the link still marks the word the sheet
   means. The reviewer reads each word where they know it, instead of counting along a verse.
   **2026-12-14: a page to answer on.** `make own-roots-hub` opens a page on the laptop (the
   validator's `make hub`, on this computer only). It shows one word at a time, with its links,
   the roots offered and why the word was left. Pick one, type another, or say the word has
   none. Each answer is saved at once, per place, in the validator's `out/answers.csv`, apart
   from the sheet. A word whose places are two words can take two roots. `make table` in the
   validator folds the answers into `out/table.csv`, which `make own-roots` reads when it exists.
   `make review` leaves the answered words out. These answers are a first pass, and the
   scholar's look in step 5 still stands.
   **2026-12-14: a blind check of the draft.** The draft gave 40,608 places a root with no
   person. `make own-roots-sample` opens the same page on port 4181 with 88 words: the 28 words
   behind the 12 spellings that got two roots, and 60 words, the same each run, from those the
   draft narrowed from several offered roots. The draft's own root shows only after you answer,
   and the page counts how often you differ. If none of the 60 differ, an error rate above
   about 5% would most likely have shown; if several differ, the narrowing rule needs another
   look before the swap in step 5. Answers go in the same file and win over the draft.
5. **Swap the app's root shards** to the new table, and show it to a scholar before it reaches
   readers. **The builder is ready (2026-12-10), the swap is not done:** `make own-roots` turns
   the table into the app's two kinds of root file, in a folder git ignores, so nothing shipped
   changes. The table numbers words as MASAQ does, the app as the print does (the print writes
   a joined "and" as a word of its own, and spells about 1 word in 10 differently), so each
   verse's letters are lined up and a root sits on the print words its stem matched. On the
   second draft: 1,416 roots over 40,608 words on 6,145 verses, every root placed on the page,
   18 print words claimed by two grammar words. MASAQ has no dictionary forms, so the panel
   shows each family without the sub-headings. **The setting for the scholar's look is built
   (2026-12-11):** `make own-roots-try` puts the files in the private folder public builds drop,
   and where they answer (the laptop, the pitch build) the info panel offers today's roots or
   our own table (draft); the draft panel credits the open sources. The scholar looks at the
   draft alone: they do not flip between the two on a verse, and nothing is changed in the
   table because today's roots say otherwise (question ② below). What is left: step 4, the
   scholar's look with that switch, then making the draft the only one. Since 2026-12-15 the
   panel is off in every build, so the scholar's look needs a build made with `VITE_ROOTS=1`
   (for example `VITE_ROOTS=1 make pitch`). The files are never compared
   with today's (question ② below).
6. **Rebuild the letter dividing lines from an open source**, so nothing shipped reads the
   corpus. They take each word's spelling and the print-to-corpus word alignment from it today.
   MASAQ numbers words the same way in 6,217 of 6,236 verses but spells about 1 word in 10
   differently (measured 2026-12-09), so this step lines MASAQ up with the print and measures
   how many cuts change before swapping. Backlog row `letter-lines-licence-ruling`.
   **Done 2026-12-10, without waiting on the table:** the print spells its own words (the
   same ligature files the page drawings come from, a grant that allows derived work), so the
   cut needs neither the corpus's spelling nor the word map. Whole print: the same lines on
   81,080 of 81,082 words, one changed, one one-letter word left whole, 694 more cut.

## What is this not deciding?

- Whether the table itself is published. It carries no Qur'an text, so it could be; that is
  the owner's call once it exists.
- The licence question for open (CC BY 4.0) data inside an App Store app: it is question 3 in
  [the licence brief](testflight-licence-brief.md), and it applies to the tajweed colours
  already.

## Open questions, and what would answer each

### ① How many words do the open sources settle on their own? · **answered**

**Measured 2026-12-09** (MASAQ v5 with Camel Morph MSA v1.0, database SHA-256
`110e03ba…0b8f60`; 35 seconds a run; nothing from the corpus read):

| Content words (verbs, nouns, adjectives) | Words | Distinct spellings |
|---|---|---|
| all | 47,887 | 14,119 |
| no candidate root | 399 | 260 |
| exactly one candidate | 31,882 | 9,965 |
| two or more, after three checks (letters in order, word class, vowels) | **5,652** | **1,559** |

So open sources leave almost no gaps; the work is **choosing between candidates** for about
1,559 spellings, plus about 300 old words the modern dictionary lacks. Particles and pronouns get
no root, by their tag. 42 single answers fail the letters-in-order check, which is the
validator's first catch. Each count is a candidate count: no allowed answer key exists, so a
person still checks. Backlog row `own-root-table`.

### ② May the validator compare totals with the GPL corpus? · **open**

Our reading is that comparing counts copies nothing, but a person fixing the table from a
word-by-word comparison would be copying by another route. What answers it: the licence
reader, question 7 in the brief. The same holds for a person: since 2026-12-11 the app can
show either set of roots on a verse (step 5), and the scholar's look is at the draft alone,
with every fix coming from their own reading and the review sheet, never from today's panel.

### ③ Does every word have a root a person has checked, with the validator passing? · **open**

What answers it: steps 2 to 5 done, the validator passing on the whole table, and a scholar's
look before it reaches readers. Backlog row `own-root-table`.

### ④ Does a person's answer on a blind sample of 88 words agree with the draft? · **open**

What answers it: the owner goes through the 88 words (`make own-roots-sample`); the page shows
the draft's root only after each answer and counts the differences. None or one of the 60
sampled words differing sends the 1,601-word review next; several send the draft's narrowing
rule back for a fix. Backlog row `root-sample-blind-check`.
