---
date: 2026-11-28
repo: hifth
session: plan-mac-landing-page
branch: front-page-goal
folded: 2026-11-29
---

## Snags
- `scripts/env/lib/envfile.py`: when the plain keys file and the committed copy differed, the
  only advice was `make env-encrypt`. In an old worktree that would have saved dead keys over
  good ones. It now names both directions (fixed on this branch, with a test).
- An hour went on swapping lines in `.env.encrypted` before checking which file `dotenvx run`
  actually reads. It reads the plain `.env`. `make env-check` named the cause in one run and
  should have been the first step; the `secrets` skill now says so.
- The size reminder hook compares against 210 KB, while main's cap is 225 KB, so it warns when
  nothing needs trimming.

## Worth copying
- A goal page written straight from `make hifth-app-ready`'s list kept the "waiting on the
  owner" items true, instead of copying them from memory.
