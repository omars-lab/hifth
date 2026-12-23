# The letter cut takes a long tail for the writing line

*2026-12-23. Backlog row `letter-cut-two-letters-one-region`. Nothing that ships changed.*

## What goes wrong

The letter cut gives a word the right number of regions, but in some words a line falls in the wrong place. Two letters share one region, and a small piece of one letter (often the tip of a tail) has a region to itself.

```mermaid
flowchart LR
  body["One joined run of letters,<br/>ending in a waw, a ra or a deep bowl"] --> busiest["Today's rule: the run's busiest row<br/>is its writing line"]
  busiest --> tail["The long flat tail is the busiest row"]
  tail --> wrong["The cut looks for the join along the tail,<br/>and cuts the tail's tip off"]
  body -.-> text["On trial: the row where the whole page<br/>has the most letter ink, inside the word's box"]
  text -.-> right["The join is looked for on the line of text"]
```

## What was checked, and how

- **The cause, for one word.** The cutter's own cost for each column of 4:74 word 22 (page 89) shows the real join priced as "off the line" and the tail priced as free. The row it used as the line is 70 pixels below the word's line.
- **The same sign in eight more words.** For nine of thirteen badly cut words on pages 7 and 89, a run of letters used a row 40 to 140 pixels from the row the whole line of text shares.
- **Four of the thirteen have another cause, not checked.** 4:67 word 3 (the fault first written down), 4:72 word 13, 4:73 word 10 and 4:66 word 10 already sit within 15 pixels of the text's line.

## What was tried

1. **A count of regions that hold almost no ink.** The picture tool's report now gives the ink in each region (`ink`, and `--no-picture` for a run over many pages). Over all 604 pages, 7,858 of 72,433 cut words with two letters or more have a region under a quarter of an even share. **This is not a count of bad cuts.** On pages 7 and 89 the twelve smallest that could be read were all cut wrong. But 4:67 word 3 is wrong and reads 0.45, and a small tooth letter beside a wide one reads low when the cut is right (2:40 word 5 reads 0.19 once mended).
2. **A new rule for the writing line, on trial** (`line: "text"` in the cutter, `--line text` in the picture tool; today's rule stays the default and gives the same report as before, byte for byte, on page 89). A run with ink along the text's line joins there. A run with none keeps its own busiest row.

## What the trial showed, on pages 7 and 89

| | Today's rule | The rule on trial |
|---|---|---|
| Words cut | 284 | 278 |
| Words whose lines moved | | 73 |
| Words that were cut and are now left whole | | 7 |
| Words that were left whole and are now cut | | 1 |

By eye, 28 of the 73 moved words, old cut beside new:

- **Mended, 5:** 2:38 word 14, 2:40 word 5, 4:66 words 2, 10 and 24.
- **Better but not right, 3:** 2:38 words 7 and 19, 2:41 word 10.
- **Was wrong, now left whole, 2:** 2:40 word 9, 4:66 word 20.
- **Was left whole, now cut and looks right, 1:** 2:40 word 12.
- **The same in substance, 16.** Two of these are still wrong for another reason (2:41 words 4 and 7).
- **Was right, now wrong, 1:** 2:40 word 14. A tooth letter is left with only its dots.

Not looked at: the other 45 moved words, and five of the seven words now left whole.

## Why it is not switched on

One right cut in 28 went wrong, and seven words lost their letters. A rule that ships has to be looked at on more pages than two, and the cause in 2:40 word 14 found first.

## What is known about how common the fault is

On pages 7 and 89, at least 18 of the 284 cut words are cut wrong (counted by eye among 31 words picked because they looked suspect). The other 253 were not looked at. The share over the whole print is not measured.
