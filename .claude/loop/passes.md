# The loop's pass log

One line per pass, newest last. The loop page's stop rules ("nothing moved, twice") are counted
from this file. `moved` names the number and its old and new value, or `none`. `used` is `no`
when the pass's result was thrown away. Passes before 2026-12-21 were not logged here; their
record is the dated blocks in `docs/tasks/done.md`.

```
2026-12-21 pass=18 goal=all task=recount-and-rank minutes=240 moved="launch page counted (20 on 2026-11-29 -> 29 today, rows added, one found by running the release command: the two App Store certificates are gone); front page 4 of 5 unchanged; pitch faults 12 -> 14 (roots rows joined); the accessibility scan was found already on main, its stale worktree removed" closed=0 used=yes
2026-12-21 pass=19 goal=launch task=store-build-licensed-data-inventory minutes=180 moved="launch blockers open 29 -> 27: the store folders are shown to rebuild the same with the licensed word data locked (commit 035ee0b7); the licence choice is drawn for the owner" closed=2 used=yes
2026-12-21 pass=20 goal=launch task=mark-rows-whole-book-command minutes=60 moved="launch blockers open 27 -> 28 (one found); two rows that were already built came off the free list (the iPad walk capture, the larger-text options)" closed=0 used=yes
2026-12-21 pass=21 goal=all task=goal-numbers-by-command minutes=40 moved="one command counts each goal's rows and says when a goal page is behind; all three pages agree; beside it, eleven rows that named no goal were tagged (pitch 14 -> 15, launch 28 -> 38 by tagging, hifth.app 14)" closed=1 used=yes
2026-12-21 pass=22 goal=pitch task=pitch-commentary-differs-from-print minutes=45 moved="the notes one page turn either side of the six passages are read for slant: 824 rows for 199 verses, 324 words gained, 37 dropped and each checked on the print; 17:99 no longer shown twice; notes cut at a verse number whole again in eight verses; smaller faults in three notes listed" closed=0 used=yes
2026-12-21 pass=23 goal=pitch task=lookalike-link-shows-note-first minutes=35 moved="a link for a verse's look-alikes no longer shows the note first (the demo step that failed one run in five passed 20 of 20); three lost paragraph breaks back in two notes; lesson: the push did not land and my log hid it, so a push log records git's own exit code" closed=1 used=yes
2026-12-21 pass=24 goal=launch task=mark-rows-whole-book-command minutes=40 moved="one command remakes the mark places' measured input for the whole book and checks its fingerprint; a whole-book run gave the pinned one; beside it, an older archive row found built and closed, one older row tagged for the launch, ten read and left untagged with a reason each; lesson: ask the goal page's own test of a row before tagging it (a first pass took the launch count to 47 with rows that block nothing)" closed=2 used=yes
2026-12-21 pass=25 goal=launch task=edge-tools-miss-a-resting-pointer minutes=30 moved="a test that needed a second try led to a real fault: tools hidden at the edge in full screen missed a pointer already resting there; fixed, 60 of 60 with no second try" closed=1 used=yes
2026-12-21 pass=26 goal=all task=backlog-rows-name-a-goal minutes=20 moved="third tagging slice: 28 rows on the sharing, iCloud-sync and app-layout pages read; none serves a goal today, each says why; three other unsteady tests filed as one row after none failed alone" closed=0 used=yes
2026-12-21 pass=27 goal=launch task=store-release-without-the-two minutes=60 moved="the owner chose to release without the two features; the upload lock now reads that choice and the built copy, the release command builds without the tajweed colours, the lines for readers are drafted; nothing uploaded" closed=1 used=yes
```
