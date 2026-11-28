---
date: 2026-11-28
repo: hifth
session: plan-mac-landing-page
branch: front-page-next
folded: no
---

## Snags
- `apps/landing/lib/notify.test.mjs` and `supabase/tests/notify_list.test.sql` each passed while
  the list could never work: one stands in for Supabase, the other skips the web door. A suspected
  row sat open for 13 days. A test that reads the real settings beside the database changes
  (`list-door.test.mjs`) is what closes that kind of gap; other features that call the database
  over the web want the same.
- `qul-store.mjs posture` (the store check) needs the linked real project, so it can't check a local copy. Its SQL
  had to be piped through psql by hand. It wants a `--db-url` option.
- `scripts/gate-decisions.mjs` runs `builtBy` with no arguments, so a page builder can't take the
  note's name. Renaming the builder to a list of notes (`build-note-pages.mjs`) worked around it.

## Worth copying
- A scratch local Supabase with its own `project_id` and ports (5832x) proved the fix end to end,
  including planted strays the store check must catch, without touching the paused real project.
