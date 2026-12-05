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

## Fixed 2026-12-05

The owner saved the Data API settings again from the dashboard (Integrations → Data API →
Settings; not under Project Settings). The door restarted within a minute, but first came back
serving `public`, the setting from an in-between save. A second save with only `notify_api`
ticked fixed it: the door now serves `notify_api` alone, and the outsider check passes. So after
a save, ask the door what it serves (a made-up section name answers "Only the following schemas
are exposed: …") before calling it done; the dashboard alone does not show what is running.

## What fixes it

Something that makes Supabase re-send the door's settings to the server. A plain restart is not
enough by itself, as the 19:10 checks below show.

1. **Save the door's settings again from the dashboard** (project settings → Data API, or API):
   check that the exposed sections list only `notify_api`, then save. If saving is greyed out
   because nothing changed, turn the Data API off, save, turn it back on, and save. The
   dashboard writes the setting through its own route, not the command line's, so it re-sends it
   even when the saved copy already matches. This is the owner's step.
2. Or change one harmless API setting and push it, then push the original back: for example the
   most rows one call may return, 1000 to 999 and back. The agent tried this from a scratch copy
   of the settings, and the safety check refused it.
3. If the door still loads the stand-in after that, it is Supabase's to fix: send their support
   the log line `make db-door-log` prints, with the facts below.

The other fault, SQL sent through the service answering 502, cleared by itself later on
2026-12-03, and `make db-login-enable` then ran.

### Ready to send to Supabase support, if step 1 does not fix it

Still true on 2026-12-04 at 06:54 UTC, after a night of tries every ten minutes: the door's own
log repeats the same line every 30 seconds. Paste this into a support ticket from the dashboard
(the ticket form fills in the project itself, so no project id needs typing here):

> Our project's Data API (PostgREST) has not picked up its exposed-schemas setting since we
> changed it on 2026-12-03. The project's API settings show the Data API on with exposed
> schemas `notify_api`, but the PostgREST log repeats, every 30 seconds: "Failed to load the
> schema cache using db-schemas=pg_pgrst_no_exposed_schemas". Every call answers 503 PGRST002.
> The schema `notify_api` exists (its migration is applied), and the `authenticator` role has no
> saved setting of its own for it. We have restarted the project and saved the Data API settings
> again (and turned the Data API off and on). Could you re-send the PostgREST settings for this
> project, or tell us what keeps the old value?

Before sending, run `make db-door-log SINCE=10m` once more: if the newest line no longer names
`pg_pgrst_no_exposed_schemas`, the door has picked up its settings and the ticket is not needed.

### What the 19:10 checks ruled out (2026-12-03)

The owner restarted the project from the dashboard in the evening. At 19:10 the door was still loading the stand-in
every 30 seconds, and these read-only checks said where the stand-in is *not* coming from:

- **Not a setting saved on the door's database login.** The login the door uses
  (`authenticator`) carries only time limits and preloaded libraries; no list of sections
  (`inspect db role-stats`).
- **Not a missing section.** All eight database changes are live, including the one that adds
  `notify_api` (`migration list --remote`).
- **Not Supabase's saved settings.** They match the repo: the Data API is on and serves only
  `notify_api` (`config diff` shows no difference under `api`).

So the setting Supabase reports and the one the door runs with disagree, and the door had already
restarted at 17:22 without picking up the right one.

Reading the log, mind its limit: one read returns at most 500 lines, which is only about 25
minutes while the door is failing every 30 seconds. `make db-door-log` now says how far back it
really reached and warns when the limit cut it short; before, a read asked for 90 minutes
silently covered 40, and a restart older than that would not have shown.

Then run `make db-front-door-live`: it should pass, and `make db-door-log SINCE=10m` should show
no "Failed to load the schema cache" line.

## What changed in the repo because of it

- `make db-door-log` reads the door's own log, grouped by kind with counts, with ids and
  addresses blanked (manage-database skill). This log is what found the cause; before, it took a
  one-off script.
- The outside test's PGRST002 line now says the door is on but cannot read the layout, and names
  `make db-door-log`. Before, it said the door was "switched off", which sent the reader to the
  wrong fix.
