# The notify list could not reach its database

**Found 2026-11-28. Fix built and tried locally. The owner picked A on 2026-12-02
(decision `notify-list-data-door`, page `docs/design/notify-list-data-door.md`); it waits on
their push to the live project.**

## What was wrong

The "tell me when the Mac app is out" form keeps addresses in Supabase. Its server code
(`apps/landing/lib/notify.mjs`, and the clean-up job in `tidy.mjs`) calls four database functions
through Supabase's web door (the Data API, `/rest/v1/rpc/...`) with the public key.

Two earlier changes made every one of those calls fail:

- `supabase/config.toml` had `[api] enabled = false`. The door was switched off on 2026-11-13 to
  lock down the outside library's copy, which shares the project (`docs/design/supabase-move.md`).
  That page said "nothing we run uses it", which was true of the building scripts and not of the
  list, built the day before.
- The functions were created in `public`. Even with the door on, `public` is the section the store
  check (`make qul-store-check`) keeps shut to the public roles, and showing it would put the
  library's tables behind the door too.

## Why no test caught it

The form's tests (`notify.test.mjs`, `tidy.test.mjs`) and the database tests
(`supabase/tests/notify_list.test.sql`) each check one side. The form's tests stand in for Supabase
and pass whatever the real settings say; the database tests run the functions directly with the
database's own login, not through the door. Nothing read the settings file and the database
changes together and asked whether a call from the site could land.

## What replaced it (option A, held for the owner's pick)

- The functions moved to a new section, `notify_api`, which holds only them: no table, no view.
  The public key's role may look things up there and run the four functions by name; a function
  added there later runs for nobody until it is granted.
- The door is on and shows only `["notify_api"]`. `public`, where the library's tables are, and
  `notify`, where the list's table is, are not shown.
- Each call names its section (the `content-profile` header), so it cannot land in another one.
- The store check accepts the door off, or on with exactly `["notify_api"]`, and nothing else. It
  also counts tables or views in `notify_api`, functions there beyond the four, and any right the
  signed-in role holds there, and fails on any of them.
- A new offline test, `apps/landing/lib/list-door.test.mjs`, reads the real settings and database
  changes and fails if a function the site calls is not in the section the door shows, or the
  public key's role may not run it. It failed for the real reason before the fix.

At first the two database changes that made the list were edited in place, since they had never
been pushed. On 2026-11-29 the owner pushed them to the real project as they were, with the
functions still in `public`. An edit to them would now never run there, so on 2026-12-01 they were
put back as pushed and a new change, `supabase/migrations/20261202000001_notify_api.sql`, moves the
four functions with `alter function … set schema` and sets their rights again.

## How it was tried

On a scratch local copy of the database built from the checked-in settings:

- the 19 database tests pass;
- the clean-up job's real call (`make hifth-app-tidy-try`) goes through the door;
- asking the door for the list's table, a library table, or the `public` section is refused
  (404 or 406), and a wrong clean-up key is refused (401);
- the door's index lists the four functions and no table;
- the store check's counts were all zero; a planted table, a planted fifth function and a planted
  right for the signed-in role were each counted as 1, then removed.

Tried again on 2026-12-01, after the owner's push, on a scratch copy built from the five changes
already pushed with the new one applied last (Supabase command line 3.4.0):

- all six changes apply in order, and the 19 database tests pass;
- the door's index lists the four functions and nothing else;
- asking for `notify` or `public` is refused (406), and asking for the list's table is refused (404);
- the clean-up job's real call (`make hifth-app-tidy-try`) goes through the door with the public
  key and runs;
- the clean-up called with a wrong clean-up key is refused (401, the function's own "not allowed").

One thing was seen that the first write-up did not say: on this local copy, a made-up public key
still reached the door, and was treated as the public role. The 401 above came from the clean-up
function checking its own key, not from the door. This was only seen locally and was not checked
on the real project. Either way, such a caller gets only the public role's rights, which anyone
already has from the key in the page, so it opens nothing new.

## Tested from outside (2026-12-02)

The owner asked for the door to be tried the way an outsider would, with Supabase's own web calls
and the site's public key, and for that to run whenever the database changes. `scripts/db-front-door.mjs`
does it: the key must see exactly the four functions in the list's own section, every other
section (the library's, the list's tables, GraphQL's) must answer "not served", every table must
refuse a read and a write, and each function must say "not allowed" to a wrong list key. A door
it cannot reach is a failure. It runs after the database's own tests on each commit and push that
touches `supabase/`, and read-only on the live project from `make qul-store-check`.

On a local copy it went red for the right reason each time:
- with the narrow door, a table added to the list's section and granted to the public key;
- with the settings widened to serve the library's section too;
- with the web interface switched off, which stops the run at once with one line naming the fix,
  rather than twenty lines that share one cause.

(Before the narrow door, a library table granted to the public key also turned it red. With only
the list's section served, that table answers "not served" whether it is granted or not.)

The hosted project hides the address listing from the public key altogether (Supabase's
changelog, [breaking change 42949](https://supabase.com/changelog/42949-breaking-change-removing-access-to-openapi-spec-via-the-anon-key),
in force on existing projects since April 2026). So on the live project that refusal passes, and the
four wrong-key calls prove the functions can be reached. "Not served" is asked through a made-up
table address, not the listing, so it reads the same on both.

A first draft served the whole default section and tested that, before it was noticed that the
narrow door, A, was already built here. The draft's settings were undone before any commit; only
the test carried over, rewritten for one section.

**A local copy made before this change will not start** once the settings serve the new section,
because the copy keeps its old database and the section is not in it yet (the web interface
answers 503, "schema notify_api does not exist"). Either `supabase db reset` (rebuilds it, losing
local rows), or keep the rows: set `[api] enabled = false` for one `supabase start`, run
`supabase migration up --local`, put the setting back, and restart.

## What is still open

- The owner pushes the new database change and the door setting to the real project, runs
  `make qul-store-check` (which now also tries the door from outside, reading only), then
  one real sign-up (`notify-list-not-live`). The site is live, so until then every sign-up fails.
- A free project pauses after a week with no use, and once paused for 90 days it can no longer be
  woken from the dashboard. Option A's daily clean-up would keep it awake.
