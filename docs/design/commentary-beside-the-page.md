# What does a verse's commentary look like beside its page, and what would it take to ship it?

*Written 2026-12-21. It is the second of the feature design pages the owner asked for that day ([the list](feature-design-pages.md)): pictures of the feature switched on, what it does, what feeds it, a sample of the data, the checking it needs, and what stands between today and shipping.*

*This note is the record. Its page is [commentary-beside-the-page.html](commentary-beside-the-page.html), on the site at <https://design.hifth.app/docs/design/commentary-beside-the-page.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are retaken by `scripts/shoot-commentary-page.mjs`.*

> [!tip] Short version
> **The note card is built.** Choose a verse and a scholar's note on it opens beside the page, with the verse still in sight. It works on a computer, an iPad and a phone.
> **No public build shows it.** The card is left out of any app that has no commentary to show, and the public app has none.
> **One private build shows it:** the demo for the team behind The Study Quran, with their book's notes. That text never appears on this site. Every word of commentary in the pictures below is made up.
> **Three sources can feed the same card:** a book held under an agreement, a live public tafsir service, or a book the reader owns and loads. Which one the public app shows first is the owner's choice, after the demo is shown.

```mermaid
flowchart LR
  today["TODAY<br/>The note card is built.<br/>One private source feeds it"] --> a["A book's publisher<br/>agrees"] --> a2["That book's notes ship,<br/>on the terms agreed"]
  today --> b["A live public tafsir service:<br/>read its terms, pick one edition"] --> b2["Commentary in the public app,<br/>needs a connection"]
  today --> c["The reader's own book:<br/>add a 'load your book' control"] --> c2["Commentary only on<br/>that reader's device"]
```

## What do the words on this page mean?

- **Verse (ayah):** one numbered sentence of the Qur'an. 2:255 is verse 255 of surah 2.
- **Surah:** a chapter of the Qur'an. There are 114.
- **Commentary (tafsir):** a scholar's explanation of what a verse means.
- **Surah introduction:** a short essay at the head of a surah: when it was revealed and what it is about.
- **Cross-reference:** a pointer a note makes from its verse to another verse.
- **Mus'haf:** a printed copy of the Qur'an. The app shows the Madinah print page for page.
- **Hafiz:** a person who has memorised the Qur'an. *Huffaz* is the plural.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **With commentary beside the page,** a hafiz who slips between two verses that sound alike can read what each one is about without leaving the page. Meaning is a second anchor for memory, beside sound and place.
> **The verses a note points to are a second kind of road.** Look-alike verses are joined because they read alike. A note joins verses because they are about the same thing, even when they share no words.
> **Without it,** nothing else is lost: the pages, the look-alike verses, the marks, the bookmarks and the revision record are the same.

## The note beside the page

### What does it look like switched on?

![Two pages of the mus'haf side by side, a verse chosen, and a card over the facing page holding a note in several paragraphs](commentary-beside-the-page/note-desk.png)

*The real app: a copy of the private demo build. Before any picture, the picture script swapped the copy's notes for made-up ones, and the book's name and credit for made-up ones too. Every word in the card was invented for this page. In the private build the card is headed "The Study Quran", shows that book's translation and commentary, and ends with its editor's credit and the line "Shown privately, with the rights-holders, for a collaboration."*

> [!note]- The same on an iPad held upright, and on a phone
> ![An iPad held upright: one page, the note in a card under the chosen verse](commentary-beside-the-page/note-ipad.png)
> ![A phone: the chosen verse lifted into sight, the note in a sheet under it](commentary-beside-the-page/note-phone.png)
> *Same build, same made-up notes.*

> [!note]- Who a commentator's initials stand for
> ![The note card with a small panel open, naming the commentator each pair of initials stands for and the work cited](commentary-beside-the-page/key.png)
> *The names here are made up too.*

> [!note]- The verses a note points to, and a surah's introduction
> ![The foot of the note: under the heading "Related verses", two cards, each naming a verse and saying in one line why the note points there, then the credit line](commentary-beside-the-page/related.png)
> ![The note card opening on the surah's introduction, in a tinted box above the verse's translation](commentary-beside-the-page/intro.png)
> *Same build, same made-up notes.*

### What does it do?

- Choose a verse. Its note opens beside the page: over the facing page when two pages show, under the verse on a phone or an upright iPad. The verse stays in sight.
- The note reads as the printed book sets it: the same paragraphs, the same slanted words.
- A verse named in the note is a link. Pressing it goes to that verse.
- Commentators cited by their initials can be pressed. A small panel says who they are and which work is cited.
- Under the note, the verses it points to are listed as cards. Each says in one line why the note points there, and pressing one goes to that verse. When a note points to more verses than the cards hold, the rest are one press away.
- A surah's introduction opens from a badge beside the surah's name, in the same card.
- The foot of the card says whose words these are: the book, its editor, its publisher and year.

### What feeds it?

```mermaid
flowchart LR
  held["A book held under an agreement<br/>Today: only the private demo"] --> shape
  live["A live public tafsir service<br/>Built and tested, switched off"] --> shape
  own["A book the reader owns and loads<br/>Built and tested, no control on screen"] --> shape
  shape["One shape for a note:<br/>verse, translation, paragraphs,<br/>the verses it points to, a credit line"] --> card["The note card.<br/>It never learns which source it was"]
```

The card asks for a verse's note and is handed one in a single shape, whoever wrote it. Adding a source adds one file, and the card does not change.

Whether a server is involved depends on the source:

| Source | Where the words are kept | Needs a connection? | State today |
|---|---|---|---|
| A book held under an agreement | In files built into that one build | No | Only in the private demo. The files are kept out of the repository and out of every public build |
| A live public tafsir service | On the service's own servers. The app asks for one surah at a time and stores nothing | Yes | Built and tested. Switched on by two build settings, which no build sets |
| A book the reader owns | In that reader's own browser storage | No | The loader is built and tested. No control on screen offers it |

### What does the data look like?

> [!warning] These rows show the shape only
> They were written by hand for this page, with invented words. They are not taken from any book or service.

One note:

| Field | What it holds | Example (invented) |
|---|---|---|
| Verse | Which verse the note is for | 2:255 |
| Translation | The source's own translation of the verse | "A made-up line standing in for the translation." |
| Paragraphs | The note, one entry per printed paragraph. Slanted words are marked | "A made-up paragraph. It cites two commentators (Aa, Bb) and points to 3:2." |
| Credit | Who wrote it, shown at the foot of the card | "A made-up book, its editor, its publisher and year" |

One of the verses a note points to:

| Field | What it holds | Example (invented) |
|---|---|---|
| To | The verse pointed to | 3:2 |
| Page | That verse's page in the mus'haf, so the card can show which way it lies and how far | 50 |
| Why | One line saying why the note points there | "A made-up line saying why." |
| Kind | Whose link it is: the book's own, or one we chose by hand | the book's own |

And the key to the initials: for each pair of initials, the commentator's name, the year they died, and the work cited.

### What must a person check?

The private demo's notes were read from pictures of the printed pages, so they are checked against the print. Nobody on this project edits what a note says.

| What | How much | Who can check it | Where it stands |
|---|---|---|---|
| Each note reads as the print does: paragraphs, slanted words, punctuation | 6,194 notes in 9,029 paragraphs, with about 33,000 slanted runs | Anyone holding the printed book | Read by hand on every page the demo shows and one page turn either side. Far from the demo, about 6 slanted words in 100 still show upright ([the measure](knowledge-graph-commentary.md)) |
| Each verse a note points to is the verse the print names | About 38,000 links | Anyone holding the printed book | Read on the demo's six passages |
| The whole demo, on a real iPad | Six passages | The owner | Ready in the simulator; the owner's walk is open ([the walk](pitch-walk.md)) |
| That a note is sound | Every note | The book's own editors. Not us | Theirs already: the notes are their published work |

For a live service or a reader's own book there is nothing of ours to check in the words: they arrive as the source wrote them. What is checked is that the card shows them whole, in the right direction for their language.

### What stands between today and shipping?

| Road | What it needs | What it leaves open |
|---|---|---|
| **A. A publisher agrees** (the demo is the ask) | The demo shown; a written agreement saying what may ship, where and on what terms | Everything until they answer. Nothing of theirs ships before that |
| **B. A live public tafsir service** | Its terms of use read for this use (not read yet); one edition picked from the many it serves; two build settings | Works only with a connection. The words are not ours to correct |
| **C. The reader's own book** | A "load your book" control on the settings page; a plain page saying what a book's files must look like | Useful only to a reader who has such files. Reaches few people |

The roads do not exclude each other. The card already handles more than one source: a held or loaded book wins over the live service until readers are offered a choice.

## Open questions, and what would answer each

### ① Which commentary does the public app show first, if any? · **blocked**

The owner's choice between roads A, B and C, or none for now. It waits on the demo being shown, because road A's answer changes the other two. Backlog row `commentary-first-public-source`.

### ② May the live tafsir service be shown inside the app? · **open**

Nobody has read the service's terms of use for this: showing its commentary inside our app, in a store build and on the website. The read is two independent researchers and a checker, as for the roots and tajweed sources. Backlog row `live-tafsir-terms-unread`.

### ③ How does a reader load a book they own? · **blocked**

The loader exists; the control and its help page do not. It waits on ①: it is built only if road C is chosen. Backlog row `load-your-own-book-control`.

## What is this not settling?

- **Which book or edition.** That is ① and, for the live service, a choice of edition after ②.
- **Where commentary text may be copied.** Decided already: none is kept in the repository or in a public build ([the decision, and how the sources stay swappable](../decisions/tafseer.md)).
- **The wider map of meaning** (verses joined by theme, a surah's structure). That is [the knowledge graph note](knowledge-graph-commentary.md).
- **How the note's lettering looks.** That is [commentary lettering](commentary-lettering.md).
