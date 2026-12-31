# Reading the book's italics off its page pictures: 93 slanted words in 100 found, 99 in 100 right

**2026-10-14.** The book sets some words of its notes in italics: quotations of the verse, English
glosses, titles of books, and Arabic words written in English letters. Neither the capture nor
the text read off the pages records which. Until now, only two kinds of note showed them:

- the notes within two taps of the demo, read by hand off the page pictures;
- the Arabic terms written with long-vowel or dotted letters in every other note, found by their
  marks ([slanting the transliterated terms](italics-from-transliteration-marks.md)).

That left about three slanted runs in four upright in the 5,716 notes nobody read, and a scholar
in the room might open any verse.

## Short version

- **What was done:** every page picture a note was captured from is read word by word, with how
  far each word's letters lean. Each note is found among its pictures' words, and the words that
  lean are slanted.
- **How good it is:** measured on the 1,012 notes read by hand, it slants 94 in 100 of the words
  the book slants. Of the words it slants, 99 in 100 are slanted in the book: it wrongly slanted
  204 of the 135,851 words the book sets upright. Measured again on 2026-12-23, on the 1,542
  notes read by hand by then: 93 in 100 and 99 in 100 (1,880 slanted words left upright, 346
  upright words slanted), after the build learned to read a note against every picture it is
  printed on (the section dated 2026-12-23 below).
- **What changed for a reader:** notes nobody read that show any slant went from 1,967 to 5,087
  of 5,716. Their slanted runs went from 4,197 to 20,836, and runs of two or more words, which
  the marks rule almost never finds, from 319 to 12,851.
- **Improved on 2026-12-31:** each word is now judged against its own usual lean. About 2 slanted
  words in 100 still show upright (it was 6), and about one run in six has an edge a word off or is
  broken in two ([the section on it](#each-word-against-its-own-usual-lean-2026-12-31)).

## How the slant is read

Each block of a captured note names the picture it was taken from. Those 890 pictures are read
by a small program on the Mac's own text reader (Apple's Vision). For every word it gives the
text, its box, its printed line and how far its letters lean. Upright type leans about 0
degrees and the book's italic about 10. The lean is found by tilting the word's ink until its
strokes stand straightest. A word with too little ink to say is marked as unknown.

The output holds the book's words, so it stays beside the pictures in the books repository's
ignored work folder, never in this repository. All 890 pictures were read, with none failed.

## How a note finds its words

A picture holds more than the note: the verse in upright type, the notes before and after, and
the running heads. So a note's words are matched to the pictures' words only in runs of at
least three in the same order. Matching ignores case and accent marks, since the text reader
sometimes drops a long-vowel line. A shorter likeness is not trusted. The matcher finds most
words of 5,652 of the 5,716 notes. It finds none in 35, which are mostly a few words long. Those
stay as they were.

## Which words are slanted

*The first two points were the rule until 2026-12-31. They now serve only a build with too few
hand-read notes to learn from; [what replaced them](#each-word-against-its-own-usual-lean-2026-12-31).*

- A word leaning between 6 and 20 degrees is slanted. Steeper is a misreading of the ink.
- A word between two slanted ones on the same printed line is slanted too, when it is short
  (three letters or fewer) or leans at least 3 degrees. The print does not end a run for one
  word whose ink reads nearly upright. Two such words in a row do end it. Tried on the read notes,
  letting two words through brought in 83 wrongly slanted words for 231 right ones. Letting
  one through brought in 2 wrong for 136 right.
- Neighbouring slanted words make one run.
- The punctuation at a run's edge follows the book's habit, counted on the read notes. A comma,
  full stop, semicolon or closing parenthesis stays outside: the book keeps them out hundreds of
  times to tens. A question mark, exclamation mark, closing quote or closing bracket the run ends
  on is taken in: the book takes them in 115 times to 11.
- Then the marks rule runs, and slants any marked Arabic term the pictures missed.

Every note of a verse with a hand-read row is left exactly as the rows made it, under every verse
that shares it.

## The measurements

Each of the 1,012 hand-read notes had its slant taken off, and was then slanted again by the
pictures and the marks rule. The 4,290 runs the reader marked were compared with what came back.
Counts only, never a note's words; the scoring tool is in the pitch tools.

| | pictures only | pictures, then the marks |
| --- | --- | --- |
| runs that came back whole | 2,695 | 2,959 |
| runs with an edge a word or a mark off | 975 | 938 |
| runs broken in two or more | 211 | 264 |
| runs missed altogether | 409 | 129 |
| slanted runs where the book is upright | 61 | 74 |
| the book's slanted words found | 16,909 | 17,291 of 18,472 |
| upright words wrongly slanted | 190 | 204 of 135,851 |

The edges that differ are mostly one word: a run starting a word late (226) or ending a word
early (131) or late (103). Extending a run by one more word that leans a little was tried. At 5
degrees it made 10 more runs whole and nothing wrong. At 4 degrees it added 8 wrong words. That
is too little to be worth the rule, so it was not kept.

## Looked at by eye

35:32's note, far from the demo, was set beside its page picture. Its title, its slanted terms
and its quoted phrases matched the print. One quotation came back broken in two. A short word and
the word after it read as leaning about 4 degrees, so the run stopped for them. The one-word rule
above came out of that look. A two-word gap like that one still breaks a run: the measurement
says letting two through costs more than it gives.

## Tried after shipping, 2026-10-15

The runs that start a word late were looked at one by one, to see why the edge word reads
upright. Most often it is a capital W, or a word built of v, w and y. Those letters are made of
diagonal strokes, so their italic and upright forms lean about alike, and the measure calls the
word upright or leaning back even when it is slanted. That is a property of the letters, not of
how the lean is measured, and every way of measuring tried below runs into it.

Each was scored against the read notes as in the table above (pictures, then the marks: 2,959
runs whole, 17,291 slanted words found, 204 upright words wrongly slanted):

| tried | runs whole | slanted words found | upright words wrongly slanted | kept? |
| --- | --- | --- | --- | --- |
| a narrower margin around each word | 3,021 | 17,432 | 218 | no |
| ignoring the faintest ink | 3,023 | 17,430 | 218 | no |
| measuring two neighbouring words together | 2,972 | 17,353 | 193 | no |
| counting any word with w, v or y as slanted next to a run | | 327 more | 252 more | no |

Taking in one more word at a run's edge is the rule tried in the measurements above, and it was
not kept. None of these made more than 2 in 100 runs whole, and the first two also slanted more
upright words wrongly. The method has levelled off, so the tuning stopped there.

Looking at the worst cases turned up one more thing: a few of the "edges a word off" are slips in
the hand reading, not in the pictures. In one 2:143 note, the hand-read run began on the last
letter of a word the print sets upright. That row was mended in the private books repository.
The others were not hunted for: the measurement above counts whole words, so slips like this
one barely move it.

## Read by eye for the pages the demo shows, 2026-11-14

The demo opens nine verses, and the team may tap any verse on the pages those verses sit on.
The notes on those pages that nobody had read, and the own notes of 18:62–82, were read off the
page pictures by hand: 108 verses, nine readers of twelve verses each.

- **What they found:** 602 slanted runs. Six verses have no slant in print. Today's rules had
  already slanted most of these words. The hand reading adds 165 words they left upright, and
  drops 18 they slanted.
- **Were the readers consistent?** 45 of the paragraphs they read are shared with notes read
  before. All 45 came out slanted the same way.
- **Were they right?** The readers read at half size, so a checker re-read at full size:
  - 11 doubtful calls: one start was a word late, and it was fixed.
  - 141 runs in a sample of 27 verses: no errors.
  - All 18 dropped words: 17 are upright in print, and one was a miss, now fixed.
- **What else changed:** 20 verses that share a paragraph with one of the 108 changed with them.
  No other verse changed. No note's words changed, and no verse lost all its slant.
- **The measure:** with these notes added, 1,144 notes are read by hand. On them the pictures
  find 19,125 of the 20,909 slanted words, about 91 in 100; on the earlier 1,012 it was 94. The
  new notes are harder for the pictures, not worse than before: nothing the pictures do changed.
  They wrongly slant 224 of the 153,315 upright words.

The pitch test now also opens 17:110 and 19:54, the two of these verses that gain the most
slanted words. It was watched failing on 17:110 before the rows went in. The test of a note
nobody read moved from 2:37, now read by hand, to 3:63.

## A note printed across two pictures, 2026-12-23

A hand reading of ten short surahs found 288 slanted words the build had left upright, 235 of
them in eight verses: whole quoted passages. The rate elsewhere is about 7 in 100, so something
else was wrong there.

```mermaid
flowchart TD
  a["The capture names one picture<br/>for each block of a note"] --> b["In surahs 87, 99 and 103 to 111<br/>a note runs on to a picture<br/>the capture does not name"]
  b --> c["Its words there are never found:<br/>30 to 91 in 100 found per surah"]
  c --> d["Words not found take no slant:<br/>whole passages upright"]
```

- **Tried first: read every picture of the surah and the neighbours' nearest pictures.** The
  eleven surahs' words were found, and the book as a whole lost 761 slanted words. A neighbour's
  picture often shows a page already read, and a passage found in two places is matched to
  neither.
- **What replaced it:** an added picture is read only when at most one in ten of its three-word
  runs already stand in the pictures taken. Notes in 7 surahs gained slant (89 slanted words to
  362); no note lost any; no hand-read note changed. On the hand-read notes the rule now leaves
  1,880 slanted words upright (it was 2,106) and slants 346 it should not (it was 342).
- **Tried after: one in two.** The note on 87:1 gained 13 words and six notes elsewhere lost
  slant. Kept at one in ten.
- **So it shows next time:** the scoring script names each surah where under 95 in 100 of the
  note words can be placed (see below).

### The new part of a picture that repeats a page, later the same day

```mermaid
flowchart TD
  pic["An added picture"] --> q{"Over one in ten of its<br/>three-word runs already taken?"}
  q -- "no" --> whole["Taken whole"]
  q -- "yes" --> part["Gives its words outside each<br/>repeated stretch of six words or more"]
```

- **Why:** the note on 87:1 runs on to a picture filed under the surah before, which also shows
  a page already read. Left out whole, it cost the note 13 slanted words.
- **Tried first: only the new words of every added picture.** 15 notes lost slant, in the very
  surahs the one-in-ten rule had fixed: a three-word phrase that also stands elsewhere cut a
  picture's own lines in two. So a picture under one in ten stays whole.
- **Then the stretch:** by eye, the 87:1 note still had its opening term upright, cut out as a
  "repeat" of the same three words further on. Counting only a stretch of six words or more as a
  repeat fixed it; at six no note loses slant, at twelve two do.
- **Result:** 87:1 went from 16 slanted words to 29. Four verses changed in all (surahs 5, 15,
  87), each gaining. On the hand-read notes 1,878 slanted words are left upright (it was 1,880)
  and 346 are slanted that should not be (unchanged).
- **The count that shows a gap is "placed", not "found".** The script first counted note words
  found anywhere in the pictures. That missed a passage found twice, which the build sets in
  neither place: reading every extra picture found more words and slanted 761 fewer. It now
  counts the words the build's own matcher places: 837,982 of 852,226, the middle surah at 98
  in 100. Four surahs are under 95 (27, 45, 46, 65), where a named page is pictured twice:
  [lettering ⑧](../design/commentary-lettering.md).

## A page the notes name twice, the same day

In those four surahs the last picture the notes name shows a page already pictured (88 to 94 in
100 of its words repeat). A passage there stood in two pictures and was set in neither.

- **What replaced it:** a named picture is taken whole unless over half of it repeats pictures
  already taken. Then it gives only its words outside each repeated stretch of twelve words or
  more. Named and added pictures now go through one piece of code, with their own two numbers.
- **Why twelve and not six:** at six words, 8 notes lost 20 slanted words in the pictures' own
  reading. Each lost word was looked up: it leans in the note's own picture, and the rule had
  moved it to another page where the same words stand upright. So they were real losses, not
  corrections. At twelve, 7 notes lose 12 words. At forty, fewer notes gain.
- **Result on the built notes:** 28 verses changed in nine surahs; 26 gained; the note shared by
  36:78 and 36:79 lost two slanted words (cause not pinned down: the note says the same words twice,
  once slanted and once upright, and its page is pictured twice with different line breaks). Placed: 839,639 of 852,226; the lowest surah went from 90 to 96 in
  100. On the hand-read notes 1,852 slanted words are left upright (it was 1,878) and 347 are
  slanted that should not be (it was 346).
- **Stopped here on purpose.** This was the third change to the same rule in a day. What is
  left is under the remainder the pitch accepts (waiting-list row A1).

Code: `wordsToRead` and `placedShare` in `picture-slant.mjs`, with tests on made-up words.

## Each word against its own usual lean, 2026-12-31

**What was wrong:** letters with diagonal strokes throw the measure off, by much the same amount
each time. "We" measures about -19 degrees upright and -5 slanted; "you" about -6 and 4. One line
at 6 degrees for every word left them upright either way, and cut a quotation in two at each.

**What the build does now** (`word-lean.mjs`): the notes read by hand say what each word measures,
set upright and set slanted. A word is judged against its own two leans, or, if no read note
holds it, against what its letters suggest. Its neighbours count too, since a run seldom starts or
ends. A verse number or "v." is never slanted: of 10,403 in the read notes, none is. Nothing is
saved: every build learns again, so each note read by hand improves the ones nobody read.

| the same 1,742 hand-read notes, 32,004 slanted words | one line at 6 degrees | each word's own lean |
|---|---|---|
| slanted words left upright | 2,044 | 630 |
| upright words wrongly slanted | 393 | 218 |

The right-hand column is scored on notes the rule was not taught on: the surahs are cut into six
parts, and each part is judged by what the other five taught. `picture-slant-score.mjs` now always
scores this way. The rule's few fixed numbers were chosen on those same parts, so expect the
notes nobody read to do a little worse.

- **In the notes nobody read:** 4,021 words gain their slant and 817 lose it, in 2,298 notes. No
  note's wording changed, and no note read by hand changed.
- **Checked by eye, blind, twice.** Changed words were drawn unlabelled, gains and losses mixed, and
  read off the print before looking at what the rule said. The first 120 shaped the rule: "was" and
  "were" measure over a wide range, so a word read often now uses its own spread; and a rare word
  standing alone lost its slant, so a word never seen upright that leans 6 degrees or more now counts
  as slanted. A fresh sample of the finished rule: right on 78 of 89 (38 of 45 gains, 40 of 44 losses).
- **What is left:** over a third of the misses are words no picture gives a reading for. Most of the
  rest stand inside a slanted passage but measure like upright type.
- **Tried and dropped:** measuring the spread above and below a word's usual lean apart. It
  removed 22 errors in about 800, not worth a second rule.

## What was tried before this

- A list of the words the hand-read notes always slant (24 words, each seen at least three
  times). On the notes it was built from it found 157 of the 4,290 runs. On notes held out of
  building it, it found about 1 run in 100. It was not shipped.
- Slanting a note's quotation of its own verse. It was right about three times in four
  ([that note](italics-from-quoted-verse-words.md)).
- The marks rule. It is right 99 times in 100, but only finds the Arabic terms, a quarter of the
  runs. It now runs after the pictures.

## Where it lives

- the picture reader: `packages/etl/tools/pitch/page-words.swift`, driven by `page-words.mjs`;
- the matching and slanting: `packages/etl/tools/pitch/picture-slant.mjs`, with its tests on
  made-up words in `picture-slant.test.mjs`;
- each word's usual lean: `packages/etl/tools/pitch/word-lean.mjs` and its test;
- the scoring against the read notes: `packages/etl/tools/pitch/picture-slant-score.mjs`;
- the order of the steps: `lettering.mjs` (hand rows, then the pictures, then the marks);
- the pitch test "a note nobody read by hand slants the phrases its printed page slants"
  opens two far notes and checks that whole phrases are slanted. It was watched failing with the
  pictures' words taken away.
