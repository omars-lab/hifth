# Can Hifth drop the word-root corpus and keep its source private?

*Research note B, design half, 2026-12-09. The raw sources are in
[the findings](2026-12-09-morphology-licence-b-findings.md). We are not lawyers; "our reading"
marks every place we interpret a licence.*

## The short version

- **There is no drop-in replacement today.** Every dataset we found with a root for every word of
  the Qur'an falls into one of two groups:
  - it is copied from the Quranic Arabic Corpus, so it keeps the corpus's GPL whatever label it
    now carries;
  - or it has no usable licence: unreleased, non-commercial, or limited to institutions.
- **Only one feature needs the corpus in what readers receive: the "same root" lens.** The
  look-alike word spans stopped using it on 2026-09-26. Everything else reads it only while the
  data is being built, on this laptop, and that stays allowed in a private repo (our reading).
- **Recommended:**
  1. Ask Kais Dukes, the sole named copyright holder, for written permission to ship the root data
     in a closed app. That is one email.
  2. Until he answers, leave the root lens out of the store build and the private-source web
     build.
  3. Build our own root table only if he says no and the scholars want the lens. That means a
     stem-to-root table of a few thousand rows, checked by a person, on top of MASAQ version 5 (an
     open grammar of the Qur'an).

## What does the corpus feed, and what ships?

```mermaid
flowchart LR
  QAC[Quranic Arabic Corpus<br/>GPL, may not be changed]
  QAC -->|root + lemma per word| ROOTS[Root shards<br/>SHIPPED]
  QAC -->|word spellings| ALIGN[Word map<br/>build only]
  QAC -->|word spellings| LETTERS[Letter cuts<br/>ships geometry only]
  QAC -->|word spellings| CHECKS[Checks and probes<br/>build only]
  PRINT[The printed page's own words] -->|since 2026-09-26| ADJ[Look-alike spans<br/>SHIPPED, no corpus]
  ROOTS --> LENS[Same-root lens]
  ALIGN -.->|print word numbers| ROOTS
```

<details><summary>What the lens needs from any replacement</summary>

- For each word: **its root**. Ideally also **its lemma** (dictionary form). Lemmas only split a
  root's verses into sub-groups.
- A word numbering we can line up with the print. The existing word map does that for any source
  that splits words the corpus's way.
- **Not needed:** part of speech, case, syntax, or segment-level detail beyond finding the stem.
- Today: 1,642 roots and 4,644 lemmas over 49,967 of 77,429 words.

The brief said 2,544 look-alike spans also come from the corpus. That is out of date. The
look-alike builder now reads the print's own words, and the notices check fails the build if it
reads the corpus again.

</details>

## Which candidates did we check?

| Candidate | Licence (quoted where read) | Copied from the corpus? | Has root per word? | Closed app / App Store? |
| --- | --- | --- | --- | --- |
| Quranic Arabic Corpus 0.4 | GPL; "CHANGING IT IS NOT ALLOWED" | is the corpus | yes | no, unless the author grants an exception |
| MASAQ version 5 (Univ. of Jordan) | CC BY 4.0 (version 6, same bytes, now CC BY NC 3.0) | no, as far as the evidence goes | **no: no root, no lemma** | closed: yes; App Store: same open copy-protection question as the tajweed colours |
| QUL word root / lemma (Tarteel) | "Not yet confirmed" | **yes** (their own docs say so) | yes | no |
| Quran.com / Quran Foundation API | revocable; no bundling or redistribution | same data underneath | yes | no |
| Quranpedia dumps | free use; but morphology is "Quranic Arabic Corpus … GPL" | **yes** | yes | no |
| Extended Quranic Treebank / NoorBayan (MIT), Mendeley "Quranic" (CC BY 4.0) | MIT / CC BY 4.0 | **yes** (paper says so) | yes | no (our reading: the new label cannot remove the GPL) |
| mustafa0x/quran-morphology, q-ran/quran | none / CC BY 4.0 | **yes** (forks) | yes | no |
| QuranMorph (Birzeit) | none stated; institutions only | reuses the corpus's word division | no (lemma + part of speech) | no |
| Qabas lexicon (Birzeit) | CC BY-ND 4.0, commercial use allowed | maps to the corpus's lemmas | root per *lemma*, not per word | doubtful ("no derivatives") |
| QAMAR (Rabat, 2026 paper) | not released; "research and educational purposes" | no | yes, expert-checked | not yet; ask when released |
| NQC (Zeroual & Lakhouaja 2016) | not found | no (AlKhalil-based) | yes | unknown |
| CAMeL Tools databases | GPL v2 | no | analyser, not a dataset | output question for the lawyer |
| KSUCCA (King Saud) | CC BY-NC 2.0 | no | no | no |
| Tanzil | verbatim only, with link | n/a | no (text only) | n/a |
| Lane's Lexicon | book public domain; digital copies CC BY-SA (snippet) | no | no (a dictionary) | n/a |

## What are the paths, and what does each cost a hafiz?

```mermaid
flowchart TD
  A[Ask the corpus author for a written exception] -->|yes| KEEP[Keep the lens everywhere<br/>source can go private]
  A -->|no or silence| B{Do scholars want the lens?}
  B -->|no| DROP[Drop the lens from shipped builds]
  B -->|yes| DERIVE[Build our own root table<br/>on MASAQ v5, checked by a person]
  W[Meanwhile: store and private builds<br/>ship without the lens] --- A
```

| Path | What a hafiz loses | Pros | Cons | What it commits us to |
| --- | --- | --- | --- | --- |
| **1. Ask the author** (recommended first) | Nothing, if he agrees | One email. Keeps the best-checked data. The corpus's FAQ shows he cares how it is used, so a free memorisation app is a fair ask. | Can take weeks, or go unanswered. A grant may come with conditions (for example "not commercial"), which would block paid extras later. | Holding the lens out of store builds until he answers. Recording the grant in `SOURCES.md` and the colophon. |
| **2. Drop the root lens from shipped builds** | The "same root" view: other verses built on the same root, nearest page first. The look-alike verses, which matter most when memorising, are **not** affected. | Nothing to license. Ready now: the TestFlight brief already plans this build (its option B). | Loses a feature that may impress scholars, who think in roots. | Nothing; the lens can come back later. |
| **3. Build our own root table** | A little accuracy at first; probably the lemma sub-headings | Ours to license as we like. Sits on MASAQ version 5 (CC BY 4.0) for word splitting. | Weeks of careful work. Measured: about 7,400 distinct bare stems, 100 with more than one possible root (about 2,700 places to judge by hand). An LLM alone gets roots right only 22–44% of the time (QAMAR). Needs a scholar's review. | We must not copy the corpus's answers into the table. Checking our count against it is fine (our reading); copying its fixes is not. |
| 4. Wait for QAMAR and ask its authors | Nothing, if they license it | Expert-checked, independent, has roots | Not released; may be research-only | Another permission request to track |

## What would change the answer?

- **The author says yes** to a written exception for a closed, App Store app. Then nothing needs
  replacing, and path 1 is the whole answer.
- **A lawyer says the root data can ship as a separate GPL file** beside a closed app, offering
  only that file's source (the corpus plus one build script). That is the "aggregate" question in
  the findings. It would make the source of the app itself private-able on the web without losing
  the lens. It still leaves the App Store's copy protection to settle. Put it on the licence brief;
  do not build on it before the answer.
- **QAMAR is released under a licence that allows commercial use.** Then it becomes the
  replacement: expert-checked, from the Tanzil text, roots for every word.
- **MASAQ's authors confirm version 5's licence** and say whether the version 6 change was meant.
  If they say it was a mistake to ever offer CC BY, path 3 loses its base, and the word splitting
  would have to come from the print's own words instead.
- **Scholars in the pitch shrug at the root lens.** Then path 2 is the end of it.

## What is this not settling?

- Not the App Store's copy-protection question for CC BY data. It is open for the tajweed colours
  already and would apply to MASAQ the same way.
- Not the KFGQPC page images or Tanzil terms. Neither forces source to be public.
- Not whether build-time use in a private repo is fine. Our reading is that it is, because the
  GPL's conditions apply when a work is passed on, and the private repo passes nothing on.
- **One follow-up for the session that opened this:** `SOURCES.md` says MASAQ is "CC BY 4.0"
  without naming a version. It should be pinned to version 5 with its SHA-256 (`777d0cc8…aca900`),
  noting that version 6 relabelled the same bytes non-commercial.
