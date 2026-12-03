# The web door kept its old settings after they were changed

**Found 2026-12-03.** The mailing list's web door was switched on for the live project, serving
the list's section only. Supabase saved the new settings, but the running door never took them.
Every call to it answered "cannot read the database's layout" (503, code PGRST002).

## What happened, in order

```mermaid
flowchart TD
  A[settings push: serve notify_api] -->|answered 500, timed out| B[Supabase saved the settings]
  B --> C[the door restarted at 17:22]
  C --> D[it came back with the old setting:<br/>serve nothing]
  D --> E[it looks for a section called<br/>pg_pgrst_no_exposed_schemas, which does not exist]
  E -->|every 30 seconds| E
  F[a second push] -->|nothing to send:<br/>saved settings already match| B
```

- The settings comparison (`supabase config diff`) showed no difference, because it compares the
  file with what Supabase *saved*, not with what the door is *running*.
- The database itself was healthy: tiny (19 MB), no stuck queries, no locks, and the door's own
  login connected. That ruled out load and anything in our migrations.
- The door's own log said it plainly. It was loading `db-schemas=pg_pgrst_no_exposed_schemas`,
  Supabase's stand-in name for "serve nothing", and failing because no such section exists.
- Two other routes through Supabase's agent on the database server failed at the same time: SQL
  sent through the service answered 502, and reading the encryption setting failed. A direct
  database connection (the migration list) worked. So the trouble was on the agent's side, not
  the database's.

## Why a second push did not fix it

`config push` sends only what differs from the saved settings. Saved and checked-in already
agreed, so it sent nothing and the door kept running the old setting.

## What fixes it

Something that makes Supabase re-send the door's settings to the server, or restart the server's
services:

1. **Restart the project** from the Supabase dashboard (project settings → General → Restart
   project). It also clears the 502 on SQL sent through the service, which blocks
   `make db-login-enable`. This is the owner's step: a restart is a live action the agent's
   safety check refuses.
2. Or change one harmless API setting and push it, then push the original back: for example the
   most rows one call may return, 1000 to 999 and back. The agent tried this from a scratch copy
   of the settings, and the safety check refused it too.

Then run `make db-front-door-live`: it should pass, and `make db-door-log SINCE=10m` should show
no "Failed to load the schema cache" line.

## What changed in the repo because of it

- `make db-door-log` reads the door's own log, grouped by kind with counts, with ids and
  addresses blanked (manage-database skill). This log is what found the cause; before, it took a
  one-off script.
- The outside test's PGRST002 line now says the door is on but cannot read the layout, and names
  `make db-door-log`. Before, it said the door was "switched off", which sent the reader to the
  wrong fix.
