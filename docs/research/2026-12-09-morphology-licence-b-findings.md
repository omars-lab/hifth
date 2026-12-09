# Raw findings: is there a word-by-word root dataset we could ship in a closed-source app?

*Research note B, 2026-12-09. One of two independent passes on the same question; a checker
consolidates them. Every source is marked **fetched** (opened and read, or downloaded and read)
or **snippet** (seen only in a search result). We are not lawyers: where a line says what a
licence means for us, it is "our reading". No Qur'an text is quoted here.*

A few words, defined once:

- **Root**: the (usually three) consonants a family of Arabic words is built on.
- **Lemma**: the dictionary form of a word; several lemmas can share one root.
- **Segment**: a piece of a written word: a prefix (a joined "and", "the", a preposition), the
  stem, or a suffix (a joined pronoun or ending).
- **Derived from the corpus**: built by copying or editing the Quranic Arabic Corpus. Under the
  GPL, such a dataset carries the GPL forward whatever licence its new publisher puts on it
  (our reading).
- **Copyleft**: a licence that requires anyone who passes the work on to pass on its source under
  the same terms. The GPL is one. CC BY is not.

## 1. What the corpus feeds in this repo today

Read on branch `research-morphology-b` (made off main, 2026-12-09).

| Where | Ships to readers? | Fields it takes from the corpus |
| --- | --- | --- |
| `build-roots.mjs` → `apps/web/public/assets/roots/**` (the "same root" lens) | **Yes** | Per segment: its address (chapter:verse:word:segment), the `ROOT:` feature and the `LEM:` feature. Collapsed to **one root and one lemma per word**. Segment boundaries are used only to find the word. Part of speech is not used. |
| `lib/segmentation.mjs`, `build-alignment.mjs` → `data/pages/word-alignment.pin.json` | No (a build-time map) | Each word's spelling, to line the corpus's word numbers up with the printed page's. Its only shipped effect is the `w` field (print word numbers) on root entries. |
| `lib/letter-cuts.mjs` → `assets/letters/**` | Geometry only | Each word's spelling, to know how many letters to cut. The notices check rules this output "ours". |
| `build-verbatim-twins.mjs`, `scripts/gate-edges.mjs`, probes | No | Word spellings, reduced to bare consonants. |
| `build-adjacency.mjs` → `assets/adj/**` (look-alike spans) | Yes, but **no longer from the corpus** | None. Since 2026-09-26 (decision `adjacency-span-source` = D) the spans and twins come from the print's own words. `scripts/gate-notices.mjs` fails the build if this builder reads the corpus again. |

**The brief is out of date on one point.** It says the 2,544-of-3,002 look-alike spans come from
the corpus. That was true until 2026-09-26. Today `build-adjacency.mjs` imports `sharedRuns` from
`lib/shared-runs.mjs`, which reads no corpus, and `openPrintWords` from `lib/print-words.mjs`
(checked by reading the import lines). `LICENSES.md` lists `adj/**` with no GPL parent.
`docs/design/track-b-native.md` §③ still describes the old state, on purpose, as a record.

**So the shipped corpus-derived data is the root shards alone.** Measured from the vendored file
(`quranic-corpus-morphology-0.4.txt`):

- 77,429 words. 49,967 of them carry a root (about 65%; particles and most pronouns have none).
- 1,642 roots and 4,644 lemmas, as the root build reports.
- The reader sees: tap a word or verse, see its roots, and for each root every other verse that
  uses it, nearest page first. Where a root has more than one lemma, the verses are grouped under
  lemma headings (`RootLens.tsx`; use case `find-ayahs-sharing-a-root`).

**What a replacement must cover:** for every word, its root, ideally its lemma, keyed to a word
numbering we can line up with the print. Nothing else. No part of speech, no case, no syntax.

## 2. The corpus itself

- **Quranic Arabic Corpus morphology 0.4** — the vendored file's own header (fetched, read
  locally): "Copyright (C) 2011 Kais Dukes / License: GNU General Public License", then terms:
  copies may be distributed "but CHANGING IT IS NOT ALLOWED"; "This annotation can be used in any
  website or application, provided its source … is clearly indicated, and a link is made to
  http://corpus.quran.com"; the notice must be "reproduced appropriately in all works derived
  from" it. The header states no GPL version.
- **https://corpus.quran.com/download/** (fetched): the same terms; "By downloading this data,
  you agree to the terms and conditions of the GNU License." No commercial-use line, no contact for
  permissions.
- **https://corpus.quran.com/license.jsp** (fetched): the GPL version 3 text. Footer: copyright
  Kais Dukes 2009–2017; the site is "maintained by the quran.com team".
- **https://corpus.quran.com/faq.jsp** (fetched): "We are happy to share the data for research
  purposes as long as: You do not use the data for commercial purposes. … made available under
  the GNU public license." And "The final aim of the project will be to produce a highly accurate
  annotated Quran available freely for non-commercial use under the GNU public license." This is
  a wish in an FAQ, not a term in the licence; our reading is that it does not narrow the GPL, but
  it does show what the author hopes for, which matters when asking him for a permission.
- **https://corpus.quran.com/contact.jsp** (fetched): correspondence goes to Kais Dukes by email
  (the address is hidden from scripts); there is also a message board and a feedback form.
- **github.com/kaisdukes/quranic-corpus** (fetched through the GitHub API): GPL-3.0, created
  2023-05-20, last pushed 2023-07-21. The README calls for volunteers for "version 2" and says the
  linguistic data "was generated by artificial intelligence (AI), and then reviewed by human
  experts". It promises "datasets, APIs, and code libraries … freely accessible". No new data
  licence.
- **Kais Dukes's other repositories** (fetched through the API): `quran-neural-parser` and
  `quran-neural-chunker` were pushed in November and December 2026 and carry no licence file.
  **He is active right now**, which makes a permission request realistic.
- **mail-archive comp-quran msg00287** (fetched): Dukes's 2011 release note for version 0.3:
  "open source project", "freely available for download". No licence detail.
- **GPL version 3, §14** (fetched from gnu.org as text): "If the Program does not specify a version
  number of the GNU General Public License, you may choose any version ever published". The header
  names no version. Our reading: this is a question for the lawyer, not a way out. Every GPL
  version is copyleft, and none solves the App Store problem.
- **GPL version 3, §5, last paragraph** (fetched): putting a GPL work beside "separate and
  independent works" on one medium is an "aggregate", and the GPL does not reach the other parts.
  Whether an app that reads GPL'd data files at run time is an aggregate or one combined work is
  a lawyer's question. It is recorded here and is not a path we recommend.
- **GNU GPL FAQ, `WhatCaseIsOutputGPL`, `MereAggregation`** (fetched): output of a GPL program
  is not in general covered; aggregates are separate works. These are background only.
- **History of separate permission from the author**: none found. A search turned up an old iOS
  app "Corpus Quran", described as built on the corpus "and supported by Quran.com" (snippet,
  iphoneaddict.fr). No public record of a written commercial or App Store grant (searched,
  nothing found).

## 3. Candidates, one by one

### 3.1 MASAQ (Morphologically-Analyzed and Syntactically-Annotated Quran)

- **Where:** Mendeley Data `9yvrzxktmr`, University of Jordan team (Sawalha, Yagi, Alshargi, Hammo,
  Alshdaifat).
- **Licence, per version** (each page fetched):

  | Version | Date | Licence field on the page |
  | --- | --- | --- |
  | 1 | 2024-10-14 | CC BY 4.0 (its description text says "Creative Commons Attribution 3.0") |
  | 2, 3, 4 | Oct–Nov 2024 | not re-read one by one; seen in search results only (snippet) |
  | 5 | 2024-11-11 | **CC BY 4.0** |
  | 6 (latest) | 2024-12-09 | **CC BY NC 3.0** (non-commercial) |

  The companion paper (ACL Anthology `2025.clrel-1.7`, fetched as PDF) says "Creative Commons
  Attribution 3.0 License" three times.
- **Versions 5 and 6 are byte-identical.** The Mendeley public files API (fetched) lists the same
  four files with the same SHA-256 for both: `MASAQ.csv` 18,650,409 bytes,
  `777d0cc8f24f…aca900`. Our gitignored cache (`packages/etl/data/segmentation/.cache/masaq/MASAQ.csv`)
  has exactly that hash. So the bytes we hold were also published under CC BY 4.0 as version 5.
  Our reading: a CC licence, once given, cannot be taken back for that copy, so version 5 stays
  usable under CC BY 4.0. The switch to non-commercial at version 6 is a warning sign, though, and
  worth asking the authors about.
- **`SOURCES.md` says only "CC BY 4.0"** and names no version. That should be pinned to version 5,
  with the hash. This note does not edit it.
- **Derived from the corpus?** Our reading: **no, as far as the evidence shows.**
  - The paper says the base text is Tanzil's.
  - Native-speaker experts annotated it with a custom tool that "automatically broke [words] down
    into their constituent morphemes". The paper does not say what did the breaking.
  - The paper names the Quranic Arabic Corpus only as earlier work.
  - Its tag set is the Buckwalter/SAMA style (for example perfect verb, imperfect verb, feminine
    singular noun suffix), not the corpus's own tags. We counted this in the local file.
  - The repo's own measurement (`docs/design/segmentation-witness.data.json`) finds a different
    word count (77,411 against 77,429) and a different spelling on 8.6% of aligned words.
- **Coverage, counted from the local file:**
  - 157,676 rows; 6,236 verses; 77,411 words.
  - 19 columns: `ID`, `Sura_No`, `Verse_No`, `Word_No`, `Segment_No`, `Word`,
    `Without_Diacritics`, `Segmented_Word`, `Morph_Tag`, `Morph_Type`, `Punctuation_Mark`,
    `Invariable_Declinable`, `Syntactic_Role`, `Possessive_Construct`, `Case_Mood`,
    `Case_Mood_Marker`, `Phrase`, `Phrasal_Function`, `Gloss`.
  - **No root column and no lemma column.** The paper's prose lists "root" among its features,
    but the file has none. `Segmented_Word` on stem rows is the bare stem with no vowel marks, a
    piece of the word (a substring in 76,451 of 77,797 stem rows), not a dictionary form. There
    are 4,629 distinct bare stems.
  - Versions 1–4 have different files (version 1's CSV is 20,302,008 bytes). We could not open
    them: Mendeley's download sits behind a browser check. Whether an early version had a root
    column is **unchecked**.
- **Maintenance:** six versions in two months of 2024, none since. A parser paper followed in
  January 2025.
- **What it can do for us:** split words into prefix, stem and suffix, and give part of speech.
  It **cannot** give roots or lemmas.

### 3.2 Quranic Universal Library (QUL, qul.tarteel.ai): word root, word lemma, word stem

- **Pages:** `/resources/morphology` and `/resources/morphology/quran-word-roots` (both fetched).
- **The "Word root" resource:** SQLite, 461.9 KB; tables `roots` (id, Arabic root, English root,
  counts) and `root_words` (root id, word location). Downloads need a free account.
- **Licence on the page:** "Not yet confirmed."
- **Derived from the corpus? Yes.** QUL's own source code (github.com/TarteelAI/quranic-universal-library,
  MIT-licensed code; file `app/views/admin/morphology/_docs.html.erb`, fetched through the GitHub
  API) says: "QUL's morphology is primarily based on the Quranic Arabic Corpus (corpus.quran.com)
  by Dr. Kais Dukes, with additional refinements and corrections made inside QUL." Its import
  tasks also scrape `corpus.quran.com/wordmorphology.jsp` (`lib/internal/downloader.rake`).
- **Verdict:** inherits the GPL (our reading), and states no licence anyway.

### 3.3 Quran.com / Quran Foundation API word data

- **Terms:** https://api-docs.quran.foundation/legal/developer-terms/ (fetched).
  - The licence is "non-exclusive, revocable, non-transferable, non-sublicensable".
  - "Selling, sublicensing, or redistributing Quran Foundation Content or raw API data" is not
    allowed.
  - Content in a "downloadable data file is redistribution". The storage exception "does not
    itself authorize distributing a prepackaged database or build-time bundle".
  - Offline copies only through their Content Sync, re-synced every 7 days.
- **Derived from the corpus?** Its morphology comes from the same corpus (the corpus site is
  "maintained by the quran.com team", fetched; QUL is Tarteel's, not Quran.com's, but both trace
  their morphology to the corpus). The QF terms do not name morphology (fetched).
- **Verdict:** no. It can be revoked, it cannot be bundled, and it is the same data underneath.

### 3.4 mustafa0x/quran-morphology

- github.com/mustafa0x/quran-morphology (fetched through the API). No licence file. Last push
  2022-04-18.
- README: "This is a fork of Quranic Arabic Corpus Morphology v0.4." The data is rebuilt from the
  corpus file by scripts. It adds many root and lemma fixes.
- **Verdict:** derived; GPL (our reading). It is still useful as a list of known corpus errors.

### 3.5 q-ran/quran (Text-Fabric)

- github.com/q-ran/quran (fetched through the API): "We have taken the source materials from
  Quranic Arabic Corpus 0.4 (2011) by Kais Dukes". It labels its data "CC-BY 4.0" and its code
  "Unlicense".
- **Verdict:** derived. Our reading is that a new label cannot remove the GPL from a GPL work.

### 3.6 Quranpedia dumps

- https://quranpedia.net/dumps/LICENSE.md (fetched, version 2026-12-01).
- Its own data is free to use in apps with no attribution required.
- But it says its word morphology "comes from the Quranic Arabic Corpus v0.4 … licensed under GNU
  GPL", outside its own licence. Its syntax data comes from "The Quranic Treebank", MIT, "built on"
  the corpus.
- **Verdict:** the morphology part is the corpus itself.

### 3.7 Extended Quranic Treebank / NoorBayan "Quranic" (MIT)

- github.com/NoorBayan/Quranic (fetched through the API): MIT, created 2024-02-11, pushed
  2026-09-17. Its README lists `lemma`, `lemma_ar`, `root`, `root_ar` columns per token.
- Paper: Nashir et al., *Data in Brief* 62:111940 (2025), PMC12361616 (fetched). It says
  "preliminary positional and morphological data were retrieved from the Quranic Corpus" and
  "maintain strict alignment with the word and morpheme segmentation of the original QADB".
- The Mendeley record `rk96pn66m4` "Quranic" (fetched) is CC BY 4.0. It says it drew on "initial
  morphological/syntactic data … from the Quranic Corpus project" and re-annotated under new
  schemas.
- **Verdict:** derived. The MIT and CC BY labels do not clear the GPL (our reading). This is
  the closest thing to a "permissive corpus with roots", and it is a trap.

### 3.8 QuranMorph (SinaLab, Birzeit University)

- Paper: arXiv 2506.18148 (fetched, HTML). 77,429 words, each lemmatised and tagged for part of
  speech by three linguists. Suggestions came from the Alma tagger.
- Lemmas are linked to the Qabas lexicon. **No root field** in the corpus itself.
- "To ensure compatibility with this corpus, we decided to adopt the same segmentation and
  tokenization methodology". Its word count equals the corpus's exactly, so it reuses the corpus's
  word division. Whether that alone carries the GPL is a lawyer's question. The lemmas and tags
  are its own.
- **Licence: none stated.** The page https://sina.birzeit.edu/quran (fetched) has a download form
  (fetched): "access is granted only to users affiliated with a recognized company, university,
  or institution"; "Public emails (like gmail, hotmail) are not accepted."
- **Verdict:** not usable as it stands. There is no licence, and an individual cannot download it.

### 3.9 Qabas lexicon (SinaLab, Birzeit)

- https://sina.birzeit.edu/qabas/about (fetched). It says, in Arabic: open source "under the
  CC-BY-ND-4.0 licence"; "can be used for commercial and non-commercial purposes"; must not be
  redistributed if modified; authors' names shown "prominently each time the lexicon is used".
- Paper arXiv 2406.06598 (fetched): about 58K lemmas, and each lemma is tagged with its root(s).
  It links to "the Quran corpus" (77K tokens, 80% of lemmas mapped). That is the corpus's lemmas,
  mapped.
- **Verdict:** a lemma→root table that allows commercial use, but it needs a lemma per Qur'an word
  from somewhere else. "No derivatives" also makes shipping a reshaped excerpt doubtful (our
  reading).

### 3.10 QAMAR (Mohammed V University, Rabat)

- Paper: ACL Anthology `2026.abjadnlp-1.38` (fetched as PDF).
- Built from the Tanzil text with the SAFAR tools (their own stemmer, lemmatiser, root tagger),
  then three rounds of manual expert checking over 22+ months. It gives stem, lemma, **root** and
  part of speech for every word.
- Not derived from the corpus: the corpus is only compared against.
- **Not released yet**: "will be released as an open-source resource for the academic community
  following the completion of the peer-review process. It will be made publicly available for
  research and educational purposes." No licence stated. "Research and educational" suggests,
  but does not prove, a non-commercial limit.
- **Useful numbers from its tables** (each resource measured against QAMAR):
  - Corpus roots agree 84.57% of the time.
  - NQC (below) roots agree 93.81%.
  - Its own automatic first pass got 57.17% of roots.
  - Two 2025 LLMs, given the words, got roots **44.09% (LLaMA-4) and 21.58% (GPT-4o)** on the first
    10,000 words.

### 3.11 NQC (Zeroual and Lakhouaja, 2016)

- "A new Quranic corpus rich in morphosyntactical information", *Int. J. Speech Technol.*
  19(2):339–346 (snippet, dblp). Built with AlKhalil Morpho Sys 2, then checked by hand (as
  described in the QAMAR paper, fetched).
- **Licence and download: not found** (snippet only).

### 3.12 CAMeL Tools (NYU Abu Dhabi)

- github.com/CAMeL-Lab/camel_tools (fetched through the API): code MIT.
- Data packages (https://camel-tools.readthedocs.io/en/latest/reference/packages.html, fetched):
  `morphology-db-msa-r13` and `disambig-mle-calima-msa-r13` are **GPL v2**.
- It is a modern standard Arabic analyser, not a Qur'an dataset. Running it at build time to guess
  roots would give us our own output. Whether its output carries the database's GPL is a lawyer's
  question.

### 3.13 AlKhalil Morpho Sys

- https://sourceforge.net/projects/alkhalil/ (fetched): "a morphosyntactic parser of Arabic words";
  last update 2017-06-05; **no licence shown**.

### 3.14 King Saud University (KSUCCA)

- https://sourceforge.net/projects/ksucca-corpus/ (fetched): "Creative Commons Attribution
  Non-Commercial License V2.0". It is a 50-million-word classical Arabic corpus.
- No per-word Qur'an roots are stated. Its automatic version has "lemma, stem, POS".
- No separate King Saud Qur'an morphology dataset was found (search only).

### 3.15 Tanzil

- https://tanzil.net/download/ (fetched): verbatim copies with attribution and a link, "changing
  the text is not allowed". Text only; no roots or lemmas.
- The corpus's terms of use are word for word Tanzil's.

### 3.16 Lane's Lexicon (public domain book, 1863–1893)

- Digital copies: laneslexicon.github.io (snippet; no licence stated). Perseus's lexica are
  generally CC BY-SA (snippet).
- A dictionary ordered by root, not a word-by-word tagging of the Qur'an. At most a list of valid
  roots to check against.

## 4. Measurements for "derive it ourselves"

Taken on 2026-12-09 from the vendored corpus file and the local MASAQ file, used as rulers only.
Nothing is copied.

- **In the corpus's own segmentation:** 7,391 distinct bare stems (stem segments with vowel
  marks removed). Only **100 of them map to more than one root**, and those cover 2,705
  occurrences, about 5.4% of the 49,968 rooted stems. 29 stems are rooted in some places and
  not in others.
- **So a "stem → root" table of a few thousand rows**, plus an in-context check of about 2,700
  occurrences, would rebuild root coverage at about the corpus's level.
- **In MASAQ's segmentation:** 4,629 distinct bare stems. Its own stem spelling is a little
  coarser.
- **An LLM alone is not good enough.** QAMAR measured 22–44% root accuracy per word for two 2025
  models. Any derived table needs a person (ideally a scholar) to review it.
- **Lemmas are harder than roots.** The corpus has 4,644; a homemade lemma table needs judgement
  on every row. The lens works without them: families just stop being split under lemma headings.

## 5. Searches that found nothing usable

- "Quran word roots dataset CC0 / MIT / public domain" (WebSearch). Every hit was one of the
  above.
- Hugging Face Quran morphology datasets (WebSearch). Nothing beyond the above surfaced.
- "Kais Dukes permission commercial license" (WebSearch). No public grant found.
