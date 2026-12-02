---
date: 2026-12-02
repo: hifth
session: sign-in-setup-questions
branch: store-check-read-only
folded: no
---

## Snags
- `.claude/skills/leverage-qul/scripts/qul-store.mjs`: Supabase command line 3.4 broke the store check three ways at once: live questions refused unless `--read-only`, `config push` no longer reads piped "n", and `ssl-enforcement get` answers an agent in JSON. A version bump of that tool needs one `make qul-store-check` run before anyone leans on it.
- `intent start` in a worktree: without `-C <worktree>` it reads the main checkout's `docs/issues.json`, which can be behind, and says the task does not exist.
- A fresh worktree has no `node_modules`; the commit hook's build then fails with "tsc: command not found". Run `pnpm install --frozen-lockfile` in it first.

## Worth copying
- `db push --remote --dry-run` lists the waiting changes without touching anything; run it before handing the owner the real push.
