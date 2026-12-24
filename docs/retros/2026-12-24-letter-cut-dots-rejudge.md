---
date: 2026-12-24
repo: hifth
session: hifth-loop
branch: loop-pass-61
folded: no
---

## Snags
- `packages/etl/scripts/lib/letter-cuts.mjs`: a cut result carries no letter list and no letter per dot, so checking a judge's notes needed a scratch copy of the cutter that adds them. The picture tool (`probe-letter-cuts.mjs`) should be able to print each dot's letter position, English name and distance, never the letters themselves.
- Judging a letter cut by eye went wrong twice in one pass: a bowl read as the wrong letter, and a dot move called better whose dot sat 5.75 units from its letter. Both were caught only by comparing the note with the word's letters and each dot's distance. That comparison belongs in the judging step of the letter-cut write-up, before any count is written.
- A note checker that reads letter names with one pattern only catches the last name in a list ("the noon's, the ba's and the ya's dots"), so it flagged three notes that were right.

## Worth copying
- Asking the advisor for a review before the push checks, with the counts already committed, caught four overstated sentences (a quarter written as half, a guard said to sort nothing when it flags about half). An amend before the push fixed them.

## Didn't work
- Checking that every moved dot goes to its spelled letter: the rule does that by construction, so the check could not fail and proved nothing.
