---
date: 2026-12-28
repo: hifth
session: books-and-contributors
branch: contributor-trust
folded: no
---

## Snags
- `packages/core/src/index.ts`: exporting the reference rules there put 1.2 KB of them in every
  reader's download. `gate:budget` caught it, and only once a public build was made. Rules the app
  never runs get their own entry in `packages/core/package.json`.
- `apps/contribute/public/site.js`: the report page drew its list as the words "[object …]". All
  server tests passed; only pressing the button in a browser showed it. The site has no browser
  test in the repo yet.
- `packages/etl/scripts/`: a new script fails the commit until `make etl-scripts-doc` is run.
  Run it before the first commit try.

## Worth copying
- `packages/site-kit/testing`: the safety tests run over a site's own list of actions, so a new
  action is covered without writing a test for it.

## Didn't work
- Copying new core files between worktrees to get tests running. They had to be removed by hand
  before the merge. Committing the first branch and merging it was quicker.
