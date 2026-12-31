---
date: 2026-12-30
repo: hifth
session: f787c194
branch: db-tests-on-studio
folded: no
---

## Snags
- `scripts/push-already-checked.mjs`: `make pre-push` run in the background waited over seven hours
  for git's input, because its input was open but nothing was sent. Run it by hand as
  `make pre-push < /dev/null`, and look at the log after a minute.
- `apps/web/src/no-tajweed-key-link.test.tsx`: failed only on a busy Mac. The bookmark label used
  `ResizeObserver` with no check that it exists, and the test usually ended before that code loaded.
- `apps/web/e2e/carry-marks.spec.ts`: two Firefox tests timed out on a page reload in a full run on a
  very busy Mac, and passed in 2 seconds each alone. Load is the likely cause, not a proven one.

## Worth copying
- Making a test's wait 4 seconds instead of 50 ms turned a now-and-then failure into one that
  happened every time, so the fix could be proved.
