# Why did a short laptop window show one page with its foot cut off?

**Fixed 2026-10-23.** In a window under 775 pixels tall, the open book shut to one page and its last lines were hidden. Now both pages stay, with their feet in sight.

| Before | After |
| --- | --- |
| ![Before: one page, its last lines cut off](short-window-lost-the-open-book/before.png) | ![After: both pages, whole](short-window-lost-the-open-book/after.png) |

## What went wrong?

```mermaid
flowchart LR
  a["A rule made for phones:<br/>no page smaller than<br/>on a small phone"] --> b["It also caught<br/>short laptop windows"] --> c["One page, no bigger than<br/>each of two would be,<br/>and its foot hidden"]
```

## How was it fixed?

With a mouse or a trackpad, two pages now hold down to 600 pixels tall. If you would rather have one page, the choice is in the bar above the book. A touch screen keeps the old rule.
