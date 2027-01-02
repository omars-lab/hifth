# Why did some lines sit a little off where the print has them?

**Fixed 2026-12-31.** Our copy of the pages had pushed some lines of words out of place, and had an ornate black ring, from a source we could not name, around each verse number. Now the words are back where the print has them, and every number sits in the print's own medallion.

| Before | After |
| --- | --- |
| ![Before: the last page with ornate black rings](verse-rings-and-moved-words/before.jpg) | ![After: the same page with the green medallions, and the words back in place](verse-rings-and-moved-words/after.jpg) |

## What went wrong?

```mermaid
flowchart LR
  a["One step of making the<br/>pages smaller"] --> b["Turned slightly bent<br/>curves into straight lines"] --> c["The small errors added up<br/>along a page's long outline"] --> d["Words up to 4.8 units off<br/>(a page is 345 wide)"]
```

## How was it fixed?

That step is off. On the three pages measured letter by letter, every letter now stands within 0.35 units of the print. The cost: each page sends about 14% more.

The rings were a separate choice: [how the medallion was picked](../../design/verse-number-marker.md).
