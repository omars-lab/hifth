---
date: 2026-12-02
repo: hifth
session: restructure-goal-pages
branch: launch-after-668
folded: no
---

## Snags
- Four pushes to merge one pull request. Each failed on a different test that passed alone. The
  load average was 66 to 90 while several other sessions ran. The cause each time was a test that
  timed itself against the laptop's speed:
  - a fixed wait before a tap;
  - a ring fill of 500 ms, read after it had mostly filled;
  - a 5 s unit-test limit on tests that wait on timers.

  Before a push on a loaded laptop, grep the changed and nearby tests for `waitForTimeout(` and
  for short hold or fill settings.
- My first fix for the finger-mark test waited only for the ring to fill, then lifted the finger.
  But the ring starts after a short delay, so it is full a moment before a press counts as a hold,
  and the press was drawn as a tap. Repeat a timing fix 5 to 20 times before committing it.
  One green run says nothing about a race.
- The first try to show that one test's leftovers broke the next set a 30 ms limit on the whole
  group. That limit failed every test, so the run proved nothing. Force the limit on the one test
  only.
- Main gained the same fix to the database-settings check from another session while this branch
  waited. On the conflict, compare the two versions case by case. Main's covered everything ours
  did, plus more, so we took it whole instead of stitching the two together.

## Worth copying
- The pre-push hook now names every browser test that passed only on its second try. That list
  is how the finger-mark fault was found, even though it never failed the push.
