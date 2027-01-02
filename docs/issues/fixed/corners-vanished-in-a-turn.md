# Why did the corners of the book blink when you turned a page?

**Fixed 2026-12-29.** The two bookmark corners at the top of the open book went missing for about 0.4 seconds in each turn: the left one as the page lifted, the right one as it landed. Now they stay.

| Before | After |
| --- | --- |
| ![Before: a page is held half turned, and neither the page beneath nor the lifted page has its corner](corners-vanished-in-a-turn/before.jpg) | ![After: the page beneath and the lifted page both have their corner](corners-vanished-in-a-turn/after.jpg) |

## What went wrong?

```mermaid
flowchart LR
  a["During a turn, pictures of<br/>the pages lie over the book"] --> b["The pictures had<br/>no bookmark corners"] --> c["Both corners vanished,<br/>then came back"]
```

## How was it fixed?

Each picture now carries a copy of the corner, in the same place.

The verse numbers also look different in the second picture. That is [a later change](verse-rings-and-moved-words.md).
