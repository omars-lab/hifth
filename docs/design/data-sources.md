# Where does each piece of the app's data come from, and how do we know it is right?

*Written 2026-12-22. It is the sixth of the feature design pages the owner asked for on 2026-12-21 ([the list](feature-design-pages.md)): pictures of the feature, what it does, what feeds it, a sample of the data, the checking it needs, and what is still open.*

*This note is the record. Its page is [data-sources.html](data-sources.html), on the site at <https://design.hifth.app/docs/design/data-sources.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are taken by `scripts/shoot-data-sources.mjs` from a copy of the app built the way the first App Store release is built (no recitation, no tajweed colours, no "same root" panel), on a computer-sized screen in a test browser. Every count on this page was made from the files on 2026-12-22 unless it carries another date.*

> [!tip] Short version
> **The page a hafiz reads is never typed.** Every page is the Madinah print's own drawing. Almost everything else the app knows about a page is numbers: which page a verse is on, where each word sits, where each vowel sign sits, which verses look alike. The one exception is 14 short notes on look-alike links, in English and Arabic, and 6 root labels, which we typed ourselves into 2 of the look-alike files.
> **Seven kinds of data ship today.** Each comes from a named outside source at a fixed version, is turned into our own files on this laptop, and is checked three ways: by machine at every commit, against outside rulers by hand, and by a person with a printed mus'haf.
> **The machine checks are strong on "did a file change without us noticing".** They are weaker on "is it true". Only a person can say a look-alike pair really is one, or that a box sits on its vowel sign. Most of those by-hand checks are still owed.
> **Two features wait on their data.** The first App Store release leaves out the tajweed colours and the "same root" panel, the owner's choice of 2026-12-21.
> **What this page found:** six gaps, each now on the backlog. Two stand out. The file meant to hold the look-alike links a hafiz has read holds three links carried over from the first design mock, and no hafiz's reading yet. The lines between a word's letters have no guard of their own.

```mermaid
flowchart TD
  src["Outside sources, each at a fixed version<br/>the printed pages · a second print set, word by word<br/>a look-alike list · a table of landmarks"]
  build["Turned into our own files on this laptop<br/>shapes and numbers; the page is never typed"]
  files["Files inside the app<br/>604 pages · which page each verse is on<br/>word boxes · vowel-sign boxes · letter lines<br/>look-alike links"]
  machine["Checked by machine<br/>at every commit and every push"]
  ruler["Measured against outside rulers<br/>by hand, each result dated"]
  person["Checked by a person<br/>with a printed mus'haf"]
  src --> build --> files
  files --> machine
  files --> ruler
  files --> person
```

## What do the words on this page mean?

- **Verse (ayah):** one numbered sentence of the Qur'an. 2:255 is verse 255 of surah 2.
- **Mus'haf:** a printed copy of the Qur'an. Here it means the Madinah print of the King Fahd Complex, in the reading of Hafs from 'Asim, which has 604 pages.
- **Juz and hizb:** the 30 equal parts the Qur'an is divided into for reading, and their 60 halves.
- **Vowel sign (harakah):** a small mark above or below a letter, such as fatha, kasra, damma or sukun.
- **Look-alike verses (mutashabihat):** verses that share wording closely enough to be confused while reciting from memory.
- **Tajweed:** the rules of correct recitation. A tajweed mus'haf colours the letters each rule applies to.
- **Fingerprint:** a short code worked out from a file. Change one character of the file and the code changes, so comparing codes shows whether a file is still the one we checked.
- **Outside ruler:** somebody else's data that we measure ours against and copy nothing from.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **A hafiz trusts the page because it is the page they memorised from.** The app keeps that trust by drawing the print itself. A wrong letter on the page cannot come from our keyboard, because the page is a drawing and not typed text.
> **A wrong link costs more than a missing one.** If the app says two verses look alike and they do not, a hafiz drills a confusion that is not there. That is why the check that matters most is a person holding 20 pairs against a printed mus'haf, and why this page says plainly that it is not done yet.
> **A box in the wrong place marks the wrong mistake.** A hafiz who marks one vowel sign needs the mark to sit on that sign. Of 326,515 signs, 892 were placed by hand because the machine's own placement could not be trusted on them.

## Where does a reader meet this data?

![A computer screen in a test browser showing two pages of the Madinah print open like a book. One verse on the right page, which runs across two lines, is washed in amber along its own outline, and a small panel under the page names it Al-Baqarah 2:39 with Share and Bookmark buttons.](data-sources/verse.png)

*A verse picked on the page. The amber wash follows the verse's own outline, which is part of the page drawing; the name under it comes from the table of which page each verse is on.*

![The same screen with the Mistake pen chosen and a panel open titled "What went wrong in Al-Baqarah 2:39?". The first row shows one word six times: once whole, then once for each of its vowel signs, each sign ringed and named fatha, superscript alef, kasra, damma. The second row, "A letter", shows the word four more times with one letter dark in each. A third row lists tajweed rules by name.](data-sources/word.png)

*The Mistake pen asking what went wrong in one word. The ring round each vowel sign is a vowel-sign box. The one dark letter in each tile of the second row is cut out by the letter lines. The word itself is cut from the page drawing by its word box.*

![A close-up of three lines of the printed page. One word at the end of verse 39 is washed pale red, and the vowel sign above its first letter has a thin ring round it.](data-sources/sign.png)

*One vowel sign marked as a mistake, in close-up. The pale wash is the word's box and the ring is that sign's box.*

The look-alike links are shown on their own page: [look-alike verses](look-alike-verses.md) has the list, the two verses side by side and the jump.

## Where does each kind of data come from, and what ships?

| Data | Where it comes from | What is inside the app |
|---|---|---|
| **The page drawings**, with each verse's outline | The King Fahd Complex's Madinah print, as drawings published by the quran-svg project, fixed at its version of 2026-07-13 | 604 drawings holding 6,236 verse outlines and no typed text |
| **Which page each verse is on** | Worked out from our own page drawings, not taken from anyone's table | One list of 6,236 page numbers |
| **Where each juz and hizb begins**, and how many verses each surah has | Tanzil's table of the Qur'an's divisions | Three short tables typed into the app's code: 114 counts, 30 juz starts, 60 hizb starts |
| **Word boxes** | A second drawing of the same print, set word by word (the MushafDatabase project), fixed at its version of 2026-06-13 | 604 files holding 91,451 boxes: 86,965 words, and the pause signs and other signs the print numbers as words |
| **Vowel-sign boxes** | The same second drawing, measured against the ink of our own pages; 892 placed by a person | 604 files; 326,515 signs, each with its name and its box |
| **Letter lines** | Found in the ink of our own pages, where one letter joins the next. How many letters to look for is read from the second drawing's own spelling while building, and is not kept | 604 files; lines for 81,775 of the 86,965 words. The other 5,190 words show whole |
| **Look-alike links** | A public list of look-alike verses (the Quran_Mutashabihat_Data project), fixed at its version of 2026-03-09. The shared words are found from the print's own words, held as numbers | 114 files; 4,158 look-alike links between 1,631 verses. Also 8 links typed by hand (6 "same root", 2 "related meaning") and 14 short notes we wrote on links |

Each source's terms are written in the app's credits and in the repository's sources record. This page does not repeat them.

> [!note]- Two more kinds of data that readers of the first App Store release do not get
> **Tajweed colours.** The rule positions come from the quran-tajweed project, fixed at its version of 2021-10-12. The website and the builds for our own devices carry them, behind the reader's switch. The first App Store release leaves them out, and its build refuses to finish if the colour files are in it. The colour key says that no hafiz has checked the layer. [The page on the two left-out features](left-out-features.md) has the two roads back.
> **Word roots.** The "same root" panel has been off in every build since 2026-12-15, the owner's call, until our own root table is checked and swapped in. [The root table's page](own-root-table.md) has the plan. The live hifth.app was last uploaded before that day and still shows the panel; one more upload from today's code drops it, and that upload waits on the owner's yes.

> [!note]- What the copy of the page drawings changes, and what it does not
> The page drawings are copied once, by hand, and the copy makes three declared changes. It rounds each shape's numbers to one decimal place to make the files smaller. It repairs two verses whose labels were wrong at the source. It repairs a list of verse outlines that were drawn wrongly at the source. The copy step stops if it finds a typed-text element, a different number of repairs than its list holds, or a source file whose fingerprint is not the one we wrote down.
> The rounding moves the shapes a little. A backlog row from 2026-11-17 measured how much against the Complex's own drawing files and is still open.

> [!note]- How the word boxes are made to land on our pages
> Both drawings of the print mark the end of every verse with an ornament. For each page, the build finds the stretch and shift that lays the second drawing's ornaments on ours, and applies the same stretch and shift to its word boxes. The worst page is page 1, off by 2.7 units on a frame 235 units wide. The middle page is off by 0.09 on a frame 345 units wide.
> For the vowel signs that was not good enough: measured on 2026-08-12, the signs sat about one unit off their ink. So each sign is now placed on its own ink where the match is strong (325,508 signs), on reached ink (68), by the tilt of its line (47), or by a person (892).

### What does the data look like?

> [!warning] These rows are written by hand to show the shape. They are not copied from the app's files.

One word box: a verse, its first word's number on this page, and a box as left, top, width, height in page units.

```json
{ "2:6": { "from": 1, "boxes": [[300.0, 20.0, 18.0, 24.0]] } }
```

One vowel-sign box: the word it belongs to, its name, its box, and where the box came from (ink, reach, tilt or hand).

```json
{ "w": 1, "n": "fatha", "r": [310.0, 30.0, 4.0, 4.0], "s": "ink" }
```

One word's letter lines: the places across the word where one letter ends and the next begins.

```json
{ "2:6": { "1": [8, 15] } }
```

One look-alike link: the kind, the verse it leads to, that verse's page, and which words on each side are shared.

```json
{ "type": "mutashabih", "to": "6:10", "page": 129, "span": { "from": [3, 7] }, "toSpan": { "from": [2, 6] } }
```

## How do we know each one is right?

**The page drawings**

- *By machine:* each of the 604 files is compared with its written fingerprint. A typed-text element in a drawing is refused. Ink outside every verse outline is refused.
- *Against an outside ruler:* the Complex's own drawing files were laid over four pages, and every letter landed in place (2026-11-17).
- *By a person:* the Complex's terms were read at the source (done 2026-09-08).

**Which page each verse is on**

- *By machine:* rebuilt from the drawings and compared before every push.
- *Against an outside ruler:* a published table for the print's other edition agrees on 568 pages and differs on 36, exactly the 36 where the two editions differ (2026-08-06). An outside library's layout for our edition has all 114 surahs opening on the same page (2026-09-21). An earlier, coarser measure of the same thing gave 96 of 114 (2026-09-04); the other 18 are surahs whose heading sits at the foot of the page before.
- *By a person:* nothing asked.

**Juz, hizb and verse counts**

- *By machine:* every entry is compared with Tanzil's file at every commit.
- *Against an outside ruler:* all 30 juz starts agree with an outside library (2026-09-04).
- *By a person:* nothing asked.

**Word boxes**

- *By machine:* file fingerprints. Every word's middle must fall inside its own verse outline, with no allowance. The words must line up with a separate word-by-word grammar file kept in the repository: they do on 6,232 of 6,236 verses, and the other four are named.
- *Against an outside ruler:* the second drawing is the same edition as ours on 56 of 56 pages tried (2026-08-04).
- *By a person:* nothing asked.

**Vowel-sign boxes**

- *By machine:* file fingerprints. Every box is on the page, has a size, and sits in a verse that has an outline.
- *Against an outside ruler:* none.
- *By a person:* one sitting scored an earlier fix, a single shift for each page: of 60 signs placed by hand, 59 were nearer the shifted box (2026-08-12). The placement that ships, each sign on its own ink, was chosen later, on 2026-09-03. Of the 339 signs that ship as placed although the search for their ink ran out of room, a person has looked at 80. Every one wanted moving, by a little: the middle move was 0.68 units on boxes about five units across. The other 259 are unseen. Three sittings are owed.

**Letter lines**

- *By machine:* only a limit on the files' size.
- *Against an outside ruler:* none.
- *By a person:* pages 7, 50 and 300 were looked at when the lines first shipped. They were rebuilt on 2026-12-10 without that look; it is on the list of by-hand checks since 2026-12-22 (open question ②).

**Look-alike links**

- *By machine:* rebuilt and compared before every push. The shared words must be real words of that verse. A second word list must give the same shared words.
- *Against an outside ruler:* an outside library's whole-verse pairs: ours found 636 against its 635 (recorded 2026-09-03). Its wider set was measured on the list as it stood then (open question ④).
- *By a person:* 20 pairs against a printed mus'haf: not done.

**Typed Qur'an text anywhere in the code or data**

- *By machine:* a check at every commit refuses a running passage of scripture in any source file. Counted for this page: outside the look-alike files' hand-written notes and root labels, the shipped word, sign, letter and page files hold no Arabic letter, and the page list holds only the print's name.

> [!note]- What runs when
> **At every commit:** 32 of the repository's 36 checks, the unit tests, and the checks on the code's shape. Each check has a test of its own beside it.
> **Before every push:** the same again, the other four checks, and a rebuild of the page list, the look-alike links, the tajweed files and the root files that fails if any file differs from what is committed.
> **By hand only:** the slow rebuild of the word boxes, the vowel-sign boxes and the letter lines; the measuring of every sign against its ink, which takes about half an hour, in six parts side by side; and every outside ruler, because a ruler reads files that are not in the repository.
> **Nowhere else.** Since 2026-09-27 nothing but the publishing job runs on GitHub. Some older notes and comments still say these checks run "in CI"; they run on this laptop.

## What would notice a quiet change?

| What could change | Is its fingerprint kept? | What compares it |
|---|---|---|
| A page drawing | Yes, one for each of 604 | A check before every push, and at a commit that touches data files |
| A word-box file or a vowel-sign-box file | Yes, one for each of 1,208 | A check at every commit and every push |
| The page list, the look-alike links, the tajweed files, the root files | The files themselves | Rebuilt and compared before every push |
| A letter-lines file | No | Only the slow rebuild, which runs by hand |
| One of the four source files (the landmarks table, the look-alike list, the tajweed list, the word-grammar file) | Written in a note beside each | Nothing (open question ①). Worked out by hand on 2026-12-22, the first three match |
| The code that builds the data | No | For the page list, the look-alike links, the tajweed files and the root files, a change that alters the output shows in the rebuild before a push. For the word boxes, the vowel-sign boxes and the letter lines it shows only when someone runs the slow rebuild |
| The code that scores a person's by-eye answers | Yes, stamped on each result | Each scorer runs a test with a known answer first |

The four source files are in the repository, so a change to one is a commit somebody made, and a change that altered what ships would fail the rebuild before the push or the check on the divisions. What is missing is the cheap check that says so directly.

## How does a new source of data join?

Every source of Qur'an data enters the same way: as a named entry in one list, with what it reads, what it writes and which checks guard it. One runner drives the list. There are two entries today.

- **The one that ships.** It reads only what is in the repository and writes the page list, the look-alike links, the tajweed files and the root files. It can run with no network.
- **The one that ships nothing.** It holds a copy of an outside library in a store the owner controls, so the tools can measure ours against it. It refuses to hold any text until that item's terms are recorded as read.

Five builders run by hand outside that list: the copy of the page drawings, the word boxes, the vowel-sign boxes, the letter lines and the list of the print's words as numbers. Their outputs are committed and guarded as the table above says.

## What must a person check?

| Check | Whose | Where it stands |
|---|---|---|
| 20 look-alike pairs against a printed mus'haf | The owner | Not done. On the waiting list since 2026-12-21 |
| Vowel-sign boxes: place 60 signs by hand and compare | The owner | Done 2026-08-12, for an earlier fix (one shift for each page): 59 of 60 nearer the shifted box |
| Vowel-sign boxes: the 339 signs whose search for ink ran out of room | The owner | 80 seen, all wanted moving by a little; 259 unseen |
| Vowel-sign boxes: choose by eye between our box and the old one | The owner | Not sat. Two tries on 2026-08-12 were given up early |
| Vowel-sign boxes: the same on pages the fix was not worked out on | The owner | Never sat |
| Vowel-sign boxes: say what kind of wrong each doubtful box is | The owner | Partly sat. The nine sittings so far placed 892 signs; the list of by-hand checks still holds it open |
| The outside library's rulers: read each one's terms, and confirm each saved copy holds no Qur'an text | The owner | Not done |
| The Complex's terms, read at the source | The owner | Done 2026-09-08 |
| The held copy of the outside library: terms read, and kept out of the app | The owner | Done 2026-09-08 |
| Tajweed colours, by a qualified reciter | A reciter | Not asked yet. The colours are left out of the first store release |
| Letter lines: a sample looked at by eye | Whoever rebuilds them | Pages 7, 50 and 300 were looked at when the lines first shipped. Now on the list of by-hand checks, to be done again after a rebuild |
| Page 62 of a printed mus'haf: which juz does its heading name? | The owner | Owed by the page-bar decision. Now on the list of by-hand checks |

### What stands between today and shipping?

For the first App Store release, the data on this page is the data that ships: the release carries the seven kinds in the first table and neither of the two left-out ones. The machine checks ran and passed at each commit of this page. The by-hand checks above that are not done do not stop an upload by any rule we have; the list of by-hand checks marks the 20 look-alike pairs as holding up the website's 1.0 release. One leftover is known. The look-alike files hold six hand-typed "same root" links, hidden while the panel is off, and in a copy built like the store release two of them still show in the list that a swept passage opens. The fix is written and waits on the owner's yes to re-take one saved comparison picture (waiting-list row D9). Whether to upload at all is the owner's yes, which this page does not give.

## Open questions, and what would answer each

### ① The fingerprints written beside four source files are compared by nothing. Should a check compare them at every commit? · **open**

Each of the four source files has its fingerprint written in a note beside it. No check reads the note and compares. Three of the four match today when worked out by hand. What would answer it: one small check that reads each note's fingerprint and fails when the file beside it differs, with a test. Backlog row `source-fingerprints-compared-by-nothing`.

### ② The lines between a word's letters have no guard of their own. Give them one, and look at a sample · **open**

The letter-lines files have no fingerprint file and no check beyond a size limit. A changed file would be noticed only by the slow rebuild, which runs by hand. The decision that chose this way of showing letters asked for a sample to be checked by eye first. Pages 7, 50 and 300 were looked at when the lines first shipped; the lines were rebuilt on 2026-12-10 and nothing asked for the look again. What would answer it: a fingerprint file and check like the ones the word boxes have. The by-eye sample is now on the list of by-hand checks. Backlog row `letter-lines-have-no-guard`.

### ③ The file meant to hold the look-alike links a hafiz has read holds three links carried over from a design mock. Say so where it is used · **open**

One check exists to hold every link a person has confirmed or rejected against a printed mus'haf, so a rejected link can never come back. Its file holds three entries, dated 2026-07-20. Each is marked as carried over from the first design mock's hand-picked examples, and the file's own note says "not yet a hafiz sign-off". The check passes, and its own words say it protects a reader's verdicts. What would answer it: the owner's 20 pairs, entered as real verdicts; until then the check's words should say that no entry is a hafiz's reading. Backlog row `read-links-file-holds-placeholders`.

### ④ The outside measures of the look-alike list describe the list as it was in September. Measure today's list and save the result · **open**

The saved measures were made when the app had 3,781 links (2026-09-04) and 2,994 links (2026-09-03). It has 4,158 today. A newer measure was run on 2026-12-21 for [the look-alike page](look-alike-verses.md), and its numbers are written only there. What would answer it: run both measures on today's list and commit the results, so the page and the saved files agree. Backlog row `look-alike-measures-are-of-older-lists`.

### ⑤ A stranger cannot follow the recipe for re-scoring a by-eye sitting: one of its commands does not exist. Fix it and try it from a clean copy · **open**

The trust note tells a stranger how to re-score the one sitting that can be re-scored. Its third command names a build step that the repository does not define. The same line says the downloaded pages are checked against a fingerprint when fetched; the fetch works one out and compares it with nothing. What would answer it: correct the command, then follow the recipe from a fresh copy of the repository on this laptop and write down what happened. Backlog row `rescore-recipe-cannot-be-followed`.

### ⑥ Several older notes and comments about this data say the opposite of what the app does. Bring them up to date · **open**

The long note on where vowel signs sit opens by saying its fix is not applied and nothing ships; the fix is applied and 604 files ship. The note that maps the data build counts 15 scripts and 23 checks; there are 125 and 36. Older backlog rows and a second note still say the vowel-sign files do not ship. Several comments in the code say "CI" for checks that run on this laptop, and some say tajweed is kept in the store build. One by-hand check, a look at page 62 of a printed mus'haf to see which juz its heading names, was owed by a decision record and on no list; it is on the list of by-hand checks now. None of these notes is linked from this page, for that reason. What would answer it: a dated correction at the top of each note, and the comments fixed. Backlog row `data-notes-say-the-opposite`.

### ⑦ A build without the "same root" panel told the reader it was built on the word-root corpus, under the GNU GPL. Was that still true of what it ships? · **fixed**

**What it changes for a hafiz:** nothing in revision. The app no longer tells its reader, or Apple's reviewer, that it carries data it does not. Fixed in the code on 2026-12-23; no reader has a build with it, and hifth.app shows the old list until its next upload.

It was not true. The list of sources in settings already left out the tajweed colours and the recitation when a build left those out. It now leaves out the word-root corpus the same way. A build with the panel names it, as the corpus's terms ask.

| What a build without the panel carries from the corpus | How it is known |
|---|---|
| The root files | none: every such build deletes them as it is made. Looked on 2026-12-23: the website build and the app's copy hold no such folder, and the offline list names no root file |
| The table that lines the corpus's words up with the print's | none: it is made from the corpus, kept in the repo for the builders, and put in no build. Only the root builder, the builder of the table itself, probes, tests and the letter cutter's comparison mode (off unless asked for) open it. Read from the code on 2026-12-23 |
| Every other data folder | none: each rebuilds byte for byte with the corpus's file locked (the inventory of 2026-12-21). The quick rebuild ran in the push check of 2026-12-23. The slow one (word boxes, mark places, letter lines) was not rerun; those folders have not changed since 2026-12-10 |

| Looked at on 2026-12-23 | Sources named in settings |
|---|---|
| iPhone simulator, a build of the earlier branch without the panel | the corpus among them |
| iPhone simulator, a build made as the store build is (no panel, no tajweed colours, no recitation) | four: the page print, the look-alike list, the divisions, the word positions |
| The website build, in the test browsers | six: those four, the tajweed colours and the recitation |

- One test was seen failing first: a build without the panel does not credit the corpus and keeps every other credit. The browser tests that used to look for the corpus's row now check it is gone; they were changed after the fix, so they are guards.
- The sources page on hifth.app still names the corpus, on purpose: it lists what the project is built on, and the project still holds that data for the day the panel returns. The page now says the app's own list leaves out any source whose feature a build does not carry.
- The guide's picture of the credits was re-taken, and the by-hand check beside it says which builds list the corpus.

Backlog row `source-list-names-corpus-without-roots`, closed.

### Corrected the day this page was written

- **The look-alike page** said its largest file is about 4 KB. That is its size once squeezed for sending; on disk the largest is 384 KB. The page now says so.
- **The decision record on whole-verse twins** says the twins are found in the word-grammar data. Since 2026-09-26 they are found from the print's own words. The record now carries a dated line saying so; what was decided is left as written.
- **The page on the store upload choice** said the upload check still read an older decision and "that change is not made yet". It is made: the check reads this choice. The page now carries a dated line.

### Already asked on other pages

- **Could someone quietly change the checking code without us noticing?** Open, with two parts left: a second person sitting the same by-eye trials, and a second measuring tool written separately from the first.
- **The vowel signs that ran out of room and still ship as placed:** 259 of 339 unseen. Blocked on a person's sittings.
- **What the look-alike list lacks** against a larger outside catalogue of repeated phrases: measured, not acted on ([the look-alike page](look-alike-verses.md), its open questions).
- **Does a table of which page a verse is on carry its source's terms?** Open, a question for whoever reads the licences. This page adds nothing to it.
- **Tajweed colours on the exact letter, and working the rules out ourselves:** both open ([the two left-out features](left-out-features.md)).
- **The root table and the panel coming back:** open ([the root table's page](own-root-table.md)).

## What is this not settling?

- Whether any source's terms allow a use. The sources record and the open licence questions hold that.
- Whether to upload a build to Apple, or hifth.app again.
- Which of the six gaps to close first. They are on the backlog; none names a goal yet.
- Anything about the private demo's material, which is outside this page.
