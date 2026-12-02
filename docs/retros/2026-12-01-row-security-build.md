---
date: 2026-12-01
repo: hifth
session: sign-in-setup-questions
branch: row-security
folded: no
---

## Snags
- `supabase test db` on a local copy fails with "planned N but ran 0" and duplicate-key errors when
  earlier hand tests left made-up rows or switched logins on. `supabase db reset` before the test
  run, every time a copy was used by hand.
- A narrow Postgres login with no right to skip row rules reads 0 rows from a table that forces
  them, with no error. The library logins need that right; the catalogue test now says which
  logins hold it, so the silent empty read cannot come back unnoticed.
- Every Write and Edit printed a hook error from `decision-tracking-manager@earlbear-claude-plugins`:
  the plugin moved to the personal marketplace, and this session started before the move, so it
  kept the old copy's hook. The install on disk was already right; a new session drops it. Check
  `~/.claude/plugins/installed_plugins.json` before "fixing" a missing hook script.
- `make pre-push` holds GitHub's connection open while it runs; at 42 and 56 minutes on a loaded
  laptop GitHub dropped it after every check passed. `scripts/push-already-checked.mjs` now
  remembers a clean pass, so run `make pre-push` by hand first, then push
  (docs/issues/push-connection-drops-during-long-checks.md).

## Worth copying
- Proving a posture check by opening holes on purpose in the local copy (a forced-rules gap, a key
  reading a private table, an unlisted function the website can run, a function the secret key can
  run), seeing it catch each, then closing them: the check is shown to look, not only to pass.
- A static check over every `prepare(…)` with a floor on how many statements it finds, so the day
  the code moves it fails instead of checking nothing.
