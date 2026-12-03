---
date: 2026-12-03
repo: hifth
session: front page, notify list pages
branch: front-page-comments, PR #678
folded: no
---

## Snags
- Chrome DevTools `resize_page` does nothing once a page has an emulated viewport; the page stayed 1280 wide and the "phone" check measured the desktop. Use `emulate` with `viewport: "390x844x2,mobile,touch"` instead, and read `innerWidth` back before trusting a phone check.
- `scripts/build-note-pages.mjs`: a Mermaid diagram wider than the page's column (904 px) is shrunk to fit, so its words come out smaller than the other diagrams'. Only measuring each SVG's viewBox showed it; `scripts/note-callouts.test.mjs` now refuses one.
- `gate:issues`: a backlog row's `source.item` must be a numbered open question (①…) on the page, not a phrase like "the page as a whole"; the commit failed minutes in. Add the numbered question first.

- `intent start` labels the branch of the folder the shell is in, which in a worktree session is the main checkout; it labelled `main` until undone with `git config --unset branch.main.intent-task`. Pass `intent -C <worktree> start <task>`.

## Worth copying
- A word-count test on the part before the first fold turned "too wordy" into a number (3,731 → 461) that fails if a page grows back.
