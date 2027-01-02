# Why was the page blank while you turned it?

**Fixed 2026-12-28.** On a computer, a page lifted by its edge was plain paper until it landed. Now it carries the words of the page you are turning to, with its sura name, juz and page number.

| Before | After |
| --- | --- |
| ![Before: the lifted page is blank paper](turning-page-was-blank/before.jpg) | ![After: the lifted page carries the next page](turning-page-was-blank/after.jpg) |

## What went wrong?

```mermaid
flowchart LR
  a["The app drew the lifted<br/>page as plain paper"] --> b["The next page showed<br/>only once it landed"] --> c["The words went missing<br/>in the middle of a turn"]
```

## How was it fixed?

The lifted page is now drawn from the same picture as the page it turns to. With the book open to two pages, this is how pages turn unless you pick another style; the plain paper is still one you can choose. Where one page shows, as on a phone, the turning page carries grey lines instead.
