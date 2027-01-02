# Why did the list of jumps hide the arrow it was about?

**Fixed 2026-10-03.** On a phone, opening the list for a verse covered the line with that verse's arrow. Now the list stands clear of the whole verse.

| Before | After |
| --- | --- |
| ![Before: the list lies over the verse and its arrow](list-covered-its-arrow/before.png) | ![After: the list sits above the verse, and the arrow shows below it](list-covered-its-arrow/after.png) |

## What went wrong?

```mermaid
flowchart LR
  a["The list opened just above<br/>the verse's mark"] --> b["The mark is at<br/>the verse's end"] --> c["The list lay over the lines<br/>before it, arrow and all"]
```

## How was it fixed?

The list opens above the whole verse. If there is no room there, it opens below the mark and scrolls inside itself.

It came up while choosing [how jump arrows should look](../../design/jump-arrows-options.md).
