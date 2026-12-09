# Why each permission rule is here

One line per rule in `.claude/settings.json` (shared) and `.claude/settings.local.json` (this
laptop only). `make permissions-check` fails when a rule has no line, or a line has no rule. The
`config-manager:claude-permissions` skill audits and trims them.

## Shared: settings.json

### Secrets, reached only through make (names, shapes and dates; never a value)

- `Bash(make env-check)`: the plain secrets file matches the encrypted copy and each value has the right shape
- `Bash(make env-check-staged)`: the same check on what is staged, run before a commit
- `Bash(make env-keys-status)`: the key on this laptop matches the copy in LastPass
- `Bash(make env-bootstrap)`: rebuilds a worktree's plain secrets file from the encrypted copy when its keys are refused
- `Bash(make cf-tokens)`: each Cloudflare token works, and when it runs out
- `Bash(make cf-zone)`: the domain's settings, read with the read-only token

### The database: read-only checks

- `Bash(make qul-store-check)`: the outside-library store is still closed (row rules, no public rights, settings match)
- `Bash(make db-front-door-live)`: tries the live database's public door from outside; reads only, prints no key or address
- `Bash(make db-logins-check)`: each laptop tool's database login still connects; one word each, no address
- `Bash(make db-tests-before-push)`: the database access tests the commit and push run when supabase/ changes
- `Bash(make notify-db-test)`: the same tests on the local copy
- `Bash(make db-door-log)`: reads the live web door's log with ids and addresses blanked
- `Bash(supabase --profile ~/.supabase/profiles/hifth.yaml migration list --remote)`: which migrations the live database has; reads only
- `Bash(supabase --profile ~/.supabase/profiles/hifth.yaml config diff)`: how the live settings differ from supabase/config.toml; reads only
- `Bash(supabase --profile ~/.supabase/profiles/hifth.yaml db push --remote --dry-run)`: previews a push; sends nothing

### The database: changes, only with a backup first

- `Bash(make db-push)`: pushes migrations to the live database, after a fresh checked copy of readers' data and a practised restore under a month old (owner, 2026-12-08: pushes are fine "if our script auto backs up / we can easily restore")
- `Bash(make db-config-push)`: the same, for supabase/config.toml settings
- `Bash(supabase --profile ~/.supabase/profiles/hifth.yaml db push --remote --yes:*)`: (ask) a raw push skips the backup, so it always asks; use make db-push
- `Bash(supabase --profile ~/.supabase/profiles/hifth.yaml config push:*)`: (ask) the same for settings; use make db-config-push

## This laptop only: settings.local.json

- `Skill(deep-research)`: research runs without a prompt for each one
- `Bash(python3 *)`: inline scripts to read and reshape data; writes outside the repo are still stopped by the sandbox
- `Bash(bc)`: arithmetic
- `Bash(gh api *)`: reading GitHub (repos, runs, files) for research and CI checks
- `Bash(gh search *)`: searching GitHub for prior art
- `Bash(gh pr view:*)`: reading a PR
- `Bash(gh pr list:*)`: listing PRs
- `Bash(gh pr checks:*)`: a PR's checks
- `Bash(gh pr diff:*)`: a PR's changes
- `Bash(gh pr status:*)`: the PRs for this branch
- `Bash(gh pr comment:*)`: answering on a PR; merges go only through the user-level squash rule
- `mcp__chrome-devtools__emulate`: phone-size checks of a page
- `mcp__chrome-devtools__navigate_page`: opening the page being checked
- `mcp__chrome-devtools__take_screenshot`: looking at the real render
- `Bash(supabase --version)`: which command-line version is installed (version 3 changed what --remote means)
- `Bash(supabase config *)`: local settings commands; a live push still asks (shared ask rule)
- `Bash(supabase db *)`: local database commands; with no --profile and --remote they touch only the local copy
- `Bash(supabase --profile ~/.supabase/profiles/hifth.yaml config push)`: without --yes it only shows the change and asks
