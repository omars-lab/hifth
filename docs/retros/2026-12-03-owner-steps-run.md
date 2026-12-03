---
date: 2026-12-03
repo: hifth
session: hifth.app front page, running the owner's step list
branch: front-page-live
folded: no
---

## Snags
- `supabase config push --yes` and a project restart on the live project are refused by the
  agent's safety check even with the owner's chat go. Preview with `echo n |` and hand the step to
  the owner; `docs/issues/web-door-kept-old-settings.md` has the restart and the checks after it.
- `.claude/skills/manage-database/scripts/check-supabase-profile.mjs`: Supabase CLI 3.4 wraps the
  project list as `{"projects": [...]}`, so the check called a good login broken. Fixed with a test.
- A fresh worktree has no `.env.keys`, and the secrets guard refuses copying it from the main
  checkout (rightly). Every keyed step then waits on the owner's `lpass login`; say so at the
  start of a session in a new worktree, not at the end.
- `.claude/skills/deploy-site/scripts/site-setup.test.mjs`: the Cloudflare DNS stand-in ignored
  the name and type asked for and refused any record beside an A record, so a TXT record could
  not be tested. Tightened to answer like Cloudflare.
- BSD `sed` has no `\b`, so a filter meant to blank project ids blanked nothing; filter CLI output
  with node instead.

## Worth copying
- Writing the `--dmarc` tests first (refuse a second, different record; leave an identical quoted
  one alone) caught the stand-in's blind spot before any real call.
