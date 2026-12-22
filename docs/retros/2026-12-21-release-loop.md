---
date: 2026-12-21
repo: hifth
session: hifth-loop
branch: loop-pass-18, PR #712
folded: no
---

## Snags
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
- Proving "this build does not read that file" at run time: a switch that makes every reader of the file throw, then a rebuild compared byte for byte with what is committed. A trace of imports could not say, because builders import the reader for pure helpers.
- Folding a long background rebuild's result into placeholders (`SLOW_WORDS` and the like) in the pages, so the records were written while it ran and filled in one step when it ended.
- A second read of the finished work by the advisor found the one check no gate covered: scripts that open the file by its own path. It became a test.
- Reading many pages against the print with several readers at once: one written brief, one scratch folder each, rows checked with the build's own code before hand-back, one merge that keeps a dated copy. A pilot on two groups first set the price and caught a fault in my own verse lists before the other five ran.

## Didn't work
- Dropping table rows from the loop page with a prefix filter and no count check. It worked, but nothing would have said if it had not; every other replacement in the same script asserted its count.
- `.claude/skills/testing/SKILL.md` (second tries): a clean repeat of the test does not prove a fix for a fault met 1 run in 15; thirty clean runs happen by chance about 1 time in 8. Write a run that meets the fault often (mine moved the pointer the instant full screen began: 13 of 60), and prove the fix on that. And read a second try's picture and error straight after the push; a later run empties the folder.
