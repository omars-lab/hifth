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

The 32 pages are 7, 89 and every twentieth page from 5 to 585. Words that change between cut and left whole are left out of the dot counts. The 32-page counts were measured again with the merged code and gave the same counts.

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

## The kaf and final meem pair: the cause, and a mend that is off

```mermaid
flowchart TD
  w["A word ends in kaf, then final meem"] --> flat["No thin neck is found:<br/>the meem joins the kaf along the line"]
  w --> arm["The kaf has a rising arm:<br/>the meem hangs from the kaf's foot by a thin neck,<br/>under the kaf's stroke, in the same columns"]
  flat --> ok["Cut right today<br/>(27 of 27 judged right)"]
  arm --> bad["No cut that runs down the page parts the two:<br/>most of the kaf goes to the meem<br/>(30 of 30 judged wrong)"]
  bad --> mend["Mend on trial: walk the ink up from the meem's tail,<br/>stop at the neck, and call that ink the meem"]
```

- **Looked at, in the picture of today's cut:** all 59 cut words with this ending on pages 7, 8, 25, 45, 89, 125 and 165. 30 are wrong, 27 right, two could not be judged.
- **What fails today.** The cutter picks a column, then bends the cut round ink by one column a row at most. The meem lies under the kaf's stroke, so no such cut parts them. The lines that ship can step sideways, and with the mend they part the two without crossing ink: in the words the mend changes on the 32 pages, the lines cross ink on no more rows than today. (Not measured for the words it cuts that were left whole.)
- **Measured in the first 20 wrong words:** the neck is 5 to 14 pixels wide (12 pixels to the page unit) and sits 17 to 37 pixel rows above the line row, at the kaf's foot. An earlier version of this page gave a lead that the join sits under the writing line. That was wrong.
- **The mend** (`hung: "neck"` in the cutter, off): the ink before the neck becomes the meem, and the rest is cut as a word one letter shorter. It acts only on this spelling, and only when that ink holds at least 12 square units (a final meem with its tail holds 20 to 30).
- **How it was checked, in order.** The neck was found on pages 7 and 89 (9 wrong, 3 right). Pages 25 and 45 came next: 8 words, all judged right, and no neck in any. Page 8's 25 words were then judged, and the verdicts saved, before the neck test was run on them: it found a neck in all 11 judged wrong, and also in two others. Two limits were added because of those two (how far along the ink the neck may be, and the least ink a meem holds). So page 8 is not a clean test of the limits. Two more limits were written and taken out again, because they never fired on any page measured. Pages 125 and 165 are a cleaner test: their 14 words were judged before the rule's answers on them were read. The two unused limits came out after that judging and after the old-above-new pictures were looked at; every measure was then run again and matched line for line.
- **On the held-out pages:** the mend changed exactly the 10 words judged wrong, none of the 3 judged right, and not the one that could not be judged.
- **On pages 7, 8 and 89:** it changed exactly the 20 words judged wrong and none of the 16 judged right. In the one not judged it found a neck far from the line, with too little ink before it to be a meem, and left the word as it is. The meem's ink falls from 60-92 square units to 22-30. Four words that today's cut leaves whole are cut. No other word of the 451 changed.
- **By picture, old above new, on pages 7, 8 and 89 (24 words):** the meem has a region of its own and so does the kaf. That is the pair only: judged over the whole word later (below), two of the four newly cut words on page 8 carry another fault (2:49 word 14, 2:52 word 3).
- **What it does not mend.** The other lines in those words move too: in all 20 the letters before the kaf hold different ink, and the smallest letter gains ink in 16 and loses a little in 2 (0.4 units at most). In three words the upright stroke or the tooth of the letter before the kaf sits in the kaf's region: 2:53 word 8, 2:56 word 5 and, it looks like, 4:72 word 7. (Judged over the whole word on 2026-12-24, the helpers called 4:72 word 7 better; it was not looked at full size again, so this stays open.)
- **On the 32 pages:** 112 cut words have the ending. The mend changes 65, finds a neck and leaves it in 0, and cuts 6 that were left whole. No other word changes. Only pages 7, 25, 45, 89, 125 and 165 of these were looked at (page 8 is not one of the 32).
- **The form of the kaf.** All 30 wrong words seen on pages 7, 89, 125 and 165 (19) and on page 8 (11) were found to have a neck. The right ones on pages 7, 25, 45, 89 and 165 have the long flat kaf (14 seen); page 8's 13 right ones were not sorted by form, and no neck was found in any of them.
- **Kept to this spelling.** As a rule for every word, the neck test flags 60 of 244 cut words on pages 7 and 89.
- **Tried and not kept:** once the meem is off, treating the kaf as a letter with no tail. The smallest letter gained ink in 12 of the 20 words, kept it in 5 and lost ink in 3. By picture the tip of the kaf's arm went to the next letter in two words and another pair's line moved the wrong way. It needs a measure of its own.
- **Not switched on.** The files that ship are unchanged, checked byte for byte on all 604.

One of the 30, 2:41 word 7, was on the list of wrong words with no cause found. In two (2:47 word 7, 4:72 word 3) the sliver with a region to itself is the tip of the kaf's rising arm: the kaf's own region, left with almost nothing.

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

## The three rules judged by eye, word by word (2026-12-24)

Every word that any of the three rules moves on pages 7, 8, 89, 125 and 165 was drawn today beside each rule and all three, and judged over the whole word, not only at the place the rule aims at. 299 words moved. Today's cut was judged right in 64 of them, wrong in 227 and left whole in 8.

| Rule | Words moved | Better | Same | Mixed | Worse | Cannot tell |
|---|---|---|---|---|---|---|
| The run joins on the line of text | 197 | 57 | 130 | 4 | 6 | 0 |
| Dots go to the letters the spelling says carry them (judged again, below) | 133 | 85 | 9 | 4 | 28 | 6 |
| A meem that hangs from a kaf is parted at its neck | 36 | 25 | 0 | 8 | 3 | 0 |
| All three together (not judged again) | 299 | 158 | 100 | 13 | 24 | 4 |

"Mixed" means one fault mended and another made. In the dots row, one more word goes from left whole to cut.

- **The line of text** changes little: most of the words it moves look the same.
- **Dots by the spelling** is a fault to mend, not a choice yet. It moved no word whose cut is right today.
  - **Judged again.** After the rubric line below was added, 75 of its 133 words were judged again at full size by one AI judge: 54 that the helpers called worse or mixed, or whose dots sat far from their letter, judged before reading the helpers' answers; and 21 the helpers called better whose reasons said today's cut already put two letters in one region. Each note was then checked by script against the word's own letters, and one misread letter was corrected. The row above is the result. The other 58 are the helpers' alone, 50 of them "better". Of the 39 helper "better" words that were judged again, 11 changed, 5 of them to worse. Those 39 were picked because they looked doubtful, so the 50 not judged again are not proven either way.
  - **In 7 of the 32 worse or mixed words, the fault is the kaf and final meem fault showing through.** 15 of the 32 end in a kaf then a final meem. Drawn with the dots rule and the meem mend together, the mend parted 13 of them. In 7 of those the dots then land in their own letter's region; 5 stay worse and 1 cannot be told. Each verdict was checked against the cutter's own distance from each dot to its letter, which turned one. Only where the dots land was judged, not the whole word. So the dots rule is judged with the meem mend from now on, not alone.
  - **For the rest, the cause is not checked.** By eye, the region painted for a dot's letter holds a neighbour's ink, one letter over. The likely reading is that the body cut names its regions one letter off and the dots rule only shows it; that is not measured. Half of the dots it moves (25 of 49) come from letters that carry no dots at all.
  - **A guard on a dot's distance would contain the fault, not mend it.** A dot more than 2 units from its letter flags 13 of the 28 worse words and 3 of the 85 better ones, so it misses 15 worse words; at 0.25 units it flags 20 worse and 12 better. With the meem mend, 3 of the 5 that stay worse sit under 1.5 units. So no guard yet; the cause is looked for first.
- **The meem at its neck** parts the meem from the kaf in every word it touches. Over the whole word: better in 25 of 36. Every word the helpers called better was looked at full size with one question, is the letter before the kaf whole in its own region: yes in 18; in 7 a dot of that letter stays in the kaf's region, as today; one (2:56 word 2) was a helper error, the noon's dot moved into the kaf's region. In 3 words left uncut today it lets the word be cut, and a fault elsewhere in the word shows (2:49 word 14 and 2:52 word 3 on page 8, 5:106 word 19). In 8 more, one fault is mended and another made: in four (2:53 word 8, 2:56 words 2 and 5, 4:73 word 3) the lines it moves push a nearby dot or stroke into the kaf's region, seen at full size; for the other four (2:50 word 6, 5:105 word 18, 5:106 word 5, 7:129 word 20) the cause was not checked. So 11 of 36 gain a new fault.
- **All three together** carries the dots rule's faults, so its column is no recommendation. No mix without the dots rule was drawn or judged.
- **How far to trust the counts.** AI helpers judged every word against one written rubric, without being told which rule was favoured; no person has looked yet. A blind check: 30 words chosen at random (24 from the words the helpers called only better or same, 6 from the rest), judged before reading the helpers' answers (4 had been seen before, so 26 count). The verdicts agree on 68 of 81 panels and point the same way on 70. One differing word was looked at full size (7:130 word 2): today's cut is wrong, as the helper said (the qaf's loop shares the lam's colour). Under the dots rule its two dots move to a region that holds only a joining stroke; that helper called it better, while the same move in 7:130 word 6 was called a fault. The rubric then did not say whether a dot should follow its letter's ink or the region named for its letter; it does now ("How a moved dot is judged", below), and the dots row was judged again under it. Four of the 13 differences are words the blind check called right and the helpers wrong: the helpers read more strictly. Of 8 words checked again after reading the helpers' reasons, 1 helper verdict was wrong (2:56 word 5, called better; the mend gives the ta to the kaf), and the full-size check of the mend's better words found one more (2:56 word 2).
- **Where it is.** The pictures show the print's ink, so the page lives only on this laptop, in a folder git ignores (`native/shots/letter-cuts/`). The scripts that drew it are in the session's scratch folder, not in the repository; if the judging is run again they move into the picture tool first.

## The dots rule and the meem mend, judged together (2026-12-24, later)

Each of the 149 words that either rule moves on the five pages was drawn today beside the two rules together, and judged over the whole word. Four AI helpers judged all 149. One AI judge then judged 116 of them again at full size: every word where the mend fires, every word a helper called same, worse, mixed or cannot tell, every word whose moved dot sits far from its letter, and 30 words picked because their regions had the shape of the fault below (21 of them helper "better"). Most verdicts were saved before the helper's reason was read; 7 were settled after reading it, and 2 were changed from the per-dot print alone, with no new look at the picture. 7 words left whole today are counted apart (5 better, 1 mixed, 1 worse).

| Words | Better | Mixed | Worse | Cannot tell |
|---|---|---|---|---|
| The mend fires (30) | 23 | 5 | 1 | 1 |
| The mend leaves the word alone (112) | 81 | 3 | 22 | 6 |

```mermaid
flowchart LR
  subgraph today["Today: the dot sits over its own letter's ink"]
    A1["Region named for letter 1<br/>holds letter 1 and letter 2's tooth"] --- D1(("letter 2's dot"))
    B1["Region named for letter 2<br/>holds only a joining stroke"]
  end
  subgraph trial["Dots by the spelling: the dot follows the name"]
    A2["Region named for letter 1<br/>holds letter 1 and letter 2's tooth"]
    B2["Region named for letter 2<br/>holds only a joining stroke"] --- D2(("letter 2's dot"))
  end
  today --> trial
```

- **The mend is a gain.** Where it fires, 23 of 30 words are better over the whole word. In 3 of those 23, a moved dot lands more than 0.5 units from its new region; none is over 2.
- **One fault makes almost every "worse".** By eye, 22 of the 23 worse words and 3 of the 8 mixed ones have the shape drawn above: a letter's tooth or loop sits in the region named for its neighbour, and the region named for the letter holds a joining stroke or the next letter's ink. Today the dot sits over its own letter's ink, in a region with the wrong name. The dots rule moves it to the region with the right name, away from the ink. So the dots rule shows the fault; it does not make it. This is by eye, and the cause in the body cut is not checked. A print of the cutter's own answer (the dot's letter, and the letter its old region is named for) backs the by-eye reading in 2 words so far.
- **A guard on a dot's distance cannot see most of it.** In 15 of those 25 words (22 worse, 3 mixed), every moved dot lands within 0.5 units of its new region. A dot that stays put always sits within 0.33 units of its region, but that is no fair yardstick: such a dot already sat over its letter. Of the 164 dots that move, 39 land more than 0.5 units away.
- **A "better" read from colour alone is not proven.** In 14 of the 104 better words, a moved dot lands more than 0.5 units from its new region (2 of them over 2 units). The colour matched the letter's name, but the ink under the dot may be a neighbour's. These are flagged, not changed.
- **How repeatable the dots row above is.** On the 113 words the mend leaves alone (one of them left whole today), the cut is the same one the dots row judged earlier that day, so these words were judged twice. The two passes agree on 84 of 113. Where the same AI judge judged both times, 28 of 43 agree; where helpers judged both times, 19 of 21; where one pass was each, 37 of 49. The 43 were picked as doubtful and the 21 were words nobody doubted, so the groups are not alike. 12 of the 29 differences come from the new rubric line below (9 from better to worse); the rest is judging noise. On these 113 words the earlier totals were better 78, same 9, worse 17, cannot tell 6, mixed 3; now better 81, worse 23, cannot tell 6, mixed 3. So "worse" rose from 17 to 23 under the new line, and single verdicts move. The 20 words in the dots row where the mend fires were not read again under the new line.
- **Each note was checked by script** against the letters whose dots the cutter moved (106 notes). One note named the wrong letter of two that carry three dots (its verdict, cannot tell, stands). Five notes covered only one of several moved dots; each was looked at again, and one went from better to cannot tell.
- **Where it is.** The judging files, the per-dot print and the scripts are in the session's scratch folder, not in the repository; the pictures show the print's ink.

## Why a tooth lands in its neighbour's region (looked for 2026-12-24, not settled)

```mermaid
flowchart LR
  F["25 words where a tooth<br/>sits in its neighbour's region"] --> T{"What makes the<br/>right cut dearer?"}
  T -->|14 cuts| K["Thicker ink on<br/>the right side"]
  T -->|15 cuts| P["The pull toward<br/>usual letter widths"]
  T -->|3 cuts| O["Other costs"]
```

- **How it was looked for.** On the 25 words where, by eye, a dot leaves its letter's tooth, the cutter left 32 dots outside the columns their letter gets. For each, the cutter's own costs were read at the cut it chose and at the cheapest cut on the dot's far side. The chart shows which cost made the far cut dearer.
- **The same costs show up where the cut is right.** As a control, the same reading on the words where the dots rule was judged better (the cut is right there, and the dot was only drawn over a neighbour): 84 dots, with thicker ink the main cost in 25 and the width pull in 55. On the fault words both costs are larger (median difference in ink 0.51 strokes against 0; in the width pull 0.32 against 0.06), but neither one marks the fault on its own.
- **One wrong width does not shift a whole run.** In only 4 of the 26 sides where a fault word has a cut on the wrong side are there two or more such dots.
- **Direct tests point both ways.** On the fault words, counted on the words cut under both settings:
  - letters with teeth 1.2, 1.4 and 1.7 times wider: dots outside their letter 32 to 27, 25 and 25;
  - the ink-thickness cost off: 30 to 14, but cuts through thick ink rise from 7 to 328 on the five pages, which no dot can show;
  - the cost of cutting off the writing line set to 0: 32 to 20, but 34 fewer words cut, not recounted on the same words.
- **On the 28 other measured pages** (every twentieth page, less two of the five), these settings move all dots off their letter by 2 to 5 in 100 (both together: 679 to 649, with 41 words left whole that were cut and 23 cut that were left whole). Those pages have no fault words marked by eye, so whether the fault is mended there is not known.
- **Swept later the same day, and not the cause:** the cost of cutting just past a tall stroke (off: dots outside their letter on the fault words 32 to 30) and the least width a letter may take (half or one and a half times: no change).
- **Teeth cannot yet be counted from the ink's height.** Counting peaks along the top of each run's ink, by how far each stands above the dips beside it, matches the spelling's count exactly in 15 of 34 runs made of letters with teeth, at the best setting tried. The top of the joining stroke already sits about half a stroke over the writing line, so a fixed height does not part one tooth from the next. A cut that finds the teeth needs a better way to see a tooth first.
- **Three more ways to see a tooth, tried the same day, also fail.** Peaks in how much ink each column holds: at best 21 of 34 runs of tooth letters match the spelling. Height measured by climbing from the writing line through unbroken ink only (so a stroke leaning over from another letter is not counted): a peak lies within one unit of a tooth letter's dot for 32 in 100 of 517 such dots; counted again at one setting with the same dot put at random along its run, 28 in 100 against 33, so no better than chance. Sharp jumps in that height: most runs show one to three more jumps than joins, and at most 11 of 34 tooth runs match. Three words' curves suggested the joining stroke slopes, so a tooth would be a slow climb ending in a sharp drop; a finder for that shape did no better than chance either (13 in 100 within a unit of a dot, against 15 with the dot put at random).
- **The highest points of the ink do sit at a fixed place beside a tooth letter's dot (2026-12-27).** Measured as how far each peak of the ink's top lies from the dot, against the same peaks with the dot put at random: between one and two units to one side there are about twice as many as chance (50 to 62 in each quarter unit, against 27 to 31); a peak in that stretch beside 34 in 100 dots, against 13 with the dot put at random. Within one unit either side, where the earlier tests looked, it is no better than chance (38 against 36). Of the other finders, only the climb height also leans that way, weakly (21 against 16).
- **But a cut that keeps off that stretch does not mend the fault.** In a scratch copy of the cutter, a cost on cutting between a peak and where its dot usually sits, at four windows and two strengths: dots on the 25 fault words go from 32 to between 31 and 33, all dots off on the five pages from 156 to between 151 and 174, and cuts through thick ink from 7 to between 8 and 19. The test took each peak as the tooth of the dot's own letter. That was not checked: a peak one to two units away may as well be the next letter's stroke, and then the cost sat where the right cut belongs, which would fit dots off rising. Cause not checked; nothing in the cutter changed.
- **Candidate mend, on hold until there is a new way to see a tooth:** a cut that finds where each tooth rises from the writing line and gives one tooth to each letter that has one. Its first test must include a letter with no tooth between two that have one. Nothing is changed in the code yet; the scripts are in the session's scratch folder.

## How a moved dot is judged (added 2026-12-24)

A dot is right only when it sits in the region that holds its own letter's body (the tooth, loop or stroke the dot belongs to). If that letter's body shares a region with another letter, the cut is wrong whatever the dot does. Moving a dot from one region that does not hold its letter's body to another that does not either is "same", not "better" or "worse". Example: the body of a letter with two dots sits in its neighbour's region, its dots start in a third region that does not hold that body either, and a rule moves them to a region that holds only a joining stroke. That is "same".

Added later on 2026-12-24, and it replaces the example above whenever the dots start in the region that holds their letter's body: a dot that leaves a region holding its own letter's body (shared with a neighbour) for a region that does not hold that body is "worse", because the rule took it away from its letter. Example: a letter's tooth shares the next letter's region, its two dots start in that shared region, and a rule moves them to a flat joining stroke beside it. That is "worse".

## What a line cannot do

When a dot is tucked under a neighbour's stroke (a pair of dots under a kaf's rising arm), no line that runs top to bottom can put the dot on its own letter's side. With the spelling rule the lines must cross ink on 60 rows of pixels on the two pages (none today), in two words. On the 32 pages they cross ink on 839 rows, against 497 today: the lines that ship already cross ink in places. The cutter's own answer for each piece of ink can be right there; the shipped lines cannot say it. Colouring a letter's own ink (the next slice of tajweed on the letter) reads the pieces, not the lines, so it does not have this limit. For the word tool's outlines, such a dot may have to stay on the neighbour's side.

## Why the spelling rule is not switched on

- It changes the lines of about one cut word in six. The numbers say the dots are right; nobody has looked at the changed outlines in the word tool.
- On the 32 pages it turns 11 words that were left whole into cut words, and 3 the other way. They were not looked at. The likely reason is the check above that counts dots as ink: a letter with too little ink gets its dots back and passes.
- The rule for the shipped files is: pages old beside new, every moved word looked at, and the owner shown first, because the word tool draws from these files.

## Should the mend for a meem under a kaf go on by itself? (2027-01-01: yes, and it is on)

The owner looked at old beside new and said yes, knowing about one changed word in six may get a new fault in another letter. Over the whole print it changed 1,137 words and cut 146 that were left whole; 3 that were cut wrong are now left whole (4:58 word 4, 19:36 word 6, 46:20 word 11), because the cutter's own checks refuse the new cut, and every one ends in a kaf then a meem. The pictures are on [the page of the fix](fixed/letter-under-a-kaf.md). What was known before the yes:


- **Measured again on the pages as they are now** (the verse medallions moved the letter lines after December). Today's rules give the shipped files byte for byte on pages 7 and 8, so old beside new is a fair comparison there.
- **On pages 7, 8, 89, 125 and 165** the mend changes 30 words, cuts 5 more that were left whole, and leaves no cut word whole.
- **Where another letter gets worse:** in 2 of the 12 words looked at large, about one in six. Both are new faults, by the cutter's own ink counts: in 2:47 word 7 the first letter goes from one region (3,273 dots of ink) to two (679 and 2,826), and in 4:73 word 3 the letter before the kaf loses its tooth to the kaf's region. December's judging of 36 such words found 3 worse and 8 mixed. The other 23 were looked at small, for the meem only.
- **How many over the whole print** is an estimate: about 1,200, from the 65 words on 32 pages counted in December.
- **The dots rule stays off,** for the reasons in "Why the spelling rule is not switched on".

## How to run it

- `node packages/etl/scripts/probe-letter-cuts.mjs --page 7 --out <scratch> --dots spelling`, with or without `--line text`. The report's `dots` gives each word's gaps.
- `node packages/etl/scripts/build-letters.mjs --pages 7-8 --hung line --out <scratch>` writes the letter files the old way, without the mend.
- The mend for a meem that hangs from a kaf is drawn unless you pass `--hung line`. The report's `hung` lists the words it changed, and `hungLeft` the ones where it found a neck and left it.
- The rules are `dots: "spelling"`, `line: "text"` and `hung: "neck"` in `cutPage` (`packages/etl/scripts/lib/letter-cuts.mjs`).

See also `letter-cut-tail-taken-for-the-line.md` (the writing line) and `letter-cut-lam-stroke.md`.

## Should a small ridge beside the kaf be its own letter's? (2027-01-02: built, off, held for the wider rule below)

With the meem taken off, the kaf often took its neighbour's small ridge, or that letter's dot. A first mend moved only the dot. The owner saw in 27:18 that the noon's ridge was still the other kaf's colour, and asked for even ends round a ridge in the middle of a word.

```mermaid
flowchart LR
  a["A kaf has no ridge and no dot,<br/>so it stops before the first of either"] --> b["The letter beside it is cut<br/>evenly on both sides of its ridge"] --> c["The spelling says<br/>whose each dot is"] --> d{"Does a letter hold<br/>only its dots?"}
  d -- yes --> e["The word is left whole"]
  d -- no --> f["The word is split"]
```

It is in the cutter as an option that is off (`hung: "neck-ridge"`). The files that ship are unchanged. It acts only in words that end in a kaf and a hanging meem.

- **Over the whole print:** 621 words change and 2 more are split (19:36 word 6, 46:20 word 11). One is left whole (35:3 word 13), where today the first letter holds only its dots.
- **By eye:** 33 of those words, drawn at random from pages not used to make the rule. Today the letter beside the kaf is wrong in 26 of them, by its ridge, its stroke or its dot; mended, it is right in all 33. In the other 7 its ends are evened, or a dot further along moves.
- **Not mended, further from the kaf:** in 9:47, 11:121, 20:80, 51:31, 58:12, 59:11 and 77:38 a letter still has a neighbour's ink, as today.
- **Worse than today, further from the kaf:** three of the 33. In 26:168 the ayn's body goes to the letter before it. In 5:102 the ba's dot leaves the qaf's piece, where the ba's ridge still is. In 23:34 the thaa loses the right slope of its ridge.
- **Seen outside that draw:** 60:3, 26:93, 2:84, 3:31, 7:141 and 30:56 have faults of this kind too.
- **Tried and left out:** evening out every ridge in the word. It moved dots and split a kaf's arm in letters that were right. Making the two sides equal by widening the short one did the same.

![The word the owner pointed at, the 33 random words and the two newly split, each today and mended, one colour per letter](letter-cut-dots-on-the-wrong-letter/a-ridge-beside-the-kaf.png)

## How often does a letter lose its ridge to its neighbour? (2027-01-02)

```mermaid
flowchart LR
  a["A letter with one small ridge<br/>in the middle of a joined word<br/>(b, t, th, n, y)"] --> b{"Is a ridge inside<br/>its own piece?"}
  b -- "1,401 of 2,410" --> c["Right, as far as this count can say"]
  b -- "1,009 of 2,410" --> d["Its ridge is in a<br/>neighbour's piece"]
```

Counted on every tenth page, 60 in all, with the rule above switched on. The shipped files have the same fault: away from a kaf with a hanging meem the two rules give the same 995.

- **Is the count right?** 24 of the letters away from the kaf were drawn at random (below): in nearly all, the letter is a flat stroke and its ridge has the next letter's colour. In 5 of the 995, neither neighbour holds a ridge.
- **Beside a kaf:** the rule above brings 22 such letters down to 14. In 13 of the 14 the kaf is the long flat one, which the rule does not touch. The last, 2:50 word 6, is a miss.
- **So the narrow rule is held.** One rule for every ridge, one showing to the owner and one rebuild of the letter files is less work and a better answer than two.
- **Counting ridges by the spelling alone does not work:** the ridges found matched the ridges spelled in 3 of 2,006 joined runs, because the finder also sees bumps that are no letter's ridge. In three-letter runs the two outer letters foretell the extra bumps in 631 of 709, counted on the same words it was learned from. The rule below needs no count of the whole word.
- **Why the narrow rule makes three words worse:** in 26:168 and 23:34 it moves the other dividing lines of the word too. In 5:102 no line moves; the spelling moves one dot.

![24 letters drawn at random from those counted, each word with one colour per letter; the swatch is the letter counted](letter-cut-dots-on-the-wrong-letter/a-ridge-with-its-neighbour.png)

## Can every middle letter have its own ridge? (2027-01-02: built, off, not yet run over the whole print)

```mermaid
flowchart LR
  a["A middle letter<br/>holds no ridge"] --> b{"Can a neighbour spare one,<br/>within 3 units of the line?"}
  b -- no --> x["Nothing moves"]
  b -- yes --> c{"Is it over a closed hole?<br/>(a meem's head, a haa's loop)"}
  c -- yes --> x
  c -- no --> d["The line moves just past the ridge,<br/>and the spelling deals the word's dots"]
```

It is the option `hung: "ridges"`. The files that ship are unchanged.

- **The count:** on the same 60 pages, letters with no ridge of their own fall from 1,017 to 334, and 3 letters lose one they had. The rule was built on these pages and aims at this very number, so the pictures judge it, not the count.
- **By eye:** 33 changed words drawn at random from 12 pages not used before (below): 32 better, 1 worse. In 59:11 word 21 the yaa takes the tip of a flat kaf's arm.
- **What each round of pictures taught it:** leave a meem, a haa, a taa, a waw and an ayn one bump of their own; never take a bump over a closed hole; leave a final lam its upright; deal the dots by the spelling.
- **Left whole now:** 13 of 8,102 words on those pages are split today and would not be. Not looked at one by one yet.
- **Not even on both sides yet:** the line moves just past the ridge, and the flat stroke on the letter's other side stays with it. The owner asked for even ends, so that is his to see.

![33 random changed words, each today and mended, one colour per letter](letter-cut-dots-on-the-wrong-letter/every-middle-ridge.png)

**Correction, later on 2027-01-02:** this rule does not mend 27:18 word 12, the word the owner sent. In that word the lines are in the wrong place from the start, and the seen's three teeth come out as three letters. The kaf rule above mends it, and this rule left that part out. So the wider rule does not replace the kaf rule; the two can be put together (below).

## Can the owner place the lines by hand, and can a rule then do the same? (2027-01-02: the page is built)

```mermaid
flowchart LR
  a["Drag a word's lines<br/>to where they belong"] --> b["Press: these lines are right"]
  b --> c["Each rule is scored<br/>against those lines"]
  c --> d["Search for the settings<br/>that come closest"]
  d --> e["Score them on words<br/>kept out of the search"]
```

- **To open it:** `make letter-lines`, then <http://127.0.0.1:7131/>. It runs on this laptop only and changes no shipped file.
- **To comment on a word:** press C on that page and click a part of it. Each word has its own address, so the comment stays with its word.
- **It is the real cutter**, not a copy, so a moved line colours the word as the shipped files would.
- **The settings:** stop a kaf before its neighbour's ridge, even sides round a ridge, ink kept past a ridge, how far a letter looks for its ridge, how tall a bump must be, and how much a letter's usual width counts.
- **The 37 words:** the owner's word, words known to go wrong, 13 of the 14 the wider rule leaves whole on the 60 pages, and 18 drawn at random from the same pages. They lean towards hard words, so a score on them is not a score for the whole print.
- **Does the search work?** With 16 words' lines made from settings we knew, it found those exact settings in 17 seconds. That shows the search works, not that the owner's own lines follow any one rule.
- **What is saved:** positions on the page and letter numbers, in `packages/etl/data/qa/letter-lines.json`. Never a letter or a spelling.
- **What counts as proof:** the page remembers which lines and dots the owner moved and which were only left as the rule drew them. The score shows the moved ones apart, since a line left alone would otherwise count for the rule that drew it.
- **The page's starting settings, counted** on the same 60 pages (2,410 middle letters that are one small ridge; 1,017 have no ridge of their own today):

| Rule | Letters with no ridge of their own | Letters that lose the one they had | Words cut today and left whole |
| --- | --- | --- | --- |
| The wider rule | 334 | 3 | 14 |
| With the kaf part, as the page starts | 330 | 3 | 14 |
| And both sides fully even | 290 | 5 | 23 |

Full evenness narrows some letters to almost nothing, so more words are left whole. The count is the rule's own aim, so the owner's lines judge it, not this table. To count again: `node packages/etl/scripts/probe-letter-ridges.mjs --tune kaf=1,even=1`.

## Can a letter drawn above the next one be cut off it? (2027-01-02: built, off for readers, on in the page's own settings)

```mermaid
flowchart LR
  a["A letter with one small tooth<br/>starts a joined part"] --> b["A jeem, hah or khah<br/>comes next"]
  b --> c["The print draws the first<br/>as a hook above the second's head"]
  c --> d["No line from top to bottom<br/>parts them"]
  d --> e["Today: both go to one letter, and the letters<br/>after it can each get a neighbour's tooth"]
  c --> f["The mend: a short cut in the corner<br/>where the two strokes meet"]
```

![20 words picked at random, each today and with the corner cut, one colour per letter](letter-cut-dots-on-the-wrong-letter/a-hook-above-the-next-letter.png)

- **Found by** the owner's comment on 2:50 word 6, on the letter-line page.
- **It works alone,** on top of how the shipped files are cut today, so it needn't wait for the ridge rule.
- **How common:** by spelling, 1,408 joined parts in the print start this way; 1,353 are in words the cutter cuts, and the mend parts the two letters in 1,238 of them. In all 20 random words above, those two letters are wrong today and right after.
- **Over the whole print, on top of today's cut:** 27 words left whole get their letters, one cut word (44:8 word 5) is left whole, and no word without such a start changes. In the mended words, middle letters with no ridge of their own go from 146 to 54; the ridge rule is for the rest.
- **The other 114 are left alone.** In the ones looked at, the print draws the two letters side by side, and today's lines serve. One exception, 46:24 word 17, is an older fault: the cutter takes its two joined parts in the wrong order.
- **A little worse in four words:** 5:45 word 34, 8:46 word 12, 10:109 word 9 and 39:46 word 12. Each has a long flat kaf before a last meem. Today's lines already run through that kaf; now more of it goes to the letter before. The flat-kaf mend below puts all four right.
- **The third letter is left with almost no ink in five words:** 2:49 word 3, 6:28 word 6, 33:37 word 18, 40:16 word 6 and 75:3 word 4. In the last four it is wrong today too: it holds the second letter's ink, or a piece of it, and its own ink goes to the letter after it, before and after the mend. In 2:49 the yeh loses part of its tooth, while the kaf further on is put back together. In 44:8 word 5, left whole now, every letter is wrong today.
- **Three wrong turns, each mended with a test:**
  - It nipped the end off the next letter's head (21:90 word 6, about 41 words). A hook now holds at least 7 square units of ink.
  - It took a round letter further along, or a run of letters, for the hook (2:162 word 4, 4:13 word 15, ten words). A hook now holds at most 25 and stands over the part's start.
  - The line after the second letter fell inside that letter's own foot, so its head went to the third (2:49 word 3, 106 words). That line now stands at least 2 units past the corner.
  - The counts called the last two clean; only the pictures showed them. So the count now also asks which letter holds the ink at the corner.
- **Not the same fault:** where the toothed letter is in the middle of a part (590 more by spelling), the next letter is joined from below. The three such words on the page (16:96 word 11, 16:97 words 11 and 16) are not stacked.
- **How much of the ridge count it explains:** on the 60 counted pages, 27 of the 330 middle letters still without their own ridge come after a jeem, hah or khah in their part. So it does not hold up the ridge rule.
- **Not looked at:** other letters that may be drawn above a low head, such as a lam or a meem.
- **To switch it on in the cutter:** `cutPage(page, { spelling: "print", hooks: true, … })`. No build asks for it. It waits for the owner's yes to the picture above.

## Can a long flat kaf be kept in one piece? (2027-01-02: built, off for readers, on in the page's own settings)

```mermaid
flowchart LR
  a["A flat kaf is two long strokes,<br/>one over the other"] --> b["The cutter expects a kaf<br/>of ordinary width"]
  b --> c["Today: a line runs through both strokes,<br/>and a neighbour gets part of the kaf"]
  c --> d["The mend: find the two strokes,<br/>keep every line out of them, cut again"]
  c -. "no line runs through it" .-> e["The word stays as it was"]
```

![20 words picked at random, each today and with this mend and the corner cut, one colour per letter](letter-cut-dots-on-the-wrong-letter/a-line-through-a-flat-kaf.png)

- **How common, over all 604 pages:** 1,035 of 3,492 flat kafs are split when the corner cut works alone. With this mend too, 10 are. Five of the ten are parts with two kafs (below); the other five were looked at, and each is as good as today or better.
- **What changes:** 1,059 words. Three come out a little worse, and in each the kaf is cut today: 3:152 word 3 is left whole, and the taa of 6:52 word 27 and the lam of 12:14 word 3 keep almost no ink.
- **By eye:** in all 20 random words above, a neighbour holds part of the kaf today and the kaf is whole after. The 30 words that changed with no split counted were looked at too; none is worse.
- **It belongs with the corner cut.** On its own it leaves 13:41 word 12 whole; with the corner cut that word is cut right. Together they also mend the four words the corner cut alone makes a little worse.
- **With the wider ridge rule** the count goes from 1,050 to the same 10, over all 604 pages. The ridge step first moved a line back into the kaf (8:60 word 36); it no longer may.
- **Wrong turns, each mended with a test:**
  - The kaf took the lam before it (5:100 word 17). An upright that rises well above the kaf's bend is now a letter of its own.
  - The line stood right but parted nothing, because the kaf's foot slopes below the writing line (12:104 word 11, 11:53 word 9). The cut now follows that slope.
- **Not handled:** a joined part with two kafs in it: 2:137 word 18, 2:151 word 10, 2:200 word 3, 14:14 word 2 and 30:56 word 21. They stay as they are today.
- **To switch it on in the cutter:** `cutPage(page, { spelling: "print", kafs: true, … })`. No build asks for it. It waits for the owner's yes, together with the corner cut.
