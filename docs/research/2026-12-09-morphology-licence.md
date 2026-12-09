# Can Hifth make its source private if it stops using the Quranic Arabic Corpus word data?

*Consolidated page, 2026-12-09. Built by a checker from two independent research passes, which
stay as the record: researcher A ([findings](2026-12-09-morphology-licence-a-findings.md),
[design](2026-12-09-morphology-licence-a-design.md)) and researcher B
([findings](2026-12-09-morphology-licence-b-findings.md),
[design](2026-12-09-morphology-licence-b-design.md)). The checker re-opened every source the
answer rests on. We are not lawyers: "our reading" marks every place we interpret a licence. No
Qur'an text is quoted here.*

The **GPL** (GNU General Public License) is the corpus's licence: anyone who hands on a work
built from it must offer that work's source under the same terms. That is why it matters here.

## The short version

- **Yes, the source can go private, and the cost is one study feature.** Only the "same root"
  panel (and the per-word filter it feeds) ships data made from the corpus. Look-alike spans and
  repeated verses stopped using it on 2026-09-26; checked in the code.
- **One smaller item needs a ruling first: the letter dividing lines.** They ship as lines only,
  but the build reads the corpus's spelling to know how many letters to cut. Our records call
  them ours; by the stricter reading our records once applied to look-alike spans, they would not
  be. Settle it before going private.
- **There is no ready replacement.** Every dataset with a root for every word is either copied
  from the corpus (so still GPL, our reading) or not licensed for an app (unreleased,
  non-commercial, or institutions only).
- **New, and found by neither researcher: the corpus's author, Kais Dukes, died in April 2024.**
  Both passes recommended "email him first". That email cannot be sent. Who holds his rights now
  is unknown, so a written permission is a long shot.
- **Showing the panel in the room is fine.** Our reading: the GPL's conditions bite when a copy
  is handed to someone. A pitch run on the owner's own device hands nothing over. A TestFlight
  copy, the App Store and hifth.app all do.

**What to do, in order**

1. **Build the store, TestFlight and hifth.app copies without the root panel** (a build switch;
   the panel already has a "not available yet" state). Keep it in the owner's own pitch build.
2. **Rule on the letter dividing lines**: either record why the "ours" call stands (our reading:
   the letter sequence it borrows is the Tanzil text the corpus is built on, not the corpus's own
   analysis), or take the letter count from another source. A replacement source is **not
   checked**: the print's own word data reaches the build as numbers, not spellings, so it would
   need a separate spelling lined up with the print. After steps 1 and 2, nothing that ships
   rests on the corpus, and the repository can go private.
3. **Write one note to the quran.com team**, who maintain the corpus site, asking who now holds
   the rights and whether a written permission for a closed app is possible. Do not wait on it.
4. **Watch the pitch.** If the scholars lean in on roots, bring the panel back by building our
   own root table (on MASAQ version 5 and Camel Morph, checked by a person), and ask QAMAR's
   authors in parallel.
5. **Keep A's "serve it from hifth.app" route on the shelf**, for a faster return of the panel on
   the web, only after a lawyer reads the "separate works" question.

## Which way could we go, and where does each lead?

```mermaid
flowchart TD
  START[Repo goes private;<br/>root data is the only shipped corpus data] --> DROP
  START --> ASK
  START --> HOST
  START --> BUILD
  DROP[Drop the panel from<br/>copies we hand out] --> D1[Private now.<br/>Pitch on own device keeps it.<br/>Hafiz loses the root view in the store and web app]
  ASK[Ask who holds the rights now<br/>author died 2024] -->|yes in writing| A1[Panel everywhere, closed source]
  ASK -->|no answer, the likely case| DROP
  HOST[Serve root data from hifth.app<br/>+ public copy of what builds it] --> L{Lawyer: is the closed app<br/>a separate work from the data?}
  L -->|yes| H1[Panel back on the web and in the app.<br/>Keeps the 'may not be changed' exposure]
  L -->|no| DROP
  BUILD[Build our own root table<br/>MASAQ v5 + Camel Morph + a person] --> B1[Panel back everywhere, ours to license.<br/>Weeks of work, scholar review]
  QAMAR[QAMAR released under<br/>a commercial-use licence] -.-> B1
```

## What does a hafiz lose with each path?

A **hafiz** is someone memorising the whole Qur'an. A **root** is the (usually three-letter)
core a family of Arabic words is built on; a **lemma** is a word's dictionary form.

| Path | What a hafiz keeps | What a hafiz loses |
| --- | --- | --- |
| Drop the panel from handed-out copies | Pages, look-alike warnings, repeated verses, tajweed colours (the recitation-rule colouring), marks | The "same root" view: where else a word of this family appears, nearest page first, grouped by dictionary form. Tapping a word no longer narrows the hand-written shared-root pairings to that word; it falls back to the whole verse. The look-alike warnings that stop one verse being recited as another are **not** touched. |
| Rights holder says yes | Everything | Nothing |
| Serve from hifth.app | Everything, online, or offline once fetched | Root view needs a first download; nothing else |
| Build our own table | Everything | At first, some root errors a scholar might spot; probably the dictionary-form sub-groups until a person settles them |

## Which datasets were checked, and do the two researchers agree?

Marks: **both** = both researchers found it and the checker confirmed; **only A** / **only B** =
one found it (checker's status given); **disagree** = they differ, and which side the source
supports.

| Dataset | Licence | Made from the corpus? | Root per word, numbers we can line up? | Closed app / App Store OK? |
| --- | --- | --- | --- | --- |
| Quranic Arabic Corpus 0.4 (today) | GPL, plus "changing it is not allowed" (**both**, re-checked) | is the corpus | yes (**both**) | only with the rights holder's written permission (**both**); holder now unclear (**checker**) |
| QUL word root / lemma (Tarteel) | "Not yet confirmed" (**both**, re-checked) | **yes**: their own docs say "primarily based on the Quranic Arabic Corpus" (**both**, re-checked) | yes | no (**both**) |
| Quran.com / Quran Foundation API | revocable; no bundling or redistribution (**both**) | same data underneath (**both**, our reading; no page names the source) | yes | no (**both**) |
| mustafa0x/quran-morphology | none stated (**both**, re-checked) | yes, a fork (**both**) | yes | no |
| q-ran/quran (Text-Fabric) | labelled CC BY 4.0 (**only B**, re-checked) | yes, README names the corpus 0.4 (**only B**, re-checked) | yes | no: a new label cannot lift the GPL (our reading) |
| Quranpedia dumps | own data free; morphology marked GPL (**only B**, re-checked) | yes, says so itself | yes | no |
| NoorBayan "Quranic" treebank | MIT code; Mendeley copy CC BY 4.0 (**only B**) | yes (**only B**; corroborated by QUL's docs, "seeded from the Quranic Arabic Corpus", and its README's "from source corpus" field; the paper itself not re-opened) | yes | no. It looks permissive and has roots; it is a trap |
| MASAQ v5 (Univ. of Jordan) | v1–5 CC BY 4.0, v6 CC BY-NC 3.0 (**both**; checker read all six versions, so B's "v2–4 snippet" is now confirmed) | no, as far as the evidence goes (**both**; method article not read) | **no root, no lemma** (**both**, columns re-checked) | yes for what it has; App Store copy-protection question still open (**both**) |
| MASAQ v5 = v6 bytes | same four files, same SHA-256 in both versions (**only B**, re-checked; our local copy has that hash) | | | |
| QuranMorph (Birzeit) | none stated (**both**); download form for institutions only (**only B**; A saw a form asking for personal details) | reuses the corpus's word division (**both**) | lemma yes, root no | no as it stands |
| Qabas lexicon (Birzeit) | CC BY-ND 4.0, commercial use allowed, no redistribution if modified (**both**, re-checked) | links to the corpus's lemmas among 12 corpora | root per lemma, not per word | doubtful: "no derivatives" (**both**, our reading) |
| QAMAR (Rabat, 2026 paper) | not released; "for research and educational purposes" (**both**, re-checked in the PDF) | no: Tanzil text, own tools, about 22 months of hand checking (**both**) | yes, but 77,881 words, so a new line-up to the print | not as promised; ask the authors. "Not released" rests on searches only (checker searched GitHub and Hugging Face too: nothing) |
| NQC (2016) | not found (**both**, snippet only) | no (AlKhalil-based) | yes | unknown |
| CAMeL Tools databases `r13` | GPL v2 (**both**, re-checked) | no | an analyser for modern Arabic, several guesses per word | output question for a lawyer |
| Camel Morph MSA v1.0 | CC BY 4.0 (**only A**, re-checked) | no | candidate roots per word form, modern Arabic | yes, as a tool to propose roots; a separate database from the `r13` ones, so **not** a disagreement |
| CRCIS root list (Zekr) | non-commercial; app use needs written permission (**only A**, not re-checked) | no | roots yes | no |
| KSUCCA, Tanzil, Lane's Lexicon, root lists | non-commercial / text only / dictionary / GPL (**both**, mostly snippets) | no | no word-by-word roots | no use for this |

## Which stopgap is better: hosting the data, or leaving the panel out?

The two researchers proposed different interim steps. They rest on the **same** legal question:
is a closed app that reads a GPL data file a "separate work"? The GPL's own text (section 5,
re-checked) says a GPL work stored beside "separate and independent works" is only bundled with
them, and the GPL does not reach the other parts, **if** the bundle is not used to limit users' rights beyond what
each part allows. App Store copy protection is exactly such a limit, which is why A moves the data
off Apple's channel. The real difference: **A acts on that reading now; B waits for a lawyer.**

| | A: serve root data from hifth.app, beside a public copy of what builds it | B: ship without the root panel; ask a lawyer about the "separate works" clause (GPL section 5) |
| --- | --- | --- |
| Pros | Panel stays for every reader. Apple never carries the GPL file. App code goes private. | Nothing to license, nothing to publish. Ready now (the TestFlight brief already plans this build). Removes the "may not be changed" exposure entirely. Pitch on the owner's own device keeps the panel. |
| Cons | Rests on an untested legal reading. The public copy is not small: the root builder needs the corpus reader, the word alignment code and its pinned table, shared helpers and the page table. Keeps the "changed" root data that the corpus's own terms forbid. A paid app later meets the FAQ's non-commercial line. Offline needs a first download. | Readers of the store and web app lose the root view until a replacement exists. Scholars may ask for it. |
| What it commits us to | A second, public repository kept in step with the private one; a runtime download path; owning the legal reading if challenged. | Holding a build switch; a lawyer question on the licence brief; a replacement only if the pitch shows demand. |

**Checker's pick: B now, A only after a lawyer.** With the author gone, the permission route is
unlikely, so the interim step may be permanent; B's is the one that is safe to make permanent.

## Where did the researchers disagree, and what rests on a snippet?

- **Is the author still active? Disagree (source supports A).** B said he is "active right now",
  with two repositories pushed in November and December 2026. GitHub's record
  (`api.github.com/users/kaisdukes/repos`, fetched) shows every one of his repositories last
  pushed in 2023, those two in July 2023. A's "last push 2023" is right.
- **The author died in April 2024 (checker only; neither researcher found it).** Two sources:
  - a notice on the SIGARAB Arabic language-processing mailing list, 2024-04-03, with replies of
    condolence from researchers in the field:
    https://groups.google.com/g/sigarab/c/fY7yglgHj-M (read through a summarising fetch, not raw);
  - Quranpedia's licence page, which names him with the formula used for the dead:
    https://quranpedia.net/dumps/LICENSE.md (read raw).

  No university notice or formal obituary was found. Strength: two independent community
  sources, consistent with his silence since 2023; treat as very likely, not certain. Whether his
  rights passed to his heirs or to the University of Leeds is **unknown**.
- **Do the corpus's own pages contradict each other on commercial use? Partly.** A said the FAQ
  and file header contradict; B said the FAQ is a wish, not a term. The checker re-read the FAQ:
  the "do not use the data for commercial purposes" line sits under the question about getting
  research data by contacting the team, and a second line says the project's "final aim" is a
  version "freely for non-commercial use". The file header and download page say only GPL plus
  "can be used in any website or application" with credit and a link. Our reading: B is closer
  (the FAQ does not change the licence), but A is right that it signals what the author wanted,
  and a rights holder may hold to it.
- **Rests on searches only (absence, not proof):** QAMAR not yet released; NQC's licence; no
  public record of any app ever getting written permission; no other permissive dataset with
  roots.
- **Not re-opened by the checker:** the NoorBayan paper (cell marked above); the CRCIS licence
  file (only A); MASAQ's method article (blocked for both); whether MASAQ versions 1–4 (different
  files) ever had a root column (neither could open them).
- **Measured on the corpus itself:** B's "about 7,400 distinct stems, 100 with more than one
  root" sizes the job of building our own table. It cannot be the source of that table; copying
  the corpus's answers would carry its terms back in. Both agree: comparing our table against
  the corpus to count disagreements is fine; changing our answers to match it is not.
- **Repo claims re-checked:** the look-alike builder imports no corpus reader, the notices check
  would fail if it did, the hand-written shared-root pairings carry roots we typed ourselves, and
  `LICENSES.md` lists only the root data files as GPL-inherited. Both researchers were right that the
  brief was out of date on look-alike spans.

## What should go on the backlog?

- `SOURCES.md`: pin MASAQ to version 5 with its SHA-256 (`777d0cc8…aca900`), note version 6
  relabelled the same bytes non-commercial, and fix the dataset's expanded name, which is wrong
  (it is "Morphologically-Analyzed and Syntactically-Annotated Quran"). (B, plus checker.)
- `LICENSES.md`: the letter dividing lines are called "ours" though they are computed from the
  corpus's spelling, while the old look-alike spans, computed the same way, were called GPL. Make
  the two readings agree, or take the letter count from another spelling and remove the
  question. (A; raised to step 2 above, because it blocks going private. A's suggested fix, "the
  print's own spelling", is unverified: the print's word data reaches the build as numbers.)
- The corpus's rights holder: record that the author died in 2024, and who maintains the site, in
  `SOURCES.md` beside the corpus entry. (Checker.)
- The build switch for "no root panel" (TestFlight brief, option B) becomes the default for every
  handed-out copy. (Both.)

## What is this not settling?

- The other inputs (King Fahd Complex pages, tajweed data, Waqar144 pairings, Tanzil, the page
  table's open question). Neither pass rechecked them; the brief says none forces public source.
- Whether CC BY 4.0 data can ride in an App Store app at all (open for the tajweed colours
  already; would apply to anything built on MASAQ or Camel Morph).
- Copies already published under the GPL stay GPL for whoever has them. Going private changes
  what we publish next, not what is out.

<details><summary>Sources the checker re-opened (2026-12-09)</summary>

- Corpus terms: https://corpus.quran.com/download/ (file header shown on the page),
  https://corpus.quran.com/faq.jsp, https://corpus.quran.com/license.jsp (all read raw).
- Author's repositories: https://api.github.com/users/kaisdukes/repos (read raw).
- Author's death: https://groups.google.com/g/sigarab/c/fY7yglgHj-M (summarising fetch),
  https://quranpedia.net/dumps/LICENSE.md (read raw).
- QUL: `app/views/admin/morphology/_docs.html.erb` in
  https://github.com/TarteelAI/quranic-universal-library (read raw);
  https://qul.tarteel.ai/resources/morphology/quran-word-roots (licence field read raw).
- MASAQ, every version: `https://data.mendeley.com/public-api/datasets/9yvrzxktmr?version=1` to
  `=6`, and the matching `/files?folder_id=root&version=N` lists with each file's SHA-256 (read
  raw); local cache hash and column header compared.
- QAMAR: https://aclanthology.org/2026.abjadnlp-1.38.pdf (PDF to text); release searched on the
  web, GitHub and Hugging Face, nothing found.
- Qabas: https://sina.birzeit.edu/qabas/about (licence sentence read raw, in Arabic).
- CAMeL: https://camel-tools.readthedocs.io/en/latest/reference/packages.html and the
  https://github.com/CAMeL-Lab/camel_morph README (read raw).
- q-ran/quran, NoorBayan/Quranic, mustafa0x/quran-morphology: GitHub READMEs and licence fields.
- GPL v3 sections 5 and 14: https://www.gnu.org/licenses/gpl-3.0.txt (read raw).
- Repo: `packages/etl/scripts/build-adjacency.mjs`, `build-roots.mjs`, `lib/letter-cuts.mjs`,
  `scripts/gate-notices.mjs`, `packages/core/src/adjacency.ts`, `LICENSES.md`, `SOURCES.md`.

</details>
