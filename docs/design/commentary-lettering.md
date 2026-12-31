# The pitch's notes: do they read the way the printed book does?

> In the private pitch build, each verse opens The Study Quran's note on it. The note's words
> come from a capture of the printed book, and the capture lost things the print has: slanted
> words, some paragraph breaks, the odd letter. This page holds the open questions about putting
> those back, one numbered item each. The history of this work so far is item ① in
> [the commentary design](knowledge-graph-commentary.md); that page's numbering is full, so new
> items continue here from ①. Nothing here reaches the public site.

## A few words, defined once

- **Verse (ayah)** — one numbered sentence of the Qur'an. 6:74 is the seventy-fourth verse of
  the sixth surah.
- **Note** — the book's commentary on a verse, printed under the verse in the book's pages.
- **Slanted words** — the words the book sets in italics: Arabic terms, a note's quotation of
  the verse, book titles. The capture lost all of them, so they are read off the pictures of the
  printed pages by hand.
- **One tap, two taps from the demo** — a note one of the demo's notes links to is one tap out;
  a note one of those links to is two taps out. A reader walking the demo can reach them.

## Open questions, and what would answer each

### ① May the reader for the last 38 notes two taps from the demo open the private note files? · **answered**

**Answered, 2026-10-12:** yes, by the owner. The reader may open the note files in the private
build; the batch runs as the other twelve did, and its rows are checked against the notes before
they go in.

**What it changes for a hafiz:** a reader who follows two links out from a demo note to one of
these 38 sees it with every slanted word upright, where the 398 around it slant as the book
does. It reads as unfinished, though only to someone who goes looking that far.

**Why it is asked now:** the slanted words for the notes two taps out were read in thirteen
batches, each by a separate reader working off the page pictures and the note files in the
private build. Twelve finished on 2026-10-10. The reader for the thirteenth was refused
permission to open the note files, which it needs so each row it writes matches the note's
words exactly. That refusal is a safety check, so it was not worked around.

**If nobody decides:** the 38 notes stay upright. Nothing else waits on them.

**What would answer it:** a yes or no from the owner on letting that reader open the note files
in the private build (they hold the book's text, and stay on this laptop). On a yes, the batch
runs as the others did and its rows are checked against the notes before they go in.

**What this is not settling:** whether to read the slant for notes further out than two taps.
(Settled since for one named set: on 2026-12-23 the look-alike verses the demo lists and the
best-known verses were read, [knowledge-graph commentary ①](knowledge-graph-commentary.md).)

### ② Does a note ever show a space where the book has none, before a semicolon or its last full stop? · **fixed**

**Fixed, 2026-10-15.** A scan of every note found three spaces the capture left: one doubled
between two words (in a note three verses share), one before a semicolon, and one before a
note's last full stop. The page pictures show no word missing at the doubled space, so each is a
stray space and nothing more. The step that sets the book's curly quotes now closes them up,
across the whole book, so no hand-read row is spent on them.

**What it changes for a hafiz:** nothing in the recitation. A scholar reading the note sees the
book's punctuation, not a capture's slip.

**What it keeps:** the book's own space between an ellipsis and the comma or stop after it (five
places). That is how the book prints it.

**The tests:** the typography rule's own tests use made-up words. The pitch test "the commentary
closes up a space the capture left before a semicolon or a closing stop" opens two of the notes;
it was watched failing on the notes built without the rule.

### ③ Does a note's Bible reference open a verse of the Qur'an? · **fixed**

**Fixed, 2026-10-15.** The notes cite the Bible by book, chapter and verse, as in "Genesis 2:7".
The app read every pair of numbers with a colon between them as a surah and verse, so 327 Bible
references were buttons that opened the Qur'an verse with the same numbers. So were 33 more that
carry a Bible list on after a semicolon or a comma without naming the book again, and 4 volume and
page numbers of another book, written after the year of its printing. That is 364 wrong links in
about 230 notes, some of them on the demo's own pages.

The book's own list of related verses under each note had read the numbers the same way. It sent
the reader to the Qur'an verse with a Bible reference's numbers 323 times: under 2:60, seven rows
opened the Qur'an verses that share their numbers with one passage of the Bible. Those rows are
dropped now, unless the note also cites that verse as the Qur'an's.

**What it changes for a hafiz:** a reference opens the verse it names, or nothing. A scholar who
taps a Bible reference is no longer sent to an unrelated verse of the Qur'an. Nor does the list of related verses
offer one the note never cites.

**How it tells them apart:** a reference straight after a Bible book's name stays words when that
book has a chapter of that number. The chapter count keeps a prophet apart from the book named for
him: after "Jonah", a reference to chapter 37 is the Qur'an's telling, since the book of Jonah has
four chapters. A list goes on as the book's while only a comma, a semicolon or an "and" parts one
reference from the next. A reference after a year closing a bracket is a page of that work.

**The tests:** the reference reader's own tests, and the related list's, use made-up sentences.
The pitch tests "a Bible reference in a note is not a link to the Qur'an verse of the same numbers"
and "a note's related verses do not send the reader to a verse the note names only as the Bible's"
open notes that cite both books; each was watched failing on the build without its fix.

### ④ Does a reference the capture wrote with a semicolon for its colon still open its verse? · **fixed**

It did not. Six notes in the whole book had a reference the capture got wrong around a semicolon
or a colon.
In three, a lone chapter and verse came out with a semicolon where the book prints a colon (under
17:36, 33:33 and 40:23), so it read as two bare numbers and was not a button. In two more (86:15 and
86:16, which share a note), a semicolon ran straight into the next reference with no space after it.
In one more, under 54:24, a reference listed after another had a space after its colon, so it was
not a button either.

**What it changes for a hafiz:** each of those references now reads as the book prints it and opens
the verse it names.

**How it is mended:** one rule for the whole book, with the quotes and dashes, so no hand-read row is
spent on it. A chapter and verse standing alone with a semicolon between them gets its colon back
when the first number is a surah's. A semicolon after a verse already cited, as in a list of verses
of one surah, stays. A semicolon run into the next full reference gets its space back. A space
after a colon is closed up only in a reference listed after another, followed by a comma, a
semicolon or a bracket; in prose a number and a colon start a list, and stay.

**The tests:** the rule's own tests use made-up sentences. The pitch test "a reference the capture
wrote with a semicolon for its colon, or a space after it, is a link again" opens five of the
notes, in Chromium and Firefox; it was watched failing on the build without the fix.

### ⑤ Should a reference to a verse past the end of its surah open anything? · **answered**

No, and the app already leaves it as plain text. A scan of every note found twelve references
whose verse number is past the end of the surah they name.
Six are not the Qur'an's at all: a chapter and verse of the book of Jonah in brackets, and a volume
and page of a hadith collection. They were already plain text.
The other six (under 4:86, 6:70, 20:86, 35:9, 37:156 and 40:17) looked like capture misreads.
Read off the page pictures, each is printed in the book exactly as the capture has it, and the
book's own page leaves it unlinked while the references around it are links.
So they are slips in the printed book, not in the capture. Correcting them would put words in the
book's mouth, and a guessed verse could send a hafiz to the wrong place.

**What it changes for a hafiz:** nothing. Those six read as the book prints them and are not
buttons, the same as on the book's own page.

**The tests:** the citation reader's test "leaves a number that is not a verse as text" already
holds a verse past a surah's end as text. Nothing was changed, so there was no failing test to
write first.

### ⑥ Does every reference the book links open the same verse in the app? · **fixed**

Yes, now. The book's own pages show each reference it links in blue, so the page pictures the notes
were read from are a second witness to which references should be buttons.
Every word starting with a number was sorted by colour on all 114 surahs' pictures, and the
references the book draws in blue were compared with the ones the app makes buttons.
Almost all of the difference was noise: a surah's last picture taken twice over, the next surah's
introduction at the foot of a picture, a note naming its own verse, or a number the word reader cut
short. Each was checked by eye on the picture.
One was real. A note under 4:94 writes "v." before a full reference to 4:86, and the app read the
"v." as a verse of this surah, so the button opened 4:4. It was the only reference written that way
in the whole book. The app now reads a "v." before a full reference as that reference.

**What it changes for a hafiz:** the reference under 4:94 opens the verse the book means, not one
four verses into the surah.

**The tests:** the citation reader's test "reads v. before a full citation as that citation", and
the pitch test "a reference written after v. opens the verse it names", each watched failing first.

### ⑦ In surah 87, does one note still show a quoted passage upright where the book slants it? · **fixed**

Not since 2026-12-23. The note on 87:1 showed 16 slanted words and now shows 29, in 7 runs where
it had 2. Set beside its printed page by eye that day: the runs match, except one short joining
word between two slanted terms, which the build slants and the print does not.

```mermaid
flowchart TD
  note["The note on 87:1"] --> own["Part stands on<br/>surah 87's own pictures:<br/>found, slanted"]
  note --> next["Part stands on a picture<br/>filed under the surah before"]
  next --> twice["That picture also shows<br/>a page already read"]
  twice --> was["Until 2026-12-23 the build<br/>left the whole picture out"]
  was --> now["Now the picture gives<br/>only its new words"]
```

- **The rule:** an added picture that hardly repeats is taken whole. One that repeats a page
  gives the words outside the repeat, and a repeat is a stretch of six words or more: a shorter
  one is only a phrase that also stands elsewhere, and cutting it out left this note's opening
  term upright.
- **Measured on every note:** four verses changed, in surahs 5, 15 and 87, each gaining slant.
  No note lost any, no note's words changed, and no hand-read note changed. The one word gained
  in surah 15 leans 8 degrees in its page picture, where its neighbours stand upright; the one
  gained in surah 5 leans 10 and opens a slanted passage at a line's end.
- **Tried and not kept:** taking only the new words of every added picture (15 notes lost
  slant); a repeat of twelve words or more (two notes lost slant).
- **Held by** a pitch browser test that counts the note's slanted runs, seen failing on the note
  as it was, and three tests on made-up words, each seen failing first.

### ⑧ Do notes in surahs 27, 45, 46 and 65 still show quoted passages upright where the book slants them? · **fixed**

No longer, as far as the count and nine looks show. Found and fixed on 2026-12-23.

```mermaid
flowchart TD
  last["The last page picture the capture<br/>names for the surah"] --> again["shows a page already pictured:<br/>88 to 94 in 100 of its words repeat"]
  again --> two["A passage there stood<br/>in two pictures, and the build<br/>set it in neither"]
  two --> now["Now such a picture gives<br/>only its new words"]
  now --> gain["26 verses' notes gain slant,<br/>2 verses' shared note loses two words"]
```

| Surah | Note words the build can place, in 100: before | after |
| --- | --- | --- |
| 46 | 90 | 97 |
| 27, 45, 65 | 94 | 98, 98, 99 |
| the lowest of the 114 | 90 | 96 |
| the middle surah of the 114 | 98 | 98 |

- **What it changes for a hafiz:** on those pages a quoted verse now reads as a quotation, not
  as the commentator's own words.
- **The rule.** A picture the notes name is taken whole unless over half of it repeats pictures
  already taken. Then it gives only its words outside each repeated stretch of twelve words or
  more. A shorter repeat is a phrase that also stands elsewhere, and it stays.
- **Counted on every built note.** 28 verses changed in nine surahs (20, 21, 27, 36, 45, 46, 65,
  75, 79). 26 gained slant. No note's words changed, and no hand-read note changed. In the
  notes of those verses the slanted words went from 529 to 870 (counted once per verse, so a
  note two verses share counts twice). On the hand-read notes 26 more
  slanted words come out right and 1 more comes out wrong.
- **What it cost.** One note, shared by 36:78 and 36:79, went from five slanted words to three.
  The cause is not pinned down: the note says the same words twice, once slanted and once
  upright, and its page is pictured twice with different line breaks. It is left as it is,
  under the remainder the pitch accepts.
- **Looked at beside the printed page, one note in each of the nine surahs.**
  - Four match their page in the part looked at: 21:111, 46:33, 75:33, and the first paragraph
    of 20:131.
  - Four show their passages slanted, short by a word or two at an edge: 27:89 (first
    paragraph; its opening term was scrolled out of the picture and not seen), 45:31 (five
    words still upright), 65:10 (one word), 79:40 (about four words, and one word slanted that
    the print leaves upright; whether that one is new was not checked).
  - One is the loss above, 36:78.
- **Tried and not kept:** a stretch of six words (8 notes lost 20 slanted words in the pictures'
  own reading; at twelve, 7 lose 12, and all but one of those notes keeps its slant from the
  hand reading or the marks); a stretch of forty (fewer notes gain); setting a twice-found
  passage in the first place when both lean the same way (46 notes lost 183 slanted words and
  24 gained, 130 fewer in all).
- **Held by:** three tests on made-up words. Two were seen failing first. The third passed on
  the old rule when written, and was proved by breaking the number it guards. A pitch test
  asks, for four of these notes, for at least the slanted passages their printed page shows
  (7, 2, 3 and 2; the notes showed 2, 0, 0 and 0 before).

### ⑨ Which notes are read by hand next, before the pitch? · **open**

*Asked 2026-12-29:* in the 5,157 notes nobody has read, about 7 slanted words in 100 show upright.
The owner's answer (waiting-list row A1): not good enough yet, read more first.

**What it changes for a hafiz, and for the room:** the Study Quran team knows its own book; a term
shown upright in a note they open is their book shown wrong, however far it is from the demo.

**What would answer it:** a batch picked by how likely a visitor is to tap it, read off the full-size
page pictures as before, with a dated copy kept and the rebuild compared verse by verse. Proposed
order: the rest of the surahs most often recited (Al-Kahf, Ya Sin, Al-Mulk, Ar-Rahman, Al-Waqi'ah in
full), then the rest of the last juz, then the notes the look-alike lists reach in three taps.
Backlog row pitch-notes-next-batch-by-hand.

**First batch done, 2026-12-31:** the surahs most often recited. Al-Kahf had none left; the other
172 unread notes of Ya Sin, Ar-Rahman, Al-Waqi'ah and Al-Mulk are read. The build had left 189 of
their 3,260 slanted words upright (about 6 in 100) and slanted 39 the print leaves upright; all now
match the print. No note's wording changed. 4,985 notes are still unread; the next batch, the rest
of the last juz, is 381 of them.

**The unread notes got better too, 2026-12-31.** The build used to call a word slanted when it
leaned 6 degrees or more. Some letters throw that measure off, so "We" and "you" stayed upright in
the middle of a quotation. It now knows how each word usually measures, from the notes read by
hand. Tested on hand-read notes it was not taught on, about 2 slanted words in 100 show upright (it
was 6), and wrongly slanted words nearly halved. In the notes nobody read, 4,021 words gained their
slant and 817 lost it; a blind look at 89 of those against the print found 78 right.

- **A second look at the reading itself:** each word's measured lean was set beside the reader's
  answer, and every longer word that disagreed was looked at again. That caught two slips.
- **Three page pictures nobody had measured** were added (the build now places the end of notes in
  surahs 20, 35 and 72 on them; surah 35's note gained a whole quoted passage). A fourth was tried
  and left out: it repeats a phrase from another surah and took the slant off it there.

**Second batch done, 2026-12-31:** the rest of the last juz, 381 notes in 27 surahs. Every note from
surah 78 to surah 114 is now read against the print. The build, already judging each word by its
own lean, had left 116 of their 4,896 slanted words upright (about 2 in 100) and slanted 32 the
print leaves upright; all now match the print. The reading also found two faults in the words
themselves: 85:12 showed its verse a second time as a note, because one copy had a straight
apostrophe and the other a curled one, and one Arabic term in 100:1 had lost its marks. Both are
mended, and no other note's words changed. 4,604 notes are still unread.
