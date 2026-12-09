# Data sources & licensing

Every data source bundled or processed by Hifth is recorded here. CI fails the
build if an asset edition or data drop has no entry (`scripts/gate-license.mjs`).
The registry key in the manifest (`edition`) must match a `### <edition-id>`
heading below.

The design conversation's terms vary per resource (QUL resources each carry their
own license); each is recorded individually rather than assumed.

Each entry also carries a ` ```colophon ` fence: the exact row the app shows the
reader for that source. It is written here rather than in the component because
this is the file a licence question gets answered from, and the two once
disagreed — the colophon called the KFGQPC page artwork non-commercial, which is
a different edition's term, and nothing failed because only this file was ever
read by a machine. `scripts/gate-license-copy.mjs` now asserts that
`apps/web/src/components/Colophon.tsx` renders exactly these rows and no others,
so the screen is a view of the record. A source the app deliberately does not
credit says `not-credited: <reason>` in the same fence; saying nothing is not an
option, because it reads identically to having forgotten.

---

### hafs-kfqc

- **Name:** Hafs ʿan ʿĀṣim — King Fahd Glorious Quran Complex (KFGQPC) Madani mushaf,
  page-outlined SVG.
- **Provenance:** SVG page geometry sourced via the quranpedia / quran-svg corpus
  (`xmlns:ayah="https://quranpedia.net"`), derived from the KFGQPC digital mushaf.
  The three pages bundled in Loop 0 (7, 9, 19) were extracted verbatim from the
  design mock `docs/reference/linker-mock.html`. **Loop 4b replaced that route
  with the upstream repo itself**, pinned at commit
  `5fbcb1d4d92b5a2972ab51472fe991b6066bb6e2` (2026-07-13), path
  `mushafs/hafs/kfqc/{svg,json}/001..604`, retrieved 2026-07-25 —
  `packages/etl/data/pages/quran-svg.pin.json`, with a SHA-256 for every upstream
  file and every vendored byte. The pipeline's own self-test is that it
  re-derives Loop 0's three pages **byte-for-byte** from the pin before it is
  trusted with the other 601, so the mock and the repo are proven to be the same
  bytes rather than assumed to be.
- **Encoding:** outlined `<path>` glyphs (no `<text>`), per-ayah hit polygons
  `class="ayahPolygon"` carrying `number="SSSAAA"` and `surah`.
- **Coverage bundled now: all 604 pages** — the whole print, every ayah of the
  6236 on exactly one page, vendored in Loop 4b. (Loops 0–4a shipped three pages:
  Surah 2, ayahs 38–48 (p7), 58–61 (p9), 120–126 (p19); the Loop 0 corpus audit in
  `docs/decisions/loop-0.md` is that era's record.)
- **License / usage:** two licences, layered.
  1. **The overlay is CC0 1.0 at the commit Hifth pins.** Read firsthand from the
     [quran-svg](https://github.com/quranpedia/quran-svg) README (2026-07-26): the
     ayah-polygon overlay, the per-page JSON (`mushafs/**/json/`, `surah.json`,
     `markers.json`) and the repo tooling are public domain — "reuse freely,
     including commercially, no attribution required". That is the half of these
     assets Hifth's resolver actually depends on, and it carries no obligation.
     Upstream moved to CC BY 4.0 on 2026-09-12, with the credit waived inside an
     app, free or commercial. CC0 cannot be withdrawn, so the pinned files stay
     CC0; this changes only if the pin moves, and even then the waiver keeps it
     free of obligations. (Re-checked 2026-11-17, `docs/research/2026-11-17-store-terms.md`.)
  2. **The artwork is the Complex's, under the Complex's terms.** Per that repo's
     [`NOTICE.md`](https://github.com/quranpedia/quran-svg/blob/main/NOTICE.md),
     which records publishers' terms verbatim: the digital Madinah mushaf "can be
     used for free" for personal, commercial and governmental purposes including
     "digital publishing, media use, and use in websites, software, and other
     similar intermediates", with physical printing for commercial sale reserved
     to the Complex under Royal Decrees 136/8 and 9/B/46356. **Note the shape of
     the restriction: it is on commercial *printing*, not on commercial or digital
     use.** Hifth prints nothing. (Non-commercial-only is the *Libyan Endowments*
     Qālūn edition's term — a different edition, not vendored here. Do not carry it
     over to `hafs-kfqc`; an earlier reading of this entry did, and the app's
     colophon told readers the artwork was more restricted than it is.)
- **Colophon row.** What the app tells the reader about this source, verbatim.
  `gate:license-copy` asserts `Colophon.tsx` shows exactly this, so the two can no
  longer disagree — that drift is what shipped the «غير التجاري» defect above.

```colophon
what: صفحات مصحف المدينة النبوية (الإصدار الرقمي)
who: مجمع الملك فهد لطباعة المصحف الشريف · حوّلها إلى SVG وعدّلها مشروع quran-svg (Quranpedia)
licence: متاح مجانًا للاستعمال في البرامج الحاسوبية وفق شروط المجمع · لا يعني ذلك اعتماد المجمع لهذا التطبيق
href: https://github.com/quranpedia/quran-svg
whatEn: Mushaf pages of the Madinah print (digital edition)
whoEn: King Fahd Glorious Qur'an Printing Complex · converted to SVG and adapted by quran-svg (Quranpedia)
licenceEn: Free to use in software under the Complex's terms · this does not mean the Complex has approved this app
```

- **Why the row reads this way (2026-11-17).** The earlier licence line, "commercial
  printing reserved to the Complex", said more than the Complex does: its footnote limits
  only printing inside the Kingdom and importing copies for sale. The terms are silent on
  changing the artwork and on approval, so the row says the pages were adapted and that the
  Complex has not approved the app. Two researchers and a checker read the terms for this;
  `docs/research/2026-11-17-store-terms.md` is the record.

- **Status: CONFIRMED. The overlay is CC0, read at the source; the Complex's own
  terms are now read at the source too** — the maintainer opened qurancomplex.gov.sa
  in an ordinary browser on 2026-09-08 and confirmed the digital-mushaf terms say free
  use in digital, web and software contexts with commercial printing of physical masahif
  reserved to the Complex, matching what quran-svg's NOTICE.md quotes and what this entry
  and the app colophon restate. The host had refused connections from every network this
  project's tooling runs on (`ECONNREFUSED` on `/en/` and `/en/terms/` on 2026-07-26; the
  Wayback mirror unfetchable from CI too), which is why the read waited for a human on an
  ordinary connection — and why NOTICE.md carried the terms as a strong secondary source in
  the meantime. Nothing in the build depended on the answer, and nothing changed: the primary
  source matched the restatement.
- **The rights page is now only on archive.org.** As of 2026-11-17 the live address returns
  404. The archived Arabic copies are word for word the same:
  [2024-12-02](https://web.archive.org/web/20241202071217/https://dm.qurancomplex.gov.sa/rights/)
  and [2026-01-19](https://web.archive.org/web/20260119105728/https://dm.qurancomplex.gov.sa/rights/)
  (a 2024-05-18 copy matches too), with the English
  [2021-12-06](https://web.archive.org/web/20211206122921/https://dm.qurancomplex.gov.sa/en/copyright-2/).
  Apple can ask for proof of permission, so these links are the proof to hand over.
- **The text comes from the Complex's drawing files, not its font** (checked 2026-11-17).
  The pin file once called these pages shapes from the Complex's font, whose licence forbids
  changes without written approval. That wording was ours. quran-svg's first README
  (2026-02-07, before the pin) names the Complex's Illustrator files as its source, and nothing
  of theirs mentions a font. We laid pages 2, 7, 300 and 604, exactly as pinned, over the same
  pages of the Complex's free 1441H Hafs drawing files, with no fitting, and every letter
  landed in place. The drawing files hold no font; every letter is already a drawn shape. So
  the answer above stands for the text.
- **One small open point: the verse-number rings.** The numbers inside them are the
  Complex's; only the ring around each is in question. quran-svg redrew the rings from a
  source it does not name. It is not the Douri font's end-of-verse sign, and quran-svg's later
  pages take a ring from the Complex's page fonts instead, which is why our pin stays where it
  is. The Complex's free drawing files have their own pale green medallion at each verse end,
  and one of those, placed from the verse numbers, matches on every page checked (launch page,
  ㊺), so swapping it in needs no drawing files in the repo. If the rings come from the
  Complex's font, that licence covers them. Tracked on the launch page (㊺).
- **Immutability:** SVG bytes are never hand-edited (PLAN §8). Loop 4b applies
  **three** declared transforms, each reproducible and each asserted:
  1. **svgo** at the version and config recorded in the pin — the config was
     recovered by search until it reproduced Loop 0's three pages byte-for-byte.
     It rewrites path data at a fixed coordinate precision, so the artwork that
     ships is minified rather than byte-identical to upstream.
  2. **Two `id` repairs** — 19:3 on p305 and 75:5 on p577 carry path geometry
     where every other polygon carries `verse-<absolute ayah>`. The count is
     asserted to be exactly two and the ayahs exactly those two, so a future pin
     that fixes them upstream fails loudly instead of drifting silently.
  3. **Twenty-three polygon repairs across nineteen pages.** Upstream gives some
     ayahs a tappable box that does not cover the ayah — a page's first ayah given
     only its last line, two lines under one line of polygon, a rect squashed off
     the line grid. The ayah is readable either way; it simply cannot be *tapped*,
     which for this app means it cannot be reached. Each repair carries the exact
     upstream shape it replaces, so a pin that fixes one upstream dies rather than
     silently re-breaking it, and `gate:pages` re-derives the defect from the
     committed bytes on its own — it knows nothing of the repair table and simply
     demands that no ink sits outside a polygon.

  This entry said *two* transforms for as long as there were three; the pipeline's
  own header is the authority and has been right throughout. `pnpm gate:pages`
  re-checks the vendored hashes offline on every CI run.

---

### mutashabihat-waqar144

- **Name:** Quran Mutashabihat Data — curated similar-ayah (mutashabihat) edges for
  huffaz, by Waqar Ahmed; based on the work of Qari Idrees Al-Asim (رحمه الله) and
  the author's own hifz experience.
- **Provenance:** https://github.com/Waqar144/Quran_Mutashabihat_Data, vendored at
  commit `f35f6d5d6e7d07f44e6a652d868b298fcd12e318` (2026-03-09), retrieved
  2026-07-25 → `packages/etl/data/mutashabihat/mutashabiha_data.json`
  (SHA-256 `785d5efa…780f0`; full details in the adjacent `PROVENANCE.md`).
- **Shape:** juz-keyed JSON; `src.ayah` / `muts[].ayah` are absolute ayah numbers
  (1–6236), numbers or arrays (ranges); `ctx: 2` flags show-continuation entries.
  1,344 entries · 2,448 directed edges at pin.
- **License (README, verbatim; no LICENSE file):** "The data in this project is
  free to use as you see fit. However, I would appreciate if you mention the use
  of this project in your app or any other kind of work if you decide to use this
  data." → attribution planned in the app's about/credits surface.
- **Colophon row.** Verbatim; bound to `Colophon.tsx` by `gate:license-copy`.

```colophon
what: المتشابهات
who: Quran Mutashabihat Data · Waqar Ahmed
licence: استعمال حرّ مع ذكر المصدر
href: https://github.com/Waqar144/Quran_Mutashabihat_Data
whatEn: Look-alike verses
whoEn: Quran Mutashabihat Data · Waqar Ahmed
licenceEn: Free to use, with the source named
```

- **Status: VENDORED (Loop 4a) — primary mutashabihat edge source.**

---

### quranic-arabic-corpus

- **Name:** Quranic Arabic Corpus — morphology, version 0.4 (2011), by Kais Dukes,
  Language Research Group, University of Leeds. Root + lemma annotation for the
  root lens (⬡, Loop 5).
- **Provenance:** the official distribution (https://corpus.quran.com/download/)
  is behind an e-mail form, so the bytes are pinned from a mirror:
  https://github.com/alstat/QuranTree.jl at commit
  `d7a0fe9c5c7138081aec6683d18e49f9a233d0dd`, path
  `data/quranic-corpus-morphology-0.4.txt`, retrieved 2026-07-25 →
  `packages/etl/data/roots/quranic-corpus-morphology-0.4.txt`
  (SHA-256 `a1d12923…5d8c46`; full details in the adjacent `PROVENANCE.md`).
  Byte-identity confirmed against a second mirror (`cltk/arabic_morphology_quranic-corpus@b5abd4d`)
  and the official zip; QuranTree.jl's MIT license covers its Julia package, not
  this data.
- **Shape:** TSV, one line per morphological segment —
  `(surah:ayah:word:segment)`, form, tag, features (`ROOT:` / `LEM:` in the
  corpus's Buckwalter transliteration). 128,219 segments · 6,236/6,236 ayahs ·
  1,642 roots · 4,644 lemmas · 44,431 root↔ayah pairs at pin.
- **License (the file's own header, also published verbatim on the download
  page):** "Copyright (C) 2011 Kais Dukes. License: GNU General Public License…
  Permission is granted to copy and distribute verbatim copies of this file, but
  CHANGING IT IS NOT ALLOWED. This annotation can be used in any website or
  application, provided its source (the Quranic Arabic Corpus) is clearly
  indicated, and a link is made to http://corpus.quran.com to enable users to
  keep track of changes." The site footer reads "available under the GNU public
  license with terms of use"; https://corpus.quran.com/license.jsp is unmodified
  GPL v3. **The two are in tension** (GPL §5 permits modification, the terms of
  use forbid it) — Hifth satisfies both readings by vendoring the file verbatim
  with its copyright block intact and deriving the shards at build time.
  **Attribution is mandatory:** the app credits "Quranic Arabic Corpus" and links
  to http://corpus.quran.com on the root-lens surface.
- **Who holds the rights now (checked 2026-12-09, unconfirmed):** two community sources say
  Kais Dukes died in April 2024; no university notice was found. The corpus site says the
  Quran.com team maintains it. Who now holds his rights (his heirs, or the University of
  Leeds) is unknown, so a request for written permission goes to the Quran.com team first.
  Details: `docs/research/2026-12-09-morphology-licence.md`.
- **Second notice inside the same file:** Tanzil Quran Text (Uthmani 1.0.2),
  © 2008-2009 Tanzil.info, **CC BY-ND 3.0 Unported**, attribution + link to
  http://tanzil.info. Our shards carry no Quran text from this file — only roots,
  lemmas, ayah numbers and page numbers — so the ND term binds the vendored copy,
  not the ETL output.
- **Immutability:** bytes are vendored verbatim and never edited (PLAN §8 and the
  terms above).
- **Colophon row.** Verbatim; bound to `Colophon.tsx` by `gate:license-copy`. This
  one is a licence *condition* — the source must be "clearly indicated" with a link
  to corpus.quran.com — so the gate is the thing that keeps the condition met.

```colophon
what: الجذور والصرف
who: Quranic Arabic Corpus · Kais Dukes، جامعة ليدز
licence: GNU GPL
href: http://corpus.quran.com
whatEn: Word roots and grammar
whoEn: Quranic Arabic Corpus · Kais Dukes, University of Leeds
licenceEn: GNU GPL
```

- **Status: VENDORED (Loop 5) — root/lemma source for the root lens.**

---

### quran-tajweed-cpfair

- **Name:** quran-tajweed — tajweed rule annotations for the Qur'an (riwāyat Hafs)
  by Collin Fair, built from ReciteQuran.com, the Dar al-Maarifah tajweed
  masāhif "and others". The rule-span source for the tajweed skin (Loop 6a).
  Repository is dormant and says so on its first README line.
- **Provenance:** https://github.com/cpfair/quran-tajweed at commit
  `496f71cd191da00fa2a37ded79dbbddb033bb0ad` (2021-10-12), path
  `output/tajweed.hafs.uthmani-pause-sajdah.json`, retrieved 2026-07-25 →
  `packages/etl/data/tajweed/tajweed.hafs.uthmani-pause-sajdah.json`
  (SHA-256 `151d616a…5ebf67`, 5,578,730 bytes; full details in the adjacent
  `PROVENANCE.md`). Byte-identity confirmed through a second transport, the
  codeload tarball of the same pin.
- **Shape:** JSON array, one record per ayah —
  `{surah, ayah, annotations: [{rule, start, end}]}`, where `start`/`end` are
  **codepoint offsets inside that ayah's own text** (Tanzil Uthmani, the frozen
  2017 snapshot the README pins). 6,236/6,236 ayahs · 60,057 annotations ·
  18 rule ids at pin, mapped to Hifth's 7 rule families by `build-tajweed.mjs`.
- **License (README, verbatim; no LICENSE file):** "This data file is licensed
  under a Creative Commons Attribution 4.0 International License, while the
  original Tanzil.net text file linked above is made available under the
  Tanzil.net terms of use." CC BY 4.0 permits the shards; **attribution is
  mandatory** and ships three ways — `assets/skins/<edition>/NOTICE.txt` beside
  the data, `SOURCES.md`, and a visible credit + link in the app's tajweed
  legend. Note the grant is scoped to *"this data file"*: the classifier and
  rule trees in the same repo carry no licence, so **rebuilding** the
  annotations is not covered and would need its own clearance.
- **Second notice — the base text the offsets address:** Tanzil.net terms of use
  ("Permission is granted to copy and distribute verbatim copies of the Quran
  text provided here, but changing the text is not allowed… provided that its
  source (Tanzil Project) is clearly indicated, and a link is made to
  tanzil.net"). Hifth vendors and ships **no Tanzil bytes** — the shards are
  numbers, and the text on screen is KFGQPC page artwork — so the term binds
  nothing we distribute; the source is named because the offsets are meaningless
  without it.
- **Known limits (recorded, and why the skin ships beta):** the ruleset omits
  `izhar`, `izhar_shafawi`, `tafkheem`, `tarqeeq` and `madd_al_tamkeen`, so "no
  annotation" means "no rule this source covers"; and the spans index Tanzil's
  tokenisation while the pages are KFGQPC artwork with no letter geometry, so
  the skin marks whole ayahs until Loop 4b's ligature corpus lands.
- **Immutability:** bytes are vendored verbatim and never edited (PLAN §8).
- **Colophon row.** Verbatim; bound to `Colophon.tsx` by `gate:license-copy`. CC BY
  attribution travels with the work, so this row is a condition too, not a courtesy.

```colophon
what: أحكام التجويد
who: quran-tajweed · Collin Fair
licence: CC BY 4.0
href: https://github.com/cpfair/quran-tajweed
whatEn: Tajweed rules
whoEn: quran-tajweed · Collin Fair
licenceEn: CC BY 4.0
```

- **Status: VENDORED (Loop 6a) — rule-span source for the tajweed skin.**

---

### tanzil-quran-metadata

- **Name:** Tanzil Quran metadata — the structural divisions of the mus'haf
  (sura, juz, hizb quarter, manzil, ruku, page, sajda) as one XML file. The
  upstream for `AYAH_COUNTS`, `JUZ_STARTS` and `HIZB_STARTS` in
  `packages/core/src/quran-meta.ts`.
- **Provenance:** https://tanzil.net/res/text/metadata/quran-data.xml, retrieved
  2026-07-30 → `packages/etl/data/meta/quran-data.xml` (SHA-256
  `8867c1d8…c5c7a`, 77,234 bytes; server `Last-Modified` 2010-06-05). Full
  details in the adjacent `PROVENANCE.md`.
- **Shape:** one `<quran type="metadata">` root over flat elements carrying
  `sura`/`aya` attributes — 114 `<sura>`, 30 `<juz>`, 7 `<manzil>`,
  556 `<ruku>`, 604 `<page>`, 15 `<sajda>`, and **240 `<quarter>`**. There is no
  `<hizb>` element: the division is published at its finest grain, the quarter
  (أرباع الأحزاب), and a hizb is four of them — hizb *h* opens at quarter
  `4h − 3`. The tempting arithmetic (half a juz) agrees for only 4 of 30 and
  misses by up to 39 ayahs, which is why the table is vendored rather than
  computed.
- **License (root element, verbatim):** `copyright="(C) 2008-2009 Tanzil.info"
  license="cc-by"` — CC BY, so **attribution is mandatory**, and it ships in
  `SOURCES.md`, in `PROVENANCE.md` beside the bytes, and as a visible credit in
  the app's colophon.
- **What is taken, and what is not:** the numbers only — ayah counts and division
  start points. Not the surah name strings, and **not** the `<page>` table: page
  geometry comes from the vendored KFGQPC SVGs, and a second, differently-printed
  page table would be a source of disagreement rather than of truth.
- **Why the bytes are vendored and not fetched:** `scripts/gate-quran-meta.mjs`
  re-derives all three tables from this file on every CI run and diffs them
  against what `@hifth/core` exports, so a mistyped digit fails the build instead
  of quietly re-filing an ayah (the shape of #80). A gate that reaches the network
  fails when a host is down, which teaches everyone to skip it.
- **Immutability:** bytes are vendored verbatim and never edited (PLAN §8).
- **Colophon row.** Verbatim; bound to `Colophon.tsx` by `gate:license-copy`.

```colophon
what: أقسام المصحف
who: Tanzil Project
licence: CC BY
href: https://tanzil.net
whatEn: Mushaf divisions (juz and hizb)
whoEn: Tanzil Project
licenceEn: CC BY
```

- **Status: VENDORED (Loop 6b prep) — structural tables for juz/hizb.**

---

### word-geometry-mushafdatabase

- **Name:** MushafDatabase-Ligature-Based-SVG — a second SVG print of the same
  KFGQPC Madani mus'haf, set per *word* rather than per page: every word is a
  `<g>` carrying its surah, ayah and index. The source of the word boxes behind
  word-level selection (task #65).
- **Provenance:** https://github.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG
  at commit `ae5786ab08597f8123575dec4e774f1eca195e0f` (2026-06-13), path
  `SVG V1.01`, read 2026-08-04. Per-page SHA-256s of exactly the bytes that were
  read are in [`packages/etl/data/pages/word-boxes.pin.json`](packages/etl/data/pages/word-boxes.pin.json),
  and the print identification is in
  [`ligature-svg.probe.json`](packages/etl/data/pages/ligature-svg.probe.json).
- **What is taken, and what is not — the whole point of this entry.** **No bytes
  of this corpus ship.** 378 MB was read to write 2.2 MB of geometry: per word, a
  rectangle on *our* page frame. Not the ink — our pages remain the quranpedia
  print, unchanged, and `gate:pages` still re-hashes all 604 against it. Not the
  text either, deliberately — and that is now a load-bearing distinction rather
  than a preference. This print's word index is not the Quranic Arabic Corpus's,
  and the map between them is *derived from* both texts without carrying either:
  `word-alignment.pin.json` is a delta over the geometry, 212 KB of ETL data, and
  `gate:align` checks it offline against the vendored morphology on every push.
  [`docs/design/word-indexing.md`](docs/design/word-indexing.md) is the record —
  including the measurement that says the two indices are monotone, and the four
  ayahs where they cannot be related at all.
- **This page once sliced this corpus's outlines; it no longer does.** For a
  while the picker on
  [`docs/design/harakah-pick-options.html`](docs/design/harakah-pick-options.html)
  drew verse 2:38 from letter and mark **outlines** sliced out of this corpus,
  because it has to draw a word letter by letter. That slicing could not cleanly
  separate cursive letters whose ink overlaps sideways — a neighbour's stroke came
  away with the one you picked — so the page now shapes the verse from its own
  Unicode font instead (**Amiri Quran, OFL**; its own entry below), which reports
  every letter and every mark as its *own* outline. Nothing of *this* corpus's ink
  ships anywhere now: the app and this decision page both take only rectangles from
  it, the "per word, a rectangle" the entry opens with. The switch, and why, is in
  the harakah-pick decision's own record.
- **The words as numbers, since 2026-09-26.** The look-alike spans and whole-verse
  twins are found in this corpus's words (decision `adjacency-span-source` = D), so
  its text is now read as well as its geometry — but read into numbers, not copied:
  [`packages/etl/data/pages/print-word-ids.json`](packages/etl/data/pages/print-word-ids.json)
  gives each word of each verse a number, the same number exactly when two words are
  written with the same letters, with each lone "and" glued onto the next word. No
  letters are stored and nothing of it ships; the shipped shards carry only the
  print positions a run covers. Rebuilt from the cache by
  `packages/etl/scripts/build-print-word-ids.mjs`, which records a digest of the 604
  pages it read.
- **How geometry from one print lands on another:** both corpora draw the same
  page and both mark the end of every ayah with an ornament, so the ornaments are
  a correspondence neither was built to provide. `build-words.mjs` fits
  `ours = s·theirs + t` on them, per page, by least squares. Scale is 1.3333 in
  both axes everywhere and the offsets are the two constants already sitting in
  our own SVGs' transform matrices, one per page parity. Residual: median 0.089,
  max 2.722 viewBox units. `probe-word-registration.mjs` established this before
  a single box was vendored.
- **License (LICENSE, a Sadaqa-e-Jaria grant):** use, copy, modify, publish,
  distribute and derive, for any lawful purpose including commercial, without
  prior written approval; the Quranic content must not be altered in a way that
  misrepresents it; as-is, with no warranty. Nothing here obliges attribution —
  the colophon row below is a courtesy, and it is in the record so that a later
  reader does not mistake a courtesy for a condition and quietly drop it, or
  mistake it for a condition and refuse a change it does not forbid.
- **Second notice — the print behind the print:** the repository's README names
  the KFGQPC Madinah mus'haf, Hafs ʿan ʿĀṣim, from the printing-use collection at
  https://dm.qurancomplex.gov.sa/. It does not name the print *revision*, which
  is what `probe-ligature-print.mjs` had to establish: V2/1421H, the same print
  the pages are, confirmed on all four known V1/V2 divergence bands plus controls
  (PLAN follow-up 13).
- **Immutability:** nothing is vendored, so nothing can be edited. What is
  committed is derived, and `gate:words` re-measures every box against the
  polygon it claims on every CI run rather than trusting the hash alone.
- **Colophon row.** Verbatim; bound to `Colophon.tsx` by `gate:license-copy`.

```colophon
what: مواضع الكلمات
who: Mushaf Database · قاعدة بيانات المصحف
licence: صدقة جارية · إتاحة حرّة
href: https://github.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG
whatEn: Word positions
whoEn: Mushaf Database
licenceEn: Ongoing charity (sadaqah jariyah) · free to use
```

- **Status: DERIVED (word-B) — word boxes on our frame; no upstream bytes ship.**

---

### amiri-quran-font

- **Name:** Amiri Quran — a Naskh typeface for the Qur'an by Khaled Hosny, a
  companion of the Amiri family shaped for full Qur'anic vocalisation. It is used
  at **build time only**, to shape one verse into per-letter and per-mark outlines
  for the harakah picker; the font file is never shipped.
- **Provenance:** Amiri Quran Regular, **Version 1.003**, `AmiriQuran-Regular.ttf`,
  136,920 bytes, `sha256:e2a47644762d16bdfb6d33e0d8db8c6ff30beae84150ef5a705316bbd829455c`.
  From the Amiri project (https://github.com/alif-type/amiri), also distributed on
  Google Fonts. Kept in the gitignored cache
  `packages/etl/data/shaped/.cache/AmiriQuran-Regular.ttf` and read once by
  `scripts/shape-verse-letters.mjs`.
- **What is taken, and what is not.** No font bytes ship. The shaping script lays
  out verse 2:38's words, takes each glyph's **outline** — solid `<path>` geometry
  in the font's own units — and writes them to
  [`docs/design/data/harakah-shaped-2-38.json`](docs/design/data/harakah-shaped-2-38.json),
  each shape tagged with an ASCII name (`ta`, `kasra`) and its bounding box. Still
  no Qur'an *text*: the outlines carry no Arabic codepoints (the shaper asserts
  zero before it writes; the page build asserts zero before it publishes), and the
  string that was laid out lives only in the gitignored cache. The picker on
  [`docs/design/harakah-pick-options.html`](docs/design/harakah-pick-options.html)
  draws each letter and mark from these outlines, one solid and the rest in
  invisible ink, so a single part can be picked without a neighbour's ink coming
  with it. The app itself ships none of this — it is one decision page.
- **License (SIL Open Font License 1.1):** the font may be used, studied, modified
  and redistributed freely, and — the clause this relies on — **embedded** and its
  outlines used in documents and other works. Deriving fixed outline geometry for a
  page is squarely within that grant; the font is not sold, not redistributed as a
  font, and not renamed. Attribution to Khaled Hosny and the Amiri project is a
  courtesy kept here and honoured because the licence is a gift, not because a
  page of outlines compels it.
- **Status: BUILD-TIME INPUT — font not shipped; only its outlines, name-tagged and
  Arabic-free, on one decision page.**

```colophon
not-credited: The app ships nothing from this font — no bytes, no outlines, no name. It shapes one verse into outlines for a single decision page at build time, so it never reaches the reader's screen and the app's colophon does not name it. Attribution to Khaled Hosny and the Amiri project is kept here in SOURCES.md.
```

---

### quran-com-audio

- **Name:** Verse-by-verse recitation — Mohamed Siddiq al-Minshawi (Murattal),
  streamed from Quran.com's public audio CDN. The source behind the ▶ that lets a
  hafiz hear the ayah they landed on (task #67).
- **What is taken, and what is not.** **No audio ships.** Nothing is vendored, and
  nothing is held in the tree. Each ayah's file lives on `verses.quran.com`, and
  the app plays it with a plain `<audio>` element at play time — the file streams
  straight from the hosted site, the way a browser plays any linked media. The URL
  is a pure function of the ayah, so there is no API call either: surah and ayah,
  each padded to three digits, at
  `https://verses.quran.com/Minshawi/Murattal/mp3/{SSS}{AAA}.mp3` (built by
  `apps/web/src/audio.ts`). The CDN serves it with `Access-Control-Allow-Origin: *`
  and byte ranges, so the cross-origin stream needs no proxy of ours.
- **Access: not licensed for the store app.** This entry used to call access open, on
  two grounds that do not hold (re-checked 2026-11-17,
  `docs/research/2026-11-17-store-terms.md`):
  1. "QUL allows open access" (2026-09-20) was said about a different QUL resource,
     not this audio host.
  2. "Hifth only links the files, so there is nothing to license" does not hold either.
     Quran.com's terms allow personal, non-commercial use only, and other public display
     needs its written consent. Apple's rule 5.2.2 asks that an app showing content from
     another service be allowed to by that service's terms, with proof on request.
  The file's own tag points back to QuranicAudio.com, which allows personal use only. Who
  owns the 1960s recording itself is unclear under every source.
- **What we do about it.** The store build leaves recitation out until a route is in place.
  The routes, side by side, are in the research record; the recommended one is to register
  with Quran Foundation, whose developer terms cover audio. The private build keeps it. The
  public website keeps it for now, as an open question for the owner, since the same terms
  apply there.
- **Colophon row.** Verbatim; bound to `Colophon.tsx` by `gate:license-copy`. It names the
  reciter and claims no permission, because none has been given.

```colophon
what: التلاوة
who: الشيخ محمد صديق المنشاوي (المصحف المرتّل) · يُبثّ من quran.com
licence: الحقوق لأصحابها
href: https://quran.com
whatEn: Recitation
whoEn: Sheikh Muhammad Siddiq al-Minshawi (Murattal) · streamed from quran.com
licenceEn: All rights belong to their owners
```

- **Status: STREAMED on the website and in the private build — client-side `<audio>` from
  Quran.com's server; no bytes vendored or shipped. Left out of the store build until
  permission is in hand.**

---

## Pending sources (not yet vendored — recorded so the gate is ready)

These are named in the plan for later loops. They are listed here so their license
review is tracked from the start; no bytes are vendored until the noted loop.

- **QUL (qul.tarteel.ai) — a ruler and an outbound link, never vendored.** The Quranic
  Universal Library is Tarteel's aggregation of mushaf layouts, word morphology, a syntactic
  treebank / ayah-dependency graph, tajweed spans and look-alike phrase catalogues, each a
  separate resource under its own terms — a **goldmine to measure against, not a shelf to
  vendor from**. This is the settled shape, not a pending one: `qul-reliance` (decided
  **A**) leans on QUL only to measure our own numbers against it and to link a reader out
  to it, and this repo copies **none of its bytes**. Option C, copy the layout numbers, was
  turned down. The resources ruled against — read from a **gitignored** cache, never
  committed — are the KFGQPC QCF V2/1421H page layout (id 10; the layouts are V1/1405H
  id 15, V2/1421H id 10, V4/1441H id 19, and we match V2), the juz metadata, and the two
  similarity corpora (id 73 phrase-level, id 74 ayah-level). The measurement is
  `make probe-qul`, pinned numbers-only in `packages/etl/data/qul/qul-rulers.probe.json`;
  the outbound link is `https://qul.tarteel.ai/cms/verses/N`.

  **Licence: per-resource on QUL (their FAQ #3/#9), and its confirmation is a human
  check, not done here.** Because nothing is vendored there is no fenced licence to bind
  to a colophon row — but attribution is still owed for ruler use, and the exact licence +
  attribution string for each of the four resources above must be read off that resource's
  own (session-gated) page before it is relied on. That read, the eyeball that each cached
  export is genuinely text-free, and the recording of each string back here are the ledger
  check `qul-rulers-terms-and-text-free` (owner: user, pending). The
  `leverage-qul` skill's rubric (`.claude/skills/leverage-qul/resources.md`) tracks each
  resource's text-bearing status and its PENDING/confirmed licence state; fill a row there
  and add its verbatim licence here when the check is run. Individual resources:
  - **Layout DB + phrase ranges** — ayah→page table for edge dir bucketing (Loop 4a) +
    anchor cross-check (Loop 4b). Madani layouts: V1/1405H (id 15), V2/1421H (id 10),
    V4/1441H (id 19) — pin the print matching quran-svg in Loop 4a. License: per-resource
    on QUL; review each before use. The **V2/1421H layout (id 10)** is also read live as a
    build-time **witness** by `scripts/probe-qul-v2-layout.mjs` (task #66, owner-requested
    2026-09-20 as a fourth, deliberately-redundant cross-check): it checks every surah's
    first-ayah page and the 604-page / 15-line constants against ours (114/114 agree,
    2026-09-21). The SQLite export is a login-gated download read once from a path passed in;
    zero of its bytes are vendored, and only page *positions* — no letters — are compared, so
    it stays on the safe side of the no-text rule. Attribution: KFGQPC V2/1421H layout via
    QUL (qul.tarteel.ai), `mushaf-layout/10`.
  - **Mutashabihat ul Quran (resource 73)** — a phrase-recurrence catalogue: 814 phrases
    over 2,232 ayahs, each entry a shared word-run and the verses it recurs in. Used
    2026-09-03 as the build-time ruler for the hop's recall — read once from a gitignored
    cache by `packages/etl/scripts/probe-hop-recall.mjs`, which ships nothing; the finding
    is `docs/design/hop-recall.data.json` and the reasoning is
    [`docs/design/what-we-depend-on.md` item ⑪](docs/design/what-we-depend-on.md). It is
    NOT a dependency and not a match to aim at — a phrase catalogue records mechanical
    word-runs, where the hop hand-picks the verses a hafiz confuses, so the two diverge by
    design. Login-gated; no licence stated.
- **MASAQ (Morphologically-Analyzed and Syntactically-Annotated Quran)** — a published,
  openly-licensed grammatical analysis of the whole Qur'an (Mendeley Data `9yvrzxktmr`,
  **CC BY 4.0 as published in versions 1–5**; version 6, of 2024-12-09, relabels the same
  files CC BY-NC 3.0, which bars commercial use. Our copy is the version 5 file, SHA-256
  `777d0cc8f24f4c17d07ad83a522056fe7ebd5c83dbbae86161f1fdc95aaca900`, which is byte-identical
  to version 6's, so our reading is that version 5's licence holds for it; checked
  2026-12-09, `docs/research/2026-12-09-morphology-licence.md`. It has no root or lemma
  column), built on the Tanzil text and tokenised on its own terms. Used 2026-09-05
  as a build-time **witness** for the segmentation split — read once from a gitignored
  cache by `packages/etl/scripts/probe-segmentation-witness.mjs`, which ships nothing; the
  finding is `docs/design/segmentation-witness.data.json` and the reasoning is
  [`docs/design/what-we-depend-on.md` item ⑩](docs/design/what-we-depend-on.md). It is an
  **instrument, not an ingredient** (what-we-distribute ②): read only to check a number we
  derived ourselves, vendored and shipped nowhere. Because it is genuinely open, its licence
  would in principle permit vendoring with attribution — but this use needs only the number,
  so nothing of it leaves in the build. Its independence from the morphology corpus is
  measured, not assumed: it tokenises the book into 77,411 words to the corpus's 77,429 and
  spells 8.6% of aligned words differently, so it is a second grammar, not an echo of the
  first.
- **QurSim** — *demoted 2026-07-25*: semantic relatedness (Ibn Kathir-derived,
  graded pairs), not lafẓi mutashabihat, and no canonical download endpoint.
  Someday-scoped as a reserved `related` edge type; not a Loop 4 source.
- ~~**Quranic Arabic Corpus / QUL morphology** — root/lemma data for the root lens
  (Loop 5). License: review pending (QAC is CC-BY-SA — attribution required).~~
  *Resolved 2026-07-25: vendored as `quranic-arabic-corpus` above. The CC-BY-SA
  note was wrong — QAC is GPL + its own terms of use. QUL morphology was rejected
  (no license stated on the resource pages, downloads login-gated).*
- ~~**quran.com tajweed rule spans** — tajweed skin ETL (Loop 6). License: review pending.~~
  *Resolved 2026-07-25: **rejected**, and vendored `quran-tajweed-cpfair` above
  instead. quran.com states no licence for `text_uthmani_tajweed`, and it is not
  an independent source anyway — enumerated over all 114 surahs its rule counts
  match cpfair's file exactly, including the two rarest (`idgham_mutajanisayn`
  58 = 58 and `idgham_mutaqaribayn` 13 = 13, the same 13 ayahs) and the same
  `izhar` gap. Going through it would shed the CC BY notice, not gain a licence.
  QUL's tajweed resources (#58/#87) were rejected on the Loop 5 grounds: no
  licence text anywhere on the resource or credits pages, downloads login-gated.*
