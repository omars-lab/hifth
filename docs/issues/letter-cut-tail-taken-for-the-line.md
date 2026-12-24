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
- **The same sign in nine more words.** For ten of thirteen badly cut words on pages 7 and 89, a run of letters used a row 15 to 138 pixels from the row the whole line of text shares.
- **Three of the thirteen have another cause, not checked.** 4:67 word 3 (the fault first written down), 4:72 word 13 and 4:73 word 10 already sit within 8 pixels of the text's line. Two more words seen later are wrong and do not move under the new rule either (2:41 words 4 and 7).

## What was tried

1. **A count of regions that hold almost no ink.** The picture tool's report now gives the ink in each region (`ink`, and `--no-picture` for a run over many pages). Over all 604 pages, 7,858 of 72,433 cut words with two letters or more have a region under a quarter of an even share. **This is not a count of bad cuts.** On pages 7 and 89 the twelve smallest that could be read were all cut wrong. But 4:67 word 3 is wrong and reads 0.45, and a small tooth letter beside a wide one reads low when the cut is right (2:40 word 5 reads 0.19 once mended).
2. **A new rule for the writing line, on trial** (`line: "text"` in the cutter, `--line text` in the picture tool; today's rule stays the default and gives the same report as before the change, byte for byte, on 43 pages spread over the print). A run with ink along the text's line joins there. A run with none keeps its own busiest row.

## What the trial showed, on pages 7 and 89

| | Today's rule | The rule on trial |
|---|---|---|
| Words cut | 284 | 278 |
| Words whose lines moved | | 73 |
| Words that were cut and are now left whole | | 7 |
| Words that were left whole and are now cut | | 1 |

By eye, 25 of the 73 moved words, old cut beside new (the first twelve in file order on each page, and 4:74 word 22):

- **Mended, 3:** 2:38 word 14, 4:66 words 2 and 24.
- **Better but not right, 6:** 2:38 words 7 and 19, 2:41 word 10, and three whose join is now in the right place but where a dot goes to the neighbouring letter: 2:40 word 5, 4:66 word 10, and 4:74 word 22, the word that proved the cause.

Those last three were first written down as mended, from the picture. The cutter's own list of which piece of ink each letter holds showed the dots. Only the six words first called mended were checked that way; the rest were judged from the picture, where a dot given to the wrong neighbour is easy to miss. So a second kind of fault is in the cut, apart from the writing line: a dot that sits over a join can go to the wrong letter.
- **Was wrong, now left whole, 2:** 2:40 word 9, 4:66 word 20.
- **Was left whole, now cut, 1:** 2:40 word 12. First written down as looking right; corrected 2026-12-24: judged again at full size, the kaf and the meem's head share one region under this rule; the meem hangs from the kaf by a neck, which `letter-cut-dots-on-the-wrong-letter.md` explains.
- **The same in substance, 12.** Two of these are still wrong for another reason (2:41 words 4 and 7).
- **Was right, now wrong, 1:** 2:40 word 14. A tooth letter is left with only its dots.

Not looked at: the other 48 moved words, and five of the seven words now left whole.

One lead closed: on each page four or five words take a text row no other word takes. They are not the words whose letters were lost or gained under the trial.

## Why it is not switched on

One right cut in 25 went wrong, seven words lost their letters, and only three of 25 came out right that were wrong before. A rule that ships has to be looked at on more pages than two, and the cause in 2:40 word 14 found first.

## What is known about how common the fault is

On pages 7 and 89, at least 18 of the 284 cut words are cut wrong (counted by eye among 31 words: thirteen with the least ink in one region, and eighteen more that were the first whose lines moved under the trial). The other 253 were not looked at. The share over the whole print is not measured.

## Later the same day: the cause in 2:40 word 14 is found

- **The cause.** The word's second letter is stacked above the third and joins it above the line of text. The trial rule looked for every join on the line of text, found none there, and gave the whole run to one letter. The seven words that lost their letters failed the same way.
- **The mend.** A run that the trial rule leaves with a letter of no ink now goes back to its own busiest row, today's rule. On pages 7 and 89 no word loses its letters now, and one word that was left whole is cut (2:40 word 12). A test cuts page 7 and fails if the three words of that page are left whole again.
- **What stands from above.** The counts by eye in "What the trial showed" were made before this mend. The words it left whole, and 2:40 word 14, have changed; the other moved words were not looked at again.
- **Still not switched on.** The trial rule has been looked at on two pages only. Two other faults matter more and have their own write-up, `letter-cut-dots-on-the-wrong-letter.md`: a dot given to the neighbouring letter (the second kind of fault seen above, now measured), and the ending kaf then final meem, cut wrong in 30 of 59 words looked at (its cause, and a mend that is off, are in that write-up).
