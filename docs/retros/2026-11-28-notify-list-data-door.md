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
- 2026-12-01: `supabase start` output saved to a file was a table, not name=value lines, so
  `cut -d= -f1` on it printed the throwaway local keys. Send `supabase start` output to /dev/null
  and read only key names from `supabase status -o json | jq keys`.
- 2026-12-01: `make hifth-app-tidy-try` said "no local copy of the list is running" when the
  real cause was `docker` missing from a hand-set PATH (`/usr/local/bin`). The script threw away
  the status command's error text; it now prints it (`noLocalCopyReason`, with a test).
- 2026-12-01: merging main brought a renamed setting (`[auth.email] enabled`) that this branch's own
  test sample still spelled the old way; the commit hook's full test run caught it.
- 2026-12-02: the PR, the backlog row and the decision page said live visitors get "that didn't
  go through". They get "not open yet": `handleNotify` in `apps/landing/lib/notify.mjs` answers
  that first when no mail sender is set, before the database is ever called. Before saying what a
  user sees, read the handler from its first early return, not from the failing call.
- 2026-12-02: the push's full browser run failed on two specs that fail on main too. In
  `e2e/word-stack.spec.ts`, Firefox under load delivered `page.mouse.click`'s press and release
  more than 350 ms apart, so the app read it as a hold; the press and release are now sent
  together from the page, and the word's drawer gets 20 s for its first load. My first guess (the
  verse still sliding) was wrong; the failure picture showed the hold menu. Run a flaky spec at
  `--workers=6 --repeat-each=3` and open its picture before guessing the cause.

## Worth copying
- A scratch local Supabase with its own `project_id` and ports (5832x) proved the fix end to end,
  including planted strays the store check must catch, without touching the paused real project.
