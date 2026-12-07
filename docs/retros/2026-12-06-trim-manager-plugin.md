---
date: 2026-12-06
repo: hifth (session home); the work itself is in the plugin marketplace
session: hifth-16
branch: trim-manager (marketplace, pushed to origin, not merged)
folded: no
---

## Snags
- `trim-manager` `run_eval.py`: a project's own CLAUDE.md is read only when the run's folder is a git repo, and `--setting-sources project` is what keeps `~/.claude/CLAUDE.md` out. Found by a probe, not documented anywhere (`docs/issues/claude-p-runner-facts.md` in the plugin).
- `trim-manager` `run_eval.py --fixture-repo`: parallel `git worktree add` on one repo collides (exit 128), and one crash lost every result. Needs a lock, and a per-case catch.
- `trim-manager` `weigh.py`: running every case for every cut priced the global CLAUDE.md at up to $6,487. Only the cases that guard a cut should run, and a case that names a heading guards everything under it.
- The plan's first reason against `claude plugin eval` (it "can't replay a second turn") was wrong. The two-researchers-and-a-checker pass caught it, along with three other wrong claims.

## Worth copying
- Self-testing the judge on known answers (`run_eval.py check-judge`) before trusting it. Haiku went from 6/8 to 8/8 with one code rule (an empty run is "unclear") and one sharper guide line.
- A planted test (a needed sentence, a filler, a protected line, an unguarded line) for any trimming tool. It also caught a cut sentence taking its paragraph's line break with it.
- Pricing with `--plan` before a paid run turned two design flaws into numbers before any money was spent.

## Didn't work
- Testing a repo's own skill (`decide`) in an empty temp folder: it fired 0 of 6 times, because the requests name the repo's files. In a throwaway checkout of the repo it fired 2 of 6.
