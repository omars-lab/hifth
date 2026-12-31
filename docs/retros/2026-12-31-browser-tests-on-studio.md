---
date: 2026-12-31
repo: hifth
session: f787c194
branch: browser-tests-on-studio
folded: no
---

## Snags
- `apps/web/e2e/player.ts`: the stand-in player said "playing" after the test had failed the verse.
  Hidden on a slow laptop, 15 of 40 on a fast one. A faster machine finds races too.
- `scripts/browser-tests.mjs`: sends only files git knows, so a new test must be `git add`ed first.

## Worth copying
- Running the suite once on the new machine by hand, before writing any script, showed in 5 minutes
  that the golden pictures match there and which test was shaky.
- Cutting a run off on purpose, and running two at once, before trusting a script that runs elsewhere.
- Small, left from the review: `scripts/browser-tests.mjs` does not pass `VITE_ROOTS` on, so a build
  made with it would skip its tests on the Studio; and a run killed hard could leave port 5990 taken.
