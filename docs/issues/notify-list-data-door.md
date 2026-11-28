# The notify list could not reach its database

**Found 2026-11-28. Fix built and tried locally; which fix ships is the owner's call
(decision `notify-list-data-door`, page `docs/design/notify-list-data-door.md`).**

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

The migrations had never been pushed to the real project, so they were edited in place rather
than given a follow-up change.

## How it was tried

On a scratch local copy of the database built from the checked-in settings:

- the 19 database tests pass;
- the clean-up job's real call (`make hifth-app-tidy-try`) goes through the door;
- asking the door for the list's table, a library table, or the `public` section is refused
  (404 or 406), and a wrong key is refused (401);
- the door's index lists the four functions and no table;
- the store check's counts were all zero; a planted table, a planted fifth function and a planted
  right for the signed-in role were each counted as 1, then removed.

## What is still open

- The owner picks A, B (a project of its own) or C (a direct connection from Cloudflare). If not
  A, this change is reworked before it merges.
- One real sign-up once the site is live (`notify-list-not-live`).
- The real project is paused. A free project paused for 90 days can no longer be woken from the
  dashboard.
