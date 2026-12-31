# The pitch script: what we show The Study Quran's team, tap by tap

*Drafted 2026-11-09 by the agent, from what the pitch build already does. The owner corrects it:
change the passages, the order, or what "right" means, and the walk follows. The goal it serves is
`.claude/goals/study-quran-pitch.md`; its first measure is "how many of these steps pass on the
real iPad".*

This page names verses and taps only. It never quotes the commentary or the translation; to see
what a step shows, open it in the pitch build (`make pitch`).

## The short version

- **Where:** the iPad app, held on its side (two pages open), English interface, pitch build.
  The room may have no internet.
- **How long:** about twelve minutes, 19 steps.
- **The passages:** 2:255 (the Throne Verse), 2:48 and its look-alikes, 15:30–31, 18:10–14, the
  long story 18:60–82, and one verse off the path.
- **A step passes** when it works *and* looks right on the first try, with nothing covering the
  verse being talked about. Count passes out of 19.

## The passages, and whether each is demo-ready

A passage is demo-ready when its page, its marks, its look-alikes and its note are all right and
polished on the iPad. Fill in the last two columns after each walk.

| Passage | Why it is in the demo | Ready? | Last walked |
|---|---|---|---|
| 2:255 (page 42) | The verse everyone knows; a long note in 10 paragraphs; 25 related places | **ready**: the note read against the printed pages paragraph by paragraph (breaks, slanted words, all 27 references); one difference found and fixed, a capital letter in the verse the print does not have; its look-alike 3:2 is reached from the related places | 2026-11-09, iPad simulator |
| 2:48 | Look-alikes a hafiz mixes up: 2:122–2:123 and 2:123 | **ready**: the note read against the printed page (7 paragraphs, all 20 slanted words, all 27 references); 2:122 and 2:123 point back to it as the print does; the look-alike rows and the 2:123 comparison look right | 2026-11-09, iPad simulator |
| 10:15 → 19:73 | A side-by-side comparison with the shared words marked | **ready**: 19:73 opens beside 10:15 with the shared opening marked; there is no note to read against the print here, so it is checked by picture only | 2026-11-09, iPad simulator |
| 15:30–31 | Look-alikes in a later surah (surah 38) | **ready**: the shared note read against the printed page (1 paragraph, 4 slanted words, 8 references); the passage in surah 38 opens with its name in sight | 2026-11-09, iPad simulator |
| 18:10–14 | The cave sleepers; slanted Arabic terms in the note | **ready**: every note from 18:10 to 18:14 read against the printed pages, paragraph by paragraph (breaks, slanted words, references); the slanted words show slanted | 2026-11-09, iPad simulator |
| 18:60–82 | One long note shared across a whole story, with its own links | **ready** on the demo's path: the shared note and the notes for 18:60, 18:61 and 18:65 read against the printed pages; the link from 18:60 lands on 18:65 with a way back. The own notes of 18:62–82 apart from 18:65 are not yet read against the print | 2026-11-09, iPad simulator |

3:84 is a candidate seventh passage; the owner decides whether it is in.

**Reading which words a note slants, against the printed page** (2026-11-14):

- Read the page pictures at full size. Readers working from half-size pictures missed a slanted
  word now and then, and a full-size pass over the doubtful calls caught them.
- Compare by words, never by slanted runs. The hand-read rows join neighbouring words into one
  run, so a count of runs looked like a loss when the words had gained.
- Before merging hand-read rows that switch off the automatic slant rule, list every word the rule
  slanted that the rows leave upright, and check each on the print. That gives a measured miss
  rate (17 of 18 were the rule's mistakes, 1 was a real miss), not a guess.
- Copy the built notes before building them again, then compare verse by verse. Only the verses
  read, and those sharing a paragraph with them, may change, and no note's words may change.
- A verse with no rows of its own may already be read: it can share its note with a verse that
  holds the rows. Count unread notes, not unread verses (2026-12-21: 73 of 289 listed verses
  needed no reading of their own).
- The page word files lack lines on some pages. A note the word search cannot find, or puts on
  the wrong page, is found by reading its column in order.
- Several readers at once works: one group of pages each, one scratch folder each, rows checked
  with the build's own code before they are handed back, and one merge at the end that keeps a
  dated copy of the hand file first. Every word a reader leaves upright that the picture rule
  slanted is looked at again on the print at twice the size.
- A note read with nothing slanted leaves no row, so the build takes it for a note nobody read
  and lets the picture rule slant it. List its verse under `readUpright` in the hand file; the
  build stops if a listed verse has no note or also has rows (2026-12-23: the 17 such verses of
  21 December had been kept only in a scratch file).
- After a reading, run the measuring script (`node packages/etl/tools/pitch/picture-slant-score.mjs`) and read its
  last line: it names each surah where the build can set under 95 in 100 of the note words in one
  place among the pictures read for it. A surah named there has a note printed on a picture the
  build does not read, or a page pictured twice, and whole passages stay upright (2026-12-23:
  surahs 103 to 111, hidden for two months behind an average; then 27, 45, 46 and 65, hidden
  behind a count of words merely found). It also scores the slant of the read notes, each surah
  judged only by what the others taught; the build learns each word's usual lean from them, so
  rebuild the notes after a reading and the unread ones improve as well.
- To set a note beside its page by eye, run the one pitch test with `HIFTH_PITCH_LOOK=<a folder outside
  the repo>`: it saves a private picture of each note it opens. Look, describe, never quote.
- Choose the set before reading, in this order: first what the demo's own screens offer as a tap
  (the look-alikes listed for each passage), then your own pick, labelled as yours. Write the
  set, its count of notes and "closes when read" in the backlog row first, so the row can close.

## The steps

Each step: what to do, what "right" looks like, and the command that walks it in the iPad
simulator. The commands start the app sideways in English; add `IPAD='iPad mini (A17 Pro)'` for
the small iPad. On the owner's own iPad, do the same taps by hand.

| # | Do | Right looks like | Walk it |
|---|---|---|---|
| 1 | Open the app | Two pages of the mus'haf, nothing over them, no tour bubble | `make app-shot ROUTE=/hafs-kfqc/p42 TARGET=ipad` |
| 2 | Turn a page by its outer edge, then back | The page follows the finger and settles; no flash | by hand (a made-up finger cannot turn it) |
| 3 | Tap 2:255 | Its note opens beside it; the whole verse stays in sight | `make app-walk ROUTES='/hafs-kfqc/2:255?open=commentary' SIDEWAYS=1` |
| 4 | Read 2:255's note to the end | All 10 paragraphs; the book's slanted words slanted; it ends above the page bar | same route, scroll the note |
| 5 | Open 2:255's related places | 8 cards and a "more"; each card opens its verse | same route, tap the related places |
| 6 | Open 2:255's number menu, then the roots list. **Skipped since 2026-12-15:** the roots panel is out of every build until our own root table is ready (`roots-panel-back-on`); to show it, build with `VITE_ROOTS=1` | The menu stands clear of the verse; the open root group stays open while the rest arrive | `make app-probe TARGET=ipad SIDEWAYS=1 LOCALE=en "ROUTE=/hafs-kfqc/2:255?view=one&open=roots" EVALFILE=.claude/skills/walk-app/scripts/card-size-walk.js DELAY_MS=2500 PROBE_TIMEOUT_S=200` |
| 7 | Go to 2:48, open its look-alikes | Every row says why it is there; the passage row reads "2:122–2:123" | `make app-probe TARGET=ipad SIDEWAYS=1 LOCALE=en "ROUTE=/hafs-kfqc/2:48?open=lookalikes" EVALFILE=.claude/skills/walk-app/scripts/lookalike-walk.js DELAY_MS=2500 PROBE_TIMEOUT_S=200` |
| 8 | Open the row for 2:123 | The comparison opens with the shared words marked, its name in sight under the title | same as step 7 |
| 9 | Go to 10:15, later surahs, open 19:73 | The opening marked green, the one word spelled differently ochre | `make app-walk ROUTES='/hafs-kfqc/10:15?open=lookalikes' SIDEWAYS=1` |
| 10 | Go to 15:30, later surahs, open the passage in surah 38 | The passage's name stays in sight under the list's title | `make app-walk ROUTES='/hafs-kfqc/15:30?open=lookalikes' SIDEWAYS=1` |
| 11 | Open al-Kahf's introduction from the surah's name (page 293) | It lies over the facing page; the surah's name stays in sight | `make app-probe TARGET=ipad SIDEWAYS=1 LOCALE=en ROUTE=/hafs-kfqc/p293 EVALFILE=.claude/skills/walk-app/scripts/intro-walk.js DELAY_MS=2500 PROBE_TIMEOUT_S=200` |
| 12 | Tap 18:10, read the note | The slanted terms are slanted; no stray box or mark | `make app-walk ROUTES='/hafs-kfqc/18:10?open=commentary' SIDEWAYS=1` |
| 13 | Tap 18:60, follow its link to 18:65 | One note for the whole story; the link lands on 18:65 with it lit; 6 linked places (18:65, 18:9–26, 18:83–98, 25:53, 27:61, 55:19–20) | `make app-walk ROUTES='/hafs-kfqc/18:60?open=commentary' SIDEWAYS=1` |
| 14 | With a note open, play the surah from its corner | It recites; the verse being recited is never under the note | by hand; the browser test is "lies clear of the verse being recited" in `e2e/pitch.spec.ts` |
| 15 | Pick the Mistake pen, tap a word, mark it, then erase it and Undo | The question stands clear of the word; the mark shows, goes, and comes back | `make app-probe TARGET=ipad SIDEWAYS=1 LOCALE=en ROUTE=/hafs-kfqc/p7 EVALFILE=.claude/skills/walk-app/scripts/mistake-ask-walk.js DELAY_MS=2500 PROBE_TIMEOUT_S=200` |
| 16 | Tap a verse nobody planned for (say 2:37) | Its note opens like the others, never empty, never a wait that does not end | `make app-walk ROUTES='/hafs-kfqc/2:37?open=commentary' SIDEWAYS=1` |
| 17 | Go back to 2:255 and press the open book in the note's heading | "Discussed in": two places, each with its pages, who added it and who checked it; the verse stays in sight. Say aloud that these books and people are made up | `make pitch-walk STEP=17` |
| 18 | Press a contributor's name, then Back | What that person gave and how many they checked; Back returns to the verse | `make pitch-walk STEP=18` |
| 19 | Press "See it in the library", get The Sample Lamp, close the library | Their book was open from the first tap; the second stands beside the verse at once, with no trace of The Study Quran's words or credit. Then "Change book" brings The Study Quran back | `make pitch-walk STEP=19` |

**Then once with the wifi off**, on the owner's own iPad: steps 1, 3, 7 and 16 again. The notes
and pages must still be there; only recitation may need the internet (unless the surah was kept
on the device). This is a by-hand check, parked on the manual-testing list as
`check-offline-survival`.

## The iPad walk, one command

`make pitch-walk` walks every step a machine can check in the iPad simulator, held sideways,
in one start of the app: it builds the pitch version, hands the app the list of steps, and
prints a tick or a cross for each, then "N of M steps pass" and the folder of pictures. Add
`STEP=15` to walk one step, `NO_BUILD=1` to skip the build. The pictures show the book's text:
look at them, never commit them. The per-step commands in the table above still work, one
start of the app each. Faults the walk turns up go in
[docs/design/pitch-walk.md](../../../docs/design/pitch-walk.md).

## The browser check, one command

`make pitch-script` runs one browser test per step (`apps/web/e2e/pitch-script.spec.ts`), at
the iPad-on-its-side size, in Safari's engine (`HIFTH_PITCH_BROWSER=chromium` for Chrome's).
Each test is named for its step and checks what "right looks like" says: boxes, counts and
labels, never the note's words. Steps 2 and 14 are by hand and show as skipped. It is kept out
of the push check on purpose: a test for a step that is not right yet should fail, and that
must not block a push. A browser pass is not a demo pass; the iPad walk still decides.

## Counting

After a walk, write the count into the goal page's "current numbers" table: steps passing out of
19, and passages ready out of 6, with the date. A step that fails gets a backlog row tagged
`"pitch": true` (see `make issues PITCH=1`), a test, and a line in the walk checklist, as for any
fault.
