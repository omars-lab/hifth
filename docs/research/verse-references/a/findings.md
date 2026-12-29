# Links from a verse to outside works: findings, researcher A

Read on 2026-12-28. This is one of two separate answers. A third person checks both.

## The answer in short

1. **Keep four kinds of record:** Work, Edition, Reference, Contributor. Works, editions and contributors live once, in shared lists. The per-surah files name them by id.
2. **The verse the book is commenting on is the lasting place.** Pages are extra, and each page range names its edition. In al-Tabari, 2:255 begins at volume 5, page 386 in one printing. In another printing it is in volume 4, before page 530.
3. **An ISBN is a note on an edition, never the key.** Most of the Arabic tafseer records we saw have none.
4. **Three relation kinds are enough:** `explains`, `story`, `cites`. "Discusses" overlaps with the others.
5. **Do not fill the repo from Google Books or the Quran Foundation API.** Their terms rule it out. Open Library and Crossref are usable, with care.
6. **One existing resource already links verses to book pages: Quranpedia.** It is good for looking things up. Its terms are not a standard open licence, so do not bulk import it.

### How each source was read

| Mark | Meaning |
|---|---|
| **[raw]** | I downloaded the page, file or API answer and read the words myself. Quotes come only from these. |
| **[sum]** | Opened through a tool that summarises. I give the sense, not a quote. |
| **[snip]** | Seen only in search results. Not opened. |

## What Hifth already has

- `keys.ts` names a verse `quran/hafs-kfqc/2:48` and words `quran/hafs-kfqc/2:48#w3-7`. The word number is the print's own and counts pause marks.
- `adjacency.ts` writes a range as a first key plus `through`.
- Its `Edge` needs `page` and `dir`, which describe a Qur'an target. **An outside work has neither, so `Edge` cannot be reused as it is.** Reuse the key, `through` and word-span rules. The reserved `tafsir-ref` type can still label the row on screen.
- `concordance.ts` never assumes two verse numberings match. Imports should follow the same rule.
- `tafsir.ts` is for showing a commentary's text. A reference is different: it points at a book and carries none of its text.
- `citations.ts` already warns that "2:45" can mean volume 2, page 45. An importer faces the same trap.

## 1. How other systems name things

| System | What it does | Copy? |
|---|---|---|
| [CTS URN](https://cite-architecture.github.io/ctsurn_spec/) **[raw]** | `urn:cts:NAMESPACE:TEXTGROUP.WORK.VERSION.EXEMPLAR:PASSAGE`. The passage follows "a logical citation scheme applying to all versions of a text". Word-level references are allowed only on a named version. | **Copy the idea:** work, then version, then a passage that is not a page. Word spans need a named edition. Skip the URN syntax. |
| [OSIS 2.1.1 manual](https://crosswire.org/osis/OSIS%202.1.1%20User%20Manual%2006March2006.pdf) **[raw]** | `osisRef="Esth.1.1-Esth.1.2"`. A work can be put before a colon. A text says which verse numbering it uses, and names are reserved for the main ones (KJV, MT, LXX and others). | **Copy:** always say which numbering. Hifth's key already does. |
| [TEI `biblScope`](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-biblScope.html) **[raw]** | `<biblScope unit="page" from="12" to="34"/>`. Volume is a separate unit. | **Copy:** separate volume, first page and last page. Not one string. |
| [W3C Web Annotation](https://www.w3.org/TR/annotation-model/) **[raw]** in part | A target is a source plus a selector. There should be one creator and one `created` time. "There SHOULD be exactly 1 motivation for each Annotation". Media times use `t=30,60`. | **Copy:** source plus place, one kind, who and when. **Skip text-quote selectors:** they would copy the book. Skip JSON-LD. |
| [CSL-JSON](https://raw.githubusercontent.com/citation-style-language/schema/master/schemas/input/csl-data.json) **[raw]** | Flat item: `title`, `author`, `editor`, `translator`, `edition`, `publisher`, `volume`, `page`, `ISBN`. Also has `locator` and `original-date`. No work/edition split. | Use as the **import and export format**, not the store. |
| [schema.org Book](https://schema.org/Book) **[raw]** | `isbn`, `bookEdition`. `exampleOfWork` joins an edition to its work. `workTranslation` treats a translation as its own work. | **Copy:** edition points to work; a translation is its own work. |
| [BIBO](https://raw.githubusercontent.com/structureddynamics/Bibliographic-Ontology-BIBO/master/bibo.owl) **[raw]**, searched only | Has `locator`, `pageStart`, `pageEnd`, `edition`. | Nothing TEI and CSL do not give. |
| [CiTO](https://raw.githubusercontent.com/SPAROntologies/cito/master/docs/current/cito.ttl) **[raw]** | 43 kinds sit directly under `cites` in the current file, including `discusses`, `derides` and `parodies`. | **Do not copy the list.** See question 6. |
| [FaBiO](https://sparontologies.github.io/fabio/current/fabio.html) **[raw]**, opening part only | A vocabulary of book types built on FRBR, the library model. | Too large for us. |
| [Wikidata WikiProject Books](https://www.wikidata.org/wiki/Wikidata:WikiProject_Books) **[raw]** | Separate property lists for work items and edition items. | Agrees with the split. |

### Sefaria

- **A link is two refs and a type.** `refs` and `type` are the only required fields. A ref is the text's own numbering, such as `Rashbam on Genesis 1:1:1`, not a page. ([link.py](https://raw.githubusercontent.com/Sefaria/Sefaria-Project/master/sefaria/model/link.py) **[raw]**, [live links for Genesis 1:1](https://www.sefaria.org/api/links/Genesis.1.1?with_text=0) **[raw]**)
- **Machine-made links are marked** with `auto` and `generated_by`. Copy this.
- **The type is free text.** The [contributor guide](https://developers.sefaria.org/docs/guide-to-contributing) **[raw]** lists six: commentary, quotation, reference, summary, explication, related passage. The data holds others.
- **Who added a link is not on the link.** It goes to a separate history with user, date and action ([history.py](https://raw.githubusercontent.com/Sefaria/Sefaria-Project/master/sefaria/model/history.py), [tracker.py](https://raw.githubusercontent.com/Sefaria/Sefaria-Project/master/sefaria/tracker.py) **[raw]**). The public link files have seven columns and no person column ([links0.csv](https://storage.googleapis.com/sefaria-export/links/links0.csv) **[raw]**). Hifth credits its contributors, so **put the person on the record.**
- **It refuses duplicates.** Before saving, it looks for the same pair and for a more exact link that covers it. Copy the first check. Make the second a warning.

## 2. Work, edition, and a place that lasts

### The case that decides it: al-Tabari on 2:255

| Printing | Where | Source |
|---|---|---|
| Dar al-Tarbiya wa'l-Turath, 24 volumes | 2:255 begins **vol. 5, p. 386**. The words "la ta'khudhuhu sinatun" are taken up at p. 389. | [Shamela](https://shamela.ws/book/43/2693) **[raw]**; [Quranpedia](https://api.quranpedia.net/v2/books/4/passages?volume=5&from_page=386) **[raw]** gives the same pages |
| Hajar, edited by al-Turki, 26 volumes | The same words are taken up at **vol. 4, p. 530**. I did not pin the first page. | [Shamela](https://shamela.ws/book/7798/2940) **[raw]** |

The pages do not carry over. The verse does.

**Two sources disagree on which edition the first one is.** Quranpedia's [record](https://api.quranpedia.net/v2/books/4) **[raw]** says al-Risala, edited by Ahmad Shakir, 1420/2000. Shamela's [card](https://shamela.ws/book/43) **[raw]** says that naming came from a well-known electronic copy and is wrong. It says volumes 1–16 reproduce Mahmud Shakir's edition and 17–24 reset the Halabi one. I do not rule on who is right. The lesson: **record how we know an edition's details**, and prefer the title page.

### What ISBNs do

From the [ISBN Users' Manual, 7th edition](https://www.nb.no/content/uploads/2018/04/ISBN-International-Users-Manual-7th-edition_absolutely_final.pdf) **[raw]**:

- Hardback and paperback get different ISBNs. So do changed text, a new publisher name or a new language.
- An unchanged reprint by the same publisher keeps its ISBN.
- A facsimile by another publisher gets a new one, **even though its pages match**.
- A set has one ISBN. Volumes sold separately each have their own.

So one edition can have many ISBNs, and two ISBNs can share the same pages.

**Many have none.** Of 15 Open Library works returned for "tafsir ibn kathir", 6 listed no ISBN ([query](https://openlibrary.org/search.json?q=tafsir+ibn+kathir&fields=key,title,author_name,edition_count,isbn&limit=15) **[raw]**). Of 20 returned for al-Tabari, 18 listed none ([query](https://openlibrary.org/search.json?q=author:tabari+title:bayan&fields=key,title,author_name,edition_count,isbn&limit=20) **[raw]**). These are small samples of one catalogue, not a rate for all tafseers.

### The model

- **Work:** the book as its author made it. A translation or an abridgement is its own work, joined by `basedOn`.
- **Edition:** one printing whose page numbers can be trusted, or one web page, or one recording.
- **`samePagesAs`** joins a photographic reprint to the edition it copies. Set it only after someone compared pages.
- **Place, in order of how long it lasts:**
  1. `under`: the verse heading the passage sits under in the book. It can differ from the linked verse. A book may explain 2:48 under 2:47.
  2. `section`: the chapter or heading, for books not in verse order.
  3. `places`: volume and pages, or seconds, each tied to one edition. One link can hold several.
- **Honest limit:** a book not in verse order, with no headings, has only its pages. That link does not survive a new edition.

## 3. What Qur'an resources publish today

| Resource | Verse to book page? | Terms |
|---|---|---|
| **Quranpedia** | **Yes.** [Passages](https://api.quranpedia.net/v2/books/4/passages?volume=5&from_page=386) carry `volume`, `page`, `ayahs`. The [per-verse call](https://api.quranpedia.net/v2/ayahs/2:255/books/4) returned `null` for volume and page on this book, so use passages. **[raw]** | [API policy](https://quranpedia.net/api-docs) **[raw]**: "free and open to everyone, for every use except use against Islam". Credit is required when the data is published as a dataset. It says "Do not bulk-scrape and republish". 300 requests a minute. The [dump licence](https://quranpedia.net/dumps/LICENSE.md) **[sum]** leaves modern works with their owners. |
| **Shamela** | **Page to volume and page number, yes.** Each page has schema.org data and citation tags. I found no public list from verse to page. | [llms.txt](https://shamela.ws/llms.txt) **[raw]** invites citing and linking pages. I found no licence for bulk reuse. The number in the address (2693) is **not** the printed page (386). |
| **Quran.com / Quran Foundation** | **No.** The [tafsir call](https://api.quran.com/api/v4/tafsirs/169/by_ayah/2:255) **[raw]** gives text by verse, with no volume or page. | [Terms](https://api-docs.quran.foundation/legal/developer-terms/) **[raw]**: "Including Quran Foundation Content or raw API data in a public source-code repository, package, or other downloadable data file is redistribution", which they do not allow. Ordinary caching stops at one week. |
| **QuranEnc** | No. Translations by verse. | [Terms](https://quranenc.com/en/home/api) **[raw]**: may be republished unchanged, with source and version. |
| **Quranic Arabic Corpus** | Not found. It is word grammar. | [GPL page](https://corpus.quran.com/license.jsp) **[raw]**. The repo already covers this source. |
| **Corpus Coranicum** | **Not verified.** It has a verse commentary, but its pages need JavaScript and gave me no text. | Not verified. Search results did not settle it. |
| **altafsir** | Home page opened **[raw]**. It lists tafseers. I did not test for page numbers. | No terms found on the home page. Treat as unknown. |
| **Tafsir Center** (tafsir.net) | Home page opened **[raw]**. No such data found there. | Its footer says all rights reserved. |

**What this means:** link out to a Shamela or Quranpedia page as one way to read the place. Do not copy their lists. Quranpedia's limit on use may also clash with an open licence. That is a question for its team, not something I can settle.

## 4. Import

### Fields

| Ours | CSL-JSON | BibTeX | RIS | Spreadsheet |
|---|---|---|---|---|
| work title | `title` | `title` | `TI`, `T1` | title |
| author | `author` | `author` | `AU` | author |
| editor (muhaqqiq) | `editor` | `editor` | `ED` or `A3` | editor |
| translator | `translator` | `translator` | `A4` | translator |
| publisher, city | `publisher`, `publisher-place` | `publisher`, `address` | `PB`, `CY` | publisher, city |
| year | `issued` | `year` | `PY`, `DA` | year, with AH or CE |
| edition statement | `edition` | `edition` | `ET` | edition |
| volume count | `number-of-volumes` | no field in the part of the map I read | `NV` | volumes |
| ISBN, DOI, address | `ISBN`, `DOI`, `URL` | `isbn`, `doi`, `url` | `SN`, `DO`, `UR` | same |
| **verse, kind, note, adder** | **none** | **none** | **none** | **must be columns** |

Sources **[raw]**: [Zotero's CSL map](https://raw.githubusercontent.com/zotero/zotero-schema/master/schema.json), [BibTeX translator](https://raw.githubusercontent.com/zotero/translators/master/BibTeX.js), [RIS translator](https://raw.githubusercontent.com/zotero/translators/master/RIS.js).

**Traps:**

- **These formats bring books, not links.** An import can fill works and editions. A person must still give the verse.
- **"Pages" is not our place.** In RIS, `SP` on a book means its number of pages. On an article it means the page range. Zotero's book type has no `pages` field.
- **CSL `locator`** is the cited place, but Zotero's item map has no entry for it. Do not expect it in a library export.
- **Dates:** a bare "1420" is a Hijri year. Ask for the calendar.
- **Drop** `abstract`, `note`, `annote` and `keyword` on import. They may hold copied text or private notes.
- **Imported rows are drafts.** They need a check like any other.

### Verse numbering

Hifth uses the Kufan count of 6,236. Others differ.

- [Öge and Üren, 2021](https://dergipark.org.tr/en/download/article-file/1776159) **[raw]** give Kufan 6236, Makkan 6219, Basran 6205 and Damascene 6220. The first Medinan count is 6217. The last is 6214, or 6210 in another report. The English abstract prints 6127 for Medinan; the Turkish abstract and the body say 6217, so 6127 looks like a misprint.
- **2:255 is 253 in the first Medinan count, 254 in the Damascene, and 253–254 in the last Medinan** ([Quranpedia](https://api.quranpedia.net/v2/ayahs/2:255/numbering) **[raw]**). Öge and Üren also list an extra verse end inside 2:255 for the Makkan, last Medinan and Basran counts. The gap changes within a surah, so no fixed shift works.
- **Al-Fatiha:** the Kufan and Makkan counts do not break 1:7 in two. The other four do ([same source](https://api.quranpedia.net/v2/ayahs/1:7/numbering) **[raw]**). Whether a surah's opening basmala counts as a verse is also disputed (Öge and Üren, section 2.2 **[raw]**).
- **Older Western books** often use Flügel's 1834 numbering, which ends some verses in other places ([Wikipedia](https://en.wikipedia.org/wiki/Fl%C3%BCgel_edition) **[raw]**).

**Rule:** each import states its numbering once. If it is not Kufan, hold it until a person confirms each verse or a checked table exists. A number inside the range can still be the wrong verse, so also show the verse to the contributor.

## 5. Looking up a book by ISBN or DOI

| Service | May we store results in a public repo? | Limits |
|---|---|---|
| **Open Library** | **Likely yes for plain facts.** [Licensing](https://openlibrary.org/developers/licensing) **[raw]**: the Internet Archive "does not assert any new copyright or other proprietary rights" over the database, but "There may be existing rights issues on some contributions". That is not a CC0 grant. Take title, author, publisher, year and ISBN. Leave descriptions, contents and covers. | [API page](https://openlibrary.org/developers/api) **[raw]**: 1 request a second, or 3 with an app name and contact. No bulk use; [monthly dumps](https://openlibrary.org/developers/dumps) exist. |
| **Google Books** | **No.** The [Google APIs terms](https://developers.google.com/terms) **[raw]** say you may not "Scrape, build databases, or otherwise create permanent copies of such content" unless the content owner or the law allows it. | My one call without a key was refused: daily quota used up (429). |
| **Crossref (DOI)** | **Yes, without abstracts.** [Its page](https://www.crossref.org/documentation/retrieve-metadata/) **[raw]** calls most metadata "'facts' which are not copyrightable" and in the public domain. Good for articles. | [Limits](https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/) **[raw]**: 5 DOI lookups a second, or 10 with a contact address. |
| **Wikidata** | **Yes.** Data is [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) **[raw]**. Good for work ids. I did not measure its cover of tafseers. | Not checked. |
| **WorldCat** | **Do not.** The [policy page](https://www.oclc.org/en/worldcat/cooperative-quality/policy.html) **[raw]**, opening part only, sets rights for OCLC members. We are not one. | Not checked. |

- Run a lookup once, when a person adds an edition. A person confirms the result. Never look up during a build, which must stay offline.
- **For the owner:** Open Library and Crossref give higher limits for a contact address. We do not need them at this size. If wanted, use a project address, not a person's.

This is a reading of published terms, not legal advice.

## 6. What broke for others

| Problem | Evidence | Our answer |
|---|---|---|
| **Dead links** | 38% of pages from 2013 were gone a decade later. 54% of Wikipedia pages have a dead reference link. ([Pew, 2024](https://www.pewresearch.org/data-labs/2024/05/17/when-online-content-disappears/) **[raw]**) | Store title, author and date beside every address. Store an archive copy and the date seen. |
| **Wrong edition** | The al-Tabari case above. | `describedFrom`, and a check that names the edition seen. |
| **Duplicate works** | Al-Tabari's tafseer sits under several Open Library work ids, spelled several ways. Quranpedia [lists it](https://api.quranpedia.net/v2/books?q=%D8%A7%D9%84%D8%B7%D8%A8%D8%B1%D9%8A) more than once too. **[raw]** | One shared list, other titles kept, a warning on near matches, `mergedInto`. |
| **Bad automatic matching** | Zotero compares title, DOI and ISBN, then year ([docs](https://www.zotero.org/support/duplicate_detection) **[raw]**). Users report false matches **[snip]**. | Warn. A person merges. |
| **Empty or untidy types** | In one of Sefaria's 13 link files, 109,649 of 299,860 links (37%) have no type. A further 125 say "none", and "related" and "related passage" both appear. ([links0.csv](https://storage.googleapis.com/sefaria-export/links/links0.csv) **[raw]**) | A required, closed list. |
| **Too many types** | In a CiTO study, 20 people labelled 105 citations. Agreement was very low with 41 types (kappa 0.13) **and with 10 (0.15)**. ([authors' slides](https://www.slideshare.net/slideshow/evaluating-citation-functions-in-cito-cognitive-issues/35297610) **[sum]**; the paper itself did not open) | Few kinds, and **a test for choosing**. A short list alone did not fix it. |

## Recommended shape

**The examples are made up.** The book, publisher, people, pages and ISBN are not real. Addresses use `example.org`.

### Work

```json
{
  "id": "example-lamp",
  "kind": "tafseer",
  "title": { "en": "The Example Lamp", "ar": "المصباح المثال" },
  "otherTitles": ["Al-Misbah al-Mithal"],
  "authors": [{ "name": { "en": "Example Author" }, "diedAH": 700 }],
  "lang": "ar",
  "order": "verse",
  "ids": { "wikidata": "Q0" }
}
```

- `kind`: `tafseer`, `book`, `article`, `post`, `lecture`.
- `order`: `verse` or `other`. It decides whether `under` is required.
- Optional: `basedOn: { "work": "...", "how": "translation" | "abridgement" }`, and `mergedInto`.

### Edition

```json
{
  "id": "example-lamp.mithal-1420",
  "work": "example-lamp",
  "kind": "print",
  "publisher": "Example House",
  "city": "Exampleville",
  "year": { "ah": 1420, "ce": 2000 },
  "statement": "1st",
  "editors": ["Example Editor"],
  "volumes": 10,
  "isbn": ["9780000000002"],
  "describedFrom": "title-page",
  "links": [
    { "url": "https://example.org/lamp", "seen": "2026-12-28", "archived": "https://example.org/archive/lamp" }
  ]
}
```

- `kind`: `print`, `web`, `recording`. A recording's times belong to one upload, so each upload is an edition.
- `describedFrom`: `title-page`, `catalogue`, `website`.
- Optional: `samePagesAs`. Leave `isbn` out when there is none.

### Reference

```json
{
  "id": "r-7k2m9x4q",
  "rev": 1,
  "verse": "quran/hafs-kfqc/2:48",
  "through": "quran/hafs-kfqc/2:49",
  "work": "example-lamp",
  "kind": "explains",
  "under": { "verse": "quran/hafs-kfqc/2:47", "through": "quran/hafs-kfqc/2:49" },
  "places": [
    { "edition": "example-lamp.mithal-1420", "volume": "1", "pages": ["212", "215"] }
  ],
  "note": { "en": "Sets out who can speak for whom on that day, and answers two objections." },
  "added": { "by": "example-reader", "on": "2026-12-28", "how": "hand" },
  "checks": [
    { "by": "example-checker", "on": "2026-12-29", "rev": 1, "verdict": "confirmed", "edition": "example-lamp.mithal-1420" }
  ]
}
```

- **Some words only:** `"verse": "quran/hafs-kfqc/2:48#w3-7"`, with no `through`.
- **A recording:** `"places": [{ "edition": "...", "seconds": [754, 910] }]`.
- **A web page or a topical book:** add `"section": "Chapter 3"`.
- `added.how`: `hand` or `import`. An import also names its batch.
- `verdict`: `confirmed` or `disputed`. A dispute needs a `reason`.
- `rev` goes up when the verse, kind, work or place changes. A check counts only for the `rev` it names.
- "Checked" is worked out from `checks`. It is not saved a second time.

### Contributor

```json
{
  "id": "example-reader",
  "name": "Example Reader",
  "link": "https://example.org/reader",
  "since": "2026-12-28",
  "status": "active"
}
```

- `name` is what the person chose to show. A pen name is fine. **No email, phone or place.**
- `status`: `active`, `left`, `paused`. Ids are never reused, so old links keep their credit.
- Tell people first: git history is public and keeps old names.

### Files

- Source: one file per work holding its editions, one contributors file, and one references file per surah.
- A passage that crosses surahs lives in the file of its first verse. The build adds it to the others.
- The build may copy titles into the app's shards. Mark those files as generated.

### The three kinds

Ask in this order and take the first yes:

1. Does this passage mainly tell an event: why the verse came down, or the story it speaks of? **`story`**
2. Is the verse, or its words, the subject here? **`explains`**
3. Is the verse brought in to support or illustrate another subject? **`cites`**

If none fits, the link is probably not worth adding. If two fit well, add two links only when they are at different places.

**Why no "discusses":** it would hold everything people were unsure of, as Sefaria's empty type does. If you want four kinds, add it back as "the verse is one of several subjects". Before launch, have two people label the same 30 links. If they often differ, fix the questions first.

## Rules for the check script

**Stop the change:**

1. Every id is unique, and every work, edition and person named exists.
2. Every verse key parses, and the verse exists in that surah. `through` comes after `verse`.
3. Words appear only on one verse, within its real word count. Neither end is a pause mark.
4. `kind`, `verdict` and `how` come from the closed lists. Unknown fields fail.
5. The edition belongs to the reference's work. An abridgement's pages cannot pass as the full book's.
6. Pages need an edition. A volume is needed when the edition has more than one. Volume is not above the count.
7. When `order` is `verse`, `under` is required.
8. When `order` is `other`, a `section` or a place is required.
9. Seconds appear only on a recording, with the end after the start. Pages appear only on print.
10. The ISBN check digit is right.
11. Nobody checks their own link.
12. The note is one line, at most 200 characters, and passes the repo's Qur'an-text check.
13. The same verse, work, kind and first place appears once.
14. Addresses are `https`. Contributor records hold no email.

**Warn only:**

- A title close to an existing one, or an ISBN already on another edition.
- `under` does not cover `verse`.
- A web address with no archive copy.
- A more exact link to the same place already exists.
- Dead addresses. Run this on a timer, not in the build.

**A script cannot tell** whether a note was copied from the book, or whether the page is right. The checker must look at the place and answer both.

## Leave out for now

| Left out | Why |
|---|---|
| Trust scores, vouching, chains | A separate question. `added` and `checks` keep the facts it will need. |
| Quoted text or a "find this phrase" field | It would copy the book. |
| JSON-LD, RDF, URNs | Nobody has asked for it. These records can be turned into them later. |
| Full library levels (expression, item) | Two levels solve the page problem. |
| Page conversion between editions | No sound general rule. Add a second place instead. |
| Links from book to book | A different feature. |
| Other verse numberings in the store | Convert on import. The store stays on one key. |
| Bulk import from Quranpedia or Shamela | Terms are not clear enough. Ask first. |
| Topics and tags | They grow without end. The note does the job. |
| Ratings of the book or author | A judgement, not a place. |

## How sure I am

| Recommendation | Confidence | Why |
|---|---|---|
| Split work and edition | High | CTS, schema.org, Wikidata and the al-Tabari pages agree. |
| Verse heading as the lasting place | High for verse-order tafseers, low for others | Tested on one book in two printings. |
| ISBN optional | High | ISBN manual, and live records without one. |
| Person and checks on the record | High | It is the stated need. Sefaria's public files lose it. |
| Closed list of kinds | High | Sefaria's data. |
| Exactly these three kinds | Medium | My design. Not tested on people. |
| No Google Books or Quran Foundation data in the repo | High | Their terms, read directly. |
| Open Library facts in the repo | Medium | Permissive, but not a licence. |
| `rev` on checks | Medium | Simple and useful, but one more thing to keep right. |
| `describedFrom` | Medium | Rests on one clear case. |

## Open questions for the owner

1. **What licence do contributors give their notes and links under?** `LICENSES.md` already puts the project's own data under GPL-3.0-or-later. Do contributed links follow it, or get a data licence such as CC BY 4.0? Settle this before the first outside contribution, because asking everyone again later is hard.
2. **Should someone ask Quranpedia about reuse?** A clear yes would save a lot of typing. The message would be a draft for you to send.

## What I could not verify

- Corpus Coranicum's links and terms, and altafsir's terms.
- The CiTO paper itself (the publisher's site returned 503). The figures come from the authors' slides, through a summary.
- Sefaria's public history: the two addresses I tried failed (500 and 404). "Who added a link" rests on reading its code.
- The first page of 2:255 in the Hajar printing.
- Any printed book. All page numbers come from Shamela and Quranpedia.
- Whether Shamela or Quranpedia names the edition correctly.
- Whether Quranpedia's page data covers most of its books. I tested one.
- How many tafseers have no ISBN overall.
