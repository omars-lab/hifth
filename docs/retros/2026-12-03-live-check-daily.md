---
date: 2026-12-03
repo: hifth
session: sign-in-setup-questions
branch: live-check-daily
folded: no
---

## Snags
- `.claude/skills/manage-database/scripts/db-door-log.mjs`: the Supabase log call returns at most 500 lines, which covered only about 25 minutes while the door failed every 30 s, so "no restart in the last 90 minutes" was said wrongly. It now prints how far back it reached and warns when the limit cut it short.
- `.claude/skills/leverage-qul/scripts/qul-store.mjs`: the Supabase command line (3.4) prints JSON by itself only when it sees an agent running it (Claude Code sets `AI_AGENT`); in the owner's terminal or under launchd it printed a text table and the check failed with "exit unknown". Any script that reads its output must pass `--output-format json`.
- `.claude/skills/manage-database/scripts/live-check.mjs`: `spawnSync`'s timeout stops only the first program; a program under `make` that ignores the stop held the run for its whole length. Each check now runs in its own process group, stopped whole; on this Mac about one run in twelve still left a program running after the check ended, hence a 2 s grace and a second stop.
- A restart was recommended for the door before checking whether it had already restarted; the door's own log showed it had, and still loaded the old settings.

## Worth copying
- Running a new background job by hand under `env -i` with launchd's bare PATH before installing it caught the output-format fault that every in-session run hid.
- Unsetting `AI_AGENT`, `CLAUDECODE` and `CLAUDE_CODE_ENTRYPOINT` to see a tool the way the owner's terminal does.

## Didn't work
- `scripts/env/env-sync.sh encrypt` (run by `make db-login-enable`) encrypted a dated backup of the settings file too, and `.gitignore` lets the result be committed; backlog row `env-sync-encrypts-backup-files`.
- Retrying the live door every minute for hours repeated a known answer that only an owner step can change; after the first hour, one slow watch (every 10 minutes) and then stopping was enough.
