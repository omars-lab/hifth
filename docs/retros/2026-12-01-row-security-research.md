---
date: 2026-12-01
repo: hifth
session: sign-in-setup-questions
branch: env-shapes-in-skill
folded: no
---

## Snags
- `docs/backlog.md`, `docs/issues.md`, `docs/waiting-on-you.md`: every merge from main conflicts on
  the one stamp line their generator writes, even when the content merges cleanly. Taking either
  side's stamp, then `make issues-doc tasks-doc` and a diff that shows only the stamp changed, is
  how to keep both sides honestly. The generators could leave the stamp where git never sees it.
- `intent answer <sha> <task>` refuses to relabel a commit that already carries a label, and the
  branch's earlier `intent start` label rides onto new, unrelated work. Run `intent start <task>`
  before the first commit of each new piece of work on a long branch, not after.

## Worth copying
- Two researchers, then a checker (global CLAUDE.md): handing the checker each researcher's three
  least-sure claims as a list to reopen first got each one settled by the source or the repo's own
  code, and turned up a gap neither research had (a narrow login's table list goes blind).
- Putting the open item and its backlog row on the working branch before the checker started, and
  branching the checker from that branch, meant the checker only updated the row: no clash in the
  issue register when its work came back.
