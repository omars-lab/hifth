---
date: 2026-12-28
repo: hifth
session: books-and-contributors
branch: teach-site
folded: no
---

## Snags
- `make app-tests-before-push`: every checkout's push uses the same iPad simulator, so two pushes
  meet on it, and a stuck one fails them all. `IPAD="<name>"` gives a push its own; the script could
  make one per checkout.
- `native/HifthUITests/SmokeTests.swift`: the save window test tapped the ribbon without waiting for
  the page to come back. It failed only on a busy Mac.
- A commit run beside a push took the Mac's load past 300 while that push failed on timing. Run one
  at a time.

## Worth copying
- `apps/web/scripts/teach-walk.mjs`: one command starts both sites, walks the whole way and stops
  them. It builds the app first: the dev server's comment button writes in `.page-comments/`.
- `scripts/gate-revision-privacy.mjs`: the files that may send to a teacher are listed by name, so
  a second way out can't be added without saying so.
