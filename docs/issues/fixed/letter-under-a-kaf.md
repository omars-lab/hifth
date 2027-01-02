# Why did picking the last letter of a word also pick the one above it?

**Fixed 2027-01-01.** When you pick one letter of a word, a final meem that hangs under a kaf came with the kaf. Now it comes on its own.

| Before | After |
| --- | --- |
| ![Before: picking letter 4 lights the kaf and the meem together](letter-under-a-kaf/before.png) | ![After: picking letter 4 lights the meem alone](letter-under-a-kaf/after.png) |

This is the word tool in the app. Letter 4 is the last letter of the word, the meem.

The same word, with each piece in its own colour. Look at the bottom left:

| Old pieces | New pieces |
| --- | --- |
| ![The kaf and the meem under it share one colour](letter-under-a-kaf/pieces-old.png) | ![The meem has a colour of its own](letter-under-a-kaf/pieces-new.png) |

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

Of all 604 pages, 413 changed: 1,137 words are split differently, 146 are split for the first time, and 3 that were split wrong are now left whole. Every one ends in a kaf then a meem. These are the ones on five pages (7, 8, 89, 125 and 165). A word in black is one the app did not split before.

![Words 1 to 12, before and after](letter-under-a-kaf/words-1.png)

![Words 13 to 24, before and after](letter-under-a-kaf/words-2.png)

![Words 25 to 35, before and after](letter-under-a-kaf/words-3.png)
