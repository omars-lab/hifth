---
name: goals-one-file-each
description: "goals live one file per goal in .claude/goals/ (README index), each with measures, current numbers, next steps and the skills/hooks/make targets that make it repeatable"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 32699dcf-b8d0-4b47-9803-cf7a2bbe1f48
  modified: 2026-11-09T17:50:24.276Z
---

Each project goal gets its own file in `.claude/goals/<short-name>.md`, indexed in `.claude/goals/README.md`. The current one is `study-quran-pitch.md` (2026-11-09). Each file names the Claude tools (skills, hooks, make targets) used for each step, and the ones still to build, so progress is measured the same way every time.

**Why:** the owner asked (2026-11-09) "what is our current goal and how do we measure progress" after days of drift into Apple setup. Then they asked for one file per goal, and for each file to name the Claude tools, "so we can do things in a repeatable way".

Since 2026-11-28 every goal page follows one outline: `# Tasks` (`## Done`, `## Open`), then `# Measuring Success`; `scripts/gate-goals.mjs` checks it (`make goals`, the commit check, and a hook after each edit to a goal page). The owner asked for the outline, the check and a CLAUDE.md rule to track work against goals.

**How to apply:** name the goal before starting a piece of work; when it is done, move it from Open to Done the same turn. Read the current goal before picking work. Update its numbers table after a pitch walk. When a goal ends, mark it done and start a new file rather than rewriting the old one. Related: [[poc-for-study-quran-team]], [[walk-app-growing-checklist]].
