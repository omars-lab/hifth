---
date: 2026-12-24
repo: hifth
session: hifth-loop
branch: loop-pass-62
folded: no
---

## Snags
- Judging a moved dot by colour is circular: the dots rule colours a dot with its own letter's region by definition, so "the dot now matches its letter's colour" proves nothing. Check which letter's ink sits under the dot. The per-dot distance flags some (14 "better" words had a dot over half a unit from its new region) but misses most of the one-letter-off fault, so it is a pointer, not the check.
- The same AI judge gave the same verdict to the same cut, judged twice on one day, in 28 of 43 words. A rubric line written mid-way explains some of it; the rest is noise. Single verdicts need a second look before a record leans on them; totals held.
- Two scratch scripts printed a word's full run of English letter names, which counts as its spelling. They were fixed to print only the dot's letter. A later per-dot print still listed letter names with their positions, which lets three dots spell three letters in order; it should drop the position.
- My notes were not checked by script against the letters the cutter moved until the review asked; the check found one misread letter and five notes that covered one dot of several. Run it before writing counts.
- A helper filter for "the dot left its letter's body" by region height did not work: a short tooth and a flat joining stroke look alike in height. The shape (tall old region, short new one) only picked words to look at.

## Worth copying
- Before writing a count, ask which words were judged twice on the same cut and compare the two passes; it measured how far the earlier row could be trusted.
- A baseline from the cutter's own output (dots that do not move sit within 0.33 units of their region) turned a feeling about far dots into a number, with its limit stated.
