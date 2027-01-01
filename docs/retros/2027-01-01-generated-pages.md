---
date: 2027-01-01
repo: hifth
session: f787c194
branch: generated-pages-merge-clean
folded: no
---

## Snags
- `docs/design/build-and-test.md` ⑧ offered a merge driver as an answer; GitHub runs none, so it
  would not have saved the extra push. Ask where the merge happens before choosing a fix for it.

## Worth copying
- Replaying every past merge in memory (`git merge-tree --write-tree`) took a minute and turned
  "it always clashes" into 29 of 49, and showed that the smaller fix would have cleared under half.
