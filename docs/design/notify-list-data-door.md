# How should the notify list reach its database, now that the way it was built cannot work?

**Status: open**, waiting on the owner. Written 2026-11-28.

> [!tip] The short version
> The "tell me when the Mac app is out" form could never have saved an address. It talks to the
> database through Supabase's web door, and our settings keep that door shut, to protect the
> outside library's copy that shares the same database.
> The recommended fix, **A**, opens the door but shows only one small section of the database.
> That section holds the list's four functions (add, confirm, leave, the daily clean-up) and no
> table. It is built, and it was tried on a local copy: every right call worked, and every wrong
> one was refused.
> It is your call because it opens a door that you approved keeping shut.

## A few words used on this page

- **The web door**: Supabase's internet-facing way into the database (its "Data API"). A caller
  with the public key can reach whatever sections of the database the settings list.
- **Section**: a named part of the database (Postgres calls it a *schema*). The list's table, the
  list's functions and the outside library's tables each sit in a different one.
- **The outside library's copy**: the privately held copy of Qur'an data the tools check our pages
  against. It never ships, and nobody outside should reach it.
- **The store check**: a command on the laptop that asks the live database what is open and fails
  if anything is wider than it should be. It prints counts and settings, never a row.

## What does it change for a hafiz?

**Barely, and not during revision.** It decides whether a reader who wants to hear about the Mac
app can leave an email at all. Nothing in the app, the pages or the marks changes.

## What went wrong?

Two pieces of work were each right on their own and did not fit together.

1. On 2026-11-12 the list was put in Supabase, on the project that already holds the outside
   library's copy (decision `notify-list-store`). Its server code calls three small database
   functions through the web door.
2. On 2026-11-13 the same project was locked down for the outside library (the Supabase move page).
   The web door was switched off, because none of our building scripts use it. The list's
   functions also sat in the section the store check keeps closed to the public.

So every sign-up, confirm and leave fails. The tests did not catch it, because they stand in for
Supabase and pass whatever the real settings say. A new test now reads the real settings file and
fails if a call the site makes could not get through.

## Why is this being asked now?

hifth.app went live on 2026-11-30 with the form on it, and the list's tables were pushed to the
real database on 2026-11-29 as they were, with the functions still in the closed section. So a
visitor who leaves an email today is told "that didn't go through". Each option below needs one
more push to the real database, and that push differs between them.

## What happens if nobody decides?

The form keeps failing for every visitor, and nobody can join the list. Nothing else is blocked
behind it.

There is a second clock. A free Supabase project pauses after a week with no use, and once it has
been paused for 90 days it can no longer be woken from the dashboard. Option A's daily clean-up
job would keep it awake.

## What do others do?

Supabase's own advice on hardening the web door says the same thing option A does: "A dedicated
schema adds another boundary around your Data API". Their example is a section called `api` that
holds only what callers may reach, while "internal tables and helper functions remain in schemas
that aren't exposed". (Read on supabase.com, "Hardening the Data API", on 2026-11-28.)

Cloudflare's direct database connection (Hyperdrive, option C) is included in the free Workers
plan, up to 100,000 queries a day. (Read on Cloudflare's pricing page on 2026-11-28.) We did not
look at how other small sites run a sign-up list beside a private dataset.

## What have we already decided that touches this?

- **`notify-list-store`** (decided A, 2026-11-12): the list lives in Supabase, on the project
  hifth.app already has. Option B reverses half of it: still Supabase, but not that project.
- **`qul-store-purpose`** (decided B, 2026-09-07): the project holds a copy of the outside library
  that we may draw from and check against, but never share. Whatever is chosen here, none of that
  copy may be reachable from outside.
- **`hifth-app-site`** (decided, 2026-11-11): hifth.app collects emails for a notify list. Doing
  nothing breaks that promise.

## What are the options?

| | A. Narrow door (built) | B. A project of its own | C. Direct connection from Cloudflare | D. Leave it |
|---|---|---|---|---|
| What changes | The door opens, showing only the list's own section: four functions, no table | The list moves to a second free Supabase project, with its door open; the library's project keeps its door shut | The door stays shut; the site's server connects to the database itself, with a password of its own | Nothing |
| The library's copy | Not shown through the door, and refused when asked for (tried locally) | In a project with no door at all | In a project with no door at all | Unchanged |
| A secret on Cloudflare | No new one | No new one | A database password, for a role that may only run the list's functions | — |
| Work left | None to build; push and try once live | Second project, second settings folder, move the list's database changes, new secrets | New connection code in the server, a new database role, set up Hyperdrive, new tests | — |
| Keeps the project awake | Yes, the daily clean-up | Only the list's project; the library's would pause after a week unused | Yes, the daily clean-up | No |
| What could go wrong later | Someone adds a table to the list's section, or a second section to the door. The store check fails on either, but only when someone runs it | Two projects to look after, each with its own settings and pausing | A leaked password reaches the database directly, though only to run the list's functions | The form fails for every visitor |

**For a hafiz:** none of these touch revision. They differ only in whether a reader can join the
Mac-app list, and how much a later mistake could expose.

**Recommended: A.** It is built and tried, it follows Supabase's own advice, it adds no secret, and
the store check now counts anything extra in the list's section. Its cost is that the library's
project has an open door again, even though nothing of the library is behind it.

### How was A tried?

On a local copy of the database, made from the checked-in settings and database changes:

- the 19 database tests for the list pass;
- the clean-up job's real call goes through the door;
- asking the door for the list's table, any of the library's tables, or the section the library
  sits in is refused, and a wrong clean-up key is refused;
- the door's index lists the four functions and no table;
- the store check's counts were all zero, and a planted table, a planted fifth function and a
  planted right for signed-in users were each counted, then removed.

Tried again on 2026-12-01 on a copy built from exactly what you pushed, with A's one new change
applied last: it applies cleanly, the 19 tests pass, the clean-up job's real call goes through the
door, and the door again shows only the four functions and refuses the rest. One thing it showed:
on that local copy a made-up public key still got through the door, treated as the public role,
and it was the clean-up's own key check that refused the wrong caller. That gives such a caller
nothing it could not get from the key in the page, and it was not checked on the real project.

## What else was considered?

- **Put the list's functions back in the library's section and show that section.** It would have
  shown the library's tables through the door, kept shut only by their row rules. One mistake from
  exposed. Not offered.
- **Keep the list on Cloudflare's own database (D1).** That was option B of `notify-list-store`,
  and the owner chose Supabase. Reopening it is a bigger question than this page.

## What would change the answer?

- If the library's project ever has to show nothing at all to the internet (a licence term, an
  audit), B or C.
- If the store check started running on a schedule instead of by hand, A's later risk shrinks
  further.
- If the free plan's pausing becomes a problem for the library's copy, A's daily job is the one
  that keeps it awake.

## What is this not settling?

What sends the list's emails (`notify-list-sender`, still open), and the spam check.

## So what is being decided?

How the notify list reaches its database: through a door that shows only its own section (A), from
a project of its own (B), by a direct connection from Cloudflare (C), or not at all for now (D).

The full write-up of what went wrong is `docs/issues/notify-list-data-door.md`. This note's page is
[notify-list-data-door.html](notify-list-data-door.html), on the site at
<https://blog.bytesofpurpose.com/hifth/docs/design/notify-list-data-door.html>. It is built by
`scripts/build-note-pages.mjs` from this note.
