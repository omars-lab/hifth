---
date: 2026-12-29
repo: hifth
session: books, references and people
branch: small-review-points, last-small-faults, block-always-blocks
folded: no
---

## Snags
- `apps/web/scripts/contribute-walk.mjs`: it passed while mending a sheet was broken, because it
  stopped once the first rows were sent. A walk must go on to the end of the person's task.
- `.claude/skills/find-contributors/SKILL.md`: it writes to `private/` in the checkout, and that
  folder goes when the worktree is removed. The list needs a home outside any worktree.
- `.claude/skills/find-contributors/SKILL.md`: university sites often refuse or never answer an
  automated read. Mark each line "opened" or "search only", so nobody writes to someone on a guess.

## Worth copying
- One reviewer, then the same reviewer for one short check of the fix: each took under two minutes.
