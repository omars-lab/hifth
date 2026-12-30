# How do we know only the right people can reach the data, and no one can reach too much?

*Written 2026-12-03, from the work merged in pull request #677 on 2026-12-02. It brings together,
in one place, every test of who can reach the database, when each one runs, and what is still
left. The reasons behind the logins themselves are in
[database-row-security.md](database-row-security.md); how the whole hifth.app site is kept safe
is in [hifth-app-security.md](hifth-app-security.md).*

> [!tip] Short version
> **The question.** The database holds the email list of people waiting for the app, and the library tables the tools build pages from. Could a visitor, or one of our own tools, reach more of it than its job needs?
> **Three layers of tests answer it.**
>
> 1. **The database's own tests**, on a test copy: what each key and each tool login can reach, asked of the database itself.
> 2. **The outside test**, on the same copy: it calls the database's web door the way a visitor's browser would, carrying only the site's public key.
> 3. **The live check**: the same questions asked of the real database, read-only, plus the outside test against the real door.
>
> **When they run.** Layers 1 and 2 run on every commit and every push that changes the database, and refuse the change if access broke. Layer 3 runs when the owner types `make qul-store-check`.
>
> **Each test was proved to fail for the right reason** by breaking access on a test copy on purpose, then putting it back.
>
> **For a hafiz: nothing changes on screen.** It means the list of people waiting for the app cannot quietly become readable by someone who should not have it. A reader's own saved marks are kept elsewhere, on Cloudflare, with tests of their own (below).

## What do the words on this page mean?

- **The public key**: the key the website carries in every visitor's browser. Anyone can see it, so it must open nothing but what a visitor needs.
- **The secret key**: the server's own key. It skips every row rule, so nothing of ours should rely on it.
- **A tool login**: a database login one of our laptop tools uses, each made for one job: the library loader, the library reader, the list counter and the list backup.
- **Row rules**: rules the database checks on every read or write, row by row. A login with the power to skip them is not held by them.
- **The web door**: the address Supabase gives the database on the web, which answers plain web calls. It serves only the sections we name; today that is only the list's four sign-up functions.
- **The test copy** (also "the local copy"): a new database made from our own database changes, holding only made-up rows. It runs on the Mac Studio and is removed after the tests. `HIFTH_DB_TESTS=here` uses a copy on this laptop instead.

## What could go wrong, concretely?

- A new table is added, and Supabase hands it to the public key with full read and write, as it does by default. Anyone could then read the email list from a browser.
- The web door is widened to serve another section, and the library tables become reachable from the web.
- A sign-up function is changed so it works without the list's own key.
- Someone types a grant into the dashboard's SQL editor, giving a tool login more than its job. Nothing in our files would show it.
- A tool login is allowed to skip the row rules, so a leaked password for it opens every row.

Each test below exists to catch one or more of these.

## When does each test run?

```mermaid
flowchart TD
  A[A change is committed] --> B{Does it touch the database folder?}
  B -- no --> S[Skipped, and the commit goes on]
  B -- yes --> C{Can the Mac Studio be reached?}
  C -- no --> R[Refused, saying so and how to run it here instead]
  C -- yes --> D[The Studio makes a new database from every database change]
  D --> E[Layer 1: the database's own tests]
  E --> F[Layer 2: the outside test with the public key]
  F --> G{All pass?}
  G -- yes --> P[Commit goes on; the push runs the same again]
  G -- no --> X[Refused, saying what can be reached that should not be]
  O[The owner runs the live check] --> L[Layer 3: the questions asked of the live database, read-only]
  L --> M[The outside test against the live door]
```

The same steps run before a push. A pass is remembered for that exact commit, so pushing the same
commit again does not rerun them.

## Layer 1: what does the database itself say each key and login can reach?

Three test files in `supabase/tests/` run inside the local copy with `supabase test db`. Each
signs in as a key or a login and tries things, or asks the database what that key or login holds.

| File | What it proves | Checks |
| --- | --- | --- |
| `notify_list.test.sql` | As the public key: nobody can read the list or its keys; signing up, confirming and leaving work only with the list's own key and a real code. | 19 |
| `catalogue.test.sql` | The database's own list of rights: no key holds a right on our tables, views or functions beyond what `supabase/web-callable.json` names. This catches rights given by Supabase's defaults or to everyone, not only by our files. | 10 |
| `logins.test.sql` | Each tool login can do its one job, sees real rows while doing it, and can reach nothing else. Only the listed logins may skip row rules. | 24 |

Before these, a plain test reads our database change files without a database at all
(`scripts/supabase-migrations.test.mjs`). Every table, function and view a change makes must be
closed to the public key and the secret key unless `web-callable.json` names it with a reason.

## Layer 2: what does a visitor's browser actually get?

`scripts/db-front-door.mjs` calls the web door with plain web calls, carrying only the public key.
Supabase's own browser library sends exactly these calls, so this is what any visitor could do.
It checks:

- **The door is on and serves the list's functions.** If it is off, or serves the wrong section,
  the test stops at once with one line naming the fix, instead of a page of failures.
- **Only the four sign-up functions are listed**, and nothing else answers.
- **Every other section answers "not served"**, including the library's.
- **Every table refuses to be read**, and on the local copy refuses to be written to.
- **Each function says "not allowed" to a wrong list key.**
- **The other web door (GraphQL) is not served.**

On the live project, Supabase refuses to show the door's list of addresses to anyone holding only
the public key ([Supabase changelog](https://supabase.com/changelog/42949-breaking-change-removing-access-to-openapi-spec-via-the-anon-key),
since April 2026). The test counts that refusal as a pass, and proves the functions can be reached
by the wrong-key calls instead.

## Layer 3: does the live database still match?

`make qul-store-check` asks the live database these questions, read-only, through the Supabase
account's own short-lived sign-in. Every answer must be 0 (or "found", for the library tables):

- tables without row rules;
- tables whose owner is not held to their row rules;
- rights a key holds on our tables, views or counters;
- views that read with their maker's rights;
- row rules that let the website's keys in;
- functions the website can run that `web-callable.json` does not name;
- functions the secret key can run;
- functions with their maker's rights and no fixed search path;
- rights that later tables or functions would hand a key or everyone;
- tables or functions owned by someone other than the database's owner;
- tables, or functions beyond the four, in the list's own section;
- **tool logins' rights beyond `supabase/login-rights.json`;**
- **rights that file gives which the live database lacks;**
- **logins that skip row rules without that file saying they may;**
- anyone signed up, and any stored file.

It also checks that the database demands an encrypted connection, that the live settings match
`supabase/config.toml`, and then runs the outside test against the live door
(`make db-front-door-live`).

## Where is "who may reach what" written down?

In two files, and nowhere else:

- `supabase/web-callable.json`: what the website's keys may run, each with a reason.
- `supabase/login-rights.json`: what each tool login may reach, and which logins may skip row
  rules.

The local tests and the live check read the same files, and a test fails if `logins.test.sql`
and `login-rights.json` ever say different things. To give anything more access, change the file
first; every layer then holds the database to the new list.

## How do we know the tests themselves work?

Each was made to fail on purpose on the local copy, and put back afterwards:

| What was broken | What caught it |
| --- | --- |
| A table added to the list's section and opened to the public key | the outside test |
| The web door widened to serve the library's section | the outside test |
| The web door switched off | the outside test, in one line naming the fix |
| One extra delete right given to the library reader | the live check's "rights beyond" line |
| The list backup's read right taken away | the live check's "rights it lacks" line |
| The list counter allowed to skip row rules | the live check's "skip row rules" line |

## What about readers' own accounts and marks?

Reader accounts on Cloudflare (a reader's sign-in and their own saved marks) are a separate store
with no row rules of its own, so the rule lives in code. They have their own tests, built
2026-12-01 as step 5 of [database-row-security.md](database-row-security.md):

- a check over every database statement in the website's server code refuses one that touches a
  reader's table without picking the rows by that reader
  (`apps/landing/lib/reader-rows.test.mjs`);
- every reader table has a test that signs in two made-up readers, acts as one and checks the
  other's rows are untouched and unseen (`accounts.test.mjs`, `marks-copy.test.mjs` and
  `sign-in-api.test.mjs`, all in `apps/landing/lib/`).

Both run with the ordinary tests on every push.

## Open questions, and what would answer each

The open steps, each tracked where it started:

- **Does the live database pass every check, with the web door on?** The database change is
  pushed and the door's settings say "serve only the list's section" (2026-12-03). But the running
  door never took those settings: its own log shows it still loading Supabase's "serve nothing"
  stand-in, so it answers 503. A project restart did not fix it. Every setting we can read is
  right, so the owner saves the Data API settings again in the Supabase dashboard (or turns the
  Data API off and on). Then `make db-front-door-live` should pass; if it doesn't, it is
  Supabase's to fix. Why, and how it was found:
  [the web door kept its old settings](../issues/web-door-kept-old-settings.md). Backlog rows
  `notify-list-data-door` and `notify-list-not-live`.
- **Do the tool logins hold to their list once they can sign in?** Yes, as of 2026-12-03: all
  four were turned on with `make db-login-enable LOGIN=all`, each connects, and the live check finds
  each holds exactly the rights `supabase/login-rights.json` gives it, no more and no fewer. The
  owner's own part of [the Supabase move](supabase-move.md) (resetting the owner password,
  two-step sign-in, retiring the old keys) stays open under `database-tool-logins-owner-steps`.

### ① Would a right typed into the dashboard by hand be caught the same day? · **fixed**

**What answers it:** the live check running once a day by itself, read-only, saying loudly
when it finds something or could not run. It is built (2026-12-03): `make live-check` runs it now,
and a Mac notice says "found something" and "could not run" in different words, naming any part
that was clean. Switched on 2026-12-05, once the door passed. On the owner's call it runs when a Claude session
opens, never from a scheduled job:

```mermaid
flowchart LR
  S[A session opens] --> Q{A check in the last day?}
  Q -- no --> R[Start one in the background<br/>from the main checkout]
  Q -- yes --> K{Was it clean?}
  R --> K
  K -- yes --> N[Say nothing]
  K -- found something --> P[Ask the owner: look now or not]
  K -- could not run --> C[Ask the owner: fix now or not]
```

## What is this page not covering?

- Keeping the keys and passwords themselves safe on the laptop. That is the `secrets` skill and
  [hifth-app-security.md](hifth-app-security.md).
- What the hifth.app pages tell the browser, and spam on the sign-up form. Also in
  [hifth-app-security.md](hifth-app-security.md).
- The Supabase account's own sign-in (two-step sign-in, retiring the old keys). That is the
  owner's part of [database-row-security.md](database-row-security.md).

## Where are the parts?

| Part | File | Run it |
| --- | --- | --- |
| Database change files read without a database | `scripts/supabase-migrations.test.mjs` | part of the ordinary tests |
| The database's own tests | `supabase/tests/*.test.sql` | `make notify-db-test` |
| The outside test | `scripts/db-front-door.mjs` | part of `make notify-db-test` |
| Both, on commit and push | `scripts/db-tests-before-push.mjs` | `make db-tests-before-push` |
| The live check | `.claude/skills/leverage-qul/scripts/qul-store.mjs` | `make qul-store-check` |
| The outside test, live | `scripts/db-front-door.mjs` | `make db-front-door-live` |
| Reader rows picked by the reader | `apps/landing/lib/reader-rows.test.mjs` | part of the ordinary tests |
| How to run all of it | `.claude/skills/manage-database/SKILL.md` | steps 5 and 6 |
