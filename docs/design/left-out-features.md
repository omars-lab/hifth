# What would the "same root" panel and the tajweed colours look like back in the app, and what does each one need?

*Written 2026-12-21 for the owner's ask of that day: a design for bringing back the two features the first App Store release leaves out, with pictures of each switched on, what it does, what feeds it, a sample of the data, and the checking it needs.*

*This note is the record. Its page is [left-out-features.html](left-out-features.html), on the site at <https://design.hifth.app/docs/design/left-out-features.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are retaken by `scripts/shoot-left-out-features.mjs`.*

> [!tip] Short version
> **Two features are out of the first App Store release:** the "same root" panel and the tajweed colours ([the owner's choice of 2026-12-21](store-upload-licence-choice.md)). Each rests on someone else's data, and each licence clashes with Apple's store terms.
> **Each comes back the same way:** data we may ship, checked by a person qualified to check it. The app's side is built already; both pictures below are the real app.
> **Roots:** our own root table is drafted from two open sources that ask only for credit. 1,601 words wait for a person who knows Arabic roots. One licence label needs a written answer from its authors (below).
> **Tajweed:** two roads. A written yes for today's data, or our own rules worked out from the print's own marks and checked by a qualified reciter. Today's colours also only mark a whole verse; the decided target is the exact letter.
> **No book was found that can be bought to power either one.** A book is what a scholar checks against. [The research](../research/2026-12-21-roots-tajweed-sources-consolidated.md) lists the books and data sets, and what each licence page says.

```mermaid
flowchart LR
  r1["ROOTS<br/>Our own root table,<br/>drafted from open sources"] --> r2["A person settles<br/>1,601 words"] --> r3["A scholar looks<br/>at the result"] --> r4["The panel is back<br/>in every build"]
  t1["TAJWEED<br/>Today's data with a written yes,<br/>or our own rules from the print's marks"] --> t2["Each rule tied to<br/>its printed letter"] --> t3["A qualified reciter checks<br/>samples and exceptions"] --> t4["The colours are back<br/>in the store app"]
```

## What do the words on this page mean?

- **Root:** the three or four letters a family of Arabic words is built on. *Kataba* (he wrote), *kitab* (a book) and *maktub* (written) share the root ك ت ب.
- **Tajweed:** the rules of reciting the Qur'an correctly.
- **Madd, ghunnah, idgham, qalqalah:** four of those rules: lengthening a vowel, a nasal hum, merging one letter into the next, and a slight bounce on five letters.
- **Hafs:** the way of reciting most of the world follows, and the one the app's mus'haf prints.
- **Mus'haf:** a printed copy of the Qur'an. The app shows the Madinah print page for page.
- **Hafiz:** a person who has memorised the Qur'an. *Huffaz* is the plural.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **With the "same root" panel,** a word that trips the memory can be traced: every verse that uses the same root, nearest page first. It is the second way verses resemble each other, after the look-alike verses the app already links.
> **With the tajweed colours,** a hafiz revising alone sees where a rule falls before reciting the line. With colours on the exact letter, the mistake pen and the colours speak about the same letter.
> **Without them,** nothing else is lost: the pages, the look-alike verses, the marks, the bookmarks and the revision record are the same.

## The "same root" panel

### What does it look like switched on?

![A verse chosen on page 8, and under it the list of verses that share one of its roots, each with a button to go there](left-out-features/roots-list.png)

*The real app, built the way the store copy is built, with the panel switched on. The list here is drawn from the root files the panel used until 2026-12-15, which come from [the Quranic Arabic Corpus](https://corpus.quran.com). It shows the panel, not the data it will come back with.*

> [!note]- The same on a phone
> ![The same list on a phone: the verse stays in sight above the list](left-out-features/roots-phone.png)

### What does it do?

- Choose a verse. One button opens the list of its roots.
- Each root is a row: its letters, and how many verses and words use it. Today's data also groups the verses by word form; our own table will not at first.
- Each verse under a root has a button that goes to it. The nearest pages come first, because that is how a hafiz's memory is laid out.
- Choose a few words, not the whole verse, and the list narrows to the roots of those words.

### What feeds it?

```mermaid
flowchart LR
  g["An open grammar of the Qur'an<br/>MASAQ v5: splits each word"] --> p["An open word analyser<br/>Camel Morph: proposes roots"]
  p -- "one root" --> t["Our root table<br/>word position → root"]
  p -- "none, or several" --> h["A person settles it"]
  h --> t
  t --> v["The public root validator<br/>checks the table against itself"]
  v -- "flags" --> h
  t --> b["Build step: two sets of small files<br/>verse → its roots, root → its verses"]
  b --> a["The panel, on the device.<br/>No server, works offline"]
```

Nothing runs on a server. The table is made on the laptop, the build turns it into small files, and the app downloads a file only when a reader opens the panel. The table holds word positions and root letters only, never the words, so it carries no Qur'an text. The plan in full is [the root table's own page](own-root-table.md).

### What does the data look like?

> [!warning] These rows show the shape only
> They were written by hand for this page. They are not taken from any data set, and no scholar has checked them.

| Chapter | Verse | Word | Root | Who settled it | From which book |
|---|---|---|---|---|---|
| 2 | 2 | 2 | ك ت ب | the two open sources agreed | none needed |
| 2 | 2 | 4 | ر ي ب | a reviewer | the reference the scholar names, with its page |
| 2 | 2 | 3 | *no root* | a reviewer | a particle: the reviewer says so, and the panel skips it |

The last two columns do not exist yet. Today the table holds the first four. The two are proposed here so that a scholar can trust a row without redoing it, and so that a reader who disagrees can see what it rests on.

### What must a person check?

| What | How many | Who can do it |
|---|---|---|
| Words the two open sources could not settle to one root | 1,601 | someone who knows Arabic roots |
| A blind sample: the draft's answers are hidden, the person answers, and the two are compared | 88 words | the owner, or the same person |
| Words with two roots a scholar could defend: which one the panel shows, or both | counted during the review | a scholar |
| Names and words borrowed from other languages: a root, or "none" | counted during the review | a scholar |
| A random sample of the words the sources agreed on | to be set with the scholar | a scholar |

### What stands between today and the panel coming back?

The seven steps are drawn on [the root table's page](own-root-table.md#the-panel-is-off-for-now-how-does-it-come-back). The first is the owner's: the 88-word blind check. None of them waits on a permission.

**One point is open.** The open grammar we use to split each word has a newer version that is labelled "non-commercial". We hold the version before it, which is labelled for any use with credit, and its authors' papers name a third label. Which one covers the file we hold is not ours to say. An email to the authors would settle it; [a draft is ready](store-permission-emails.md). The roots themselves do not come from that grammar: it has no root column.

## The tajweed colours

### What does it look like switched on?

![Page 8 with each verse tinted by its main tajweed rule](left-out-features/tajweed-on.png)

*The real app, built the way the store copy is built, but with the colours left in. Rule data: quran-tajweed by Collin Fair, CC BY 4.0.*

![The key: seven rule families, each with a colour, a dash pattern, a letter and its Arabic name, and how many verses on this page carry it](left-out-features/tajweed-key.png)

**Read the key's first line: the layer says of itself that no hafiz has checked it.** It colours a whole verse by one rule, the rarest on it. That is what the app can do today, not what was decided.

> [!note]- The same page as the store app shows it, with no colours
> ![Page 8 with no colours](left-out-features/page-plain.png)

### What was decided, and is not built?

On 2026-08-19 the owner chose to colour **the exact letter a rule lands on** ([the choice and its drawings](mark-granularity.html)).

![A drawing from that choice: one word, with a grey box on the small mark above its first letter and an orange bar on the small upright stroke that lengthens a vowel](left-out-features/tajweed-by-letter.png)

*A drawing, not the app. It was drawn for the 2026-08-19 choice.*

### What does it do?

- One switch in the top bar turns the colours on or off. The reader's choice is remembered.
- Seven rule families each have a colour, a dash pattern and a letter, so colour is never the only sign.
- The key opens beside the page and counts the verses on that page for each family.
- The mistake pen uses the same seven names, so a mistake marked "madd" and a madd colour mean the same thing.

### What feeds it?

```mermaid
flowchart LR
  src["Rule data<br/>verse → rule → where in the verse's text"] --> fold["Build step: 18 rule names<br/>fold into 7 colour families"]
  fold --> files["One small file per chapter"]
  files --> app["The app tints each verse<br/>by its rarest rule"]
  shapes["Verse shapes on each page<br/>from the print"] --> app
  letters["Letter dividing lines<br/>from the print's own ink, for the words<br/>the cutter could cut safely"] -. "built, not yet used for colours" .-> target["Decided target:<br/>the exact letter"]
  files -. "text position → printed letter:<br/>built 2026-12-23, not yet used by the app" .-> target
```

Nothing runs on a server here either. The gap is the dotted part. The rule data counts characters in a typed text. The app draws a printed page. Since 2026-12-10 the build knows where one printed letter ends and the next begins, for most words on every page; a word it cannot cut safely is left whole, never guessed. Since 2026-12-23 the build can also say "this place in the verse's typed text is that printed letter" (question ① below has what it measured). The app does not use it yet: it still tints a whole verse.

### What does the data look like?

> [!warning] These rows show the shape only
> They were written by hand for this page. They are not taken from any data set, and no reciter has checked them.

| Chapter | Verse | Rule | Where, in the typed text | What the app does with it today | What the decided target adds |
|---|---|---|---|---|---|
| 2 | 49 | ghunnah | word 3, letter 1 | tints the whole verse, if this is its rarest rule | page 8, line 1: that one printed letter |
| 2 | 49 | madd, two counts | word 4, letters 1 to 2 | the same | page 8, line 1: those printed letters |
| 2 | 50 | qalqalah | word 2, letter 3 | the same | page 8, line 3: that one printed letter |

Today's data gives the place as a count of characters from the start of the verse's typed text. Words and letters are used here because they are easier to read.

### What must a person check?

| What | Who can do it |
|---|---|
| The rule list and each rule's name, in Arabic and English | a qualified reciter |
| Which way of reciting Hafs the app follows, and so how long each madd is | a qualified reciter |
| The words no general rule covers: the known exceptions | a qualified reciter |
| A sample of every rule, on the page | a qualified reciter |
| Then a read of each page with the colours on | a qualified reciter, or two |
| The colour key: does each colour mean what a student has been taught? | a teacher of tajweed |

### What stands between today and the colours coming back in the store app?

| Road | What it needs | What it leaves open |
|---|---|---|
| **A written yes for today's data** | The owner sends the drafted email to the data's author ([the drafts](store-permission-emails.md)). | The data's own notes say it was built using information from a publisher's coloured mus'haf, among others. Whether a yes from the author covers that is not ours to say. Still whole verses only, still unchecked. |
| **Our own rules, from the print's own marks** | A build step that works out each rule from the marks the Madinah print already carries. Then a reciter's check. | Weeks of building, and a reciter's time. |

Both can go on at once. The email costs nothing.

## Can a book or a data set be bought to power either one?

None was found. Two researchers looked without seeing each other's work, and a third reopened their sources ([the checked answer](../research/2026-12-21-roots-tajweed-sources-consolidated.md)). This is a report of what was found, not legal advice.

| | Roots | Tajweed colours |
|---|---|---|
| **A book to buy** | Concordances exist that list every word under its root. None was found as data, and none gives a right to build app data from it. | A fully coloured mus'haf exists in print. Its publisher reserves all rights and says the colour idea is patented. |
| **What a book is for** | The reference a scholar checks against, and the book each ruling names. | The same. The rules themselves are taught in teaching poems that are centuries old. |
| **Ready-made data** | The data sets found with a root for every word carry the GPL, the Quranic Arabic Corpus's terms, or no stated licence. | Three data sets name that publisher's coloured mus'haf as a source, today's among them. The others forbid shipping inside an app, show no licence, or carry a label that could not be confirmed at its source. |
| **What the research points to** | Our own table, checked by a person against a named book. | Our own rules and our own colours, checked by a qualified reciter. |

- **No project was found that says a qualified reciter checked its letter-by-letter tajweed data.** Ours would be the first check we know of.
- **Which book?** That is the first question for the scholar. The research lists the candidates in Arabic with what each covers.
- **What we do not copy:** any publisher's coloured pages or its set of colours.

## How would a shaykh check all this?

Two pages hold it: [what to ask a shaykh](shaykh-consultation-guide.md), and [the review tool a shaykh could use](shaykh-review-tool.md).

## Open questions, and what would answer each

The "same root" panel's seven steps are on [the root table's page](own-root-table.md#the-panel-is-off-for-now-how-does-it-come-back), with their own backlog rows. The next one is the owner's. The two below are new.

### ① Can each tajweed rule be put on its exact printed letter? · **open**

**For most places, yes, in the build. The app does not draw it yet, and no reciter has looked.** The step is built (2026-12-23) and was run over every place in today's rule data. It is the same step whichever road the data takes. Backlog row `tajweed-colours-on-the-letter`.

```mermaid
flowchart LR
  all["60,057 places<br/>in the rule data"] --> a["47,049 on letters<br/>the build can outline"]
  all --> b["2,961 on a letter in a word<br/>the letter cut left whole"]
  all --> c["10,039 on signs only,<br/>no letter (9,021 are<br/>the two-count madd)"]
  all --> d["8 on no word"]
```

*Counted 2026-12-23 by the build's own measurement, which saves counts and verse numbers only.*

> [!note]- What was checked, what was not, and what is still open
> - **Checked first, and it must be zero:** for each of the 81,775 words in the letter files, the dividing lines are one fewer than the letters this step counts. None disagree. That shows the step numbers words and letters the way the letter cut does.
> - **Checked by eye, by Claude and not a reciter:** page 7 was drawn with the letters of five rules filled (qalqalah, ghunnah, the lam that is not sounded before a sun letter, ikhfa, idghaam with ghunnah). Each filled letter was a letter that rule is about. A place that crosses two words filled the end of one and the start of the next.
> - **Checked by eye, the hard case:** in 28 places the letter's number depends on how letters are counted, because the typed text spells one printed letter as two. Four of them were drawn (pages 89, 97, 294, 450). In all four the number counted on the print's own spelling is the letter the rule is about.
> - **Found while looking, a fault in the letter cut, not in this step:** in one of those four words the cut puts two letters in one region, so the fill covers both. It is question ③ below.
> - **Not checked:** any other page, and whether a reciter would point to the same letter. That check is parked on the manual-testing list.
> - **Not to be trusted:** 102 places sit in ten verses where the typed text and the print are known not to line up. 71 of them are inside the 47,049.
> - **The opening line of a surah gets no colours from this data.** The rule data has no place inside it, in any of the 112 surahs that have one before verse 1.
> - **Open, signs:** a place that covers only a sign (a small madd letter, a vowel) has no letter to fill. The letter under the sign has dividing lines for 8,977 of the 10,039. And 5,332 of the 47,049 cover a letter and a sign on another letter besides; filling letters alone draws only part of those. Whether to fill the letter under the sign, or draw the sign itself, is a choice to build and look at.
> - **Open, whole words:** for the 2,961, fill the whole word or nothing.
> - **Open, the app:** nothing in the app reads this yet.

### ② Can we work out the tajweed rules ourselves from the print's own marks? · **open**

A rough build on a few pages first, set beside today's data to find where the two differ. The differences are what a reciter is asked about. Backlog row `tajweed-own-rules`.

### ③ How often does the letter cut put two letters in one region? · **open**

**On two pages, at least 18 of 284 cut words are cut wrong. Over the whole print: not measured.** Counted by eye on 2026-12-23 on pages 7 and 89, among 31 words (thirteen with the least ink in one region, and the first eighteen whose lines moved under a trial mend); the other 253 were not looked at. In each, two letters share one region and a small piece of one letter has a region to itself. A colour on the letter, and the reader's own mark on a letter, both draw the region.

```mermaid
flowchart TD
  bad["Thirteen badly cut words looked into"] --> nine["Ten: a run of letters ends in a long flat tail,<br/>and the cut takes the tail's row for the writing line"]
  nine --> tip["It cuts the tail's tip off,<br/>and two letters share a region"]
  bad --> four["Three sit on the right line already"]
  four --> unknown["Cause not checked"]
```

- **One cause is found,** checked by the cutter's own numbers on one word and seen in nine more.
- **A mend is built and is off.** On the two pages it mended three words, bettered six and made one right cut wrong, among 25 looked at. In three of the six a dot still goes to the neighbouring letter. The letter files that ship are unchanged.
- **A count of regions with almost no ink does not answer the question.** It finds some bad cuts and misses others.

What would answer it: every word of a few pages looked at, old cut beside new. Backlog row `letter-cut-two-letters-one-region`.

## What is this not settling?

- **Any licence question.** Why each feature is out, and what a permission would have to say, is on [the choice page](store-upload-licence-choice.md). This page adds no reading of its own.
- **Who the scholar is,** and whether they are named in the app.
- **The colours themselves.** Whose colours they are, and whether a reader may change them, is [its own page](tajweed-colours.html).
- **Other ways of reciting.** Everything here is Hafs, as the Madinah print is.
