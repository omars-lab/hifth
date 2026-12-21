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

## Worth copying
- Proving "this build does not read that file" at run time: a switch that makes every reader of the file throw, then a rebuild compared byte for byte with what is committed. A trace of imports could not say, because builders import the reader for pure helpers.
- Folding a long background rebuild's result into placeholders (`SLOW_WORDS` and the like) in the pages, so the records were written while it ran and filled in one step when it ended.
- A second read of the finished work by the advisor found the one check no gate covered: scripts that open the file by its own path. It became a test.

## Didn't work
- Dropping table rows from the loop page with a prefix filter and no count check. It worked, but nothing would have said if it had not; every other replacement in the same script asserted its count.
