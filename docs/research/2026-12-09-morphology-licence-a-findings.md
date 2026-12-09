# Is there a word-by-word root and lemma dataset we could ship in a closed app? Raw findings (researcher A)

Researcher A, 2026-12-09. One of two independent passes on the same question; a checker
consolidates them. This file is the raw record: every source, its address, and whether it was
**fetched** (opened and read, or its data pulled and counted) or seen only as a **snippet** (a
search-result summary). No Qur'an text is quoted anywhere here. Licence quotes come from raw text
(curl, the publisher's own data service, or a PDF turned into text) unless marked otherwise. Not
legal advice: "our reading" marks where this interprets.

Words used once: a **root** is the three- or four-letter core a family of Arabic words shares; a
**lemma** is the dictionary form of one word; a **segment** is a piece of a written word (a
prefix such as "and", the stem, a suffix such as a pronoun); **part of speech** is noun, verb,
particle and their finer kinds.

## 1. What does the Quranic Arabic Corpus feed in Hifth today?

Read from the code on branch `research-morphology-a` (made off main, 2026-12-09).

```mermaid
flowchart LR
  QAC[Quranic Arabic Corpus file<br/>GPL + 'may not be changed']
  QAC -->|root + lemma per word| R[root shards<br/>SHIPPED]
  QAC -->|spelling of each word| A[word alignment pin<br/>build-time, committed]
  QAC -->|spelling of each word| L[letter dividing lines<br/>SHIPPED as geometry]
  QAC -->|spelling| G[checks: twins cross-check,<br/>look-alike gate, scripture gate<br/>NOT shipped]
  A --> R
  A --> L
  P[print's own words<br/>MushafDatabase] -->|since 2026-09-26| S[look-alike spans + twins<br/>SHIPPED, no corpus]
```

| What | Reads from the corpus | Ships? | Code |
| --- | --- | --- | --- |
| Root shards (`assets/roots/**`) | `ROOT:` and `LEM:` on each stem segment, the segment's address (surah:ayah:word:segment), lemma's trailing sense number stripped | **Yes**, GPL notice beside it | `packages/etl/scripts/build-roots.mjs` |
| Root lens (the "same root" panel) and per-word filter of curated shared-root look-alikes | The shards above | Yes (app code) | `packages/core/src/roots.ts`, `apps/web/src/components/RootLens.tsx`, `packages/core/src/adjacency.ts` (`options.roots`) |
| Word alignment pin (print word ↔ corpus word) | Spelling of every word, to line the two numberings up | Committed in the repo; used at build time; not a shipped asset | `build-alignment.mjs`, `lib/segmentation.mjs`, `docs/design/word-indexing.md` |
| Letter dividing lines (`assets/letters/**`) | Spelling of each word, to know how many letters to cut | Yes, as lines only; "no spelling ships" | `lib/letter-cuts.mjs`, `build-letters.mjs` |
| Look-alike spans and whole-verse twins (`assets/adj/**`) | **Nothing since 2026-09-26.** Found in the print's own words; the corpus twins file is only a test cross-check | Yes | `build-adjacency.mjs` imports `lib/shared-runs.mjs` (reads no corpus) and `lib/print-words.mjs`; decision `adjacency-span-source` = D; `LICENSES.md` lines 105–113 |
| Gates and probes (`gate-edges`, `gate-align`, `gate-scripture`, `probe-*`, `sample-edges`) | Spelling | No, checks only | `scripts/`, `packages/etl/scripts/probe-*.mjs` |
| Tajweed and print word ids | Only import a pure helper (`skeleton`) or mention the corpus in comments | n/a | `build-tajweed.mjs`, `build-print-word-ids.mjs` |

**Correction to the brief.** The brief says the look-alike spans (2,544 of 3,002 edges) come from
the corpus. That was true until 2026-09-26. `LICENSES.md` and the builder's imports show the spans
and twins now come from the print's own word numbering (MushafDatabase, released as free to use),
so dropping the corpus does not touch them.

**What a replacement must supply for the root lens** (from `build-roots.mjs` and `roots.ts`):

- one **root** per word (rarely two: a compound word over two stems contributes both);
- one **lemma** per word (used for the lemma sub-groups in the panel; optional, the panel works
  without it);
- a **word number** in each verse that can be lined up with the print's words (the existing pin
  lines up the corpus's 77,429 words with the print's 86,965 boxes);
- **not needed:** part of speech, segment boundaries, grammatical features. The counts the panel
  shows (`n`) are words of that root, which equals rooted segments only because no root sits on
  two segments of one word.

Today's numbers (from the brief and the builder's own report): 1,642 roots, 4,644 lemmas, 128,219
segments over 77,429 words.

**A build without the corpus data:** no switch exists in the code today. The TestFlight brief
(`docs/design/testflight-licence-brief.md`, option B) plans one: the "same root" feature
disappears and everything else stays. The panel already has an "unavailable" state
(`t.rootsUnavailable`).

**A tension in our own records (our reading).** `LICENSES.md` treated look-alike spans computed
from the corpus's text as a GPL derivative (when they were), yet treats the letter dividing lines,
computed from the corpus's spelling, as wholly ours because "no letter of it ships". Both are
values computed from the corpus with no corpus bytes in the output. The two readings should agree.
Switching the letter cuts to the print's own spelling (MushafDatabase, already used for spans)
would remove the question rather than argue it.

## 2. The Quranic Arabic Corpus itself: what do its own pages say?

| Source | Status | What it says |
| --- | --- | --- |
| File header, as quoted in `SOURCES.md` line 202 onward | fetched (repo) | "Copyright (C) 2011 Kais Dukes. License: GNU General Public License… Permission is granted to copy and distribute verbatim copies of this file, but CHANGING IT IS NOT ALLOWED. This annotation can be used in any website or application, provided its source (the Quranic Arabic Corpus) is clearly indicated, and a link is made to http://corpus.quran.com…" |
| https://corpus.quran.com/download/ | fetched (summarised by the fetch tool; matches the header above) | Downloading requires agreeing to "the terms and conditions of the GNU License"; "available under the GNU public license with terms of use". |
| https://corpus.quran.com/faq.jsp | fetched (raw text via curl) | "We are happy to share the data for research purposes as long as: You do not use the data for commercial purposes. The data should be used purely for research and is made available under the GNU public license." Also: "The final aim of the project will be to produce a highly accurate annotated Quran available freely for non-commercial use under the GNU public license." Footer: "Copyright © Kais Dukes, 2009-2017. Maintained by the quran.com team." |
| https://corpus.quran.com/license.jsp | fetched (raw) | The plain text of GPL version 3. No extra permission. |
| https://corpus.quran.com/contact.jsp | fetched (raw) | "Please direct any correspondence to Kais Dukes, PhD researcher at the School of Computing, University of Leeds" (the address is hidden behind an e-mail protector). Credits volunteer annotators by name and the supervisor Eric Atwell. |
| https://github.com/kaisdukes/quranic-corpus | fetched (GitHub API + README) | GPL-3.0; last push 2023-07-21; homepage qurancorpus.app. README calls for volunteers for a version 2.0 and says the project aims "to produce and distribute high-quality, standardized datasets, APIs, and code libraries ... freely accessible for individuals and organizations". No other licence offered. |
| https://github.com/kaisdukes/quranic-corpus-api | fetched (GitHub API) | No licence file; last push 2023-09-04. |
| Search for any separate licence the author has granted to an app | snippet (search found nothing) | No public record found of the author granting a non-GPL or App Store permission. Absence of evidence only. |

**The FAQ and the file header disagree.** The header says the annotation "can be used in any
website or application" with credit and a link. The FAQ says the data is for research and not for
commercial purposes. GPL itself allows commercial use. Our reading: a free app sits comfortably
with all three; a paid app or paid extras sits against the FAQ's wording, and only the author can
say which governs.

**Who could grant a separate licence.** The copyright line names Kais Dukes alone (2011, and
2009–2017 for the site). The site is "maintained by the quran.com team". Our reading: a written
additional permission (GPL section 7) from Kais Dukes is what would be needed; volunteer annotators
are credited but the notice does not name them as copyright holders. Routes: the contact page, the
GitHub account `kaisdukes`, and the quran.com team as maintainers.

## 3. Candidate replacements

### MASAQ (Morphologically-Analyzed and Syntactically-Annotated Quran)

- **Where:** https://data.mendeley.com/datasets/9yvrzxktmr (Mendeley Data), Sawalha, Alshargi,
  Yagi, AlShdaifat, Hammo. Data in Brief article (2025, ScienceDirect S2352340924011739); parser
  paper https://aclanthology.org/2025.clrel-1.7.pdf.
- **Licence, three different statements:**
  - Mendeley Data's own record, read version by version through its public data service
    (`/public-api/datasets/9yvrzxktmr?version=N`), **fetched**: versions 1 to 5 (2024-10-14 to
    2024-11-11) are "CC BY 4.0"; version 6 (2024-12-09) is "CC BY NC 3.0", described as "do not
    use the material for commercial purposes".
  - The parser paper (PDF turned to text), **fetched**: "The dataset is made available under the
    Creative Commons Attribution 3.0 License".
  - Search summaries said "sources agree on CC BY 3.0"; that was wrong (**snippet**, overruled by
    the record above).
  - Our reading: a Creative Commons grant cannot be withdrawn for copies already released, so
    version 5 stays CC BY 4.0 even though version 6 added "non-commercial". Taking version 5 is
    allowed; relying on it after the authors visibly moved to non-commercial is a relationship
    risk worth a courtesy note to them.
- **Is it derived from the Quranic Arabic Corpus?** Not established. The parser paper and the
  Mendeley description name Tanzil as the text source and "a team of Arabic native speakers with
  expertise in traditional Arabic syntactic analysis" as annotators. They mention the corpus only
  as earlier work. The Data in Brief article, which would describe the method in full, returned
  "403 Forbidden" (**not read**).
- **Coverage, measured on version 5's data file** (pulled through a real browser because the
  direct download sits behind a bot check; only counts were kept, no text): 157,676 rows; 6,236
  verses; 77,411 distinct words (the corpus has 77,429, so word numbering differs in 18 places at
  least); segment types Prefix, Stem, Suffix and an extra grammar type.
- **Columns (version 5, fetched):** ID, Sura_No, Verse_No, Word_No, Segment_No, Word,
  Without_Diacritics, Segmented_Word, Morph_Tag, Morph_Type, Punctuation_Mark,
  Invariable_Declinable, Syntactic_Role, Possessive_Construct, Case_Mood, Case_Mood_Marker, Phrase,
  Phrasal_Function, Gloss. 133 distinct part-of-speech tags.
- **Covers what we need? No.** There is no root column and no lemma column. It has segments and
  part of speech, which we do not need. The paper's "morphological details (e.g., root, prefixes,
  suffixes...)" refers to the stem segment, not a root field.
- **Formats:** TSV, CSV, JSON, SQLite.

### Quranic Universal Library (QUL, qul.tarteel.ai) morphology

- **Resources:** https://qul.tarteel.ai/resources/morphology (**fetched**): six SQLite files, word
  and verse level, for roots, lemmas and stems. The word-root file
  (https://qul.tarteel.ai/resources/morphology/quran-word-roots, **fetched**) has tables `roots`
  and `root_words` keyed by word location; 461.9 KB; "Updated 9 July 2025"; **"Licence: Not yet
  confirmed"**; downloads need a free account.
- **FAQ** (https://qul.tarteel.ai/faq, **fetched**, summarised): "The resources available on QUL
  vary in their copyright status"; "Yes, you can use QUL data in commercial projects. However,
  please review the licensing terms for each resource."
- **Derived from the Quranic Arabic Corpus? Yes.** QUL's own source code,
  `app/views/admin/morphology/_docs.html.erb` in https://github.com/TarteelAI/quranic-universal-library
  (**fetched** via GitHub): "QUL's morphology is primarily based on the Quranic Arabic Corpus
  (corpus.quran.com) by Dr. Kais Dukes, with additional refinements and corrections made inside
  QUL." Its import tasks also fetch pages from corpus.quran.com. Our reading: it inherits the GPL
  and the "may not be changed" term; QUL's "not yet confirmed" does not lift them.

### Quran.com / Quran Foundation word data

- **Developer terms** https://api-docs.quran.foundation/legal/developer-terms/ (**fetched**,
  summarised): a "non-exclusive, revocable, non-transferable, non-sublicensable license";
  "Selling, sublicensing, or redistributing Quran Foundation Content or raw API data" is not
  allowed; no caching over one week except through their sync; putting their content in a public
  source repository counts as redistribution. Paid apps are allowed.
- **Derived from the corpus?** Our reading, from the corpus footer "Maintained by the quran.com
  team" and QUL's statement above: the word roots Quran.com serves are the same corpus data. Not
  separately confirmed (no Quran.com page read that names the morphology source).
- **Covers what we need?** It would, but the terms forbid redistribution and keeping a copy, so it
  cannot be the source of a shipped root table.

### mustafa0x/quran-morphology

- https://github.com/mustafa0x/quran-morphology (**fetched**, README and GitHub API): "This is a
  fork of Quranic Arabic Corpus Morphology v0.4"; reproduced by running scripts against the corpus
  file. No licence file. Last push 2022-04-18. Many root and lemma fixes. **QAC-derived**: GPL
  inherited, and its edits sit against the corpus's "may not be changed" term.

### QuranMorph (Birzeit University, SinaLab)

- **Paper:** https://arxiv.org/html/2506.18148v1 (**fetched**). 77,429 words, each "manually
  lemmatized and POS-tagged by three expert linguists"; lemmas from the Qabas lexicon.
- **Derived from the corpus?** Partly, by its own account: "To ensure compatibility with this
  corpus, we decided to adopt the same segmentation and tokenization methodology ... we combined
  clitics to form complete words." Its word count equals the corpus's (77,429). Our reading: its
  word list very likely started from the corpus's words; its lemmas and tags are its own.
- **Licence:** not stated for the data. The arXiv page's "CC BY 4.0" is the paper's licence.
  https://sina.birzeit.edu/quran (**fetched**) shows no licence and offers the data only through a
  Google Form.
- **Covers what we need?** Lemma per word, yes; **root, no** (no root field described).

### Qabas lexicon (Birzeit University, SinaLab)

- https://sina.birzeit.edu/qabas/about (**fetched**, Arabic page summarised by the fetch tool):
  open source "under CC-BY-ND-4.0"; may be used for commercial and non-commercial purposes; not to
  be distributed if modified; credit required each time it is used. Paper
  https://arxiv.org/html/2406.06598v1 (**fetched**): each lemma is tagged with its root(s); "the
  Quran corpus" is one of the 12 linked corpora (77,469 tokens, 4,830 unique lemmas, 4,100
  mapped).
- **Use for us:** QuranMorph lemma → Qabas root would give a root per word. Three open conditions:
  QuranMorph's own licence is unstated; QuranMorph adopted the corpus's word division; and Qabas is
  "no derivatives", while our root shards are a transformed form of the lemma-to-root table (our
  reading: likely an adaptation, so not shippable without permission).

### QAMAR (Mohammed V University, Rabat)

- **Paper:** https://aclanthology.org/2026.abjadnlp-1.38.pdf (**fetched**, PDF turned to text),
  AbjadNLP 2026. Faqihi, Bouzoubaa, Tajmout, Namly.
- **Built independently by its own account:** text from Tanzil; first pass by their own SAFAR
  tools (stemmer, lemmatiser, root tagger, part-of-speech classifier); then three rounds of manual
  checking by linguists over more than 1 year and 10 months. The corpus appears only as a resource
  they compare against.
- **Covers:** per word, the modern spelling equivalent, stem, **lemma, root**, part of speech.
  77,881 Uthmani words including the opening formula of each chapter (so a different word count
  from the corpus; a new alignment to the print would be needed).
- **Licence and availability:** "The QAMAR corpus will be released as an open-source resource for
  the academic community following the completion of the peer-review process. It will be made
  publicly available for research and educational purposes." The paper's supplementary zip
  (**fetched**) holds only the paper's source, no data. A search for a release found none
  (**snippet**).
- **Quality evidence:** the paper scores the corpus's own root labels against theirs and lists
  root errors in the Quranic Arabic Corpus.

### NQC ("A new Quranic Corpus rich in morphosyntactical information", Zeroual and Lakhouaja, 2016)

- Described in the QAMAR paper (**fetched**): built with AlKhalil Morpho Sys 2, then manually
  checked; has stem, lemma, root, part of speech; QAMAR reports errors in it. Licence and download:
  **not found** (**snippet** only: https://dblp.uni-trier.de/rec/journals/ijst/ZeroualL16.html).

### CRCIS Quran roots and stems list (as bundled in Zekr, and its JSON copies)

- Licence file `quran-root-crcis-license.txt` in Debian's Zekr package
  (https://sources.debian.org/src/zekr/1.0.0%2Brepack-7/doc/license/quran-root-crcis-license.txt/,
  **fetched**, summarised): "You may not alter this file, nor use it for commercial purposes"; use
  in another website or application needs written permission from CRCIS (Computer Research Center
  of Islamic Sciences); "not verified to be accurate".
- https://github.com/AbstractThinker0/quran-roots (**fetched**): built from the Zekr root list
  (so CRCIS terms apply); no licence file; "has not been fully verified for accuracy".
- Not derived from the Quranic Arabic Corpus as far as found, but non-commercial and
  permission-only.

### CAMeL Tools and Camel Morph (New York University Abu Dhabi)

- https://camel-tools.readthedocs.io/en/latest/reference/packages.html (**fetched**): the
  standard morphology databases `morphology-db-msa-r13` and `morphology-db-egy-r13` are GPL v2.
- https://github.com/CAMeL-Lab/camel_morph (**fetched**, README): code MIT; the Camel Morph MSA
  database is "licensed under CC BY 4.0"; root per analysis. It analyses Modern Standard Arabic
  words, not the Qur'an's spelling, and gives several possible analyses per word that someone must
  choose between.
- Use for us: a tool to *propose* roots, not a ready answer.

### Arabic root lists and lexicons

- https://github.com/linuxscout/arabic-roots (**fetched**, GitHub API): GPL-3.0. Not usable for a
  closed build.
- Lane's Lexicon digital projects (https://laneslexicon.github.io/faq.html), MohamedRashad
  arabic-roots on Hugging Face (GPL-3.0), "Ten dictionaries" on Mendeley: **snippet** only. All are
  lists of roots and their entries. None says which root each word of the Qur'an has, so none
  replaces the word-by-word table alone.

### Others named in the brief

- **Tanzil** (tanzil.net): text only, no morphology; already in our sources. (Not re-fetched.)
- **King Saud University:** KSUCCA (https://sourceforge.net/projects/ksucca-corpus) is a classical
  Arabic corpus under CC BY-NC 2.0 with no Qur'an word-by-word root layer found (**snippet**).
- **Haifa (Dror et al. 2004):** https://cl.haifa.ac.il/projects/quran/ redirects to a personal
  home page; not followed further (**snippet**). QAMAR's paper says it gives several analyses for
  about 30% of words and was not checked by hand.

## 4. Deriving roots ourselves: what the sources allow

- **Inputs we may use in a closed build:** MASAQ version 5 (CC BY 4.0: word and stem boundaries,
  part of speech) and Camel Morph MSA (CC BY 4.0: candidate roots and lemmas for a word form). The
  print's own words (MushafDatabase) for numbering.
- **Work:** about 19,000 distinct word forms (QuranMorph's count) to settle a root and lemma for,
  most automatically, the rest by a person who knows Arabic morphology.
- **Clean-room point (our reading):** using the Quranic Arabic Corpus to "check" our own table and
  then copying its answers where we differ would carry its terms back in. A comparison that only
  produces a disagreement count is fine; changing our answers to match it is not.
- **App Store and CC BY 4.0:** `docs/design/track-b-native.md` already records that CC BY 4.0's
  clause against "Effective Technological Measures" sits awkwardly with App Store copy protection.
  The same open question would apply to anything derived from MASAQ or Camel Morph. It is a
  question about technical protection, not about publishing source.

## 5. Not checked

- The MASAQ Data in Brief article's method section (403).
- QAMAR's release status beyond one search.
- QuranMorph's and Qabas's download forms (they ask for personal details; not filled in).
- Whether Kais Dukes has ever answered such a request (no public record found).
