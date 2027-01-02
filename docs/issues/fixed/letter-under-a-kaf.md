# Why did picking the last letter of a word also pick the one above it?

**Fixed 2027-01-01.** When you pick one letter of a word, a final meem that hangs under a kaf came with the kaf. Now it comes on its own.

| Before | After |
| --- | --- |
| ![Before: the kaf and the meem under it share one colour](letter-under-a-kaf/before.png) | ![After: the meem has a colour of its own](letter-under-a-kaf/after.png) |

Each colour is the piece you get when you pick one letter. Look at the bottom left of the word.

## What went wrong?

```mermaid
flowchart LR
  a["The app looked for a place<br/>to cut straight down the page"] --> b["This meem hangs under the kaf<br/>by a thin neck"] --> c["No straight cut passes<br/>between the two"]
```

## How was it fixed?

The app now looks for that thin neck and parts the two letters there.

## Is it perfect?

> [!warning] No. In about one changed word in six, another letter got worse.
> That is 2 of the 12 words looked at closely: numbers 5 and 22 below, in red. The owner saw these pictures first and chose to go ahead, because the meem came out right in all 35 words.

## What did it change?

It changed 1,283 words in all 604 pages, and every one ends in a kaf then a meem. These are the ones on five pages (7, 8, 89, 125 and 165). A word in black is one the app did not split before.

![Words 1 to 12, before and after](letter-under-a-kaf/words-1.png)

![Words 13 to 24, before and after](letter-under-a-kaf/words-2.png)

![Words 25 to 35, before and after](letter-under-a-kaf/words-3.png)
