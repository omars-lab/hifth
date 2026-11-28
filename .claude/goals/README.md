# What goals is this project working toward?

One file per goal. Each says what the goal is, what is done and what is still open, how we know
the goal is met, and the Claude tools (skills, hooks, make commands) that make the work
repeatable. A session reads the **current** goals before picking work, and names the goal each
piece of work is for.

| Goal | Status | Started |
|---|---|---|
| [A demo good enough to show The Study Quran's team](study-quran-pitch.md) | **current** | 2026-11-09 |
| [Hifth on the App Store, and able to fix problems fast once it is there](app-store-launch.md) | **current**, beside the pitch | 2026-11-15 |
| [Hifth's front door at hifth.app: the page, the app at /read, and the Mac-app list](hifth-app.md) | **current**, beside the pitch and the launch | 2026-11-11 |

## Adding a goal

Make a new file named for the goal (`<short-name>.md`) in this outline, and add a row above:

```
# <the question the page answers>
  ## The goal · ## Are we on it?          (anything that sets the scene)
# Tasks
  ## Done                                  what is finished, with dates
  ## Open                                  what is left, in order; ### headings under it are fine
# Measuring Success
  ## How we measure progress · ## The current numbers · (what done looks like)
# How we work on it
  ## The tools that make this repeatable · ## How to use this page
```

`# Tasks` comes before `# Measuring Success`, `## Done` before `## Open`, and none of the three is
left empty ("Nothing yet." is fine). `make goals` checks every page against this, the commit
check runs it, and a hook checks a goal page each time Claude edits one. The check is
`scripts/gate-goals.mjs`.

When a goal is met or replaced, set its status to **done** (with the date) instead of deleting it.
