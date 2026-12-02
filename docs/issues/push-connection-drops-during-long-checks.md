# Why did a push fail after every check had passed?

**Short version.** Git opens the connection to GitHub *before* it runs the push checks, and keeps
it open, idle, while they run. On a busy laptop the checks took 42 and 56 minutes, and GitHub
dropped the idle connection both times, so the push failed after a full pass and the retry ran
everything again. Now a pass from a clean working tree is remembered, and a retry of the same
commit skips the checks in seconds. Running `make pre-push` by hand before pushing records the
pass with no connection open at all.

## What happened (2026-12-01)

| run | checks took | checks | push |
| --- | --- | --- | --- |
| 1 | about 22 minutes | 2202 passed | went through |
| 2 | about 42 minutes | passed | `client_loop: send disconnect: Broken pipe`, git exit 141 |
| 3 | about 56 minutes | 2194 passed, 8 on a second try | the same Broken pipe |

The laptop's load average sat between 30 and 60 at the time, from another session's work, which
is what stretched the browser tests.

## What was ruled out

- **Keep-alive messages over SSH.** They were already on. The other end closed the connection,
  so sending more keep-alives from this side does not stop it.
- **Running fewer checks on push.** The checks are the point of the hook. Checks that run on this
  laptop instead of in hosted CI are a standing rule here, so they stay.
- **Skipping the hook (`--no-verify`).** Not allowed here. It also leaves the same trap for the
  next push.

## What replaced it

`scripts/push-already-checked.mjs`, called first by `make pre-push`:

- **It skips when every commit being pushed already passed.** The pass is recorded under the
  exact commit, in the worktree's own git folder, so it is never committed. Not under the
  commit's files: two checks read the commit itself (its labels and the secret scan of
  history), so a commit reworded or amended is a new commit and is checked again.
- **A pass is recorded only when it is safe to trust.** The working tree must be clean, untracked
  files included, both when the checks begin and when they end. The commit must not move while
  they run. The checks read the files on disk, not the commit, so a pass over uncommitted edits
  proves nothing about the commit.
- **It says so out loud every time it skips**, naming the commit and when it passed.
- **It fails closed.** No input, a line it cannot read, or one commit with no pass, and every
  check runs.
- **A dry run never records a pass.** make runs a line that calls make itself even under `make -n`,
  so the start and record steps each sit on their own line in `pre-push-recorded`. A test reads
  the Makefile and refuses it if either step shares a line with a make call.

It also took over the branch-delete skip from `scripts/push-deletes-only.mjs`, whose check it
imports.

Tested by `scripts/push-already-checked.test.mjs`. It was watched red with the script missing,
then green.
