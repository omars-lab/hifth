# Can Hifth stop publishing its source and still show which words share a root? (researcher A)

Researcher A, 2026-12-09. Raw sources: [findings](2026-12-09-morphology-licence-a-findings.md).
Not legal advice; "our reading" marks interpretation.

## The short version

- **No ready-made dataset today does both jobs:** a root for every word of the Qur'an, and a
  licence that allows a closed-source App Store app without coming from the Quranic Arabic
  Corpus. Most alternatives are copies of that corpus (QUL, Quran.com, mustafa0x). The rest lack
  roots (MASAQ, QuranMorph), are non-commercial (CRCIS, MASAQ's newest version), or are not
  released yet (QAMAR).
- **Only one feature depends on the corpus: the "same root" panel**, plus the per-word filter on
  curated shared-root look-alikes. The look-alike spans and repeated verses stopped using the
  corpus on 2026-09-26.
- **Recommended:** email Kais Dukes for written permission. Meanwhile, take the root data out of
  the app download and fetch it from hifth.app, next to a small public copy of the piece that
  builds it. The app's own code can then go private. If the author refuses, ask QAMAR's authors
  for their data, and build our own table as the last resort.

## What does a reader lose if the corpus goes?

```mermaid
flowchart LR
  QAC[Quranic Arabic Corpus] --> ROOTS[root data] --> PANEL["'Same root' panel:<br/>other verses with this root,<br/>nearest page first,<br/>grouped by word form"]
  ROOTS --> FILTER[tap a word: which curated<br/>shared-root look-alikes are about it]
  QAC -. spelling at build time .-> LETTERS[letter dividing lines]
  PRINT[print's own words] --> LOOK[look-alike spans + repeated verses]
```

- **The "same root" panel goes.** For a hafiz (someone memorising the whole Qur'an) it answers
  "where else does a word of this family appear, close by in the mus'haf (the printed copy)?" It
  is a study aid. It is not the look-alike warning that stops one verse being recited as another.
- **Tapping a word loses one filter.** The app could no longer narrow the curated shared-root
  look-alikes to the tapped word. It falls back to the whole verse.
- **Everything else stays:** pages, look-alike spans, repeated verses, tajweed colours (the
  recitation-rule colouring), marks.
- **Letter dividing lines need a second look.** They are computed from the corpus's spelling at
  build time, and no spelling ships. Our records call them wholly ours. But the same records once
  called spans computed the same way a GPL derivative. Switching the letter cuts to the print's
  own spelling would settle it with no argument.

## Which datasets were checked, and does any of them work?

| Candidate | Licence | Comes from the corpus? | Has a root and lemma per word? | Closed App Store app OK? |
| --- | --- | --- | --- | --- |
| Quranic Arabic Corpus (today) | GPL, plus "may not be changed"; FAQ says non-commercial | it is the corpus | yes | **only with the author's written permission** (our reading) |
| QUL (Tarteel) morphology | "Not yet confirmed" | **yes**, by QUL's own docs | yes | no |
| Quran.com / Quran Foundation API | revocable; no redistribution; one-week cache | yes (our reading) | yes | no |
| mustafa0x/quran-morphology | none stated | **yes**, a fork | yes | no |
| MASAQ v5 | CC BY 4.0 (v6: CC BY-NC 3.0; paper: CC BY 3.0) | not established; names Tanzil and its own annotators | **no**: segments and part of speech only | yes for what it has |
| QuranMorph | not stated; Google Form download | took the corpus's word division | lemma yes, root no | unknown |
| Qabas lexicon (lemma → root) | CC BY-ND 4.0, commercial allowed | links to the corpus among 12 others | root per lemma, not per word | no derivatives, so likely no |
| QAMAR (Rabat, 2026) | promised "for research and educational purposes", not released | no: Tanzil text, their own tools, 22 months of manual review | **yes** | not as promised; needs the authors' permission |
| CRCIS root list (Zekr, quran-roots JSON) | non-commercial; written permission for apps | no | roots yes | no |
| Camel Morph MSA | CC BY 4.0 | no | candidate roots per word form (modern Arabic) | yes, as a tool to propose roots |
| Arabic root lists, Lane's Lexicon data | GPL or unclear (snippets) | no | roots only, no word mapping | no or unknown |

## What are the paths, and what does each cost?

| Path | What a hafiz keeps | Cost | Risk |
| --- | --- | --- | --- |
| **1. Ask Kais Dukes for written permission** (an extra permission under GPL section 7 for closed and App Store use) | everything | one email; waiting time | no reply, or a no; the FAQ's non-commercial line may come back as a condition on paid extras |
| **2. Fetch the root data from the site, outside the app** | everything, online or once cached | publish the root builder, the corpus file and the alignment table it reads as a small public repo; the app code stays private; a runtime download | our reading: an app that reads a GPL data file is not a derivative of it, and Apple never distributes the GPL part. A paid app still meets the FAQ's non-commercial line. Offline use needs the data cached on first use |
| **3. Ask QAMAR's authors for their data and a commercial licence** | the panel, with roots that may be better checked | an email; a new word alignment to the print (77,881 words against our 77,429) | unreleased; "research and educational" wording; quality unproven by us |
| **4. Build our own root table** from MASAQ v5 and Camel Morph MSA (both CC BY 4.0), checked by a person | the panel, at our own quality | weeks: about 19,000 distinct word forms, most settled automatically, the rest by someone who knows Arabic morphology | errors a scholar would spot; we must not copy answers from the corpus while checking; CC BY 4.0 has the same open App Store copy-protection question as the tajweed colours |
| **5. Drop the panel in the private and store builds** | everything except the panel and the per-word filter | small: a build switch (planned as option B in the TestFlight brief) | the pitch loses a feature a scholar may like |

**Recommended order:** 1 and 2 now, in parallel. Path 2 unblocks a private repository this week
whatever the email says. If 1 says no, or a paid app is planned, do 3, then 4. Path 5 is the
fallback for any store build that has to ship before 2 is built.

## What would change the answer?

- **Kais Dukes says yes in writing:** no replacement needed; only add his permission to the
  licence records.
- **QAMAR is released under an open licence that allows commercial use** (CC BY or similar): it
  becomes the replacement. It is the only independent set found with a root and lemma per word.
- **MASAQ's authors add roots and lemmas** under the version-5 licence: build our table on it
  with much less review.
- **A lawyer reads "an app that downloads GPL data is not a derivative" the other way:** path 2
  fails and paths 3 to 5 are what remain.
- **QuranMorph publishes a licence and Qabas allows adapted copies:** lemma-to-root via Qabas
  becomes a candidate. QuranMorph's word division coming from the corpus would still need asking
  about.

## What is waiting on the owner?

1. **Send one email to Kais Dukes** (contact page at corpus.quran.com, or GitHub `kaisdukes`;
   the quran.com team maintains the site). Ask for written permission to ship the root data in a
   closed-source app, including the App Store, and whether paid extras are acceptable.
2. **Optional: email QAMAR's authors** (Mohammed V University, Rabat). Ask for release timing
   and licence.
3. **QuranMorph and Qabas downloads** go through forms asking for personal details. They were
   not filled in. Needed only if path 3 or 4 leans on them.

## What this does not settle

- Whether a GPL'd or CC BY 4.0 file can ride inside an App Store app at all. That is already open
  in `docs/design/track-b-native.md` and the TestFlight brief.
- The other inputs (King Fahd Complex pages, quran-tajweed, Waqar144, Tanzil). The brief says
  they do not force source to be published, and this pass did not recheck them.
