# The loop's pass log

One line per pass, newest last. The loop page's stop rules ("nothing moved, twice") are counted
from this file. `moved` names the number and its old and new value, or `none`. `used` is `no`
when the pass's result was thrown away. Passes before 2026-12-21 were not logged here; their
record is the dated blocks in `docs/tasks/done.md`.

```
2026-12-21 pass=18 goal=all task=recount-and-rank minutes=120 moved="launch page counted (20 on 2026-11-29 -> 28 today, rows added); front page 4 of 5 unchanged; pitch faults 12 -> 14 (roots rows joined)" closed=0 used=yes
2026-12-21 pass=19 goal=launch task=release-command minutes=15 moved="none: stopped at step 1, the two App Store certificates are gone from the keychain (store-certificates-missing)" closed=0 used=yes
```
