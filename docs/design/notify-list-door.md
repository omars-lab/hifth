# How should the "notify me" form reach its list, now that Supabase's web door is shut?

> [!tip] Recommended: A, done strictly
> Switch Supabase's web door back on, but let it serve only one new section of the database that holds the four list functions and nothing else, so the held outside library in the main section stays out of its reach.
> It keeps the owner's 2026-11-12 choice (the list stays in Supabase), costs nothing, adds no new secret, and reuses the locks the list already has (narrow rights, fixed lookup paths, the spam check, the site's own list key).
> **Fallback:** if Supabase will not let the main section be left off the door, or a test shows the public key can still reach it, use C (Cloudflare logs straight into the database with a password of its own, through its Hyperdrive service) instead.

**What is broken today.** Supabase's web door (its Data API) is switched off on the live project, on purpose, since the move on 2026-11-13. The list's code calls the database through that door, so every call answers 503 ("try again later"). `make hifth-app-list-door` shows it without reading or writing anything.

**Opening the door alone does not open the list.** The live form says "not open yet" before it ever calls the database, because no real mail sender is built: that waits on the still-open choice of sender. So the list needs two things: a door (this page) and a sender (the open sender choice).

What the owner has to do (for A):

1. Say yes to A. It undoes one line of the 2026-11-13 move ("the web door stays off"), for one small section only.
2. Let the database change go to the live project: a new section holding only the four list functions, moved out of the main section.
3. Switch the web door on with that one section listed, and the main section **not** listed (a settings change, checked in).
4. Run `make hifth-app-list-door`. It should now answer from the list's section and refuse everything else.
5. Pick the sender (Resend is recommended), so the form can open; then OK the daily tidy going live.

**For a hafiz:** nothing changes in the app. What a reader signing up on hifth.app feels is the difference between "please try again later" and "check your inbox". **Whichever option wins, the reader sees the same form, the same spam check and the same one-button confirm page.**

This page on the site: [notify-list-door.html](https://blog.bytesofpurpose.com/hifth/docs/design/notify-list-door.html) (built from this note by `node scripts/build-design-note.mjs --note docs/design/notify-list-door.md --title "Notify list door"`). Its row in the decision index is `notify-list-door`.

## Words used here

- **The list**: the addresses of people who asked hifth.app to tell them when the Mac app is out.
- **Supabase**: the hosted database service the list lives on. Its database is **Postgres**.
- **The web door (Data API)**: Supabase's door that lets a website call the database over the web, with a key. Switched off on our live project.
- **Section of the database (schema)**: a named folder of tables and functions inside one database. The list's table sits in its own section; four list functions and the held outside library sit in the main one (`public`).
- **Database function**: a small program stored in the database. The list's four (add, confirm, leave, tidy) each check the site's own list key, then do one job with fixed rights, so the caller never touches the table.
- **Publishable key**: Supabase's public key. Anyone can read it from a website, so it must open nothing on its own.
- **List key**: a second key only the site's server holds; each list function refuses a call without it.
- **Database role**: a login inside the database, with its own rights.
- **The site's function (Pages Function)**: the small server code that runs on Cloudflare when someone presses the form's button.
- **Worker**: the same kind of Cloudflare server code, run on its own (our daily tidy is one).
- **Hyperdrive**: a Cloudflare service that lets that server code talk to a Postgres database directly, with a password, keeping connections warm.
- **D1**: Cloudflare's own small database, already used by the site for sign-in accounts.
- **Turnstile**: Cloudflare's free "are you a person?" check, already on the form.
- **Honeypot**: a hidden form field people never fill and spam programs often do.
- **Pausing**: Supabase's free plan puts a project to sleep after about a week without database use; it then answers nothing until the owner presses Resume.

## What is being decided?

Which way the site's server code reaches the list's database, now that the web door it was written for is shut.
It is not deciding where the list lives (decided: Supabase) or what sends the emails (still open).

## Why now, and what happens if nobody decides?

The form is the front page's one call to action, and it is the step after this one that waits: the sender cannot be tested end to end until a sign-up can reach the list.
If nobody decides:

- The form keeps saying "not open yet", and once a sender is added it will say "try again later" to everyone. Nobody is lost silently: the code never claims success it did not get.
- The confirm and leave buttons in any email would also answer "try again later". **A leave button that cannot leave is the worst of these**, since a reader asked to go (it matters once any email is sent; none has been).
- The daily tidy, built but not live, would also fail. It is what deletes unconfirmed addresses after 7 days and keeps the free project awake, so the privacy page's "deleted after 7 days" would not hold on a quiet week, and the project could fall asleep.

## What does the site do today?

<details><summary>Today's path, in detail</summary>

- **Three Cloudflare server routes**: the form posts to `/api/notify`; the email's links go to `/api/confirm` and `/api/unsubscribe`. Each link opens a page with one button, and only the button press (a POST) changes anything, so mail programs that open links to scan them confirm or remove nobody. The work is in `apps/landing/lib/notify.mjs`.
- **One shared helper, `rpc`, makes every database call**: a POST to Supabase's web door at `/rest/v1/rpc/<function>`, carrying the **publishable key** and, inside the body, the **list key**. The daily tidy (`apps/landing/lib/tidy.mjs`, run by the Worker in `apps/landing/tidy/`) uses the same helper.
- **The four functions** (`notify_add`, `notify_confirm`, `notify_leave`, `notify_tidy`) live in the main section, `public`. They already run with fixed rights and a pinned, empty lookup path (`security definer set search_path = ''`), and the right to run them is already taken from everyone and given back only to the publishable key's role (`anon`). They check the list key against a stored hash.
- **The table** `notify.people` sits in its own section, `notify`, with no rights for the public roles and row rules on.
- **The spam check**: Turnstile is already on the form and checked on the server before any database call, with its hostname checked too.
- **The site's settings on Cloudflare**: three for the list (Supabase's address, the publishable key, the list key) plus the Turnstile secret, all Pages secrets. The site already binds one D1 database, `ACCOUNTS`, for sign-in, and the release check allows that one database and no other.
- **The live project**: the web door is off (`[api] enabled = false` in `supabase/config.toml`). Supabase does not stop the door when it is off; it points it at a section that does not exist, so it cannot start and answers **503 with code PGRST002** to every call ([Supabase troubleshooting](https://supabase.com/docs/guides/troubleshooting/schema-pg_pgrst_no_exposed_schemas-does-not-exist)). The 503 is a sign of the switch being off, not a fault.
- **Two guards keep the door off on purpose**: a per-commit test fails if the settings file ever turns the door on, and `make qul-store-check` fails if the live settings differ from the file. Both come from the 2026-11-13 move.
- **The main section also holds the held outside library**, including the one table with Qur'an text. Its rights were closed on 2026-11-12, and the closed door is a second wall in front of it.
- Not checked for this page: what is deployed on the live site right now, beyond the door check's answer.

</details>

## What do other people do?

- **Cloudflare's own sign-up example** keeps addresses in Cloudflare's key-value store with a random one-hour code and a confirm link, and advises rate-limiting the sign-up route ([Cloudflare](https://developers.cloudflare.com/email-service/examples/email-sending/signup-flow/)).
- **Two open-source waiting lists on Cloudflare's D1** (MIT licence) both send through Resend: [automail](https://github.com/verygoodplugins/automail) (optional double opt-in with signed, expiring codes, optional Turnstile) and [djpardis/newsletter](https://github.com/djpardis/newsletter) (double opt-in, one-click leave, bounces handled).
- **The scanner-safe confirm pattern** ([Flavio Copes, Aug 2026](https://flaviocopes.com/scanner-safe-double-opt-in/)): opening the link only shows a button, the press confirms, the code is stored only as a hash, it works once and expires in 24 hours. **Ours already does the button part.** It stores the code itself, not a hash, and keeps it 7 days: a small hardening, noted under "not settling".
- **Supabase's own advice for a door like this** is to serve one small section of functions and keep everything else in sections the door does not serve, granting each function only to the roles that call it ([Supabase](https://supabase.com/docs/guides/api/hardening-data-api)). That is option A.

## What have we already decided that limits this?

- **Where the list lives: Supabase** (`notify-list-store` = A, owner, 2026-11-12). Option D reopens it.
- **The web door stays off** (part of the Supabase move, 2026-11-13, at the owner's ask to make the store tighter). A and B reopen it; A only for one small section, B wholesale. C keeps it off.
- **What sends the mail** (`notify-list-sender`) is **still open**, Resend recommended. No option here changes that (see the sender section below).
- **The site never holds Supabase's secret key**, which gets past every rule in the project, held library included.

## What are the options, side by side?

| | **A. Door on, one small section only** (recommended) | **B. Door on, for everything** | **C. Cloudflare logs straight into the database, with a password** | **D. Move the list into Cloudflare's own database** |
| --- | --- | --- | --- | --- |
| What it is | Move the four functions into a new section that holds nothing else; switch the door on serving only that section | Switch the door back on as Supabase ships it (main section served) | The site's server code logs into Postgres as a new role that may only run the four functions; the door stays off | Keep the list in the D1 database next to the site; Supabase no longer holds it |
| Pros | Keeps both earlier choices in spirit; no new secret; $0; uses the locks already built; what the door serves can be read in one settings line | Smallest change: one switch | Door stays off, so nothing on Supabase answers the web at all; $0 on Cloudflare's free plan (100,000 queries a day) ([Cloudflare](https://developers.cloudflare.com/hyperdrive/platform/pricing/)); could retire the publishable key and list key | No Supabase in the path, so no pausing and no door; D1's free plan dwarfs the list ([Cloudflare](https://developers.cloudflare.com/d1/platform/pricing/)); open-source designs to copy; no new secret |
| Cons | Reopens "door off" for one section; Supabase's linter will flag the four functions as callable without signing in, by design; **whether Supabase lets the main section be left off the door is unverified** | **The held library, Qur'an text included, would be one wrong grant away from the public key**, guarded by row rules and rights alone; every future table in the main section is exposed by default of the switch | Adds a database password to look after; Supabase's direct address is IPv6-only on the free plan, and **whether Hyperdrive reaches it is unverified** (fallback: Supabase's shared "session" connection point, port 5432); local testing needs its own database; more code to change | **Reopens the owner's 2026-11-12 choice**; undoes the work that moved the form off D1 (item ① of the list page); the release check allows only one D1 database; the privacy page changes again |
| Implications (next decision forced) | The two "door off" guards are rewritten to "door serves only this section"; `rpc` sends which section it wants; a migration moves four functions | Needs a full audit of everything in the main section, now and on every future change | The daily tidy Worker moves to Hyperdrive too; the laptop send script is unaffected; the owner creates the Hyperdrive setting with the password | Second D1 database (release check change) or a table in `ACCOUNTS` (a restore of one rolls back the other); the laptop send script reads D1 by export instead of the database password; the daily tidy moves to D1 |
| Free-plan pausing | The daily tidy keeps the project awake through the door, as designed | Same as A | The tidy keeps it awake through Hyperdrive, **if direct database use counts as activity (very likely, not confirmed)** | **Gone**: D1 does not pause |
| New secret | None | None | Yes: the new role's database password, stored in the Hyperdrive setting | None (the D1 binding is already there) |
| Money | $0 | $0 | $0 | $0 |
| Effort | Small: one migration, a header in `rpc`, a settings change, two guards rewritten | Smallest, but the audit is open-ended | Medium: new role, Hyperdrive setting, a Postgres driver in the site, tidy moved, tests reworked | Medium: new table and code for D1, tests, release check, privacy page, send script |

**Why A:** it is the only option that keeps the list where the owner put it, adds nothing to look after, and costs an afternoon, while leaving the main section, and the held library in it, exactly as unreachable as it is today.
**Why not B:** it trades the one wall in front of the held text for convenience. Never recommended.
**Why C is the fallback:** it keeps the door fully off, at the price of one password and an IPv6 question that is settled in one step (below).

## How would a sign-up travel under A?

```mermaid
flowchart TD
  B["Reader's browser: form + Turnstile"] -->|"POST /api/notify"| F["Site's function on Cloudflare"]
  F -->|"check the spam token"| T["Turnstile check"]
  F -->|"publishable key + list key, 'use the list's section'"| D["Supabase web door: serves ONLY the list's section"]
  D --> N["Four list functions: check the list key, then add / confirm / leave / tidy"]
  N --> P[("The list's table, in its own unserved section")]
  D -. "refuses" .-> X["Main section: held library, everything else"]
  F -->|"one confirm email (sender still to choose)"| S["Mail sender"]
  S --> I["Reader's inbox"]
  I -->|"opens the link (GET): page with one button, changes nothing"| C["/api/confirm"]
  C -->|"presses the button (POST)"| F
  W["Daily tidy Worker, 04:17 UTC"] --> D
```

<details><summary>What A takes, step by step</summary>

1. **A migration** makes a new section (called `notify_door` here; the name is not final) and puts the four functions in it, keeping their fixed rights and empty lookup path. It takes the right to run them from everyone (`PUBLIC`, `anon`, `authenticated`) and gives it back to `anon` only, gives `anon` the right to use that section and nothing in it besides, and drops the four from `public`. Postgres lets everyone run a new function unless told otherwise ([PostgreSQL](https://www.postgresql.org/docs/current/sql-createfunction.html)); the existing migration already handles this, and the new one repeats it. Whether Supabase's default rights reach a new custom section is **unverified**, so the migration revokes them explicitly anyway.
2. **The settings file** switches the door on with `schemas = ["notify_door"]` and nothing else. Supabase's own settings comment says the main sections are "included by default"; **whether the hosted project accepts a list without them is unverified**. Supabase's troubleshooting pages describe editing the list freely ([Supabase](https://supabase.com/docs/guides/troubleshooting/postgrest-error-pgrst002-could-not-query-the-database-for-the-schema-cache-c396e9.md)). If it refuses, go to C.
3. **`rpc` adds one header**, `Content-Profile: notify_door`, which tells the door which section a function call is for ([Supabase](https://supabase.com/docs/guides/api/using-custom-schemas)). With only one section listed it is probably the default anyway (**unverified**); sending it is harmless.
4. **The guards change meaning, not strength**: the per-commit test and `make qul-store-check` stop asking "is the door off?" and start asking "does the door serve exactly the list's section, and nothing else?"
5. **A live check**: `make hifth-app-list-door` should get a real answer from the list's section, and a call aimed at the main section should be refused. That refusal is the test that A is safe; if it is not refused, A has failed and C is next.
6. **What the door shows strangers**: since April 2026 the public key cannot read the door's list of what it serves ([Supabase](https://supabase.com/changelog/42949-breaking-change-removing-access-to-openapi-spec-via-the-anon-key)), and the four names are in the site's code anyway.

</details>

<details><summary>What C would take, and the one step that settles its risk</summary>

- A new database role that can log in and may only run the four functions: no table rights, its own long random password, separate from the project password ([Supabase](https://supabase.com/docs/guides/database/postgres/roles)). Cloudflare's example gives its role full owner rights; we would not ([Cloudflare](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/)).
- A Hyperdrive setting holding the connection address with that password. The password lives in Cloudflare's Hyperdrive store, not in the site; the site's settings name only the setting's id ([Cloudflare](https://developers.cloudflare.com/pages/functions/bindings/)). Typing it into the dashboard keeps it out of shell history.
- The site's function uses a Postgres driver (`pg` 8.16.3 or later, or Postgres.js 3.4.5 or later), with Node compatibility, which our compatibility date already has on by default ([Cloudflare](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/)).
- **The IPv6 question.** Cloudflare says to use Supabase's direct address; on Supabase's free plan that address is IPv6-only ([Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)). No Cloudflare page says Hyperdrive reaches an IPv6-only database (**unverified**). One project hit this in Oct–Nov 2026 and moved to Supabase's shared "session" connection point on port 5432, which also speaks IPv4, without proving the cause ([GitHub](https://github.com/ordaxsystems/ordax-platform/issues/235)). **Hyperdrive tests the address when the setting is created**, so trying the direct address first and falling back to port 5432 settles it in one command, before anything ships. Not port 6543: its "transaction" mode clashes with how Hyperdrive reuses queries.
- The login name format for a custom role on the shared connection point is **unverified** (probably the role name with the project id after a dot).
- Local trials cannot go through Hyperdrive; they connect straight to a local database ([Cloudflare](https://developers.cloudflare.com/pages/functions/bindings/)).

</details>

<details><summary>What D would take</summary>

- A table like the open-source ones: address (unique), status, a hashed one-use code with an expiry, and the dates. A separate database keeps the list's restore apart from sign-in accounts, since D1's 7-day undo rolls back a whole database ([Cloudflare](https://developers.cloudflare.com/d1/reference/time-travel/)); that means changing the release check, which today allows one database.
- Getting the list out for the launch email: `wrangler d1 export --remote --table=…` to a file ([Cloudflare](https://developers.cloudflare.com/d1/best-practices/import-export-data/)).
- The privacy page and the list's design page change back to naming Cloudflare.
- It is the right answer only if the owner would rather drop Supabase from the list than reopen the door at all.

</details>

## Is the form protected enough from spam?

Partly, already. **Turnstile** is on the form and checked on the server before anything is written or sent, and every database call needs the **list key**, so the public key alone cannot add or confirm anyone. Turnstile is free with unlimited checks ([Cloudflare](https://developers.cloudflare.com/turnstile/plans/)).
What is missing, for every option alike:

- **A repeat-send pause.** Today a second sign-up for the same waiting address makes a new code; once a sender exists, it would send a new email each time. A pause of a few minutes per address stops the form being used to flood someone's inbox.
- **One rate rule** on the sign-up route. Cloudflare's free plan gives one, counted per internet address over 10 seconds ([Cloudflare](https://developers.cloudflare.com/waf/rate-limiting-rules/)); Cloudflare's own example advises it ([Cloudflare](https://developers.cloudflare.com/email-service/examples/email-sending/signup-flow/)). Supabase's web door has no limit of its own ([Supabase](https://supabase.com/docs/guides/api/hardening-data-api)), which matters less here because the door answers only callers holding the list key.
- **A honeypot field**: free, no outside service, a second net behind Turnstile.

## Does Cloudflare's own email sending change the sender choice?

No. Cloudflare's email sending is in public beta. On the free plan it sends only to addresses verified in our own account, which a public sign-up cannot use; sending to strangers needs the Workers Paid plan (3,000 emails a month included, then $0.35 per 1,000) ([Cloudflare](https://developers.cloudflare.com/email-service/platform/pricing/), [changelog](https://developers.cloudflare.com/changelog/product/email-service/)). It is not listed among the services the site's function can reach directly ([Cloudflare](https://developers.cloudflare.com/pages/functions/bindings/)), so it would need an API token or a separate Worker. Resend's free plan covers 100 a day and 3,000 a month at $0 ([Resend](https://resend.com/pricing)), and both open-source D1 lists use it.
It becomes a real choice only if the account moves to Workers Paid for some other reason. Its bounce records go on a subdomain, so it probably would not disturb the owner's Apple mail on hifth.app (an inference from the record layout, **unverified**).

## What else was looked at, and why not?

- **A Supabase Edge Function as the door** (Supabase's own server code). Free for 500,000 calls a month ([Supabase](https://supabase.com/docs/guides/functions/pricing)), but if it uses Supabase's usual client it still goes through the web door, so the door would have to be on anyway; to keep it off, it must log into Postgres with a password, which is C on a second host. It adds a deploy and a cold start for nothing the site's own function cannot do.
- **Paying for Supabase** to remove pausing. The daily tidy already handles that at $0.
- **Keep the door off and only change rights.** Does nothing: a door that is off answers 503 whatever the rights ([Supabase](https://supabase.com/docs/guides/database/data-api)).

## What would change the answer?

- Supabase refuses a door list without the main section, or the live check shows the main section still reachable: **go to C**.
- Hyperdrive cannot reach Supabase by either address at creation time: back to A, or D.
- The owner would rather not reopen "door off" in any form: C.
- The owner would rather drop Supabase from the list (for example to be rid of pausing for good): D, as a new decision on where the list lives.
- The account moves to Workers Paid: Cloudflare's sending becomes a real option for the sender choice, and D gets slightly more attractive.

## What is this not settling?

- **What sends the mail** (`notify-list-sender`, open; Resend recommended). Until it is picked and built, the live form keeps saying "not open yet" whatever this page decides.
- **Whether the daily tidy goes live** (its own owner OK, item ⑦ of the list page).
- **Storing confirm codes as hashes, and a shorter expiry**, as the scanner-safe pattern does: worth doing, independent of the door.
- **The privacy page's wording** for the sender.
- The decision row for this question in the decision index, and its rendered page, are not written yet.

## Sources

Marked (fetched) when the page was opened and read, (snippet) when only a search result was seen.

**Supabase**

- [Data API / securing your API](https://supabase.com/docs/guides/database/data-api) (fetched)
- [Hardening the Data API](https://supabase.com/docs/guides/api/hardening-data-api) (fetched)
- [Troubleshooting: placeholder section that does not exist](https://supabase.com/docs/guides/troubleshooting/schema-pg_pgrst_no_exposed_schemas-does-not-exist) (fetched)
- [Troubleshooting: PGRST002](https://supabase.com/docs/guides/troubleshooting/postgrest-error-pgrst002-could-not-query-the-database-for-the-schema-cache-c396e9.md) (fetched)
- [Error codes](https://supabase.com/docs/guides/api/rest/postgrest-error-codes) (snippet)
- [Community thread on 503s](https://www.answeroverflow.com/m/1407341258015375500) (snippet)
- [Changelog: tables not exposed automatically](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically) (fetched)
- [Changelog: public key loses the door's description](https://supabase.com/changelog/42949-breaking-change-removing-access-to-openapi-spec-via-the-anon-key) (fetched)
- [Using custom schemas](https://supabase.com/docs/guides/api/using-custom-schemas) (fetched)
- [Database linter](https://supabase.com/docs/guides/database/database-linter) (fetched)
- [Management API: database description](https://supabase.com/docs/reference/api/v1-get-database-openapi) (snippet)
- [Self-hosted keys](https://supabase.com/docs/guides/self-hosting/self-hosted-auth-keys.md) (snippet)
- [API keys](https://supabase.com/docs/guides/api/api-keys) (fetched)
- [Edge Functions pricing](https://supabase.com/docs/guides/functions/pricing) (fetched)
- [Edge Functions limits](https://supabase.com/docs/guides/functions/limits) (fetched)
- [Blog: Edge Functions boot faster](https://supabase.com/blog/edge-functions-faster-smaller) (snippet)
- [Blog: faster cold starts](https://supabase.com/blog/persistent-storage-for-faster-edge-functions.md) (snippet)
- [Project pausing](https://supabase.com/docs/guides/platform/free-project-pausing) (fetched; the paid-plan line also seen as snippet)
- [Discussion: what counts as activity](https://github.com/orgs/supabase/discussions/13121) (snippet)
- [Connecting to Postgres](https://supabase.com/docs/guides/database/connecting-to-postgres) (fetched)
- [Postgres roles](https://supabase.com/docs/guides/database/postgres/roles) (fetched)
- [IPv4 and IPv6 compatibility](https://supabase.com/docs/guides/troubleshooting/supabase--your-network-ipv4-and-ipv6-compatibility-cHe3BP) (snippet)

**PostgREST and PostgreSQL**

- [PostgREST settings reference](https://raw.githubusercontent.com/PostgREST/postgrest/main/docs/references/configuration.rst) (fetched)
- [PostgREST PR #1794](https://github.com/PostgREST/postgrest/pull/1794) (snippet)
- [PostgreSQL CREATE FUNCTION](https://www.postgresql.org/docs/current/sql-createfunction.html) (fetched)

**Cloudflare Hyperdrive**

- [Pricing](https://developers.cloudflare.com/hyperdrive/platform/pricing/) (fetched)
- [Limits](https://developers.cloudflare.com/hyperdrive/platform/limits/) (fetched)
- [Supabase example](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/) (fetched)
- [Connect to PostgreSQL](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/) (fetched)
- [Connection pooling](https://developers.cloudflare.com/hyperdrive/concepts/connection-pooling/) (fetched)
- [Supported databases and features](https://developers.cloudflare.com/hyperdrive/reference/supported-databases-and-features/) (fetched)
- [Troubleshooting](https://developers.cloudflare.com/hyperdrive/observability/troubleshooting/) (fetched)
- [Connect to a private database](https://developers.cloudflare.com/hyperdrive/configuration/connect-to-private-database/) (fetched)
- [Free plan changelog](https://developers.cloudflare.com/changelog/2025-04-08-hyperdrive-free-plan/) (snippet)
- [Blog: how Hyperdrive speeds up databases](https://blog.cloudflare.com/how-hyperdrive-speeds-up-database-access) (snippet)
- [Fly example](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/fly/) (snippet)
- [Community thread: IPv6-only Supabase](https://community.cloudflare.com/t/hyperdrive-error-2015-connecting-to-ipv6-only-supabase-postgresql-with-verify-full/967698) (title only; page refused)
- [Third-party incident, Oct–Nov 2026](https://github.com/ordaxsystems/ordax-platform/issues/235) (fetched)

**Cloudflare Pages, D1, Turnstile, rate limits**

- [Pages Functions bindings](https://developers.cloudflare.com/pages/functions/bindings/) (fetched)
- [Pages settings file](https://developers.cloudflare.com/pages/functions/wrangler-configuration/) (fetched)
- [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) (fetched)
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) (fetched)
- [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) (fetched)
- [D1 import and export](https://developers.cloudflare.com/d1/best-practices/import-export-data/) (fetched)
- [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) (fetched)
- [Turnstile server-side check](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) (fetched)
- [Turnstile Pages plugin](https://developers.cloudflare.com/pages/functions/plugins/turnstile/) (fetched)
- [Rate limiting rules](https://developers.cloudflare.com/waf/rate-limiting-rules/) (fetched)

**Mail, and the open-source lists**

- [Cloudflare sign-up example](https://developers.cloudflare.com/email-service/examples/email-sending/signup-flow/) (fetched)
- [Cloudflare Email Service changelog](https://developers.cloudflare.com/changelog/product/email-service/) (fetched)
- [Email Sending public beta post](https://developers.cloudflare.com/changelog/post/2026-04-16-email-sending-public-beta/) (snippet)
- [Email Service pricing](https://developers.cloudflare.com/email-service/platform/pricing/) (fetched)
- [Email Service limits](https://developers.cloudflare.com/email-service/platform/limits/) (fetched)
- [Email Service full docs text](https://developers.cloudflare.com/email-service/llms-full.txt) (fetched; first fifth only)
- [Send bindings](https://developers.cloudflare.com/email-service/configuration/send-bindings/) (snippet)
- [Cloudflare blog: Email Service](https://blog.cloudflare.com/email-service/) (snippet)
- [Email Routing sending](https://developers.cloudflare.com/email-routing/email-sending/) (snippet)
- [MailChannels end-of-life notice](https://support.mailchannels.com/hc/en-us/articles/26814255454093-End-of-Life-Notice-Cloudflare-Workers) (snippet)
- [MailChannels blog](https://blog.mailchannels.com/important-update-mailchannels-email-sending-api-for-cloudflare-workers-to-be-terminated/) (snippet)
- [MailChannels Pages plugin deprecation](https://npmjs.com/package/@cloudflare/pages-plugin-mailchannels) (snippet)
- [Resend pricing](https://resend.com/pricing) (fetched)
- [automail](https://github.com/verygoodplugins/automail) (fetched)
- [djpardis/newsletter](https://github.com/djpardis/newsletter) (fetched; its one-click-by-POST detail is snippet)
- [Scanner-safe double opt-in](https://flaviocopes.com/scanner-safe-double-opt-in/) (fetched)
- [Waiting list with double opt-in on Cloudflare](https://flaviocopes.com/apps/tutorials/waitlist-double-opt-in-cloudflare/) (snippet)
- [sass-waitlist-cloudflare listing](https://awesome.ecosyste.ms/projects/github.com%2Fbiomathcode%2Fsass-waitlist-cloudflare) (snippet)
