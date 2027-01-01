# Why did every pull request clash with main?

**Short version.** Three pages drawn from the backlog records were checked in, so any two branches
that touched a record both changed them. They are now built on each machine and not checked in.

## What happened

On 2026-12-29 one pull request needed four merges of main in a row, each with its own full run of
the push checks. Replaying 201 merges made since 15 November (`git merge-tree` on each one's two
parents) showed it was common:

| | merges |
| --- | --- |
| replayed | 201 |
| clashed | 49 |
| clashed on `docs/backlog.md`, `docs/issues.md` and `docs/waiting-on-you.md` and nothing else (one on only two of them) | 29 |

The records themselves (`docs/issues.json`) clashed in 7.

## What was ruled out

- **Git rebuilding the pages when they clash** (a merge driver). It is set up on each machine and
  GitHub does not run it, so the pull request would still show a clash and still need a merge, a
  push and a full run of the checks.
- **Taking only the counts and fingerprints out of the pages.** In 20 of the 46 merges where a page
  clashed, only those lines and blank lines did, and a few more differed only in a section's count.
  In the rest, two branches had added rows in the same place. It would also be worse when it
  worked: GitHub would merge two halves of a page cleanly, and nothing would say the result was out
  of date.

## What replaced it

- `scripts/build-local-pages.mjs` (`make local-pages`) builds all three, in about 0.3 seconds. It
  runs when a session starts, after each pull or merge (`.githooks/post-merge`) and at each commit.
  It removes the old pages first, so a record it cannot read leaves no page, never an old one.
- `.gitignore` names them, and `pnpm gate:tasks` refuses a commit that checks one in.
- Links that led to them on GitHub lead to `docs/roadmap.md`, which stays checked in and names
  every open item.
- The fingerprints, and the two checks that compared them, are gone: nothing can be out of date
  when every commit rebuilds it.

**A branch started before this clashes on these pages once more.** The `issues` skill has the two
commands.

Not changed: the other drawn pages that are checked in (`docs/roadmap.md`, `docs/use-cases.md`,
`docs/decisions/README.md`). Together they clashed in 4 of the 201.
