# Two checks hold the goal pages to two different outlines

On 2026-11-28 the owner asked for every goal to have its own page in `.claude/goals/`. They asked
for one outline on every page (`# Tasks` with `## Done` and `## Open`, then `# Measuring Success`),
a hook that checks it, and a rule in `CLAUDE.md`. That shipped in pull request #661, checked by
`scripts/gate-goals.mjs` (`make goals`, the fast checks and an edit hook). The front-page goal page
(#662) was written to it.

The owner's plugin collection now has a `track-goals` skill in `task-management-manager`, written
for every repo. Its outline is stricter:

```
# Goal: <the goal in plain words>
# Tasks
## Done
## Open
# Blockers
## Addressed
## Open
# Measuring Success
```

It allows no other `#` or `##` heading. Its own rule says not to change the outline in one repo
only.

## Open questions, and what would answer each

### ① Hifth's goal pages use a looser outline than the plugin's, and the plugin's check refuses all three · **fixed**

On 2026-11-29 the plugin's checker (`check_goal_outline.py --all`) refused all three goal pages.
They have three kinds of heading it does not allow:

- question titles instead of `# Goal:`;
- `## The goal` and `## Are we on it?` above `# Tasks`;
- `## How we measure progress` and `## The current numbers` under `# Measuring Success`, and a
  whole `# How we work on it` section.

None of the pages has `# Blockers`. The plugin's check also counts the goals `README.md` as a goal
page.

The plugin's check is not switched on here (no `ENABLE_GOAL_CHECK` in
`.claude/hooks/task-management.conf`), so nothing refuses an edit today. Turning it on as things
stand would refuse every goal-page edit.

**What would answer it:** the owner picks one of two ways.

1. **Hifth moves to the plugin's outline.** Each page gets a `# Goal:` title and a `# Blockers`
   section. The "are we on it" and "how we work on it" parts leave the goal pages. They could go
   to the plans, a `###` under Measuring Success, or the goals README. `gate-goals.mjs` either gives
   way to the plugin's check or is changed to match it.
2. **The plugin's outline is widened** to allow free sections after Measuring Success and `###`
   detail under it, and to skip `README.md`. That change happens in the plugin, for every repo.

**Answered 2026-11-29: the first way.** The owner chose the plugin's outline, and said that where it
falls short, the plugin is changed. All three pages moved to it: a `# Goal:` title, the old question
kept as the first line, "are we on it" and "how to use this page" as `###` sections under the
title, the waiting-on-the-owner lists as `# Blockers` → `## Open`, and the `##` parts of Measuring
Success as `###`. `gate-goals.mjs` now refuses exactly what the plugin's check refuses, and keeps
one rule of Hifth's own: the goals README lists every goal page. The one gap found in the plugin,
counting the README as a goal, was fixed there (task-management-manager 1.7.1); its tests cover the
full check and the edit hook.
