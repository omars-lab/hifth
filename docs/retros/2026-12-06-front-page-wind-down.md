---
date: 2026-12-06
repo: hifth
session: hifth.app front page, running the owner's last steps and handing over to the loop
branch: front-page-keys (PR #686), front-page-done (PR #689)
folded: no
---

## Snags
- `make hifth-app-publish` in a new worktree failed with "Cannot find package 'marked'": the
  worktree had no packages. `.claude/skills/deploy-site/SKILL.md` should say to run
  `pnpm install --frozen-lockfile` first in a new worktree, before any make target.
- A commit in a worktree without packages did not happen, and nothing loud said so: the commit
  hooks failed and the step looked finished. Check `git log -1` after each commit in a new worktree.
- Cloudflare refused the email list's daily clean-up Worker with error 10063 until the account
  had a workers.dev name. `.claude/skills/deploy-site/scripts/tidy-live.mjs` now gives the
  account one first (`ensureSubdomain`, with tests). Any new Cloudflare account needs this before
  its first scheduled Worker.
- A search that named the site-setup test file was refused by the secrets guard. Searching
  `package.json` for the test command found the answer without going around the guard.

## Worth copying
- Handing over by message to the loop session, then waiting for its "got them" before deleting
  anything, left no task without an owner. The archive-tasks done list (`docs/tasks/done.md`)
  recorded what was finished and what was handed over, in one place.
- Testing the Cloudflare step with a fake `fetch` (has a name, has none, any other error) before
  the real call meant the live run worked the first time.
