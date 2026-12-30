---
name: manage-database
description: Hifth's database on Supabase — check this laptop is logged in to Hifth's own Supabase account (not the older one or another), set that login up from zero, apply migrations to the hifth.app project, and how a Pages Function on hifth.app should write to it (the notify list). Use for "database", "supabase", "which Supabase account am I logged into", "set up the database", "migration", "notify list table", "where does the email list live", and before any command that reaches the hosted Supabase project.
---

# Hifth's database

Hifth's data lives in one Supabase project, **hifth.app**, on Hifth's own Supabase account.
This laptop is also logged in to an older account by default, and that one holds the old
Hifth project and two others. So every command that reaches the hosted project names Hifth's
profile, and the first step of any database work is the login check.

## The short version

1. **Check the login:** `node .claude/skills/manage-database/scripts/check-supabase-profile.mjs`.
   It must end with exit 0 and say the hifth login reaches one project, hifth.app.
2. **If it fails,** it prints the line the owner types in the prompt. The login opens a browser,
   so it is theirs to run.
3. **Then do the work,** with `--profile ~/.supabase/profiles/hifth.yaml` on every hosted command.
   In a skill's examples, write the profile into every `supabase …` command, even a local-only
   one: `scripts/supabase-profile.test.mjs` refuses one without it.

```mermaid
flowchart TD
  A[run the login check] --> B{exit 0?}
  B -- yes --> C[work, with the hifth profile on every command]
  B -- tool or profile file missing --> D[set up from zero, below]
  B -- not logged in, or the wrong account --> E[owner types the login line it printed]
  B -- token in the environment --> F[unset SUPABASE_ACCESS_TOKEN, run again]
  D --> A
  E --> A
  F --> A
```

## Scripts — when to use each

| Script | What it does | When to reach for it | Command |
|---|---|---|---|
| `scripts/check-supabase-profile.mjs` | Checks the tool is installed, the profile file is there, the hifth login reaches exactly one project named hifth.app, and no token in the shell overrides it. Says which projects the default login reaches. Prints names and states only. Exit 0 right, 1 wrong or missing login, 2 tool or profile file missing. | Before any database work, and whenever a command answers with the wrong projects | `node .claude/skills/manage-database/scripts/check-supabase-profile.mjs` |
| `scripts/check-supabase-profile.test.mjs` | Offline tests: only names and states survive the project list, a wrong account is refused, the login line names the profile | Runs in `pnpm test:scripts` | `node --test .claude/skills/manage-database/scripts/check-supabase-profile.test.mjs` |
| `scripts/db-login-enable.mjs` | Turns a tool's own login on with a new password and saves its address, never shown: only the password's SCRAM check value reaches the database, the address goes to `.env` on stdin and is encrypted. Writes to the live database. | Once per login after the migration is pushed, or to give a login a new password; owner's yes first | `make db-login-enable LOGIN=all` |
| `scripts/db-door-log.mjs` | Reads the live web door's own log, groups the lines by kind with counts, newest first, and blanks the project's id, emails, network addresses and keys. Reading only. | When the outside test says the door "cannot read the database's layout" (503 PGRST002), or any door answer the test cannot explain | `make db-door-log` (or `SINCE=30m`) |
| `scripts/db-door-log.test.mjs` | Offline tests: nothing private survives the printout, lines differing only in numbers count as one kind, a reply with no lines fails loud, and the printout says when the line limit cut its reach short | Runs in `pnpm test:scripts` | `node --test .claude/skills/manage-database/scripts/db-door-log.test.mjs` |
| `scripts/live-check.mjs` | The daily read-only live check: runs the store half of `qul-store-check` (`make qul-store-posture`) and then the outside door test, sorts each into clean, found or could not run, logs each step in the `ev=` shape to `~/Library/Logs/hifth-live-check.log`, and raises a Mac notice whose words differ for found and could not run. `session-start` is the session-start hook: it starts a check in the background, from the main checkout, when none ran in the last day, and puts the last check's answer to the owner when it found something or could not run (silent when clean). | To run the live check now; the session-start hook runs it once a day by itself | `make live-check` |
| `scripts/live-check.test.mjs` | Offline tests: the three outcomes per check, the reasons it logs, each check run once, alert wording, nothing private in a log line, what a session start does with the log | Runs in `pnpm test:scripts` | `node --test .claude/skills/manage-database/scripts/live-check.test.mjs` |
| `scripts/db-login-enable.test.mjs` | Offline tests: the check value reproduces the published SCRAM example (RFC 7677), the statement never holds the password, only the four tool logins are accepted | Runs in `pnpm test:scripts` | `node --test .claude/skills/manage-database/scripts/db-login-enable.test.mjs` |

## Which account is which

| Login | How it is chosen | What it reaches | Use it for |
|---|---|---|---|
| Hifth's own account | `--profile ~/.supabase/profiles/hifth.yaml` | hifth.app only | everything Hifth |
| The older bytesofpurpose account | the default, with no profile; or `~/.supabase/profiles/bytesofpurpose.yaml` | the old Hifth project and two unrelated projects (the login check prints whether each is running or paused) | nothing new; reading the old project during the move |
| The connected Supabase tools in the chat | the chat's own connection | a third account, at its free limit | never for Hifth |

`SUPABASE_ACCESS_TOKEN` in the shell beats every saved login, whichever profile is named. The
check warns when it is set.

## Setting up the profile from zero

On a new laptop, or if the profile file is gone.

1. Install the tool: `brew install supabase/tap/supabase`.
2. Write `~/.supabase/profiles/hifth.yaml` with Hifth's settings. It holds a name for the login
   and the Supabase addresses, no secret: copy it from the owner's other laptop, or see
   `docs/design/supabase-move.md` (on the `supabase-move` branch until it merges).
3. The owner logs in, in the prompt, with Hifth's account in the browser:
   `! supabase login --profile ~/.supabase/profiles/hifth.yaml`
4. Run the check. It must say one project, hifth.app.

## Applying migrations to the hifth project

The schema lives in `supabase/migrations/`, one SQL file per change, named by date. The checked-in
`supabase/config.toml` still names the project `hifth`; that is the local name only.

1. Run the check.
2. Link this checkout to the project once. The link is kept in `supabase/.temp/`, which git
   ignores. The project's reference comes from the dashboard and is never written into a
   checked-in file or a chat:
   `supabase --profile ~/.supabase/profiles/hifth.yaml link --project-ref "$HIFTH_SUPABASE_REF"`
3. See what would change: `supabase --profile ~/.supabase/profiles/hifth.yaml migration list --remote`
4. Apply: `make db-push` (migrations) or `make db-config-push` (supabase/config.toml settings).
   Each first copies readers' data off the live list and checks the copy against the live counts,
   refuses if that fails or the practised restore (`make hifth-app-backup-drill`) is over a month
   old, previews, then pushes. These are the only pushes the settings allow without asking (owner,
   2026-12-08); a raw `supabase … db push --remote --yes` always asks, because it skips the copy.
   The raw command, for reference: `supabase --profile ~/.supabase/profiles/hifth.yaml db push --remote`
   Since version 3 of the command line (2026-11-29), `db push`, `db query` and `migration list`
   act on the local copy unless given `--remote`; without it, a push quietly leaves the live
   project behind. A test checks every page here says it. Version 3 also has a real-terminal
   sign-in only: `!` in the prompt cannot run `login`, so the owner signs in from their own
   terminal. `db push --remote` asks to confirm; from `!`, add `--yes`.
5. Try a migration locally first when it is more than a new table: `supabase start`, then
   `supabase db reset` (local only, no profile needed). If `supabase start` itself fails with the
   web interface at 503 ("schema notify_api does not exist"), the copy predates a section the
   settings now serve: `db reset` fixes it, or, to keep local rows, start once with
   `[api] enabled = false`, run `supabase --profile ~/.supabase/profiles/hifth.yaml migration up --local`, and put the setting
   back.
6. Who can reach what from outside: `make db-tests-before-push` runs the database's own tests and
   then `scripts/db-front-door.mjs`, which tries the web door with the public key the way a
   visitor's browser would (only the list's four functions may answer). Commits and pushes that
   touch `supabase/` run it by themselves, on the Mac Studio, in a new database that is removed after
   (`HIFTH_DB_TESTS=here` runs it on this Mac's copy instead: `supabase start` first); `make db-front-door-live` tries the live project,
   reading only, and `make qul-store-check` runs it too.
   The whole plan of access tests, with what each one catches, is
   `docs/design/access-testing.md`.

The laptop tools talk to the database through `psql`, each as a narrow login of its own, at the
session pooler (the direct address is IPv6 only). `scripts/lib/db-logins.mjs` names the four:

| login | its job, and all it can do | saved as |
| --- | --- | --- |
| `qul_loader` | fill the outside-library tables (`make ingest-qul`) | `SUPABASE_QUL_LOADER_URL` |
| `qul_reader` | read the outside-library tables (`qul-page-fixture.mjs`) | `SUPABASE_QUL_READER_URL` |
| `list_counter` | run the list's count; it cannot read an address | `SUPABASE_LIST_COUNTER_URL` |
| `list_backup` | read the list, for the nightly copy | `SUPABASE_LIST_BACKUP_URL` |

They are made by `supabase/migrations/20261201000002_tool_logins.sql` with sign-in turned off and
no password, so pushing the migration opens nothing. A tool whose address is not saved stops and
says so; it never borrows the owner's address. psql gets each address in its environment, never
on its command line, where other programs could read the password. Each address is the owner's
to hold and is never printed. Why: `docs/design/database-row-security.md`.

## Turn on a tool's login

Once per login, after the migration is pushed, with the owner's yes (it writes to the live
database):

`make db-login-enable LOGIN=all` (or one of `loader`, `reader`, `counter`, `backup`). For each
login it makes a new random password in memory, sends the live database only its SCRAM check value
(the salted one-way form Postgres stores), and saves the address to `.env` on the save command's
stdin, then encrypts it. No password is printed, written to a file or put on a command line.
Running it again gives that login a new password. Then `make db-logins-check` and
`make qul-store-check`. Script and tests: `scripts/db-login-enable.mjs` in this skill's folder.

The dashboard route, if that command cannot reach the project:

1. Supabase dashboard → the hifth project → **SQL editor**:
   `alter role qul_reader login password '<a new long password>';` (one line per login).
2. In your own terminal, `make env-set NAME=SUPABASE_QUL_READER_URL`, pasting the session-pooler
   address with the user `qul_reader.<project ref>` and that password. The prompt refuses the
   owner's address under a tool's name.
3. `make db-logins-check`: each saved login should say `connects`.

To take a login away again: `alter role <login> nologin;`.

## Re-save the web door's settings (the owner, in the dashboard)

When `make hifth-app-list-door` says the door answers 503 (PGRST002), the running door kept old
settings (`docs/issues/web-door-kept-old-settings.md`). A restart does not fix it; saving again
from the dashboard does, because the dashboard re-sends the setting.

1. Supabase dashboard → the hifth project → **Integrations** (left bar) → **Data API** →
   **Settings** tab. (It is not under Project Settings, as of 2026-12-05.)
2. **Exposed schemas** should say "1 of 4 schemas exposed", with only `notify_api` ticked.
   Leave `notify`, `public` and `graphql_public` unticked.
3. Close the list and press **Save** at the bottom of that box. If Save stays greyed out because
   nothing changed, untick `notify_api`, save, tick it again, and save.
4. Reload the page and check the list again before leaving: an in-between save (nothing
   ticked) can leave the door serving `public` instead (seen 2026-12-05).
5. Claude then runs `make hifth-app-list-door` and `make db-front-door-live`: it should say the door is open ("no such
   function" for a made-up name), not 503, and the second must report 0 problems. If it still says 503 after a few minutes, send
   Supabase the ticket text in the issue page above.

## How a Pages Function writes to it

The owner decided on 2026-11-12 that the notify list lives here, not in Cloudflare's own
database. Since 2026-11-13 the function in `apps/landing/functions/api/` calls it. The table and
the three functions are in `supabase/migrations/20261113000001_notify_list.sql`, checked by
`make notify-db-test` (on the Mac Studio); the reasons are in
`docs/design/hifth-app-mailing-list.md`, under "Where does the list live, and who can read it?".
Pushing it to the real project, and storing the real site key's hash, are the owner's (issue
`notify-list-not-live`).

What any version must keep:

- The table has row-level security on and no rule that lets the public read it.
- The table sits in a schema the web interface does not serve. The site calls three narrow
  database functions (add, confirm, remove), each with fixed rights and a fixed search path, using
  only the publishable key. The secret key never goes on the site: it gets past every rule in the
  project, including the held outside library. The Supabase address and publishable key reach
  the Pages project through `make push-secrets`, never `wrangler.toml` or the front page.
- The laptop tools read the list as narrow logins of their own (`list_counter` counts,
  `list_backup` copies), never with the owner's password, and no all-powerful key is made.
- Counting the list prints a number only, as `make hifth-app-list-count` does today.

## Rules

- Never print a token, a project reference, a database password or an email address.
- Check the live state before writing that a project is paused, moved or done. A page once said
  the old project was paused while it was still running, and the next step was planned on it.
  The login check prints each project's state.
- Never preview a settings push without answering no: it counts an empty answer as yes. The
  `leverage-qul` skill gives the safe line.
- Never run a hosted command without `--profile ~/.supabase/profiles/hifth.yaml`. A test on the
  `supabase-move` branch checks every skill for this.
- Never use the connected Supabase tools in the chat for Hifth.
- The login is the owner's to run. Do not paste a token for them.
- No held Qur'an text in a migration, a seed file or a test.
- A change that adds a table, a project or an account updates the `current-architecture` skill
  in the same commit.
