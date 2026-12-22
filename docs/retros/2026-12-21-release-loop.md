---
date: 2026-12-21
repo: hifth
session: hifth-loop
branch: loop-pass-18, PR #712
folded: no
---

## Snags
- `scripts/build-design-note.mjs`: only the first boxed section of a note became a box; the rest reached the public page as a quote starting "[!important]". Four pages had it for weeks. Now every box is a box, a folded one opens, and three tests hold it. A built page needs a look in a browser, not only a build that exits 0.
- `scripts/gate-issues.mjs`: a page's numbered items are found only under the heading "Open questions, and what would answer each", word for word. The `design-feature` skill now says so.
- `.claude/plans/release-loop-2026-12.md`: three of its "blockers" were not true when checked (the look-alike step had stopped reading the licensed data in September; the accessibility scan was already on main; the upload lock names two data sets, not one). A plan made from goal pages three weeks old needs the cheap "is it still blocked?" check on each line before it is ranked.
- `packages/etl/scripts/build-mark-placements.mjs`: its "rebuild with" message names a command that measures a 1,200-mark sample, not the whole book, so a fresh copy cannot rebuild the mark places from it.
- `packages/etl/scripts/build-words.mjs` and `build-mark-placements.mjs` stamped today's date into their pin on every run, so "rebuild and compare with what is committed" could never pass on a later day. Fixed with `lib/run-date.mjs`.
- The pre-push label check (`make commit-labels`) refused the push after the half-hour of browser tests had run. Two commits made before `intent start` had no label. Run `make commit-labels` before a push whenever a branch holds commits made before its label was set.
- `Makefile` `etl-check-slow`: passes only where two uncommitted caches sit (the print's cached pages and the whole-book measured rows). Both had to be copied into the worktree by hand.
- A push whose checks all passed (24 minutes) did not reach GitHub, and my own log line still said `exit=0`. Why git did not send it was not found: the log holds no line from git at all. Two things made it worse. My log wrote the exit code of the wrong command: save git's first (`rc=$?`), and call a push done only when `git ls-remote origin <branch>` shows the commit. And `scripts/push-already-checked.mjs` never recorded a pass in this worktree, because the comment server keeps two thread files changed there, so every retry ran the whole suite again. It now leaves those files out (tested).
- `apps/web/e2e/pitch-script.spec.ts`: `card(page)` is any dialog, so a step can read the note's rows when it means the look-alike list's. A flaky step there was a real fault in the app (the note shown before the list on a link), found only by running the step five times with no retry.

- `scripts/native-ios-config.test.mjs`: `readPlist` cannot read `Info-iOS.plist`, which has build-time `#if` lines; it returns nothing and says nothing. A test on that file reads it as text.
- `packages/etl/scripts/probe-mark-ink.mjs` exits 1 on a good whole-book run (its thresholds report on the boxes before correction). Anything that calls it judges by the rows' fingerprint, as `make mark-rows` now does.

- My own slip with `packages/etl/scripts/rebuild-mark-rows.mjs`: I wrote a test that runs the script with a stand-in measuring step before the script could take a stand-in. The test started the real 80-minute step three times and deleted the rows file (a copy was in scratch). Give a script its stand-in flag first, and have it refuse a flag it does not know (it now does, and it writes beside the old rows, never over them).
- `.claude/goals/app-store-launch.md`: "Launch blockers open" means rows that would stop an upload or a review. My second tagging slice tagged ten older rows that block nothing and took the count from 38 to 47; `make goal-numbers` agreed, because it compares the page with the backlog, not the rows with the page's own test. Before tagging a row for a goal, ask the goal page's test of it, and whether a newer row already counts it.

## Worth copying
- Pictures for a design page from a store-like copy built to a folder outside the repo (`scripts/shoot-left-out-features.mjs`): the first set came from the dev server and showed two buttons no reader has. Looking at each picture before writing also showed the app's own caveat (the colours mark whole verses and are unchecked), which the page had to say.
- Research with two researchers and a checker written to scratch folders, not to branches of their own: three push checks saved, and the files land together on the feature's branch.
- Proving "this build does not read that file" at run time: a switch that makes every reader of the file throw, then a rebuild compared byte for byte with what is committed. A trace of imports could not say, because builders import the reader for pure helpers.
- Folding a long background rebuild's result into placeholders (`SLOW_WORDS` and the like) in the pages, so the records were written while it ran and filled in one step when it ended.
- A second read of the finished work by the advisor found the one check no gate covered: scripts that open the file by its own path. It became a test.
- Reading many pages against the print with several readers at once: one written brief, one scratch folder each, rows checked with the build's own code before hand-back, one merge that keeps a dated copy. A pilot on two groups first set the price and caught a fault in my own verse lists before the other five ran.
- Two researchers then a checker, on books and data for roots and tajweed: the checker found what both researchers missed (a newer version of one source carries a different licence label) and overturned one claim each had from a search snippet. Brief the checker to say what it could not open, then open that yourself: it asked for one look at a file it was not allowed to read, and that look settled its largest doubt.

## Didn't work
- Dropping table rows from the loop page with a prefix filter and no count check. It worked, but nothing would have said if it had not; every other replacement in the same script asserted its count.
- `.claude/skills/testing/SKILL.md` (second tries): a clean repeat of the test does not prove a fix for a fault met 1 run in 15; thirty clean runs happen by chance about 1 time in 8. Write a run that meets the fault often (mine moved the pointer the instant full screen began: 13 of 60), and prove the fix on that. And read a second try's picture and error straight after the push; a later run empties the folder.
- `.claude/skills/design-feature/SKILL.md`: I wrote "done" on the page's row, the done list and the pass log before the research section was filled and before anything was merged. A design page is done when it is on the design site; until then its row is open and says "written".
- `scripts/build-design-note.mjs`: a link to a note with no page went out as a dead link to its `.md` address on seven places across three public pages, and nothing checked. Now a test; the builder prints which notes it could not link.
- `native/HifthUITests/SmokeTests.swift`: I wrote a sideways finger-turn test, ran it on the iPhone only, and committed it. The iPad is the default device for these tests, and there it failed: two pages show, and a swipe across the middle is not meant to turn. Run a new simulator test on the default device before the commit.
- `.claude/loop/goals.md` (the push): I started the 20-minute full check on a commit I already knew needed three more changes, then had to stop it. Finish the branch's known leftovers first; one run on the commit that counts.
- `docs/issues.json` rows with more than one thing left: I closed a row after mending its last listed items while its page still described a measured remainder. Read the page item whole before closing its row.
- `.claude/skills/design-feature/SKILL.md`: I wrote the commentary page's first open question ("which source first?") without opening the decision record it linked, which had settled it in September, and called a service's terms unread when November's research had read them. Read every linked decision and research note before writing a page's open questions. Now a rule in the skill.
- `packages/etl/tools/pitch/curation.mjs` (the nine hand-written link notes): its comment said no note quotes the book and nothing checked it; four did. A rule that lives only in a comment needs a test. The one-off measure of the whole repository also needs its thresholds stated wherever its result is quoted.
- `scripts/build-design-note.mjs`: the first time an older note was built into a page, a picture with a fixed width and a code block ran past a phone's screen; the page tests caught it. Every picture is now held to its column and a code block scrolls in its own box.
- `scripts/shoot-commentary-page.mjs` (its small server): it let a request reach a folder beside the one it served, if that folder's name began the same way. Only a local picture script, but the shared server that replaces it has a test for it.
- Worth copying: before quoting a number from an older record on a design page, re-run its measure. The completeness measure for look-alikes was three months and 1,100 links old.
