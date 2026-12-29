# Links from a verse to outside works: findings (researcher B)

Written 2026-12-28. This informs one decision: the record format for "this verse is discussed in this work, at this place".

**How each source was read.** Every claim carries one of these marks.

- **[raw]** I fetched the page, file or API answer and read it myself.
- **[relayed]** A fetch tool opened the page and gave me its summary. The meaning is reliable; do not treat the wording as an exact quotation.
- **[snippet]** I saw only a search result. Weak.
- **[mine]** My own reasoning or general knowledge, with no source opened.

## The answer in short

1. **Three levels, not two:** a Work (what was written), a Printing (one set of page numbers), and a Reference (this verse, in this work, at this place). High confidence.
2. **Call the middle one "Printing", not "Edition".** In our code "edition" already means the mus'haf (`hafs-kfqc`). High confidence.
3. **A place has two parts.** One survives any printing: the verse or heading it sits under. The other is volume and pages, and always names its printing. High confidence.
4. **Our own ids are the identity.** ISBN, DOI and web address are facts about a record. They never identify it. High confidence.
5. **Four relation kinds:** `explains`, `story`, `cites`, and `discusses` as the plain fallback. Medium confidence.
6. **Checks are a list** of who looked, when, and what they checked. High confidence.
7. **Give references their own files.** Do not put them in the adjacency files. High confidence.

## 1. What the real cases need

| Case | What it needs | What breaks without it |
|---|---|---|
| Arabic tafseer, two printings | One work, two printings, two page spots on one reference | The page is wrong for half the readers, or the work is listed twice |
| English tafseer with an ISBN | An ISBN on the printing; if it is a translation, a link to the original | A translation's pages are taken for the original's |
| Chapter in an edited book | The chapter's author apart from the book's editor; the book's printing | The editor is credited for the chapter |
| Journal article with a DOI | A DOI; volume, issue and page range of the article; a narrower range for the passage | The reader is sent to 30 pages when 2 matter |
| Blog post that moves | An id that is not the address; old addresses kept; an archived copy; a heading to find | The link dies and nobody knows what it was |
| 90-minute lecture | Start and end time; total length; speaker | The reader has to hunt through 90 minutes |
| Scholar's spreadsheet | Who compiled it, who imported it, which verse count it uses, the row number | Wrong verses, lost credit, no way to undo |

### Case 1 is real, and I measured it

The passage of al-Tabari on 2:255 starts at different places in two printings:

| Printing | Volume | Page | Shamela address |
|---|---|---|---|
| Dar al-Tarbiya wa'l-Turath, Makkah, no date, 24 volumes | 5 | 386 | [book 43, item 2693](https://shamela.ws/book/43/2693) [raw] |
| Dar Hajar, Cairo, 1422/2001, ed. al-Turki, 26 volumes (24 and indexes) | 4 | 526 | [book 7798, item 2936](https://shamela.ws/book/7798/2936) [raw] |

- Even the **volume** differs, not only the page.
- The number in the Shamela address (2693, 2936) is **not** the printed page. An import that reads it as a page will be wrong.
- I found both pages from the verse's own heading. In this kind of book, the verse is the place that survives.

## 2. How existing systems name things

### Sefaria

**A passage** is a title plus sections, such as `Genesis 1:1` or `Genesis 1:1-2`. A commentary borrows the structure of its base text: `Ramban on Genesis 4:5:2` is the second comment on Genesis 4:5. References must not depend on database ids ([text references](https://developers.sefaria.org/docs/text-references)) [relayed]. So the usual address of a comment is not a printed page. **Copy this idea.**

**A work and its printings.** The work is an Index record. Each text of it is a Version record with its own title, source and licence. I saw both for [Rashi on Genesis](https://www.sefaria.org/api/v2/index/Rashi_on_Genesis) and [its versions](https://www.sefaria.org/api/texts/versions/Rashi_on_Genesis) [raw]. **Copy the split.**

**A link** needs only two things: a `type` and two `refs`. Optional fields include `auto` (made by a machine), `generated_by`, `source_text_oid`, `score`, and `charLevelData` for exact words ([link.py](https://raw.githubusercontent.com/Sefaria/Sefaria-Project/master/sefaria/model/link.py)) [relayed; I read a few lines raw].

**Relation types.** The contributor guide names six: commentary, quotation, reference, summary, explication, related passage ([guide](https://developers.sefaria.org/docs/guide-to-contributing)) [relayed]. The API describes the type as an arbitrary string ([get links](https://developers.sefaria.org/reference/get-links)) [relayed].

I counted the 1,883 links on [Genesis 1:1](https://www.sefaria.org/api/links/Genesis.1.1?with_text=0) [raw]:

| Type | Links |
|---|---|
| empty | 1,114 (59%) |
| commentary | 666 |
| reference | 29 |
| midrash | 23 |
| related | 16 |
| quotation | 9 |
| quotation_auto_tanakh, quotation_auto | 7 and 6 |
| targum | 5 |
| essay | 3 |
| related passage, ein mishpat | 2 each |
| summary | 1 |

Four lessons:

- When the type is free text and may be blank, most links say nothing.
- Near-copies appear: `related` and `related passage`.
- Three different questions got mixed in one field: how the passage relates, what sort of book it is (`midrash`, `targum`), and how the link was made (`quotation_auto`). Keep these in three fields.
- This is one very busy verse, so the shares may differ elsewhere.

**Who added a link.** The Link record has no field for the person. The API does not show one either [relayed]. The person, the date and the old and new contents go into a separate history record ([history.py](https://raw.githubusercontent.com/Sefaria/Sefaria-Project/master/sefaria/model/history.py)) [raw, partly read]. A reader of the link data therefore cannot see who to credit. **Do not copy this.** We want the credit on the record.

**Duplicates.** Sefaria sorts the two refs, looks for an existing link with the same pair, and refuses or merges a second one. It prefers a more exact link over a wider one [relayed, link.py]. **Copy this.**

### Zotero and CSL-JSON

- The page you cite is not part of the item. It is added to the citation as a "locator" ([Zotero plugin help](https://www.zotero.org/support/word_processor_plugin_usage)) [relayed]. **Copy this split.** An article's own range (102–132) and the page that matters (110) are different facts.
- CSL's locator list includes page, volume, section, chapter, folio, `sub-verbo` (under a headword), verse and `timestamp` ([CSL specification](https://docs.citationstyles.org/en/stable/specification.html)) [raw]. It covers all six cases.
- Zotero has no level that groups printings of one work [mine].

### W3C Web Annotation

- It separates who made an annotation (`creator`, `created`) from the software that wrote it out (`generator`, `generated`) ([model](https://www.w3.org/TR/annotation-model/)) [relayed]. **Copy the idea** for imports: the person is not the script.
- It has 13 purposes, such as commenting and linking. They describe why someone annotated. They do not describe how a book treats a verse. **Do not copy.**
- `TextQuoteSelector` finds a passage by quoting it. We never copy book text, so we **cannot use it**. A section heading or a page does the job.
- Media Fragments writes time as `t=start,end` in seconds, and the end is not included ([spec](https://www.w3.org/TR/media-frags/)) [relayed]. **Copy.**

### Library practice

Libraries use four levels: work, expression, manifestation, item [snippet, [Dublin Core summary of IFLA LRM](https://msi.dublincore.org/standards/ifla-lrm)]. Open Library uses two, works and editions, and says there is no definitive answer to what a work is. Translations were hard to group because titles differ ([frbrization](https://openlibrary.org/about/frbrization)) [relayed].

**Use two levels.** Treat a translation or an abridgement as its own Work that points to the original. It has its own author of the words, its own pages, and often leaves things out [mine].

## 3. Work, printing, and a place that survives

**What an ISBN tells you** ([International ISBN Agency](https://www.isbn-international.org/node/88)) [relayed]:

- It names a title, edition and binding, for good.
- An unchanged reprint by the same publisher keeps the number.
- A different format gets a new number.
- A multi-volume set has one for the set, and one for each volume if sold separately.

So one printing can hold many ISBNs, and each needs a note saying what it covers. Open Library shows this: [The Study Quran](https://openlibrary.org/search.json?q=isbn:9780061125867&fields=key,title,edition_count,isbn,editions) has one edition record holding three ISBNs in both 10- and 13-digit form [raw].

**What defines a printing for us:** the same page numbers. If a hardback and a paperback share pages, they are one printing. If a reprint is re-set, it is a new one [mine].

**Expect missing ISBNs and dates.** Shamela's cards for both al-Tabari printings show no ISBN, and the Makkah one says it has no date [raw]. A silent card does not prove there is no ISBN. So an empty `isbn` list means "none recorded", never "none exists". Name a printing by publisher, city, year as printed, editor and number of volumes. Allow "no date".

**A printing can be a mix.** Shamela's [card for book 43](https://shamela.ws/book/43) says volumes 1–16 reproduce Mahmud Shakir's edition, which ends at 14:27, and volumes 17–24 re-set the Halabi text [raw]. A free-text note is enough for this.

**The surviving place, by kind of work:**

| Kind | Survives a new printing | Depends on the printing |
|---|---|---|
| Tafseer in verse order | "under 2:255" | volume, pages |
| Other book | chapter or section heading | pages |
| Chapter | the chapter itself, plus a heading | pages in the book's printing |
| Article | heading, if it has any | pages; normally one printing only |
| Blog post | heading | none |
| Lecture | none; a re-cut changes the times | start and end, with total length |

One warning. In a tafseer, the verse a reference is about may differ from the verse it sits under. A tafseer may discuss 2:255 while explaining 3:2. So `under` must be stored, not worked out [mine].

## 4. What Qur'an resources publish today

| Resource | Verse to book page? | Shape | Terms |
|---|---|---|---|
| **Quranpedia** | **Yes, in part** | Verse to book to passage, with `volume`, `page` and `ayahs` (a range such as `2:254-260`) | Free to use. Publishing it as a dataset needs a credit, a link and the dump version ([licence](https://quranpedia.net/dumps/LICENSE.md)) [relayed]. No bulk scraping; use the dumps ([API](https://quranpedia.net/api-docs)) [relayed] |
| **Shamela** | Yes, on its pages | The contents list of the Makkah al-Tabari has one entry per verse, leading to a page with volume and page [raw]. The Dar Hajar list goes by heading [raw] | `robots.txt` welcomes crawlers [raw]. I found no data licence |
| **Quran.com / Quran Foundation** | No | Commentary by verse, with the verses it covers and a resource name. I saw no page field in the [one answer I read](https://api.quran.com/api/v4/tafsirs/169/by_ayah/2:255) [raw] | Content or raw API data in a public repo counts as redistribution, which is not allowed. Default storage limit one week ([terms](https://api-docs.quran.foundation/legal/developer-terms/)) [relayed] |
| **Corpus Coranicum** | Not to tafseer. It links verses to older texts, with editions and literature | TEI XML; the bibliography is a plain string in the file I read [raw] | CC BY-SA 4.0 ([README](https://github.com/telota/corpus-coranicum-tei)) [raw] |
| **QuranEnc** | No; translations and footnotes by verse | JSON | Republishing allowed with conditions: no changes, credit, version number, keep it updated ([API page](https://quranenc.com/en/home/api)) [raw] |
| **altafsir.com** | No pages seen | Web address by tafseer, surah and verse [relayed] | No terms or API seen on the [front page](https://www.altafsir.com/) [relayed] |
| **Tafsir Center (tafsir.net)** | None found | Articles, research and books | Not found |

**How complete is Quranpedia?** It lists 114 tafseers for 2:255. I asked for the first 40, and 6 gave a volume and page [raw]. My script skipped any call that failed, so 6 is a lowest figure. For al-Tabari both were empty.

**What this means.** Quranpedia is the nearest thing to what we plan, and could suggest references for a person to check. It gives no relation kind or line of explanation in the answers I read, and no name of who checked it. That is what Hifth would add.

## 5. Import

### Fields

The RIS tags come from [a summary page](https://en.wikipedia.org/wiki/RIS_(file_format)) [relayed]. The answer did not cover `ED`, `T2`, `BT` and `PY`; those and the BibTeX names are from general knowledge [mine]. The CSL names are in its specification [raw].

| Ours | Spreadsheet column | RIS | BibTeX | CSL-JSON |
|---|---|---|---|---|
| title | Title | TI, T1 | title | title |
| authors | Author | AU, A1 | author | author |
| editor | Editor | ED | editor | editor |
| book it is in | In | T2, BT | booktitle, journal | container-title |
| printing | Publisher, Place, Year, Edition | PB, CY, PY, ET | publisher, address, year, edition | publisher, publisher-place, issued, edition |
| volume | Volume | VL | volume | volume |
| the item's own pages | leave out for books | SP, EP | pages | page |
| DOI, ISBN | DOI, ISBN | DO, SN | doi, isbn | DOI, ISBN |
| address | Link | UR | url | URL |
| **verse** | **Surah, From, To** | none | none | none |
| **place that matters** | **Volume, Page from, Page to, Heading, Start, End** | none | none | locator, only in a citation |
| **relation, line** | **Relation, Note** | N1 at best | note | note |

- **Library files bring works. They do not bring references.** Only the spreadsheet carries the verse, the place and the relation.
- RIS `SN` holds an ISSN, ISBN or report number [relayed]. Test which one it is.
- Never import abstracts or notes without a person reading them. They may hold copied text.
- Import into a waiting list. A row goes live only when the work, printing and verse are all matched.

### Verse numbers

The counting schools differ. I compared the Hafs and Warsh data in [a public copy of the King Fahd Complex files](https://github.com/thetruetruth/quran-data-kfgqpc) [raw]. It is an unofficial copy and I found no licence, so use it to test, not to ship.

- Hafs has 6,236 verses. Warsh has 6,214.
- **50 of 114 surahs** have a different number of verses.
- Ayat al-Kursi is 2:255 in Hafs and **2:254** in Warsh.
- **Equal totals can still hide a shift.** Al-Fatiha has 7 in both. Warsh verse 1 is "al-hamdu lillah", which is Hafs verse 2.

Older Western scholarship also used Flügel's numbering, which differs again [mine].

So each import must state its count. Our code already has the right rule in `concordance.ts`: no table, no mapping, never "same numbers, probably". An import in an unknown count stops with an error. A range check cannot catch this, because 2:254 is a real verse in both.

**Other traps [mine]:** a range that crosses surahs; the basmala counted as verse 1; Arabic digits; Excel turning `2:255` into a time and `5-15` into a date; page ranges written `386-8`. Ask for surah and verse in separate columns.

## 6. Looking up a book or article

| Service | May we store results in a public repo? | Limits |
|---|---|---|
| **Crossref** (DOI) | **Yes, except abstracts.** It says almost none of the metadata is under copyright and any use is fine; abstracts may be ([REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)) [relayed] | Public: 5 DOI lookups a second, one at a time ([limits](https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/)) [relayed; the answer's headers agreed, raw] |
| **Open Library** (ISBN) | **Probably, for plain facts.** It claims no new rights, but warns that some contributions may have rights attached ([licensing](https://openlibrary.org/developers/licensing)) [relayed] | 1 request a second; 3 with a contact address. No bulk download by API; use the dumps ([API](https://openlibrary.org/developers/api)) [relayed] |
| **Google Books** | **No.** The general API terms bar building databases, making permanent copies, and caching past the cache header ([section 5e](https://developers.google.com/terms)) [relayed] | My request without a key was refused: daily quota used up [raw]. Real quota not checked |

- Use Crossref and Open Library. **Leave Google Books out**, even as a hidden helper.
- Both faster lanes ask for a contact address. We do not need them. If wanted later, use a project address; that is the owner's choice.
- A lookup fills in a form. A person confirms it. Save the facts and where they came from.
- Titles need cleaning. A real [Crossref title](https://api.crossref.org/works/10.3366/jqs.2013.0079) held HTML tags [raw].
- Expect gaps for Arabic books. A search for al-Tabari's tafseer gave [many separate works](https://openlibrary.org/search.json?q=tafsir+tabari&fields=key,title,author_name,edition_count,isbn&limit=12) with different spellings [raw].

## 7. What broke for others

**Links die.** Pew found that a quarter of web pages that existed between 2013 and 2023 were gone by October 2023, and 38% of those from 2013 ([Pew](https://www.pewresearch.org/data-labs/2024/05/17/when-online-content-disappears/)) [relayed]. Store the author, title, date and an archived copy.

**Wrong printings spread.** This one hits our exact case. Shamela's card for book 43 warns that a well-known electronic copy wrongly credited this al-Tabari to Mu'assasat al-Risala, and wrongly credited all 24 volumes to Ahmad Shakir [raw]. Quranpedia's [record for al-Tabari](https://api.quranpedia.net/v2/books/4) today lists Ahmad Shakir, Mu'assasat al-Risala and 24 volumes [raw]. It looks like the very error the card describes. I did not compare paper copies. So **"which printing did you have open?"** is worth asking, and imported printing details need a check.

**Works are listed twice.** Open Library's planning page counted 60,786 groups of duplicate works in 2017 [snippet, [planning page](https://www.github.com/internetarchive/openlibrary/wiki/Orphaned-Editions-Planning)]. Zotero compares title, DOI and ISBN, then year and author ([Zotero](https://www.zotero.org/support/duplicate_detection)) [relayed]. Its users report false matches [snippet]. Warn a person; do not merge by script. Keep other spellings on the work.

**Relation types go unclear.** Sefaria's count above is the best evidence. A study of the CiTO citation types found low agreement between people [snippet, [abstract page](https://istc.cnr.it/en/node/74668)]. The snippets also say **fewer types did not improve agreement**, and they disagree on which study compared 41 types with 10. So a short list alone is not a cure. Clear tests, an honest fallback and the contributor's own line do more [mine].

## 8. Recommended shape

### Where it sits

```
works.json              every Work and its Printings
contributors.json       every Contributor
imports.json            one line for each bulk import
references/002.json     References whose first verse is in surah 2
```

**Why not the adjacency files?** An `Edge` must have a target verse, a mus'haf page and a direction. A book has none of these. The name `tafsir-ref` is also taken: `apps/web/src/tafsir/commentary.ts` uses it at run time for verse-to-verse links that a commentary cites. Our record is a different thing.

This departs from the plan in `adjacency.ts`, which keeps `tafsir-ref` as a reserved edge type to be switched on by a data drop. The owner should agree to that change.

**What we reuse:** the verse key with its mus'haf (`quran/hafs-kfqc/2:255`), `#w3-7` for words, `through` for the last verse of a range, and `note` with `noteAr`.

### Fields

**Work**

| Field | Need | Meaning |
|---|---|---|
| `id` | must | Ours, readable, never changed or reused |
| `kind` | must | `tafsir`, `book`, `chapter`, `article`, `post`, `lecture` |
| `title`, `lang` | must | As printed, in its own script |
| `titleOther` | may | Other spellings, for search and for spotting duplicates |
| `by` | must | List of `{name, role}`: author, editor, translator, speaker |
| `versionOf` | may | `{work, how}`: `translation` or `abridgement`. Example: `{"work": "tabari-jami-al-bayan", "how": "abridgement"}` |
| `in` | chapter, article | Chapter: `{work, chapter}`. Article: `{journal, volume, issue, pages}` |
| `links` | may | List of `{url, seen, archived, gone}`. `seen` is the day it last worked, `gone` the day it was found dead. Newest first |
| `doi`, `date`, `length` | may | `length` in seconds, needed for a lecture |
| `printings` | tafsir, book | Not allowed on the other kinds |

**Printing** (the task's "Edition"; it sits inside its Work): `id`, `publisher`, `place`, `year` (as printed, or `null` for none), `editor`, `volumes`, `isbn` (list of `{value, covers}`), `note`.

**Reference**

| Field | Need | Meaning |
|---|---|---|
| `id` | must | Random, made once. Not built from the contents, so an edit does not break it |
| `verse` | must | Verse key; may carry words |
| `through` | may | Last verse of a range, same surah |
| `work` | must | Work id |
| `relation` | must | One of the four |
| `at` | must | The place; see below |
| `note`, `noteAr` | one must | One line, the contributor's own words |
| `added` | must | `{by, on}`, plus `import` and `row` for a bulk import |
| `checks` | must | List of `{by, on, saw}`; empty means unchecked |

**Place (`at`)**: any of `under` (a verse key), `heading`, `pages` (list of `{printing, volume, from, to}`), `time` (`{start, end}` in seconds, end not included), or `whole: true`. At least one.

**Import**: `id`, `compiledBy`, `runBy` (both contributor ids), `on`, `format`, `verseCount` (which count its verse numbers use), `rows`.

**Contributor**: `id`, `name` (the name they chose to show), and an optional `link`. No email.

### The six cases and the import, written out

People, ISBNs, DOIs and web addresses are made up. The al-Tabari printings and first pages are real; the last pages are only for show.

`contributors.json`

```json
[
  { "id": "c-maryam-t", "name": "Maryam T." },
  { "id": "c-yusuf-k", "name": "Yusuf K." },
  { "id": "c-dr-salma-r", "name": "Dr Salma R.", "link": "https://example.org/salma" }
]
```

`imports.json`

```json
[
  {
    "id": "imp-2027-01-salma",
    "compiledBy": "c-dr-salma-r",
    "runBy": "c-yusuf-k",
    "on": "2027-01-10",
    "format": "spreadsheet",
    "verseCount": "hafs-kfqc",
    "rows": 212
  }
]
```

`works.json`

```json
[
  {
    "id": "tabari-jami-al-bayan",
    "kind": "tafsir",
    "title": "جامع البيان عن تأويل آي القرآن",
    "titleOther": ["Jami al-bayan", "Tafsir al-Tabari", "تفسير الطبري"],
    "lang": "ar",
    "by": [{ "name": "محمد بن جرير الطبري", "role": "author" }],
    "printings": [
      {
        "id": "tabari-hajar-2001",
        "publisher": "دار هجر",
        "place": "القاهرة",
        "year": "1422/2001",
        "editor": "عبد الله بن عبد المحسن التركي",
        "volumes": 26,
        "isbn": []
      },
      {
        "id": "tabari-tarbiya-makkah",
        "publisher": "دار التربية والتراث",
        "place": "مكة المكرمة",
        "year": null,
        "volumes": 24,
        "isbn": [],
        "note": "Volumes 1-16 reproduce Mahmud Shakir's edition; 17-24 re-set the Halabi text."
      }
    ]
  },
  {
    "id": "example-lights",
    "kind": "tafsir",
    "title": "Lights on the Long Surahs",
    "lang": "en",
    "by": [{ "name": "Idris Example", "role": "author" }],
    "printings": [
      {
        "id": "example-lights-2015",
        "publisher": "Example Press",
        "place": "London",
        "year": "2015",
        "volumes": 1,
        "isbn": [{ "value": "9780000000002", "covers": "hardback" }]
      }
    ]
  },
  {
    "id": "example-handbook",
    "kind": "book",
    "title": "An Example Handbook of Qur'anic Themes",
    "lang": "en",
    "by": [{ "name": "Hana Example", "role": "editor" }],
    "printings": [
      { "id": "example-handbook-2019", "publisher": "Example University Press", "place": "Leiden", "year": "2019", "volumes": 1, "isbn": [] }
    ]
  },
  {
    "id": "example-throne-chapter",
    "kind": "chapter",
    "title": "The Throne in Early Exegesis",
    "lang": "en",
    "by": [{ "name": "Bilal Example", "role": "author" }],
    "in": { "work": "example-handbook", "chapter": "7" }
  },
  {
    "id": "example-ring-article",
    "kind": "article",
    "title": "Order and Symmetry in Surat al-Baqara",
    "lang": "en",
    "by": [{ "name": "Noor Example", "role": "author" }],
    "date": "2018",
    "doi": "10.5555/example.2018.0042",
    "in": { "journal": "Example Journal of Qur'anic Studies", "volume": "20", "issue": "1", "pages": "101-130" }
  },
  {
    "id": "example-kursi-post",
    "kind": "post",
    "title": "Memorising Ayat al-Kursi by its pairs",
    "lang": "en",
    "by": [{ "name": "Zayd Example", "role": "author" }],
    "date": "2021-04-02",
    "links": [
      { "url": "https://new.example.org/kursi-pairs", "seen": "2027-01-12", "archived": "https://web.archive.org/web/20270112000000/https://new.example.org/kursi-pairs" },
      { "url": "https://old.example.com/2021/04/kursi", "seen": "2026-12-28", "gone": "2027-01-12" }
    ]
  },
  {
    "id": "example-kursi-lecture",
    "kind": "lecture",
    "title": "The Greatest Verse",
    "lang": "en",
    "by": [{ "name": "Amina Example", "role": "speaker" }],
    "date": "2022-03-15",
    "length": 5400,
    "links": [{ "url": "https://video.example.org/greatest-verse", "seen": "2026-12-28" }]
  }
]
```

`references/002.json`

```json
[
  {
    "id": "r-7k2m9qxa",
    "verse": "quran/hafs-kfqc/2:255",
    "work": "tabari-jami-al-bayan",
    "relation": "explains",
    "at": {
      "under": "quran/hafs-kfqc/2:255",
      "pages": [
        { "printing": "tabari-hajar-2001", "volume": "4", "from": "526", "to": "530" },
        { "printing": "tabari-tarbiya-makkah", "volume": "5", "from": "386", "to": "389" }
      ]
    },
    "note": "Goes through the verse phrase by phrase and lists the early views on each.",
    "added": { "by": "c-maryam-t", "on": "2026-12-28" },
    "checks": [
      { "by": "c-yusuf-k", "on": "2026-12-30", "saw": ["tabari-hajar-2001"] }
    ]
  },
  {
    "id": "r-3fd8wz1p",
    "verse": "quran/hafs-kfqc/2:255#w6-7",
    "work": "example-lights",
    "relation": "explains",
    "at": {
      "under": "quran/hafs-kfqc/2:255",
      "pages": [{ "printing": "example-lights-2015", "from": "212", "to": "214" }]
    },
    "note": "Short and clear on the two names that open the verse.",
    "added": { "by": "c-maryam-t", "on": "2026-12-28" },
    "checks": []
  },
  {
    "id": "r-m5t0c4hn",
    "verse": "quran/hafs-kfqc/2:255",
    "work": "example-throne-chapter",
    "relation": "discusses",
    "at": {
      "heading": "The Footstool and the Throne",
      "pages": [{ "printing": "example-handbook-2019", "from": "148", "to": "151" }]
    },
    "note": "Compares what early scholars said the Kursi is.",
    "added": { "by": "c-yusuf-k", "on": "2026-12-29" },
    "checks": []
  },
  {
    "id": "r-9xq6b2ve",
    "verse": "quran/hafs-kfqc/2:253",
    "through": "quran/hafs-kfqc/2:257",
    "work": "example-ring-article",
    "relation": "cites",
    "at": { "pages": [{ "from": "118", "to": "119" }] },
    "note": "Uses this passage as an example of a ring pattern.",
    "added": { "by": "c-yusuf-k", "on": "2026-12-29" },
    "checks": []
  },
  {
    "id": "r-h1n7y5ks",
    "verse": "quran/hafs-kfqc/2:255",
    "work": "example-kursi-post",
    "relation": "discusses",
    "at": { "heading": "The nine sentences" },
    "note": "A way to hold the order of the verse in memory.",
    "added": { "by": "c-maryam-t", "on": "2026-12-28" },
    "checks": [{ "by": "c-yusuf-k", "on": "2027-01-12", "saw": ["https://new.example.org/kursi-pairs"] }]
  },
  {
    "id": "r-u4j8e6gd",
    "verse": "quran/hafs-kfqc/2:255",
    "work": "example-kursi-lecture",
    "relation": "explains",
    "at": { "time": { "start": 720, "end": 1080 } },
    "note": "Minutes 12 to 18 explain why the verse is called the greatest.",
    "added": { "by": "c-maryam-t", "on": "2026-12-28" },
    "checks": []
  },
  {
    "id": "r-p2s6a0lw",
    "verse": "quran/hafs-kfqc/2:256",
    "work": "tabari-jami-al-bayan",
    "relation": "story",
    "at": { "under": "quran/hafs-kfqc/2:256" },
    "note": "Reports on the occasion the verse came down.",
    "added": { "by": "c-dr-salma-r", "on": "2027-01-10", "import": "imp-2027-01-salma", "row": 14 },
    "checks": []
  }
]
```

The last record came from the spreadsheet. The scholar gave no page, so none is claimed. `added.by` is the scholar, not the person who ran the script.

### The four relation kinds

Ask in this order. Stop at the first yes.

1. `story`: does it tell when or why the verse came down, or the story behind it?
2. `explains`: is its purpose here to say what the verse means?
3. `cites`: does it only use the verse to support or show something else?
4. `discusses`: none of these clearly fits, or you are not sure.

- "This is a tafseer" is the work's `kind`. "A script found this" is `added.import`. Neither is a relation.
- One relation per record. Two passages in one work make two records.
- **Test before fixing the list:** have two people label the same 30 references apart. If they often split on one pair, join that pair. If `discusses` passes about a third, look for a missing kind. The numbers 30 and a third are my judgement.

### Validation rules

**Stop the build when:**

1. A verse key is wrong, or a verse does not exist (`AYAH_COUNTS`).
2. `through` is in another surah, or is not after `verse`; or `through` is used together with `#w` words.
3. A work, printing, contributor or import id does not exist, or an id is used twice.
4. A tafsir or book page has no printing. A chapter's page must name a printing of the book it is in. An article's page must have no printing.
5. Both pages are plain numbers and `to` is before `from`. Pages are text, because `xii` and `12a` exist.
6. A printing has several volumes and a page has no volume, or the volume is a number above the total.
7. A time does not satisfy `0 <= start < end <= length`, or is used on something that is not a recording.
8. An ISBN fails its check digit, or a DOI does not start with `10.`.
9. `note` and `noteAr` are both missing, or one has a line break or passes 200 characters. The limit keeps out copied text as well as long text.
10. A person checks their own reference.
11. An import has no `verseCount`, or one with no concordance table.
12. An unknown field or relation appears.

**Warn a person when:**

1. Two references share work, relation, overlapping verses and overlapping place.
2. Two works share a DOI or ISBN, or a similar title and author.
3. A page is outside the article's own range.
4. A link stopped working. The reference stays; the page says the link is gone.

**A check covers only what it says.** `saw` lists the printing ids or addresses the checker opened. If a page, verse, relation or place changes later, the old check no longer holds. The build should compare dates or hashes; which one is a detail for the build.

## 9. Left out for now

| Left out | Why |
|---|---|
| Vouching, trust scores, reports of bad work | They are about people, not references. Stable contributor ids, `added` and `checks` let a separate file add them later without changing old records |
| Expression and item levels from library practice | No case needs them |
| Journals as their own records | Plain facts on the article are enough |
| Converting pages between printings | No sound rule exists. A person adds the second page |
| Quoted text to find a passage | We never copy the book |
| Our own copies of posts or lectures | Rights. An archive address is enough |
| Google Books | Its terms bar storing the data |
| Verse counts other than Hafs | Needs a checked table with a clear licence |
| More relation kinds (agrees, disagrees, legal ruling) | Wait until contributors ask for the same one several times |
| Automatic merging of works | Too many false matches elsewhere |

## 10. Confidence

| Recommendation | Confidence | Would change my mind |
|---|---|---|
| Work, Printing, Reference | High | Nothing found |
| "Printing" as the name | High | Renaming the mus'haf "edition" first |
| `under` and `heading` beside pages | High for verse-order tafseers, medium for others | Contributors leaving it empty |
| Own ids, with ISBN and DOI as facts | High | Nothing found |
| Credit and checks on the record | High | Nothing found |
| Own files, one per surah | High | Files too large; not tested |
| Translation as its own Work | Medium | Readers wanting every language in one row |
| Four relation kinds | Medium | The 30-reference test |
| Crossref data stored in the repo | High, without abstracts | |
| Open Library data stored in the repo | Medium | A rights claim on a record |
| No Google Books | High | |
| 200-character line | Low; a starting guess | Real notes |

## 11. Not verified

- The al-Tabari pages come from Shamela's page labels, not from paper copies.
- Whether Quranpedia's record is wrong. It only matches what Shamela warns about.
- Shamela's terms for reusing its data, and any data offer from the Tafsir Center.
- Dorar.net has a tafseer API. Its terms page refused my request, so I stopped.
- The CiTO study. I could not open the paper.
- The Tafsir Center beyond its home page.
- The BibTeX field names, and four RIS tags, against their own specifications.
- Who published the Makkah al-Tabari. Shamela's card says "distributed by" (توزيع); the example calls that the publisher.
- The full ISBN manual and the full IFLA model.
- Google Books' real quota.
- The Warsh numbers rest on one unofficial copy.

**One question for the owner:** the code is under the GPL. The reference data needs its own licence that contributors agree to. Two common choices are CC0 (no conditions) and CC BY (credit required). Data taken from Corpus Coranicum is CC BY-SA, so it could not be released as CC0 [mine].
