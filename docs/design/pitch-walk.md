# What does the pitch walk find wrong in the iPad app?

*Started 2026-11-09, the day the pitch walk first ran from one command. The walk itself is
`make pitch-walk`; the steps it walks are in the
[pitch script](../../.claude/skills/walk-app/pitch-script.md); the goal it measures is
[the Study Quran pitch](../../.claude/goals/study-quran-pitch.md).*

## The short version

`make pitch-walk` opens the pitch build in the iPad simulator, held sideways, and walks every
step of the pitch script a machine can check (14 of 16; two are by hand). It prints which steps
pass, and keeps a picture of each step in a folder that never leaves this laptop, because the
pictures show the book's text.

**First full walk, 2026-11-09:** 13 of 14 passed in 43 seconds. The one that failed (marking a
mistake) failed because the walk did not know that on the iPad the pens are folded behind
"Mark up"; the walk now opens it, and the step passes. A second full walk lost step 13 another
way: the page was reloaded for the step and never said it was ready, though the same step had
passed minutes before. The walk now reloads once more when that happens, and says so in its log
(`ev=step_retried`). The third full walk passed **14 of 14** in 45 seconds.

Each thing the walk turns up that is not settled is written below, one heading each, and listed
in the backlog.

## Open questions, and what would answer each

### ① How many places should 18:60's note link to? · **fixed**

Step 13 opens the note on 18:60, the start of the story of Moses and his companion, and follows
its link to 18:65. The pitch script says the note links to 8 other places. The walk on
2026-11-09 counted 6 links; an earlier walk by hand counted 7. The walk writes the number down
without judging it, because nobody has checked which is right.

**What would answer it:** count the places the printed note points to, in the book, and compare
with the app's links on that note. If the app shows fewer, find which references it missed and
why; if the script's 8 was wrong, correct the script. Either way, make the walk check the right
number from then on.

**Answered, 2026-11-09: six, and the app has all six.** The note names six places past itself:
18:65, the runs 18:9–26 and 18:83–98 earlier and later in the surah, and 25:53, 27:61 and
55:19–20 in other surahs. The app shows one card for each, all six from the book's own
cross-references; the app adds no look-alikes of its own to 18:60. The note also mentions verse
93, which sits inside the run 83–98, so a count that took it as a place of its own gets seven,
which is likely where the hand count came from. The script's eight was wrong and now says six. The
walk and the browser test for step 13 both check for exactly six cards, so a lost or extra link
fails the step instead of being written down.

### ② Can a fault seen while walking the pitch on the real iPad be reported with one screenshot? · **open**

The machine walk runs in the simulator. The owner's own walk, holding the real iPad, is the one
that says how the pitch *feels*, and today what he sees on it reaches us only as words typed under
"What you saw" on the [iPad walk page](../ipad-walk.md): no picture, no record of what he did just
before, and no record of where in the app he was. A fault met once is then hard to find again, and
the walk costs him more typing than it should.

The plan (2026-11-11, `.claude/plans/` on the walk branch): in the build installed from the
laptop only, taking a screenshot keeps the app's own picture, where you were (page, verse, what was
open, which build), an optional note, the last ten seconds of taps, and the five seconds before as a
short video. `make walk-pull` copies them off the iPad, and `make walk-gallery` shows them in the
order taken. A release build contains none of it. The captures show the book's text, so they stay
in a folder git ignores and are never committed or sent.

**What would answer it:** first a half-day check on the iPad of the three things nobody has tried
(does the app hear the screenshot, how often iOS asks to record the screen, can the laptop copy the
app's files). Then the picture, note, pull and gallery; then the video. Answered when the owner
takes three screenshots on a walk and each shows up in the gallery with its picture, where he was
and the moments before.

**What the check on the real iPad found (2026-11-12):** one install carried the
[check card](check-card.md) and a throwaway probe. The owner answered the card, and the laptop
copied the answers and the probe's log off. All three questions are answered:

- **Screenshots are heard both ways:** with the two buttons, and with the Pencil swiped up from the
  corner. No second way to capture is needed.
- **iOS asked to allow screen recording once,** after the install. Apple's recorder kept the last
  5 seconds as a clip each time, 4 to 12 MB.
- **The laptop can copy files out of the app** over the cable.

One thing the real build must handle: coming back from the Home Screen, the recorder's first start
failed ("interrupted by multitasking"), and only a later return started it. So the build tries
again after a moment.

**Next step:** slice 1, the picture, where you were, the note and the trail. The way this check
was run is now the guided-check skill.

### ③ Does a link that asks for a verse's look-alikes show the list straight away? · **fixed**

Found 2026-12-21. One step of the pitch demo's browser test, the look-alikes of 2:48, failed about
one run in five. The cause was in the app, not the test. In the pitch build a verse's note opens
when the verse is selected. So a link that asks for the verse's look-alikes showed the note first,
then swapped it for the list when the list's file arrived. On a slow moment a reader saw the note
flash, and the test read the note's rows in that gap. A tap in the demo was never affected, only
links, which the walk scripts use.

Now the note waits while a link's list is still on its way. Once the list is up, or the verse turns
out to have none, the note is open under it, as after a tap. If the list's file never answers at
all, the note waits with it until the reader moves.

**Proof:** a browser test holds the list's file back and checks the note never shows before the
list, and that closing the list still brings the note back. It was seen failing first. The demo
step then passed 20 runs of 20 with no second try.

### ④ Are the six passages ready when walked on the owner's own iPad? · **open**

Moved here 2026-12-21 from the commentary page, whose item about differences from the print is
closed. In the iPad simulator all six passages are ready, each note read against the printed
pages. What is left is the owner's walk on the real iPad ([the walk sheet](../ipad-walk.md)): the
simulator once missed a fault only the real device showed. Every fault the walk finds gets a
test with made-up text. Backlog row `pitch-first-passage-ready`.

### ⑤ Do the link notes we wrote by hand quote the book? · **fixed**

Found 2026-12-21. Surah 1's nine link notes are written by hand, in a file anyone can read. Each
is meant to be our own line on why two verses belong together. Three held a passage of the book's
translation in quotation marks, and a fourth ran five words alongside it.

All four are reworded in our own words. Every tracked file was then measured against the private
notes, and five more small places turned up and were reworded: a sample line on the drawer options
page, a test that used a fragment of a note, and three tests that opened on four or five words of
the translation.

What the measure covers: runs of five words or more shared with the translation, and runs of eight
or more shared with the notes. What is left at that bar was read, and is everyday phrases and runs
of verse numbers. A shorter quote from a note would not be caught by it.

**Proof:** a test reads the nine notes and fails if one holds a quoted passage of three or more
words. On a laptop that has the private notes it also fails if a note shares five words in a row
with the translation of either verse it joins. It was seen failing on all four first.

**Left for the owner:** the old lines stay in the repository's public history (waiting-list D8).
Backlog row `pitch-link-notes-quote-the-book`.

### ⑥ Does the pitch's own browser check pass first time, every time? · **fixed**

Not on 2026-12-22: in that day's full check, the test that closes a note on an iPad held
upright and watches the page glide back down failed once and passed on its second try, in
the pitch run in Chrome's engine. The cause was the test, not the app. Fixed the same day.

```mermaid
flowchart TD
  A["The app's glide follows the clock:<br/>a late frame carries more of the way"] --> B["The test counted frames:<br/>40% of the fall in one frame at most,<br/>and 60 frames of recording"]
  B --> C["On a busy laptop a true glide failed"]
  C --> D["The test now measures against time,<br/>and records until the page has landed"]
```

| Run (the one test, no second tries; Chrome's engine unless said) | Before | After |
|---|---|---|
| 20 times alone | 20 pass | 20 pass |
| 20 times, every core kept busy | 20 pass | not run |
| 80 times, 16 browsers at once, every core kept busy | **7 fail**: the recording ended after 60 frames, before the page had landed (1 to 11 px short) | 80 pass |
| The glide broken on purpose: all the way in one frame | not run | fails ("no frame shows the page part of the way") |
| The glide broken on purpose: six tenths at once, then a glide | not run | fails ("over half way 115 ms after it first moved") |
| 10 times alone in Safari's engine | not run | 10 pass |

- The full check's own failure (one frame carried 58.5 px of 82) did not come back in 120 runs
  of the old test. The whole fall in this test is 417 px, so that recording had stopped part of
  the way down: the same fault as the 7 failures, a count of frames on a laptop where frames
  come late. This is worked out from the numbers, not seen again.
- The Firefox pitch run leaves this test out, as it leaves out every iPad and phone test.
- What the test asks now: at least three frames show the page part of the way down; a quarter
  of the glide's time after it first moves, the page is under half way; it never moves back up;
  its foot uncovers no more than the note's strip; it lands with its foot on the frame's foot.
- Three neighbouring tests record a set number of frames the same way. That is question ⑦.

Backlog row `pitch-note-close-glide-test-flaky`.

### ⑦ Could three more pitch tests pass without having watched anything? · **fixed**

Two of them could, and no longer can. Found 2026-12-22 while fixing question ⑥; fixed the same day.

The three tests beside that one started recording before the press and stopped after a set number of frames (45, 20 and 30). On a busy laptop the press can land late. Two of the tests ask "did anything bad show in these frames", so a recording that ended early passed with nothing watched. Each now records until the note's leaving is over, and the two first check that the recording watched it.

| Run on 2026-12-22 (no second tries) | Result |
|---|---|
| Each test 10 times alone, Chrome's engine | 30 pass |
| Each test 80 times, 16 browsers at once, every core kept busy | 240 pass |
| Each test 10 times, Safari's engine | 30 pass |
| The laptop test 10 times in Firefox (the only one of the three that runs there) | 10 pass |
| The note's copy made to leave three times faster than the page | "the desk never shows" fails: 340 px of desk, against 78 allowed |
| The corner card made to leave with a copy too | "goes at once" fails: a copy seen |
| The copy made to stand over the list | "rises over the note" fails |
| The first test's recording stopped after 5 frames, as a set count could | fails: 2 frames watched the note leaving, 3 wanted |

- The last row was on a quiet laptop: five frames were over before the note had left.
- Not seen: one of the old tests passing with nothing watched in a real full check. Such a pass would not show anywhere.

Backlog row `pitch-frame-count-tests-can-miss-the-motion`, closed.

### ⑧ Do four pitch tests fail their first try when the laptop is busy? · **suspected**

Seen twice on 2026-12-23, with different tests each time. Each passed on its second try, so
both runs passed.

| Run on 2026-12-23 | Tests that needed a second try (lines of the pitch test file) |
|---|---|
| The pitch tests alone, while three commits' checks ran beside them | 1437 (the first screen's hint, iPad on its side) and 1584 (look-alike buttons, iPad mini on its side) |
| The full checks before a push, no commits beside them | 1510 (a note read to its end, iPad mini on its side) and 3857 (a tap on an initial, phone) |
| The first two alone, five times in each language, no second tries | 20 pass |

- Three of the four are tests of an iPad on its side.
- The same day's earlier full checks passed every browser test on its first try.

Worked later on 2026-12-23, with every core busy and no second tries:

| Test | What the runs showed | Now |
|---|---|---|
| 3857, a tap on an initial, phone | Failed 13 of 40, then 21 of 72 with a record of the missed spot: the bracket sat on the screen's last line, so the spot 6 pixels below it was off the screen. A fault of the test | Fixed: the bracket is brought to the middle first. 72 of 72 |
| 1510, a note read to its end | Failed 7 of 80 one step before the recorded failure: read once after the card settled, 7 to 9 percent of the verse lay under it. What still moved was not looked at | Mended in the test: that read is looked for. 160 of 160. The recorded failure (the card never grew) did not show; cause not checked |
| 1437, the Mark up button | 160 of 160 passed | Not found. Its failure now says where the tools are and whether the page reads a finger as the pointer |
| 1584, the look-alike buttons | 160 of 160 passed; holding the note short, or its data late, then letting it grow passed too | Not found. Its failure now gives the buttons' and the card's edges and their states |

- Each of the two not found has needed a second try once in 243 saved runs, so more repeats
  will not find them.
- The saved history now keeps the first line of what a first try saw, and the report these two tests mark for it.

*What would answer the rest:* the next time one of them needs a second try, the push prints
what it saw. Backlog row `pitch-tests-second-try-when-busy`.
