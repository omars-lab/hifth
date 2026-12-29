---
date: 2026-12-28
repo: hifth
session: plan for books, references and the reader's own tool bar
branch: choose-your-tools, PR #759
folded: no
---

## Snags
- `make pre-commit`: piping `git commit` through `tail` hid its failure, because the command then ends with `tail`'s success. Keep the full output in a file, print the exit code, and check `git log -1` before saying a commit is in.
- `make pre-commit`: takes more than two minutes, so a commit made in the foreground is cut off half way. Run it in the background from the start.
- `apps/web/e2e/tool-choice.spec.ts`: on a phone the tool tray stays open behind the info panel, so a helper that always presses its button presses the close button's neighbour. Ask whether the bar is visible first.
- `.claude/memory/standing-merge-approval.md`: the session asked for a yes to merge for hours though this note already gives it, and main moved on and conflicted. The rule is now in `CLAUDE.md`, where every session reads it.
- The push checks passed 2,238 browser tests over three real faults: focus lost on "move later", three tools hidden by one tick, a double-click locking the neighbour. The code review found all three. Passing checks is not a review.

## Worth copying
- `icon-manager:draw-icon`: a joined Arabic letter over a wave passed every rule and still looked like a smiling face. Only the picture showed it, so look at the sheet before writing about a drawing.
- `packages/site-kit/lib/door.mjs` (branch contributor-trust): the shared door writes each change and its log line in one step, so a site can't forget to log.
