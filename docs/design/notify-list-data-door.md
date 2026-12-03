# How should the notify list reach its database, now that the way it was built cannot work?

**Status: decided, A**, by the owner on 2026-12-02. Written 2026-11-28. Merged on 2026-12-02 with
a second page another session drew on the same question, keeping every option from both.

> [!note] How it was picked
> The owner answered a three-way question in a chat session, not this page: switch the web door on
> showing only the list's functions, tested from outside on every commit that touches the database
> (this page's **A**); keep the door shut and relay through Cloudflare (**C**); or move the list to
> Cloudflare's own database (**F**). They picked the first. Options **B** (a project of its own),
> **D** (leave it) and **E** (the whole database) were not put to them in that question. The
> outside test that came with the pick tries the door with the site's public key, the way a
> visitor's browser would: only the four functions answer, every other section and every table
> refuses.

> [!tip] The short version
> The "tell me when the Mac app is out" form talks to its database through Supabase's web door.
> Our settings keep that door shut, to protect the outside library's copy, which shares the same
> database. So no sign-up can be saved.
> The recommended fix, **A**, opens the door but shows only one small section of the database.
> That section holds the list's four functions (add, confirm, leave, the daily clean-up) and no
> table. It is built, and it was tried on a local copy: every right call worked, and every wrong
> one was refused.
> **The fallback is C**: keep the door shut and let Cloudflare connect to the database directly,
> with a password of its own. Pick C if Supabase's hosted project will not show only that one
> section.
> It is your call because it opens a door that you approved keeping shut.

**What a visitor sees today.** The live form answers "The list isn't open yet. Please try again in
a few days." It says that before it ever calls the database, because no mail sender is set up yet
(the sender is its own open decision). So the list needs two things to open: a way to reach the
database (this page) and a sender. Once a sender is set up, the database door still decides
whether a sign-up can be saved.

**What you do for A:**

1. Say yes to A.
2. Push one database change to the live project. It moves the four functions into a section of
   their own.
3. Push the setting that turns the door on, showing only that section.
4. Run the store check. It should pass, and count nothing extra in the list's section.
5. Once a sender is chosen and built, make one test sign-up.

## A few words used on this page

- **The web door**: Supabase's internet-facing way into the database (its "Data API"). A caller
  with the public key can reach whatever sections of the database the settings list.
- **Section**: a named part of the database (Postgres calls it a *schema*). The list's table, the
  list's functions and the outside library's tables each sit in a different one.
- **The public key**: Supabase's key that a website may carry in the open. It must open nothing on
  its own.
- **The list key**: a second key only the site's server holds. Each list function refuses a call
  without it.
- **The outside library's copy**: the privately held copy of Qur'an data the tools check our pages
  against. It never ships, and nobody outside should reach it.
- **The store check**: a command on the laptop that asks the live database what is open and fails
  if anything is wider than it should be. It prints counts and settings, never a row.
- **Hyperdrive**: a Cloudflare service that lets the site's server code talk to a Postgres
  database directly, with a password.
- **D1**: Cloudflare's own small database, already used by the site for sign-in accounts.
- **Pausing**: Supabase's free plan puts a project to sleep after about a week with no use.

## What does it change for a hafiz?

**Barely, and not during revision.** It decides whether a reader who wants to hear about the Mac
app can leave an email at all. Nothing in the app, the pages or the marks changes. Whichever option
wins, the reader sees the same form, the same spam check and the same one-button confirm page.

## What went wrong?

Two pieces of work were each right on their own and did not fit together.

1. On 2026-11-12 the list was put in Supabase, on the project that already holds the outside
   library's copy (decision `notify-list-store`). Its server code calls small database functions
   through the web door.
2. On 2026-11-13 the same project was locked down for the outside library (the Supabase move page).
   The web door was switched off, because none of our building scripts use it. The list's
   functions also sat in the section the store check keeps closed to the public.

So every sign-up, confirm, leave and clean-up would fail. With the door off, Supabase answers 503
to every call. The tests did not catch it, because they stand in for Supabase and pass whatever
the real settings say. A new test now reads the real settings file and fails if a call the site
makes could not get through.

## Why is this being asked now?

hifth.app went live on 2026-11-30 with the form on it. The list's tables were pushed to the real
database on 2026-11-29 as they were, with the functions still in the closed section. The sender
cannot be tried end to end until a sign-up can reach the list, so this choice comes first.

## What happens if nobody decides?

- The form keeps saying "not open yet". Once a sender is added, it would say "try again later" to
  everyone. Nobody is lost silently: the form never claims a success it did not get.
- The confirm and leave buttons in any email would also fail. **A leave button that cannot leave
  is the worst of these**, though it only matters once an email is sent, and none has been.
- The daily clean-up, built but not live, would fail too. It deletes unconfirmed addresses after
  7 days and keeps the free project awake. A free project paused for 90 days can no longer be woken
  from the dashboard.

## What do others do?

- **Supabase's own advice** on hardening the web door is option A: "A dedicated schema adds
  another boundary around your Data API". Callers reach one small section, and "internal tables
  and helper functions remain in schemas that aren't exposed"
  ([Supabase](https://supabase.com/docs/guides/api/hardening-data-api), read 2026-11-28).
- **Cloudflare's direct database connection** (Hyperdrive, option C) is in the free Workers plan,
  up to 100,000 queries a day
  ([Cloudflare](https://developers.cloudflare.com/hyperdrive/platform/pricing/)).
- **Two open-source waiting lists keep their addresses in Cloudflare's D1** (option F), both
  sending through Resend: [automail](https://github.com/verygoodplugins/automail) and
  [djpardis/newsletter](https://github.com/djpardis/newsletter). Cloudflare's own sign-up example
  keeps them in its key-value store
  ([Cloudflare](https://developers.cloudflare.com/email-service/examples/email-sending/signup-flow/)).

## What have we already decided that touches this?

- **`notify-list-store`** (decided A, 2026-11-12): the list lives in Supabase, on the project
  hifth.app already has. B keeps it in Supabase but on another project; F reopens it.
- **`qul-store-purpose`** (decided B, 2026-09-07): the project holds a copy of the outside library
  that we may draw from and check against, but never share. Whatever is chosen here, none of that
  copy may be reachable from outside.
- **The web door stays off** (part of the Supabase move, 2026-11-13). A reopens it for one small
  section, E for everything. B, C and F keep it off on the library's project.
- **`hifth-app-site`** (decided, 2026-11-11): hifth.app collects emails for a notify list. Leaving
  this undecided breaks that promise.
- **The site never holds Supabase's secret key**, which gets past every rule in the project. No
  option here changes that.

## What are the options?

A, B, C and D keep the letters they had before the merge. E and F come from the other page, where
they were lettered B and D.

| | A. Narrow door (built) | B. A project of its own | C. Direct connection from Cloudflare | D. Leave it | E. Door on for everything | F. Move the list to Cloudflare's D1 |
|---|---|---|---|---|---|---|
| What changes | The door opens, showing only the list's own section: four functions, no table | The list moves to a second free Supabase project with its door open; the library's project keeps its door shut | The door stays shut; the site's server logs into the database as a role that may only run the four functions | Nothing | The door is switched back on as Supabase ships it, showing the main section | The list leaves Supabase for the D1 database beside the site |
| The library's copy | Not shown through the door, and refused when asked for (tried locally) | In a project with no door at all | In a project with no door at all | Unchanged | **One wrong right away from the public key**, guarded by row rules alone | In a project with no door at all |
| A new secret | None | None | A database password, kept in Cloudflare's Hyperdrive store | — | None | None |
| Work left | None to build; push and check once live | Second project, second settings folder, move the list's database changes, new secrets | A database role, a Hyperdrive setting, a Postgres driver in the site, the clean-up moved, tests reworked | — | One switch, then a full audit of the main section, on every future change too | A new table and code for D1, tests, the release check, the privacy page, the send script |
| Keeps the project awake | Yes, the daily clean-up | Only the list's project; the library's would pause after a week | Yes, very likely (direct use probably counts; not confirmed) | No | Yes | No Supabase in the path; D1 does not pause |
| Not yet proven | Whether the hosted project accepts a door that shows only this section (proven only on a local copy) | — | Whether Hyperdrive reaches Supabase's free-plan address, which is IPv6 only; Hyperdrive tests this when the setting is made | — | — | — |
| What could go wrong later | Someone adds a table to the list's section, or a second section to the door. The store check catches either, but only when someone runs it | Two projects to look after | A leaked password reaches the database directly, though only to run the four functions | The list never opens | Every future table in the main section is exposed by default | Reopens the owner's 2026-11-12 choice; undoes the work that moved the form off D1 |

**For a hafiz:** none of these touch revision. They differ only in whether a reader can join the
Mac-app list, and how much a later mistake could expose.

**Recommended: A.** It is built and tried, it follows Supabase's own advice, it adds no secret, and
the store check counts anything extra in the list's section. Its cost is that the library's
project has an open door again, though nothing of the library is behind it.
**Fallback: C**, if the live check after pushing A shows the main section still reachable, or the
hosted project refuses a door showing only the list's section.
**Never recommended: E.** It trades the one wall in front of the held text for convenience.

<details><summary>How was A tried?</summary>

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

Every call names the list's section (the request carries a "which section" header), so it does
not lean on the door's default.

</details>

<details><summary>What C would take, and the one step that settles its risk</summary>

- A new database role that can log in and may only run the four functions: no table rights, its
  own long random password, separate from the project password
  ([Supabase](https://supabase.com/docs/guides/database/postgres/roles)). Cloudflare's own example
  gives its role full owner rights; we would not
  ([Cloudflare](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/)).
- A Hyperdrive setting holding the connection address with that password. The password lives in
  Cloudflare's store, not in the site; the site names only the setting
  ([Cloudflare](https://developers.cloudflare.com/pages/functions/bindings/)).
- A Postgres driver in the site's server code
  ([Cloudflare](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/)).
- **The IPv6 question.** On Supabase's free plan the direct address is IPv6 only
  ([Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)). No Cloudflare
  page says Hyperdrive reaches such an address. Hyperdrive tests the address when the setting is
  made, so trying the direct address first and falling back to Supabase's shared "session"
  connection point (port 5432, which also speaks IPv4) settles it in one step, before anything
  ships.
- Trials on the laptop cannot go through Hyperdrive; they connect straight to a local database.

</details>

<details><summary>What F would take</summary>

- A table like the open-source ones: address (unique), status, a hashed one-use code with an
  expiry, and the dates. A separate D1 database keeps the list's undo apart from sign-in accounts,
  since D1's 7-day undo rolls back a whole database
  ([Cloudflare](https://developers.cloudflare.com/d1/reference/time-travel/)); that means
  changing the release check, which today allows one database.
- Getting the list out for the launch email by exporting the table
  ([Cloudflare](https://developers.cloudflare.com/d1/best-practices/import-export-data/)).
- The privacy page and the list's design page change back to naming Cloudflare.
- It is the right answer only if you would rather drop Supabase from the list than reopen the door
  at all.

</details>

## What else was considered?

- **Put the list's functions back in the library's section and show only that section.** It
  shows the library's tables through the door, kept shut only by their row rules. That is E with
  extra steps. Not offered separately.
- **A Supabase Edge Function as the go-between.** If it uses Supabase's usual client it still goes
  through the web door; to keep the door off it must log in with a password, which is C on a
  second host ([Supabase](https://supabase.com/docs/guides/functions/pricing)).
- **Paying for Supabase** to stop pausing. The daily clean-up already keeps it awake at $0.
- **Keep the door off and only change rights.** Does nothing: a door that is off answers 503
  whatever the rights ([Supabase](https://supabase.com/docs/guides/database/data-api)).

## What would change the answer?

- The live check after pushing A shows the main section still reachable, or the hosted project
  refuses a door showing only the list's section: **go to C**.
- Hyperdrive cannot reach Supabase by either address: back to A, or F.
- The library's project must show nothing at all to the internet (a licence term, an audit): B,
  C or F.
- You would rather drop Supabase from the list, for example to be rid of pausing for good: F, as
  a new decision on where the list lives.
- The store check starts running on a schedule instead of by hand: A's later risk shrinks further.

## What is this not settling?

- **What sends the list's emails** (`notify-list-sender`, still open; Resend recommended). Until
  it is picked and built, the live form keeps saying "not open yet" whatever this page decides.
- **Whether the daily clean-up goes live** (its own OK).
- **More spam protection**, the same for every option: a pause before a second email to the same
  waiting address, one rate rule on the sign-up route
  ([Cloudflare](https://developers.cloudflare.com/waf/rate-limiting-rules/)), and a hidden field
  people never fill. The spam check and the list key are already in place.
- **Storing confirm codes as hashes, with a shorter expiry**, as the scanner-safe pattern does
  ([Flavio Copes](https://flaviocopes.com/scanner-safe-double-opt-in/)).

## So what is being decided?

How the notify list reaches its database: through a door that shows only its own section (A), from
a project of its own (B), by a direct connection from Cloudflare (C), not at all for now (D),
through a door that shows everything (E), or by moving the list to Cloudflare's D1 (F).

The full write-up of what went wrong is `docs/issues/notify-list-data-door.md`. This note's page is
[notify-list-data-door.html](notify-list-data-door.html), on the site at
<https://blog.bytesofpurpose.com/hifth/docs/design/notify-list-data-door.html>. It is built by
`scripts/build-note-pages.mjs` from this note.
