# Links from a verse to outside works: checked, and one format

Checked on 2026-12-28. This page compares [answer A](a/findings.md) and [answer B](b/findings.md) with their sources, settles where they differ, and gives one record format.

## The answer in short

1. **Both answers are mostly right, and they agree on the main shape.** A work, its printings, a reference, a contributor. The verse heading is the lasting place. Pages always name their printing.
2. **One fact was wrong, and it matters.** Ayat al-Kursi in the Warsh file is **two** verses, 2:253 and 2:254. B said 2:254 only.
3. **Keep `discusses`,** with one meaning: "about this verse, and not sorted further". A person may choose it. A script may use it. A checker must then say that none of the other three fits.
4. **The name in code is `Printing`.** `edition` stays the mus'haf.
5. **References get their own files, one per surah.** They do not go in the adjacency files.
6. **A check stores a short fingerprint of what the checker saw.** If the reference changes later, the check stops counting without anyone having to remember.

Marks: **opened** means I fetched the page, file or API answer and read the words. **Snippet** means I saw only a search result. Every quotation comes from an opened page.

## Part 1. The claims, checked

### Places and numbering

| Claim | Result | What the source shows |
|---|---|---|
| Al-Tabari, Dar al-Tarbiya printing: 2:255 starts at vol. 5, p. 386 (A and B) | **Confirmed** | The verse's heading opens that page. The page before still treats 2:254. [Shamela p. 386](https://shamela.ws/book/43/2693), [p. 385](https://shamela.ws/book/43/2692), opened. [Quranpedia](https://api.quranpedia.net/v2/books/4/passages?volume=5&from_page=386) gives the same page, opened. |
| Al-Tabari, Hajar printing: 2:255 starts at vol. 4, p. 526 (B). A found only p. 530 | **Confirmed, with a detail** | The heading is the **last line of the text on p. 526**. The explanation starts after it. The page's own title still names 2:254. Page 530 opens a later phrase of the same verse, so A is right about that. [p. 526](https://shamela.ws/book/7798/2936), [p. 530](https://shamela.ws/book/7798/2940), opened. |
| The number in a Shamela address is not the page (A and B) | **Confirmed** | Address 2693 is page 386. Address 2936 is page 526. Same pages, opened. |
| Sources disagree on which printing the first one is (A and B) | **Confirmed** | [Shamela's card](https://shamela.ws/book/43) says the al-Risala and Ahmad Shakir naming came from an electronic copy and is wrong. [Quranpedia's record](https://api.quranpedia.net/v2/books/4) gives exactly those names, with 1420/2000. Both opened. Nobody has looked at the paper. |
| Ayat al-Kursi is 2:254 in Warsh (B) | **Corrected** | It is **2:253 and 2:254**. Verse 253 ends after the two names, and 254 holds the rest. [Warsh data file](https://github.com/thetruetruth/quran-data-kfgqpc/blob/main/warsh/data/warshData_v10.json), opened. It is an unofficial copy of one print. |
| It is 253–254 in the last Medinan count (A) | **Confirmed** | 253 in the first Medinan, 254 in the Damascene, 253–254 in the last Medinan and Makkan, 255–256 in the Basran. [Quranpedia](https://api.quranpedia.net/v2/ayahs/2:255/numbering), opened. |
| Hafs has 6,236 verses and Warsh 6,214; 50 surahs differ (B) | **Confirmed** | Recounted from the same two files. Al-Fatiha has 7 in both, but Warsh 1:1 is Hafs 1:2, and Warsh 1:6 and 1:7 together are Hafs 1:7. |
| Every Warsh mus'haf uses that count | **Not confirmed** | A [forum post](https://mtafsir.net/goto/post?id=134703) says some are printed with the Kufan count. Snippet. So an import must name its **count**, not only its reading. |

### Books and links in other systems

| Claim | Result | What the source shows |
|---|---|---|
| Many Open Library results have no ISBN | **Confirmed for these searches only** | 6 of 15 for [Ibn Kathir](https://openlibrary.org/search.json?q=tafsir+ibn+kathir&fields=key,title,author_name,edition_count,isbn&limit=15). 18 of 20 for [al-Tabari](https://openlibrary.org/search.json?q=author:tabari+title:bayan&fields=key,title,author_name,edition_count,isbn&limit=20). 7 of 12 for [a looser search](https://openlibrary.org/search.json?q=tafsir+tabari&fields=key,title,author_name,edition_count,isbn&limit=12). All opened. These are small samples of one catalogue. |
| One printing can hold several ISBNs (A and B) | **Confirmed** | A set has one, and volumes sold separately have their own. A new format or publisher needs a new one. An unchanged reprint keeps it. [ISBN Agency](https://www.isbn-international.org/node/88), opened. |
| 59% of Sefaria's links on Genesis 1:1 have an empty type (B) | **Confirmed** | 1,114 of 1,883. [Live answer](https://www.sefaria.org/api/links/Genesis.1.1?with_text=0), opened and recounted. It is one very busy verse. |
| 37% of one Sefaria link file has no type (A) | **Not confirmed** | I read only the first 3 MB of [a 35 MB file](https://storage.googleapis.com/sefaria-export/links/links0.csv), and that part is nearly all one type. I did not fetch the rest. The decision does not need it. |
| Sefaria does not show who added a link (A and B) | **Confirmed** | The link record has no field for a person ([link.py](https://raw.githubusercontent.com/Sefaria/Sefaria-Project/master/sefaria/model/link.py)). The person goes in a separate history record ([history.py](https://raw.githubusercontent.com/Sefaria/Sefaria-Project/master/sefaria/model/history.py), [tracker.py](https://raw.githubusercontent.com/Sefaria/Sefaria-Project/master/sefaria/tracker.py)). The live answer and the public file show no person. All opened. |
| CiTO: people agreed little with 41 types, and little with 10 (A) | **Confirmed from the authors' slides** | 20 people, 105 citations. Agreement was 0.13 with 41 types and 0.15 with 10. The 10 had been **picked because people agreed on them better** in an earlier trial. [Slides](https://www.slideshare.net/slideshow/evaluating-citation-functions-in-cito-cognitive-issues/35297610), opened. [Later slides](https://zenodo.org/records/12800675/files/GraspOS%20-%202024-07-23%20-%20Citations%20and%20their%20meaning.pdf) by others say the same, opened. The paper did not open (503). |
| The snippets disagree on which study this was (B) | **Settled** | It is one study with two groups of ten people. Same slides, opened. |

**What the CiTO result means for us:** a short list does not make people agree. It says nothing about a list with a plain fallback, because neither group had one of that kind.

### Terms for keeping data in a public repo

This is a reading of published terms, not legal advice. All were opened on 2026-12-28.

| Source | May we keep it? | The clause | Date on the page |
|---|---|---|---|
| [Crossref](https://www.crossref.org/documentation/retrieve-metadata/) | **Yes, but not abstracts.** Confirmed | "Almost all of the metadata we hold is reusable without restriction, with the exception of abstracts" | 16 October 2025 |
| [Open Library](https://openlibrary.org/developers/licensing) | **Plain facts, probably.** Confirmed | "does not assert any new copyright or other proprietary rights". It adds: "There may be existing rights issues on some contributions" | 27 June 2021 on the [API page](https://openlibrary.org/developers/api); I found no clear date on the licence page |
| [Google Books](https://developers.google.com/terms) | **No.** Confirmed | You may not "Scrape, build databases, or otherwise create permanent copies of such content", unless the owner or the law allows it (section 5e) | 9 November 2021. The [Books terms](https://developers.google.com/books/terms) of 25 April 2012 add to these and do not loosen this. |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) | **Yes.** Confirmed | "All structured data" is "released into the public domain under Creative Commons Zero" | 24 September 2026 |
| [Quran Foundation](https://api-docs.quran.foundation/legal/developer-terms/) | **No.** Confirmed | "Including Quran Foundation Content or raw API data in a public source-code repository, package, or other downloadable data file is redistribution" | 28 December 2026 |

- Quran Foundation's normal limit on keeping content is one week. There are exceptions for its sync service, fonts, page images and offline audio. None allows a data file in a public repo.
- Open Library asks callers not to use it as "a data backend for third-party services". Look up one book when a person adds it. Never look up in a build.

### Quranpedia

| Claim | Result | What the source shows |
|---|---|---|
| It links verses to volume and page (A and B) | **Confirmed, in part** | It has 114 tafseers for 2:255 ([list](https://api.quranpedia.net/v2/ayahs/2:255/books), opened). I asked for 25 of them that B had not reached, and **7 gave a volume and page**. B found 6 in 40. |
| Those counts show how much it holds | **Corrected: they are a lowest figure** | The per-verse call gives no page for al-Tabari, but the [page call](https://api.quranpedia.net/v2/books/4/passages?volume=5&from_page=386) gives vol. 5, p. 386. Opened. The per-verse call misses pages the service has. |
| Reuse is free with conditions | **Confirmed** | The API is open "for every use except use against Islam" ([policy](https://quranpedia.net/api-docs), no date seen). Publishing the data as a dataset, "in full or in part", needs credit, a link and the version. "Translations and contemporary works" stay with their owners ([licence](https://quranpedia.net/dumps/LICENSE.md), version 2026-12-28). Opened. |
| It is fine to bulk import (nobody claimed this) | **No** | "Do not bulk-scrape and republish." There are official files instead. The limit on use may not fit an open licence. Ask first. |

## The differences, settled

### The three that were asked

**1. Keep `discusses`? Yes. B is right, with a tighter rule.**

- The two gave it different meanings. A: "one of several subjects". B: "none fits, or you are not sure". A's meaning describes the passage's length, not what it does with the verse. Drop it.
- A argues that Sefaria's empty type shows the danger. It does not. That field may be blank and takes any text. Ours is required and closed.
- Without a fallback, a scholar's list of 300 rows gets 300 guesses. A wrong `explains` looks the same as a right one, so nobody can find it later. A `discusses` can be found and improved.

The rule:

1. It means: **this passage is about the verse, and nobody has sorted it further.**
2. An importer uses it when the list gives no relation. A script never guesses one of the other three.
3. A checker who confirms a `discusses` reference must set `noneFits: true`. That separates "nobody looked" from "someone looked and none fits".
4. The app lists `discusses` last.
5. The build reports its share, in total and for each import. It warns when more than a third of the **checked** references are still `discusses`, once 30 are checked. Both numbers are guesses. A warning means the questions need work, or a kind is missing.

**2. `Edition` or `Printing`? `Printing`. B is right.** `EditionId`, `EDITIONS` and `TafsirSource.edition` all mean the mus'haf. The last one sits in the commentary code, where the two would meet. No type is called `Printing` today. A's one record for books, web pages and recordings also stretches the word. So a printing is paper only, a recording has its own record, and a web page is a link on its work. In library use "printing" can mean a plain reprint, so the code comment must give our meaning: **one set of page numbers.**

**3. Own files or adjacency files? Own files.** Both chose this. The reasons hold:

- An `Edge` needs a target `page` and `dir`. A book has neither.
- `tafsir-ref` is taken. `apps/web/src/tafsir/commentary.ts` makes these edges at run time for the **verses** a commentary cites. A's idea of using it to label a book row would mix the two. B is right. Leave that type alone.
- The adjacency files carry the terms of three outside sources, and `gate:notices` checks them. Contributors' records have other terms.
- Every `ext` list in the 114 adjacency files is empty today, so nothing moves.

### The smaller ones

| Difference | A | B | Settled |
|---|---|---|---|
| Tying a check to a version | A counter, `rev`, raised by hand | "Dates or hashes", left open | **A fingerprint.** People forget counters. A date does not say what changed. |
| Does a new page spot end old checks? | Yes, any place change | Not said | **No.** A check covers the one printing it names. |
| Web pages and recordings | Each is an edition | Links on the work, one length | **Both, in part.** A recording has its own record, as A says, because times belong to one upload. A post is a link on the work, as B says. |
| Where printings sit | Own shared list | Inside the work | **Inside.** The build can then see that the printing belongs to the work. |
| Works in source | One file each | One big file | **One file each.** Two people adding books do not collide. |
| Reprint with the same pages by another publisher | `samePagesAs` between two records | One printing | **One printing,** with a `reissues` list. Shamela's [Hajar card](https://shamela.ws/book/7798) shows this is common (opened). Join them only after someone compares pages. |
| How we know a printing's details | `describedFrom` | A note | **A is right.** The al-Tabari case is exactly this fault. |
| The verse a passage sits under | A range | One verse | **A range.** A tafseer often treats several verses together. |
| When `under` is needed | Work is in verse order | Not required | **A,** with one gap closed: an introduction has no verse heading, so a section name also counts. |
| ISBN | List of numbers | Number and what it covers | **B.** A set number and a volume number differ. |
| Year | `ah` and `ce` | Text as printed | **A.** "1420" alone is a trap. `null` means the book gives no date. |
| Author | List of authors, names in two scripts | Names with roles | **B.** One list holds author, editor, translator and speaker. |
| Chapter in a book | Not a kind | A kind, with its parent book | **B.** Otherwise the editor gets the credit. |
| Article pages | Need an edition | Have none | **A.** One rule for all pages. Reprinted articles then work too. |
| Range across two surahs | Allowed | Refused | **B.** Files are per surah, and the passage code already expects one surah. Add two references. |
| Disagreeing with a reference | `disputed`, with a reason | Not covered | **A.** |
| Bulk imports | A batch name | A record: who compiled it, who ran it | **B.** Credit goes to the scholar, not to whoever ran the script. |
| Contributor ids | Made from the name | Made from the name | **Neither.** The id is lasting and public, so a name in it could never be removed. Use random ids. |
| Contributor status | `active`, `left`, `paused` | None | **A, simplified:** `active`, `left`, `stopped`. |
| Spelling | `tafseer` | `tafsir` | **`tafsir`,** as in the code. |
| Field name | `kind` on works and links | `relation` on links | **B.** `kind` then means one thing. |

## Part 2. The format

### Types

```ts
type Day = string;            // "2027-01-10"
type VerseKey = string;       // "quran/hafs-kfqc/2:48", or with words "...#w3-7" (keys.ts)
type WorkId = string;         // "example-lamp"
type PrintingId = string;     // "example-lamp.first": work id, dot, short name
type RecordingId = string;    // "example-talk.site": the same form
type ContributorId = string;  // "c-" and 8 random letters or digits, never a name
type ReferenceId = string;    // "r-" and 8 random letters or digits
type ImportId = string;       // "i-" and 8 random letters or digits

/* ---- Work: what someone wrote or said ---- */

interface Work {
  readonly id: WorkId;
  readonly kind: "tafsir" | "book" | "chapter" | "article" | "post" | "lecture";
  /** Tafsir only. "verse": it follows the mus'haf. "other": by theme. */
  readonly order?: "verse" | "other";
  /** As printed, in its own script. */
  readonly title: string;
  readonly lang: string;
  readonly titleEn?: string;
  readonly titleAr?: string;
  /** Other spellings, for search and for spotting doubles. */
  readonly otherTitles?: readonly string[];
  readonly by: readonly {
    readonly name: string;
    readonly role: "author" | "editor" | "translator" | "speaker";
  }[];
  /** A translation or a shortened version is its own work. */
  readonly basedOn?: { readonly work: WorkId; readonly how: "translation" | "abridgement" };
  /** Chapter only: the book it is in. Its pages use that book's printings. */
  readonly partOf?: { readonly work: WorkId; readonly label: string };
  readonly published?: string; // "2021" or "2021-04-02"
  readonly doi?: string;
  readonly links?: readonly Link[];
  readonly printings?: readonly Printing[];
  readonly recordings?: readonly Recording[];
  /** This record was a double. Use that one. */
  readonly mergedInto?: WorkId;
}

interface Link {
  readonly url: string;
  readonly seen: Day;          // the last day it worked
  readonly archived?: string;
  readonly gone?: Day;         // the day it was found dead
}

/**
 * One set of page numbers, on paper. NOT the mus'haf: that is `edition`.
 * A reprint whose pages match is the same Printing. A re-set text is a new one.
 */
interface Printing {
  readonly id: PrintingId;
  readonly publisher?: string;
  readonly place?: string;
  /** Article only: where it appeared, and its own page range. */
  readonly journal?: {
    readonly title: string; readonly volume?: string; readonly issue?: string;
    readonly from?: string; readonly to?: string;
  };
  /** null: the book gives no date. */
  readonly year: { readonly ah?: number; readonly ce?: number } | null;
  readonly statement?: string; // "2nd edition", as printed
  readonly editors?: readonly string[];
  readonly volumes?: number;   // absent means one
  /** Absent: none recorded. It does not mean the book has none. */
  readonly isbn?: readonly { readonly value: string; readonly covers?: string }[];
  /** Same pages, another publisher. Only after someone compared them. */
  readonly reissues?: readonly { readonly publisher: string; readonly place?: string; readonly ce?: number }[];
  readonly describedFrom: "title-page" | "catalogue" | "website";
  readonly links?: readonly Link[];
  readonly remark?: string;
}

interface Recording {
  readonly id: RecordingId;
  readonly length: number;     // seconds
  readonly links: readonly Link[];
}

/* ---- Reference: this verse, in this work, at this place ---- */

type Relation = "story" | "explains" | "cites" | "discusses";

interface Reference {
  readonly id: ReferenceId;
  readonly verse: VerseKey;
  readonly through?: VerseKey; // last verse of a range, same surah
  readonly work: WorkId;
  readonly relation: Relation;
  readonly at: Place;
  /** One line, the contributor's own words. At least one of the two. */
  readonly note?: string;      // English
  readonly noteAr?: string;
  readonly added: Added;
  readonly checks: readonly Check[]; // empty: nobody has checked it
  readonly withdrawn?: Withdrawn;
}

interface Place {
  /** The verses the passage sits under in the book. May differ from `verse`. */
  readonly under?: { readonly verse: VerseKey; readonly through?: VerseKey };
  readonly section?: string;   // a chapter or heading, by name only
  readonly spots?: readonly Spot[];
  readonly whole?: true;       // the whole work is about the verse
}

type Spot =
  | { readonly printing: PrintingId; readonly volume?: string; readonly from: string; readonly to?: string }
  | { readonly recording: RecordingId; readonly start: number; readonly end: number };

/** Who gave it, and how it reached them. The credit goes to `chain[0].by`. */
interface Added {
  readonly on: Day;
  readonly chain: readonly [Step, ...Step[]];
  readonly enteredBy?: ContributorId; // who typed it or ran the import, if another person
  readonly import?: { readonly id: ImportId; readonly row: number; readonly asGiven?: string };
}

type Step =
  | { readonly by: ContributorId; readonly way: "opened"; readonly via: PrintingId | RecordingId | string }
  | { readonly by: ContributorId; readonly way: "index" | "tool"; readonly via: string }
  | { readonly by: ContributorId; readonly way: "person" }    // the next step is that person
  | { readonly by: ContributorId; readonly way: "not-said" }; // an imported list that does not tell us

interface Check {
  readonly by: ContributorId;
  readonly on: Day;
  /** What the checker opened: a printing, a recording, or a web address. */
  readonly saw: PrintingId | RecordingId | string;
  /** Fingerprint of the reference as it stood. See below. */
  readonly seen: string;
  readonly verdict: "confirmed" | "disputed";
  readonly reason?: string;    // needed for "disputed"
  readonly noneFits?: true;    // needed to confirm a "discusses"
}

interface Withdrawn {
  readonly on: Day;
  readonly by: ContributorId;
  readonly why: "wrong-verse" | "wrong-place" | "copied-text" | "double" | "asked" | "other";
  readonly instead?: ReferenceId; // needed for "double"
  readonly remark?: string;       // needed for "other"
}

/* ---- Contributor and Import ---- */

interface Contributor {
  readonly id: ContributorId;
  /** The name they chose to show. null: they asked for it to be removed. */
  readonly name: string | null;
  readonly link?: string;
  readonly since: Day;
  readonly status: "active" | "left" | "stopped";
  readonly statusOn?: Day;     // needed unless "active"
}

interface Import {
  readonly id: ImportId;
  readonly compiledBy: ContributorId;
  readonly runBy: ContributorId;
  readonly on: Day;
  readonly format: "spreadsheet" | "csl-json" | "bibtex" | "ris";
  /** Whose verse numbers the list uses. */
  readonly numbering: string;  // an EditionId
  readonly rows: number;
}
```

### Which relation to choose

Ask in this order. Stop at the first yes.

1. Does the passage tell when or why the verse came down, or the story it speaks of? **`story`**
2. Is the passage there to say what the verse, or its words, mean? **`explains`**
3. Is the verse brought in to support or show something else? **`cites`**
4. None of these, or you cannot tell? **`discusses`**

Two different passages in one work are two references. "It is a tafsir" is the work's `kind`, not a relation.

**Try it before launch.** Two people label the same 30 passages apart. If they often split on one pair, fix the question or join the pair.

### One example of each

**All made up.** No such people, books, publisher or pages exist. The verse numbers are real, but nothing here says what a real book holds.

Work, with its printing:

```json
{
  "id": "example-lamp",
  "kind": "tafsir",
  "order": "verse",
  "title": "The Example Lamp",
  "lang": "en",
  "otherTitles": ["Lamp, The Example"],
  "by": [{ "name": "Author Example", "role": "author" }],
  "printings": [
    {
      "id": "example-lamp.first",
      "publisher": "Example House",
      "place": "Exampleville",
      "year": { "ah": 1420, "ce": 2000 },
      "editors": ["Editor Example"],
      "volumes": 10,
      "isbn": [{ "value": "9780000000002", "covers": "the set" }],
      "describedFrom": "title-page"
    }
  ]
}
```

Reference, checked once:

```json
{
  "id": "r-7k2m9x4q",
  "verse": "quran/hafs-kfqc/2:48",
  "through": "quran/hafs-kfqc/2:49",
  "work": "example-lamp",
  "relation": "explains",
  "at": {
    "under": { "verse": "quran/hafs-kfqc/2:47", "through": "quran/hafs-kfqc/2:49" },
    "spots": [{ "printing": "example-lamp.first", "volume": "1", "from": "212", "to": "215" }]
  },
  "note": "Sets out who can speak for whom on that day, and answers two objections.",
  "added": {
    "on": "2027-01-10",
    "chain": [{ "by": "c-4n8t2w6b", "way": "opened", "via": "example-lamp.first" }]
  },
  "checks": [
    {
      "by": "c-9h3v7d5k",
      "on": "2027-01-12",
      "saw": "example-lamp.first",
      "seen": "2a975c537405",
      "verdict": "confirmed"
    }
  ]
}
```

Contributor:

```json
{
  "id": "c-4n8t2w6b",
  "name": "Reader Example",
  "since": "2027-01-10",
  "status": "active"
}
```

The checker, `c-9h3v7d5k`, needs a record of the same shape.

### How a check is tied to what it saw

`seen` is the first 12 characters of a SHA-256 hash. The input is `JSON.stringify` of this list, in this order. Anything absent is `null`, except `whole`, which is `false`.

1. `verse`, `through`, `work`, `relation`
2. `at.under` as `[verse, through]`, then `at.section`, then `at.whole`
3. The spots of the printing or recording named in `saw`, in order. A page spot is `["p", printing, volume, from, to]`. A time spot is `["t", recording, start, end]`.
4. `note`, `noteAr`

The `seen` value in the example was worked out this way, so it can be the first test.

| Change after the check | Does the check still count? |
|---|---|
| Verse, range, work, relation, heading or section | No |
| Pages of the printing the checker opened | No |
| Pages added for **another** printing | Yes. The new pages are unchecked. |
| The note, even one letter, or a new Arabic note | No. The checker vouched for the line too. |
| A printing's publisher, editor or year | Yes, but the build warns. Someone may have turned it into another book. |
| A work marked `mergedInto` | Yes. The reference keeps its old work id, and the build follows the pointer. |

- **An old check is kept, never deleted.** It only stops counting. The site asks for a new one.
- **"Checked" is worked out, not stored.** For each person, take the latest check that still matches. If any is `disputed`, the reference is disputed. Otherwise one `confirmed` makes it checked.
- How many checks are enough, and whose count, belongs to the trust page.
- The fingerprint catches slips. It is not a lock against someone who edits files by hand.

### The chain behind a contribution

`added.chain` starts with the person who gave the reference and goes back one step at a time.

- `opened`: they opened the pages. `via` names what they opened.
- `index`: they took it from an index or another book's footnote. `via` names it.
- `tool`: a search or a program found it. `via` names it.
- `person`: someone told them. The next step is that person.
- `not-said`: we do not know. An import uses it when the list does not say. A script never claims `opened` for someone.

If the last step is `person`, the teller is not a contributor. The chain stops there, and it shows that it does. **Do not write the teller's name.** They have not agreed to be listed.

The build stores the chain and gives it no weight. Grading a chain, vouching, and what many bad reports mean are settled on the trust page. That page can point at contributor, reference and check records without changing them.

### Withdrawing

**A reference** keeps its record and gains `withdrawn`. The app leaves it out. Its id is never used again. If `why` is `copied-text`, delete the note as well. The old text stays in git history. Removing it from there is a separate job by hand.

```json
"withdrawn": { "on": "2027-02-01", "by": "c-9h3v7d5k", "why": "wrong-place" }
```

**A contributor** keeps the record too, because old references point to it.

| Case | Record | What readers see |
|---|---|---|
| Leaves | `status: "left"`, `statusOn` | The name stays on their work |
| Asks for the name to go | also `name: null`, no `link` | "A former contributor" |
| Is stopped by the project | `status: "stopped"`, `statusOn` | The name stays. The reason is not written in this repo. |

Stopping someone does not delete their references or checks. Each is withdrawn or checked again on its own. Whether the app hides them meanwhile is for the trust page.

### Validation rules

The check reads the reference files, works, contributors, imports, `AYAH_COUNTS`, and the word files in `apps/web/public/assets/words/`. It lists every fault, not only the first. Each message starts with the file and record id. `{…}` is filled in.

**Any record**

1. The file is JSON and each field is known. *"Unknown field "{field}". Remove it or fix the spelling."*
2. Required fields are present and have the right type. *""{field}" is missing or is not {type}."*
3. Choices come from the closed list. *""{value}" is not a {field}. Use one of: {list}."*
4. Ids have the form given above. *""{id}" is not a valid {type} id. It should look like {example}."*
5. Ids are unique, including withdrawn ones. *"The id {id} is used twice. Give the newer record a new id."*
6. An id that is pointed to exists. *"There is no {type} "{id}". Add it first, or fix the id."*
7. Dates are real, and not after the day of the run. *""{value}" is not a past date like 2027-01-10."*
8. Addresses start with `https://`. *""{url}" must start with https://."*

**Works and printings**

9. `order` is set on a tafsir and on nothing else. *"A tafsir needs "order": "verse" or "other". Other works do not have it."*
10. `printings` appear only on a tafsir, book or article, and `recordings` only on a lecture. *"A {kind} cannot have {field}."*
11. `partOf` is set on a chapter and on nothing else, and names a book or tafsir. *"A chapter must name the book it is in. Other works do not have "partOf"."*
12. A printing or recording id starts with its work's id and a dot. *"{id} must start with "{work}."."*
13. `mergedInto` and `basedOn` do not lead back to the same work. *"{id} leads back to itself through "{field}"."*
14. `year` is `null`, or has `ah`, `ce` or both. *"Give the year as "ah", "ce" or both. Use null if the book has no date."*
15. An ISBN passes its check digit. *"{value} is not a valid ISBN. Check it against the book, or leave it out."*
16. A DOI starts with `10.` and is not an address. *"Write the DOI alone, starting with 10."*
17. A post, and every recording, has at least one link. *"{id} needs a web address."*

**The verse**

18. `verse`, `through` and `under` parse, use `hafs-kfqc`, and exist. *"{key} is not a verse in hafs-kfqc."*
19. `through` is in the same surah and comes after `verse`. *"The range {verse} to {through} must go forward inside one surah. For two surahs, add two references."*
20. Words are never used with `through`, or in `under`. *"Words can be named on one verse only. Remove "through" or the words."*
21. Words exist on that verse, and neither end is a pause mark. *"{verse} has no word {n}, or {n} is a pause mark."*

**The place**

22. `at` has at least one of `under`, `section`, `spots`, `whole`. *"Say where: a verse heading, a section, pages, a time, or the whole work."*
23. In a tafsir in verse order, `under` or `section` is set, unless `whole` is. *"This tafsir follows the verses. Name the verse the passage sits under, or the section."*
24. A spot's printing or recording belongs to the work, or to the book a chapter is in. *"{printing} is not a printing of {work}. Pages of a shorter or translated version belong to that version."*
25. A printing of more than one volume needs a volume. A numeric one is from 1 to the total. *"{printing} has {n} volumes. Give a volume from 1 to {n}."*
26. If both pages are plain numbers, `to` is not before `from`. Pages are text, because `xii` and `12a` exist. *"The pages {from} to {to} go backwards. Write 386 to 388, not 386 to 8."*
27. Times satisfy `0 <= start < end <= length`. *"The time {start} to {end} does not fit a recording of {length} seconds."*
28. `section` is one line of at most 120 characters. *"Give the section's name only, in one line of 120 characters or fewer."*

**The note**

29. `note` or `noteAr` is set, unless the reference was withdrawn for copied text. *"Add one line in your own words."*
30. Each is one line of at most 200 characters. *"Keep the note to one line of 200 characters or fewer. This one has {n}."*
31. No field holds three fully vowelled Arabic words in a row. This is the limit in `gate:scripture`. *"The {field} holds a run of vowelled Arabic. Do not copy the verse or the book. Say it in your own words."*

**People, chain and checks**

32. A `person` step is followed by another step, or is the last. Every other step is the last. *"The chain goes on after "{way}". Only "person" can have a step after it."*
33. Nobody appears twice in one chain. *"{contributor} appears twice in the chain."*
34. An `opened` step, and a check's `saw`, name a printing or recording of the work (for a chapter, of its book), or an address in its links. *"{value} is not something you can open for {work}. Add the printing or the address first."*
35. Nobody in the chain checks the reference. `enteredBy` may, because that person made no claim. *"{contributor} gave this reference and cannot also check it."*
36. A check is not dated before the reference. *"This check is older than the reference."*
37. If the reference has spots, a **new** check's `saw` is one of their printings or recordings. *"The check names {saw}, but the reference gives no pages in it. Add those pages first."*
38. `disputed` has a reason of one line, 200 characters or fewer. *"Say in one line what is wrong."*
39. A confirmed check on `discusses`, whose fingerprint still matches, has `noneFits: true`. *"Before you confirm "discusses", ask the three questions. If none fits, set "noneFits": true."*
40. `double` has `instead`, naming another reference that is not withdrawn. `other` has a remark. *"Name the reference to use instead, or say why in one line."*
41. A contributor who is not `active` has `statusOn`. One with no name has no `link`. *"Give the date the status changed, and remove the link if the name is removed."*
42. No contributor field holds an email address or phone number. *"Contributor records are public. Remove the email or phone number."*

**Imports, and the command that pulls records in**

43. `numbering` is `hafs-kfqc`, or a count with a checked table to it. *"There is no checked table from {numbering} to hafs-kfqc. The import stops. Do not assume the numbers match."*
44. An imported row names its import, and its row is from 1 to `rows`. Its first chain step is by `compiledBy`. *"Row {row} does not fit import {id}."*
45. A `seen` value on a **new** check matches the reference. An old one may not, and then simply stops counting. *"This check was made on a different version of {id}. Ask the checker to look again."*
46. A pulled set never lacks a record, printing or recording that the repo has. *"{id} is in the repo but not in the pull. Withdraw it instead of deleting it."*
47. Two live references do not share verse, `through`, work, relation and place. *"{id} says the same as {other}. Add a check to that one instead."*

**Warn a person, and do not stop:**

- Two works share an ISBN or DOI, or have nearly the same title and author.
- Two references in one work overlap in verse and place.
- `under` does not cover `verse`. This can be right.
- A printing's details changed after a check named it.
- An article's page lies outside the article's own range.
- An address has no archive copy, or has died. Test addresses on a timer, never in the build.
- `discusses` passes a third of checked references.

**No script can tell** whether a note was copied, or whether the page is right. The checker answers both, with the pages open.

### Files and size

```
packages/etl/data/references/
  works/example-lamp.json      one work and its printings
  contributors.json
  imports.json
  by-surah/2.json              references whose first verse is in surah 2

apps/web/public/assets/refs/hafs-kfqc/      built, marked as generated
  2.json                       one per surah, like assets/adj/
  works.json                   only works that a shipped reference uses
  people.json                  only the people those references credit
```

- Each reference is written once. The loader finds it from every verse in its range.
- The build is offline and drops withdrawn references. It also drops fields the app does not show.
- **The new `refs` folder needs a row in `LICENSES.md`** and a line in `gate-notices.mjs`, or that gate fails.

**Rough size.** I measured 1,000 made-up references of the example's shape: about 880 bytes each in source and 400 in the app file. Zipped they came to 56 bytes each, but the made-up notes repeat words. Expect 100 to 200 for real ones, which is an estimate. A work is about 420 bytes and a contributor 80.

| References | Source | App files, before zip | App files, zipped (estimate) |
|---|---|---|---|
| 1,000 | 0.9 MB | 0.4 MB | 0.1 to 0.2 MB |
| 10,000 | 9 MB | 4 MB | 1 to 2 MB |

Surah 2 will be the largest file. With 1,000 references it would be about 400 KB before zip. The adjacency file for surah 2 is 64 KB. Split it if it gets there, not before.

### Left out for now

| Left out | Why |
|---|---|
| Trust scores, vouching, reports of bad work | The trust page settles them. The ids, chain and checks are the facts it needs. |
| Any quoted text from a book | We never copy the book. |
| Imports in other verse counts | They need a checked table. **Today's `ConcordanceTable` also cannot hold one:** it gives one target for each verse, but Warsh 2:1 is Hafs 2:1 **and** 2:2. Fix that first. |
| Turning pages of one printing into another's | No sound rule exists. A person adds the second pages. |
| Bulk import from Quranpedia or Shamela | Ask first. I found no reuse licence for Shamela's data. Linking to a page is fine. |
| More relations, such as "disagrees" or "legal ruling" | Wait until several people ask for the same one. |
| Author records | Names on the work are enough. |
| Matching works by script | Others report false matches. Warn, and let a person join them. |
| Topics, tags and ratings | They grow without end, or judge the book. |
| Library standards such as RDF | Nobody has asked. These records can be turned into them later. |

## Questions only the owner can answer

1. **What licence do contributors give their notes and links under?** Recommended: **CC BY 4.0**, with the contributor named. It fits "every contribution links to its contributor", and the repo already ships CC BY data. GPL is written for code. CC0 asks for no credit. Settle this before the first outside contribution, because asking everyone again later is hard.
2. **May the app show a reference that nobody has checked?** Recommended: **no.** The contributor site shows it as waiting, and the app shows it after one confirmed check. The cost is slower growth, above all for long lists.
3. **Must every row of a long imported list have its own line?** Recommended: **yes, before it reaches the app.** Rows without one wait on the contributor site. A made-up filler line is worse than waiting. The cost is that a scholar's list arrives slowly.
4. **What do we promise someone who wants their name removed?** Recommended: **remove it from the current files and the app, and say plainly before they join that public git history keeps old copies.** Rewriting history would break every copy of the repo.
5. **Shall we ask Quranpedia about reuse?** Recommended: **yes.** A clear yes could save much typing. You would get a draft to send.

## Not confirmed

- Any page number against a paper book. All come from Shamela and Quranpedia.
- Which of the two is right about the first al-Tabari printing.
- The CiTO paper itself. The numbers come from its authors' slides.
- The 37% figure for a whole Sefaria file.
- How many tafseers have no ISBN overall, and how much page data Quranpedia holds overall.
- Warsh numbering from an official source. Two sources agree, but one is an unofficial copy and the other describes the count, not a print.
- Shamela's terms for reusing its data.
- Whether people will agree on the four relations. Only the 30-passage trial can show it.
- I did not recheck claims that no format decision rests on. These include the import field tables, dead-link figures, Corpus Coranicum, altafsir and the Tafsir Center.
