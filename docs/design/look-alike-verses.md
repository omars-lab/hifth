# What does the app show a hafiz about the verses that look like the one they are on, and what is it built from?

*Written 2026-12-21. It is the third of the feature design pages the owner asked for that day ([the list](feature-design-pages.md)): pictures of the feature, what it does, what feeds it, a sample of the data, the checking it needs, and what is still open. It serves no goal of its own; it is here because look-alike verses are the reason the app exists.*

*This note is the record. Its page is [look-alike-verses.html](look-alike-verses.html), on the site at <https://design.hifth.app/docs/design/look-alike-verses.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are taken by `scripts/shoot-look-alikes.mjs` from a copy of the app built the way the first App Store release is built.*

> [!tip] Short version
> **Choose a verse and the app offers the verses a hafiz could slide into from it.** It shows the words the two share, lays both verses side by side as printed, takes you to the other one, and brings you back.
> **It is shipped:** in the website today, and in the build for the first App Store release. Nothing on this page waits on a licence or a permission.
> **4,158 links join 1,631 verses.** The pairs come from one outside list, the work of a qari, credited in the app. The shared words and the word-for-word twins are worked out from the printed page itself.
> **The reader adds their own:** a Jump tool records where their memory really went. That record stays on their device.
> **What is still owed is checking by a person:** 20 pairs against a printed mus'haf (the owner's), and a look at 668 verses that a larger outside catalogue pairs with one to three others and our list leaves out.

```mermaid
flowchart LR
  today["TODAY<br/>Shipped: the website<br/>and the store build"] --> a["A person checks 20 pairs<br/>against a printed mus'haf"] --> a2["We can say the pairs are true,<br/>not only well-formed"]
  today --> b["Someone looks at the 668 verses<br/>a larger catalogue pairs closely<br/>and our list leaves out"] --> b2["The ones a hafiz confuses<br/>join the list"]
  today --> c["The reader marks<br/>their own jumps"] --> c2["Their own weak places,<br/>kept on their device"]
```

## What do the words on this page mean?

- **Verse (ayah):** one numbered sentence of the Qur'an. 2:48 is verse 48 of surah 2.
- **Surah:** a chapter of the Qur'an. There are 114.
- **Look-alike (mutashabih):** a verse worded so much like another that a hafiz reciting one can slide into the other.
- **Twin:** two verses that are the same word for word, in two places.
- **Passage:** a run of verses in a row. Some look-alikes are a whole passage that resembles another passage.
- **Mus'haf:** a printed copy of the Qur'an. The app shows the Madinah print page for page.
- **Hafiz:** a person who has memorised the Qur'an. *Huffaz* is the plural.
- **Pause sign:** a small sign in the print where a reciter may stop.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> A slip between look-alikes is hard to notice: the recitation carries on, fluently, in the wrong place. A printed mus'haf cannot say "this verse has a near-copy 12 pages on". The app says it on the verse itself, shows exactly which words are shared and which differ, and gets them to the other verse and back in two presses. Their own jumps, marked as they happen, become a map of where to drill.

## The look-alikes of a verse

### What does it look like?

![Two pages of the mus'haf side by side with one verse washed in orange, and two small round buttons beside the page, one reading 2 and one reading 1](look-alike-verses/buttons.png)

*The real app: a copy built the way the first App Store release is built (no recitation, no tajweed colours, no "same root" panel). The page artwork is the King Fahd Complex's Madinah print. Verse 2:48 is chosen. The two buttons beside the page say it has two links in its own surah and one in a later surah.*

![The same pages with a list open over the left page: two rows, each naming a verse, with a line of reason under the name and an arrow button; one row is opened and shows both verses cut from the print, shared words washed green and differing words washed ochre](look-alike-verses/compare.png)

*Same build. One button is opened into its list, and the row for 2:123 is opened. Both verses are shown as the print has them, cut from their own pages: the words they share are green, the words that differ are ochre. The line under the row's name is a note written by hand for this pair. The look-alike pairs come from [Quran_Mutashabihat_Data](https://github.com/Waqar144/Quran_Mutashabihat_Data), built on the work of Qari Idrees Al-Asim.*

![Another page of the mus'haf, with verse 2:123 washed in orange, and at the foot of the screen two labels: the verse arrived at, and beside it the verse left behind](look-alike-verses/landed.png)

*Same build, after the row's arrow is pressed: the app has turned 12 pages to 2:123 and washed it. The label at the foot on the right, 2:48, is the way back.*

> [!note]- A passage that resembles this verse, and a word-for-word twin inside it
> ![A list of two rows over the page: the first names a run of four verses in another surah and says which verse in it is most alike; the second names that one verse and carries a small label reading twin; both show the shared words cut from the print](look-alike-verses/list.png)
> *Same build, verse 15:30. The outside list pairs it with a passage in surah 38. The app adds which verse inside the passage is most alike, shows the shared words before the row is opened, and marks the verse that is the same word for word as a twin.*

> [!note]- The same on a phone, and the other layout a reader can choose
> ![A phone: the page above, the chosen verse in sight, and the list in a sheet under it](look-alike-verses/phone.png)
> ![A computer: the look-alikes as a section inside the drawer under the chosen verse, with no buttons beside the page](look-alike-verses/drawer.png)
> *Same build. On a phone the list is a sheet under the page. The second picture is a setting in the info panel: the look-alikes sit in the verse's own drawer and the buttons beside the page go away.*

### What does it do?

- **Choose a verse.** Buttons appear beside the page, one for each direction: in this surah, in earlier surahs, in later surahs. Each carries a count.
- **Open a button.** Each row names a verse or a passage, and says why it is there: the words the two share, cut from the print; or that the shared words come more than once; or that the next verse is what tells them apart.
- **Open a row.** Both verses sit one above the other as printed, shared words green, differences ochre. Where two verses differ by a single vowel sign, that one sign is coloured ([decided 2026-09-23](../decisions/diff-mark-tint.md)).
- **Press the arrow.** The app turns to the other verse and washes it. The verse you left stays as a label at the foot; one press returns you.
- **Send it.** A link to a verse can open with its look-alikes already showing.

### What feeds it?

```mermaid
flowchart LR
  list["An outside list of pairs<br/>(a qari's work, pinned to one version)<br/>verse numbers only"] --> build
  seed["Notes written by hand<br/>for nine verses"] --> build
  print["The printed page's own words,<br/>as numbers: same number, same letters"] --> build
  build["One build step, on this laptop:<br/>make every pair work from both ends,<br/>find the shared words,<br/>find the word-for-word twins"] --> files["114 small files, one per surah:<br/>verse numbers and word positions.<br/>No Qur'an text"]
  files --> app["The app, on the device:<br/>cuts the shared words<br/>out of the page's own artwork"]
```

Nothing runs on a server. The files are built once, shipped inside the app, and read on the device. The largest is about 4 KB.

> [!note]- Where each part comes from, and what each one's terms are
> | Part | Where it comes from | Terms |
> |---|---|---|
> | Which verses pair with which | [Quran_Mutashabihat_Data](https://github.com/Waqar144/Quran_Mutashabihat_Data) by Waqar144, pinned to one version: 1,344 entries. Its author describes it as the look-alikes that most often confuse huffaz, not an exhaustive list, built on the work of Qari Idrees Al-Asim | Free to use; the author asks for a mention. The app's credits name the project and the qari |
> | The words two verses share | Worked out by us, from the printed page's own word list, held as numbers ([decided 2026-09-26](adjacency-span-source.html)) | The print's word list is released free for any lawful use; credited as a courtesy |
> | Word-for-word twins | Worked out by us from the same word list: verses of four words or more that are identical ([decided 2026-09-03](similar-ayah-enrichment.html)) | Same |
> | The line "the next verse tells them apart", and notes on nine verses | Written by hand in the build step | Ours |
> | Which thirtieth of the Qur'an a verse is in | The Tanzil project's table of where each part begins | Creative Commons Attribution; credited |
>
> The look-alike files rebuild byte for byte with the grammar data the store may not carry locked away, so none of it reaches this feature.

### What does the data look like?

> [!warning] These rows show the shape only
> Written by hand for this page, from the two verses in the pictures above. A row holds numbers and, on a few pairs, a short hand-written note. It never holds a verse's text.

| From | To | Page of the other verse | Words shared, by position | Twin? | Why it is listed | Note |
|---|---|---|---|---|---|---|
| 2:48 | 2:123 | 19 | words 1 to 13 here, words 1 to 13 there | no | shared words in one place | a hand-written line on what differs |
| 15:30 | 38:72 to 38:75 | 457 | words 1 to 4 here; most alike inside the passage: 38:73 | no | a passage | none |
| 15:30 | 38:73 | 457 | words 1 to 4 here, words 1 to 4 there | yes | same word for word | none |

What ships, counted from the files on 2026-12-21:

| | Count |
|---|---|
| Look-alike links, counting each direction | 4,158 |
| Pairs | 2,079 |
| Verses with at least one | 1,631 of 6,236 |
| Surahs with at least one | 88 of 114 |
| Links that carry the words shared, in one place on each side | 3,744 |
| Links whose shared words come more than once | 153 |
| Links that are alike with nothing longer than a word in common | 260 |
| Links marked word-for-word twins | 1,233 |
| Links that name a passage | 101 |

> [!note]- Eight more links come from the hand-written notes, and six of them no reader of the store build sees
> **One pair is joined by meaning, not wording** (two links). It shows in the list like any other row, with a hand-written line saying the theme the two share.
> **One small family of three verses is joined by a shared root word** (six links). These show only inside the "same root" panel, which the first store release leaves out. The root is one word, typed by hand in the app's first sketch. Whether these six should leave the files while the panel is off is ② below.

### What must a person check?

| What | How many | Who can check it | Where it stands |
|---|---|---|---|
| That a listed pair really is one a hafiz confuses | 20 pairs, drawn so every kind of link is looked at | Anyone with the same print in their hands; a hafiz or a teacher judges best | **Not done.** It is on the list of checks only a person can make, and it is the owner's |
| That a verse marked "twin" is the same word for word | 74 groups of identical verses | A machine finds them; a person looked at each pair drawn on [the decision's page](similar-ayah-enrichment.html) | Done for the drawn pairs. That look caught one pair a score alone would have mislabelled |
| That the green and ochre land on the right words | Every pair | A test compares the shared words with those found from a second word list, on every run of the tests | Automated |
| What the list leaves out | 1,276 verses a larger outside catalogue has and ours lacks | Someone who can say "a hafiz would slip here" | Measured, not acted on: ① below |

> [!note]- How "what the list leaves out" was measured
> A larger catalogue of repeated phrases, from the Quranic Universal Library, was read once as a ruler. Nothing of it ships. It records every repeated run of words mechanically; our list is hand-picked for what a hafiz confuses. So the two are different kinds of thing, and a close match was never the aim.
>
> | Measured again for this page (the saved result is dated 2026-12-22) | Verses |
> |---|---|
> | In the catalogue | 2,232 |
> | In ours | 1,631 |
> | In both | 956 |
> | Only in ours | 675 |
> | Only in the catalogue | 1,276 |
> | of those: its phrase recurs in only 2 to 4 verses | 668 |
> | of those: its phrase recurs in 5 to 10 verses | 314 |
> | of those: every phrase it is in recurs in 11 verses or more | 294 |
>
> The 294 are left out on purpose: a closing formula that recurs in dozens of verses is not a place a hafiz jumps between two. The 668 are the ones worth a person's look.

### What stands between today and shipping?

Nothing. It is in the website and in the first store release's build. The app's credits name the outside list and the qari it builds on, and the files carry their own credit note.

## The reader's own jumps

### What does it look like?

![A page of the mus'haf with a small red count beside one verse's number and a thin wavy red arrow by it, and a card listing two other verses, each with how many times and when, and buttons reading Go, Again, Beaten, A mistake, Dismiss and Delete](look-alike-verses/jumps.png)

*Same build. The jumps in this picture are made up for the page: a reader's real jumps are kept on their own device and are in no build. A small red count sits by the number of verse 2:58: this reader has jumped from it to two other verses. Pressing the count lists them.*

### What does it do?

- **Mark a jump.** With the Jump tool, press on the word where your memory left the verse and drag a little. A wavy arrow is drawn and a short list asks where you went, the look-alikes first.
- **See it afterwards.** The verse's number carries a small red count of the different verses you have jumped to from it. The same count can sit at the next pause sign.
- **Work on it.** The list says how often and when. From it you can go to the other verse, add one more time, mark the jump beaten, or delete it.
- **Keep it private.** The record is stored on the device. It leaves only when the reader presses a button that says what goes and where.

The design, with the owner's choices, is in [the Jump tool's own note](confusion-jumps.md). Whether saved arrows stay on the page or show only when asked is a setting ([the two ways, drawn](jump-arrows-options.md)).

### What feeds it?

Only the reader. Each jump is saved as: the verse and word it left from, the verse it went to, and each time it happened. The look-alike links above are used to offer likely answers. Nothing is sent anywhere, and no server is involved.

### What must a person check?

Nothing in the data: it is the reader's own. Browser tests cover marking a jump, the count by the verse and the list it opens.

### What stands between today and more?

It is built and shipped. What is open is what the record could become. Each of these is already a question in the backlog, on [the page about a reader's own confusion points](confusion-points.md):

- **How are the likely answers ranked** when the app asks where you went? Today: twins first. The owner's.
- **Should a student be able to share their map with a teacher?** The owner's direction is yes in principle; it waits on the rule that the reader decides who sees their data.
- **Should the app learn where most readers slip?** Only with data readers choose to give.
- **Should the Mistake pen ask the kind of mistake first**, with a jump into another verse as one kind? The owner asked for it built two ways.

## Open questions, and what would answer each

### ① Which of the 668 verses a larger catalogue pairs closely, and our list leaves out, should join it? · **open**

**What it changes for a hafiz:** a pair they do confuse, which the app is silent on today.

**What would answer it:** the 668 drawn on their own pages, with the words each shares found from our own print, and a hafiz or teacher marking the ones that are real confusions. Those are added by hand, as the nine hand-written verses were; nothing of the outside catalogue is copied in. Backlog row `look-alikes-the-list-lacks`.

### ② Should the six "same root" links leave the shipped files while that panel is off? · **open**

**What it changes for a hafiz:** nothing they can see. It decides whether "the release ships no root data" is true without a footnote.

**What would answer it:** take the three hand-written lines out of the build step until the panel returns, with the files rebuilt and the tests that use them moved to the panel's own build; or leave them and say so in the release notes. Backlog row `same-root-links-ship-unseen`.

## What is this not settling?

- **Whether a pair is a true look-alike.** That is the by-hand check above, and it is the owner's.
- **The "same root" panel.** It is a different kind of link with its own page ([the two features left out of the store release](left-out-features.md)).
- **Who may see a reader's jumps.** Decided as a rule on 2026-11-12: nobody, until the reader presses a button that says what goes and to whom.
- **How the look-alike rows are laid out on each device.** Nineteen questions about that are answered in [the note on look-alike rows](lookalike-rows.md).
