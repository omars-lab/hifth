# What goals is this project working toward?

One file per goal. Each says what the goal is, what is done and what is still open, what is in the
way, how we know the goal is met, and the Claude tools (skills, hooks, make commands) that make the
work repeatable. A session reads the **current** goals before picking work, and names the goal each
piece of work is for.

| Goal | Status | Started |
|---|---|---|
| [A demo good enough to show The Study Quran's team](study-quran-pitch.md) | **current** | 2026-11-09 |
| [Hifth on the App Store, and able to fix problems fast once it is there](app-store-launch.md) | **current**, beside the pitch | 2026-11-15 |
| [Hifth's front door at hifth.app: the page, the app at /read, and the Mac-app list](hifth-app.md) | **current**, beside the pitch and the launch | 2026-11-11 |
| [A coach that listens to one verse and helps a student recite it better](tilawa-coach.md) | **current**, beside the others | 2026-12-29 |

## Adding a goal

Make a new file named for the goal (`<short-name>.md`) in this outline, and add a row above. It is
the task-management plugin's goal outline (its `track-goals` skill), the same in every repo:

```
# Goal: <the goal in plain words>
  a line or two on why; ### Are we on it? · ### How to use this page
# Tasks
  ## Done                     what is finished, with dates
  ## Open                     what is left, in order
# Blockers
  ## Addressed                what was in the way and how it was cleared, with dates
  ## Open                     what holds the goal up now, and what each one frees
# Measuring Success
  checks someone can run or see; ### How we measure progress · ### The current numbers
```

Only those `#` and `##` headings, in that order; `###` and deeper are free. None of the sections is
left empty ("- None yet." is fine). `make goals` checks every page against this, the commit check
runs it, and a hook checks a goal page each time Claude edits one. The check is
`scripts/gate-goals.mjs`; it refuses what the plugin's own check refuses, and adds one rule: every
goal page has a row in the table above. To change the outline, change the plugin first.

When a goal is met or replaced, set its status to **done** (with the date) instead of deleting it.
