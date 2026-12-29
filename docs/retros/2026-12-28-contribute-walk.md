---
date: 2026-12-28
repo: hifth
session: books, references and people
branch: contribute-walk (and choose-your-tools to one-site-setup before it)
folded: no
---

## Snags
- `scripts/app-tests-before-push.mjs`: the iPad simulator stuck upright four times in a day and
  refused two pushes. It now restarts itself once. Proven with stand-ins and a dry run; no push has
  met a stuck one since.
- `native/Makefile.native`: `ps -o comm=` cuts a long program path short, so a check for a running
  `xcodebuild` found nothing. Match the whole command, and try such a check while one is running.
- Five stacked pull requests, each with its own 35 minute push, went stale against main before the
  first could merge. One combined branch that merges itself after its push ended that.

## Worth copying
- A second reader of the fixes only, after the review: it found four leftovers the first missed.
- `apps/web/scripts/lib/walk.mjs`: one walk across both the site and the app. Reviews kept finding
  faults between parts whose own tests all passed.

## Didn't work
- Calling the plan done from the list of merges. Reading it line by line against main showed that
  nobody had taken one reference the whole way.
