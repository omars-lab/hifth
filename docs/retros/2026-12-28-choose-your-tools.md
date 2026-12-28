---
date: 2026-12-28
repo: hifth
session: plan for books, references and the reader's own tool bar
branch: choose-your-tools, no PR yet
folded: no
---

## Snags
- `make pre-commit`: piping `git commit` through `tail` hid its failure, because the command then ends with `tail`'s success. Keep the full output in a file, print the exit code, and check `git log -1` before saying a commit is in.
- `make pre-commit`: takes more than two minutes, so a commit made in the foreground is cut off half way. Run it in the background from the start.
- `apps/web/e2e/tool-choice.spec.ts`: on a phone the tool tray stays open behind the info panel, so a helper that always presses its button presses the close button's neighbour. Ask whether the bar is visible first.

## Worth copying
- `icon-manager:draw-icon`: a joined Arabic letter over a wave passed every rule and still looked like a smiling face. Only the picture showed it, so look at the sheet before writing about a drawing.
- `packages/site-kit/lib/door.mjs` (branch contributor-trust): the shared door writes each change and its log line in one step, so a site can't forget to log.
