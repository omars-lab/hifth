# The letter cut gives a dot to the letter beside it, not the letter it belongs to

*2026-12-23. Backlog row `letter-cut-two-letters-one-region`. Nothing that ships changed: the two rules below are options that are off, and the letter files rebuilt with today's rules are the same as the shipped ones, byte for byte (604 of 604 files, with the code as it is committed).*

## What goes wrong

```mermaid
flowchart LR
  dot["A letter's dots, drawn over the join<br/>to the next letter"] --> old["Today's rule: the dot goes to the letter<br/>its middle falls beside"]
  old --> wrong["The dot lands on a neighbour<br/>that carries no dots at all"]
  dot -.-> spell["On trial: the word's spelling says which letters<br/>carry dots, on which side, and how many"]
  spell -.-> right["Each side's dots are dealt out right to left,<br/>each letter taking exactly its count"]
  right -.-> far{"Does a dot now sit far<br/>from its letter's ink?"}
  far -. "yes" .-> sign["A sign that the line between two letters<br/>is in the wrong place"]
```

The print often draws a letter's dots a little to one side, over the join. The cut asked only where the dot's middle falls. It never asked whether that letter carries dots.

## What was measured

Counted from the cutter's own answer for each piece of ink. No word was judged by eye for these numbers.

| | Pages 7 and 89 | 32 pages spread through the print |
|---|---|---|
| Cut words | 284 | 4342 |
| Dot pieces (specks left out) | 391 | 5478 |
| On a letter that carries no dots, today | 41, in 38 words | 527, in 485 words |
| The same, with the spelling rule | 0 | 13, all among the dots it could not place |
| Dot pieces that change letter | 73, in 61 words | 833, in 698 words |
| Dots the spelling could not place (they go by the old rule) | 0, and 8 specks | 33, and 161 specks |
| Words whose shipped lines would change | 61 | 698 |
| Words that change between cut and left whole | 0 | 14: 3 from cut to left whole, 11 the other way |

The 32 pages are 7, 89 and every twentieth page from 5 to 585. Words that change between cut and left whole are left out of the dot counts. The 32-page counts were taken before the last tidy of the code (the side rule moved into a function of its own, the pins taken out); pages 7 and 89 were measured again after it and gave the same counts.

More dots change letter than sat on a bare letter, because some moved between two letters that both carry dots.

## A dot far from its letter is a sign of a wrong cut

Once dots follow the spelling, almost every dot sits on its letter's own ink. On pages 7 and 89, 364 of 391 sit right over or under it, 15 more within two page units, and 12 further away, in 10 words.

| Words with a dot more than two units from its letter | Pages 7 and 89 | 32 pages |
|---|---|---|
| Today's line rule | 10 of 284 | 106 of 4339 (68 more than three units) |
| The line rule on trial | 9 of 285 | 77 of 4367 (48 more than three units) |

The base is the words cut under both dot rules.

It is a sign, not a count:

- **It misses.** It can only see a word that has a dotted letter near the fault.
- **It has not been seen to be wrong.** Twelve flagged words were looked at or are named here: the ten on the two pages, and two on page 185 (8:63 words 3 and 14, flagged at 2.6 and 2.3 units). Eight are cut wrong by eye, two could not be judged from the picture, two were not looked at, and none was seen to be right. In the two on page 185 the first two letters, both teeth, share one region and the third letter is split in two. I first read those two as cut right from the list of ink alone, by guessing which letter was which; the picture showed otherwise.
- **It agrees with the one judged word it could be checked against.** 2:38 word 14, which the trial line rule mended by eye, is flagged under today's line rule and not under the trial.

## The kaf and final meem pair: 9 of 12 cut wrong

Of the ten flagged words on the two pages, four end in a kaf then a final meem. So all 12 cut words on the two pages with that ending were looked at, in the picture of today's cut.

- **Nine are wrong.** The kaf and the meem share one region, and a sliver elsewhere has a region to itself. In all nine the kaf has its rising arm and the meem hangs from the kaf's foot.
- **Three are right.** In all three the kaf is the long flat form and the meem joins it on the line.

The cause is not checked. Two leads, both from the pictures: the join sits under the writing line, where the cut does not look; and in two of the nine (2:47 word 7, 4:72 word 3) the sliver with a region to itself is the tip of the kaf's rising arm. The ending is very common in the print, so this is the next thing to find and mend. One of the nine, 2:41 word 7, was on the list of wrong words with no cause found.

## Tried and taken out: cutting a run again with its letters pinned to their dots

The idea: where a dot sits far from its letter, cut that run once more, and make it dear for a dotted letter to end up away from its own dots.

- **On pages 7 and 89 it cleared all ten flags.** By eye, of eight looked at: two mended (2:38 word 14, 4:74 word 18), four better and still wrong (the four kaf and meem words), two that could not be judged from the picture. (Seen before a one-line fix to that trial; the two pages' counts were the same after it.)
- **On page 185 it made two wrong cuts worse.** In 8:63 words 3 and 14 two tooth letters share one region under today's cut. The second cut gave the first letter no ink at all, and the word still passed as cut.
- **On the 32 pages** 16 words still had a dot far from its letter after the second cut. 9 of them have a letter with no ink under today's rules already, so no dot could sit near it. Two are the words on page 185. The other 5 were not looked at.
- **So it is not in the code.** It mended two of the eight words looked at, it can leave a letter with no ink, and it does not find the causes seen so far: the kaf and meem ending, and two teeth in one region.

A slip found on the way: the pinned rule judged each dot's side without the line of text, because the condition that counts the page's rows named only one of the two dot rules. Nothing failed; a number that did not fit showed it (the spelling could not place 269 dots under one rule and 194 under the other, where the two should agree). The condition is now one function with a test, and a missing line of text is an error.

## A letter left with only its dots passes as cut

The cut leaves a word whole when a letter would keep almost no ink. That check counts a letter's dots as its ink. So a letter that keeps its dots and loses its whole body passes. This is how 2:40 word 14 passed under the first trial of the line rule. Under the rules that ship, on the 32 pages, 11 of 4,342 cut words have a letter with no ink of the word's body at all, and 14 have a letter under the cutter's own floor once its dots are left out. The four on page 225 were looked at in the picture of today's cut, and all four are wrong: the letter's body went to its neighbour's region and only the dot stayed. Where that letter carries dots, the far-dot sign above finds the word too.

## The line rule on trial no longer loses letters

The cause in 2:40 word 14 is found: its second letter is stacked above the third and joins it above the line of text. The trial rule looked for the join on the line of text, found none, and gave the whole run to one letter. Seven words lost their letters the same way.

Now a run that the trial rule leaves with a letter of no ink goes back to its own busiest row, today's rule. On pages 7 and 89 no word changes between cut and left whole except one that was left whole and is now cut (2:40 word 12): 285 cut words against 284 today. A test cuts page 7 and fails if the three words of that page are left whole again.

## What a line cannot do

When a dot is tucked under a neighbour's stroke (a pair of dots under a kaf's rising arm), no line that runs top to bottom can put the dot on its own letter's side. With the spelling rule the lines must cross ink on 60 rows of pixels on the two pages (none today), in two words. On the 32 pages they cross ink on 839 rows, against 497 today: the lines that ship already cross ink in places. The cutter's own answer for each piece of ink can be right there; the shipped lines cannot say it. Colouring a letter's own ink (the next slice of tajweed on the letter) reads the pieces, not the lines, so it does not have this limit. For the word tool's outlines, such a dot may have to stay on the neighbour's side.

## Why the spelling rule is not switched on

- It changes the lines of about one cut word in six. The numbers say the dots are right; nobody has looked at the changed outlines in the word tool.
- On the 32 pages it turns 11 words that were left whole into cut words, and 3 the other way. They were not looked at. The likely reason is the check above that counts dots as ink: a letter with too little ink gets its dots back and passes.
- The rule for the shipped files is: pages old beside new, every moved word looked at, and the owner shown first, because the word tool draws from these files.

## How to run it

- `node packages/etl/scripts/probe-letter-cuts.mjs --page 7 --out <scratch> --dots spelling`, with or without `--line text`. The report's `dots` gives each word's gaps.
- The rules are `dots: "spelling"` and `line: "text"` in `cutPage` (`packages/etl/scripts/lib/letter-cuts.mjs`).

See also `letter-cut-tail-taken-for-the-line.md` (the writing line) and `letter-cut-lam-stroke.md`.
