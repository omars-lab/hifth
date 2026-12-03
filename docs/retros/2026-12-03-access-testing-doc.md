---
date: 2026-12-03
repo: hifth
session: sign-in-setup-questions
branch: access-testing-doc
folded: no
---

## Snags
- I pushed in the background with `git push … ; echo "exit=$?"`. The background job then reported exit 0 even though the push was refused, and that cost one full check run before I noticed. Let the push itself be the job's last command, so its exit code is what comes back.
- A worktree reused for a new branch has no task set for that branch. The push was refused at the label check only after every other check had run. Run `intent start <task>` right after `git switch -c`, before the first commit.
- I built the design note's HTML page by habit. 68 of the 82 notes in `docs/design/` have none, and the publish job ignores Markdown. A note that is only read in the repository needs no page, and leaving it out keeps the merge free.
