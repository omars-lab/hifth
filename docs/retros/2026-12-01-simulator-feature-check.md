---
date: 2026-12-01
repo: hifth
session: pitch-recheck (f20a6685)
branch: pitch-recheck
folded: no
---

## Snags
- `.claude/skills/walk-app/scripts/feature-check.mjs`: in the iOS 18.5 simulator every
  `simctl openurl` stops at an "Open in 'Hifth'?" question nobody answers, so all 26 cards read
  "no capture" and nothing said why. Fixed by starting the app with its links (`HIFTH_LINKS`);
  any other script that sends links with `simctl openurl` has the same trap.
- `.claude/skills/walk-app/scripts/feature-check.test.mjs`: the stand-in simulator answered
  `openurl` happily, so the tests could not see the fault. A stand-in should copy what the real
  tool does today, including its refusals.
- `.claude/skills/guided-check/scripts/check-card.mjs`: had the same `openurl` trap, and its
  `SIM=1` meant Apple's "booted", which picks one simulator by itself when several are up (five
  were). It now starts the app with the card and refuses to guess. A question already on screen
  from an earlier link survives the fix; restarting the simulator clears it.

## Worth copying
- A screenshot of the simulator settled the cause in one step, where reading the check's log
  only showed 26 empty waits.

## Didn't work
- Turning the simulator on its side from a script: only a UI test or Simulator's own rotate
  command can. It was not needed here: the 13-inch simulator is 1032 points wide upright,
  above the 1024 where the book opens two pages, so the two-page card passed without a turn.
  The real iPad is narrower upright and still needs turning by hand.
