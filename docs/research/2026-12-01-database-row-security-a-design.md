# Who may read which rows in Hifth's databases? (researcher A, design)

Written 2026-12-01 by researcher A. The evidence behind each line is in
`2026-12-01-database-row-security-a-findings.md`; numbers in brackets, such as [3.1], point
there. A second researcher answered the same question separately, and a checker will merge the
two.

## The short version

- **Today's front door is shut.** Every table in the Supabase store has its row rules on, and
  the public web key can reach nothing except the four "tell me when the app is out" list
  actions, each guarded by the site's own list key [0.1]–[0.4].
- **The doors left open are the back ones:**
  - the owner's database password, which reads and writes everything, and is saved in five
    laptop tools [0.8];
  - Supabase's background role, which no migration ever shuts out of any of our five tables
    [0.2]. Whether it actually holds rights on them depends on the live project's defaults,
    which were not checked; step 0 below finds out on the local copy;
  - any *future* function, which starts callable by everyone [0.3], [2.4].
- **The owner chose to leave the store reachable from any internet address.** That makes the
  password the whole lock, so the back doors matter more than the front one.
- **Recommended: option B.**
  1. Close the rights gaps in one migration.
  2. Add local checks that fail the push when a table, function or view is left open.
  3. Give each laptop tool its own login that can do only its one job.
  4. Then reset the owner password and stop saving it.
- **Readers' own rows stay out of Supabase.** They live on Cloudflare's D1, which has no row
  rules. There, "proper row security" means every query is pinned to the signed-in reader, with
  a test that a second reader cannot read, change or delete the first reader's row. One write
  test and one code check are missing today [0.10].
- **How long:** about a day of work for option B, all checkable on this laptop against the
  local copy of the database.

```mermaid
flowchart TD
  A[1 · One migration closes the rights gaps] --> B[2 · Local checks refuse an open table, function or view]
  B --> C[3 · One login per laptop tool, each with one job]
  C --> D[4 · Reset the owner password; stop saving it]
  D --> E[5 · Switch off the old Supabase keys]
  B --> F[D1 · Test every reader query is pinned to the signed-in reader]
  E -.optional.-> G[Move the four list actions to their own web-facing area]
```

**Words used here, defined once.**
- **Row rules**, or *row-level security*, are the database's own per-row filter. A table with
  them on shows each login only the rows a *policy* (one written rule) lets it see.
- **Rights** decide whether a login may touch a table at all. Row rules then decide which rows.
  A login needs both.
- **The web API** is Supabase's automatic web door into the database. The website's list form
  uses it.
- **The owner login** (`postgres`) is the database account the store was created with. On
  Supabase it skips row rules entirely [3.1].
- **The background role** (`service_role`) is what Supabase's secret key, and its older service
  key, act as. It also skips row rules [3.1], [3.4].
- **Mus'haf**: a printed copy of the Qur'an. **Hafiz** (plural *huffaz*): someone who has the
  Qur'an by heart.

---

## What gets decided here, and what does it change for a hafiz?

> **For a hafiz:** today, nothing they can see. No reader's marks, notes or revision record
> live in Supabase, and none will. What changes is how safe two things are:
> - the email address a reader leaves on the "tell me when the Mac app is out" list;
> - later, the copy of their marks they choose to keep on hifth.app.
>
> A leaked laptop password should not be able to read that list. A bug in one reader's request
> should never hand them another reader's marks.

Being decided:
1. Which rights to take away, and from whom.
2. What a laptop tool is allowed to log in as.
3. Which checks run before a push.
4. How the reader database on D1 proves each reader sees only their own rows.

## Why is this being asked now, and what happens if nobody decides?

Three reasons it is now:
- **The owner decided on 2026-12-01 to keep the store reachable from any address** [0.13].
  Supabase's own checklist says to turn address limits on [3.19]. Choosing not to means
  something else has to carry that weight, and today that something is one password, saved in
  five tools.
- **Testers and reader accounts are coming.** The marks copy on D1 already exists [0.10]. The
  "tell me when" list already holds real addresses.
- **Supabase changed its defaults during 2026.** New tables are no longer exposed to the web
  automatically [3.3], and the old keys are being retired [3.4]. Our migrations were written
  around both changes and should say so on purpose, not by luck.

If nobody decides:
- Nothing visible breaks.
- The list stays readable by anyone who finds the owner password in a laptop backup, a
  leaked file or a shell history, from anywhere.
- The next function someone adds is callable by the public until its author remembers to shut
  it [0.3].
- The store check, the settings file and the migrations keep disagreeing [0.6], [0.9].

## What does the app do today, and what does it cost?

**What is already right** (read from the repo, not the live store) [0.1]–[0.5]:
- All five tables have row rules on and no policies, so the public web key sees no rows. A
  table with rules on and no policies refuses everyone the rules apply to [2.1].
- The public key's rights on all five tables are revoked. This matters on its own: a
  practitioner who scanned 139 tables found that missing row rules *plus* left-over rights was
  the leak, and the dashboard flagged only half of it [4.1].
- Each of the five functions that run with the owner's rights:
  - fixes its search path to nothing;
  - names every table in full;
  - is shut to everyone, then opened only to the role that needs it.

  That is the textbook pattern [2.2], [3.10] lint 0011.
- The four list actions refuse a caller without the site's own list key, so the public key
  alone cannot add or read anyone.

**What is open**, measured from the files:

| Gap | Who can get in | How bad | Evidence |
| --- | --- | --- | --- |
| The owner password reads and writes everything, from any address | Anyone holding the password saved in five laptop tools | **High**: the whole list, the whole library copy, and the power to drop tables | [0.8], [3.1], [3.18] |
| The background role is never explicitly shut out of any of the five tables. Whether it holds rights depends on the project's defaults [3.3], unchecked | Anyone holding a secret key or the old service key, over the web API, which address limits never cover anyway | **Unknown until step 0**. At worst: the whole list and the library copy, including its word text | [0.2], [3.3], [3.4], [3.18] |
| A new function is callable by everyone until its own migration shuts it | Anyone with the public key, once such a function exists | **Medium**: none today; it is a trap for the next function | [0.3], [2.4], [3.2] |
| The command-line login makes a short-lived admin account | Anyone signed in to the Supabase account on this laptop | **Low to medium**: it is short-lived, but it is a second admin way in | [0.8], [3.5] |
| The old keys, and the one secret that signed them, may still be live | Anyone holding an old key, or the secret that can forge one | **Unknown**: not checked against the live store | [3.4], [3.22] |
| The offline migration check skips the list's tables, every function and every view | A future migration that forgets | **Medium**: it is the only check that runs on every push | [0.7] |
| The database test covers only the public key and only the list | A future change to the library tables or the background role | **Medium** | [0.7] |
| D1 has no test that a second reader's *write* leaves the first reader's copy alone, and no check that every reader query is pinned to the reader | A future handler that forgets the `account_id` filter | **Medium**: it is the one place reader data lives | [0.10] |

**Two disagreements to note, not to settle** (both are owned elsewhere):
- **The settings file switches the web API off, but the list form needs it on** [0.6]. The App
  Store launch work owns this.
- **The store check likely counts the four list actions' public grants as a problem**, while the
  migrations grant them on purpose [0.9]. This is inferred from the code, not run.

## What do people outside this project do about it?

- **Postgres's own manual** [2.1]–[2.5]:
  - row rules with no policy refuse everyone;
  - the table owner and any bypass role skip row rules, so `FORCE ROW LEVEL SECURITY` only
    binds an owner *without* bypass;
  - shut functions to everyone, then open them selectively, in the same transaction;
  - a per-area "start closed" setting cannot undo the global "everyone may run new functions".
- **Supabase's hardening guidance** [3.1], [3.2], [3.19]:
  - row rules on every table in an exposed area;
  - revoke left-over rights;
  - name the role in every policy;
  - review every owner-rights function;
  - prefer a dedicated web-facing area (for example `api`) over exposing `public`;
  - run four specific "start closed" lines. We have three of the four, without the background
    role.
- **Supabase's roles page** [3.7]: "create a new user for every service".
- **Supabase's backup advice** [3.9]: a separate read-only backup login. Their example still
  gives it bypass; a narrower one is possible [2.5].
- **Supabase's linter** (the "advisors") runs against the local copy by default and can fail a
  check [3.10], [3.11]. **Its test runner** (`supabase test db`, using pgTAP) is the documented
  way to prove "a second user can't read, update, or delete the first user's rows" [3.12],
  [3.14].
- **Incidents.** Generated Supabase apps that shipped without row rules let anyone read and
  write their tables [4.2] (snippet only). A practitioner scan found 17 of 139 tables open [4.1].
- **For the D1 side** [5.1], [5.2]:
  - Cloudflare offers one database per customer or "row-level isolation in a shared database";
  - OWASP's number-one API risk is exactly a request that reaches another user's record.
  - Its fix is ours: check the signed-in user on every record, use random ids, and "write
    tests … do not deploy changes that make the tests fail".
- **Other Qur'an apps:** I did not look. None publishes its database security that I know of.

## What have we already decided that constrains this?

- **The store stays reachable from any address** (owner, 2026-12-01). It is not reopened here.
- **The Supabase store never holds accounts** [0.12]. Reader rows live on D1. So Supabase's
  per-user patterns (`auth.uid()` in policies) do not apply, and are kept only as an appendix.
- **The reader decides who sees their data** (the privacy tenet). Row rules hide rows from
  *other readers*; they never hide them from whoever runs the server. The marks copy says so on
  its button [0.11]. Only locking the copy on the device before it leaves would hide it from us.
  That is a separate decision, not this one.
- **Secrets go through `make` only, and are never printed.** Any new login's password is saved
  the same way, by the owner.
- **Checks run on this laptop before the push.** Every new check below runs against the local
  copy of the database, not the live one.
- **The settings conflict over the web API belongs to the App Store launch work** [0.6].

## Should a shut table have no rules at all, or a rule that says "nobody"?

A table with row rules on can be shut two ways:
- **No rules written.** The database refuses everyone the rules apply to [2.1]. This is what all
  five tables do today.
- **A rule that says "nobody"**, for example
  `create policy nobody on t as restrictive for all to anon, authenticated using (false)`.

They refuse the same people today. They differ only in what happens after someone adds a rule:
- An ordinary rule only ever *adds* rows [2.1], so an ordinary "nobody" rule adds nothing. It is
  just a label.
- A *restrictive* "nobody" rule must also pass, so it still refuses the web roles even if a later
  rule forgets to name its role and so applies to everyone [3.1].

**This design keeps "no rules" for the web roles and adds no "nobody" rules.** Three reasons:
- The web roles also have no rights on these tables [0.2]. A forgotten role name in a later rule
  still meets "permission denied" before row rules are even consulted.
- The role-by-role test in step 2 proves that, and would catch the rights coming back.
- The linter's note about "rules on, no rules written" (lint 0008) is only informational [3.10].

**The exception list for that lint changes as B lands:**
- After step 1, all five tables are on it.
- After step 3, four of them gain a rule naming one tool login each. Only the list's key table
  (`notify.server_keys`) keeps no rules at all, and so stays on the list.
- The exception list is one checked-in file, and step 3 shrinks it in the same change. The
  linter check fails on a stale entry as well as a new finding, so the list cannot drift.

## What are the options?

### Status quo: leave it as it is

> **For a hafiz:** nothing changes. The list stays one leaked password away from being read.

| Pros | Cons | Implications |
| --- | --- | --- |
| No work. The front door is already shut. | Every gap in the table above stays. The password is the whole lock, from any address. | The next function or table added is safe only if its author remembers. Nothing catches a slip before it ships. |

### A: shut the rights gaps and add the checks, but keep the owner login for the tools

> **For a hafiz:** a future slip in a migration can no longer open the list or the library to
> the public. A leaked password still reads everything.

What changes:
- **One new migration** that:
  - revokes the background role on all five tables and on the functions it does not need;
  - adds the missing global "new functions start shut to everyone" line [2.4], [3.2];
  - turns `FORCE ROW LEVEL SECURITY` on for all five tables, as cheap insurance only (see
    "What would change the answer?").
- **The offline migration check, widened** to every schema, every `create table` with or
  without its schema, every `create function` (must fix its search path, and must revoke from
  everyone in the same file) and every `create view` (must say `security_invoker = true`).
- **A database test for every role**, covering anyone, the public key, the signed-in role and
  the background role, against every table and function.
- **The linter run locally**, failing the push on a warning, with the five "rules on, no
  policies" tables and the four list actions written down as deliberate exceptions.
- **On D1:** the missing cross-reader write test, and a check that every reader query is pinned.

| Pros | Cons | Implications |
| --- | --- | --- |
| Half a day. No new passwords to save. Every check runs on this laptop. Closes the background-role and future-function gaps for good. | Leaves the biggest gap: five tools still hold a password that can drop every table, from anywhere. | Easy to build on later. B is A plus the login work, so choosing A now does not close the door on B. |

### B (recommended): A, plus one login per laptop tool, then retire the saved owner password

> **For a hafiz:** a leaked laptop password can do one job only. The loader's can rewrite the
> library copy but never see the list. The counter's can count the list but never read an
> address. Only the backup login can read the list, and only the list.

Everything in A, plus:

| New login | What it may do | Replaces the owner password in |
| --- | --- | --- |
| library loader | insert, update and read the three library tables | the library upload script |
| library reader | read the three library tables | the page-fixture script |
| list counter | run one counting function; no rights on the list table itself | the list-count script |
| list backup | read the list table only, nothing else, read-only by default | the backup script |
| connect check | connect, and nothing else | the "does it connect" check |

Then:
- the owner resets the owner password;
- the owner password is no longer saved in the laptop's settings file;
- admin work goes through the Supabase command line's short-lived login [3.5], or the
  dashboard.

| Pros | Cons | Implications |
| --- | --- | --- |
| Follows Supabase's "one user per service" advice [3.7]. A leak's damage is limited to one job. The owner password stops being saved anywhere on the laptop. Each tool's queries show up separately in Supabase's statistics [3.7]. | About a day. Five passwords to save and rotate, by the owner, through `make`. Each tool's connection string changes. The shared connection pool needs the login written as `<login>.<project>` [3.8]. The backup login needs either bypass rights or a policy plus a special dump setting [2.5], [3.9]. | Each future tool needs its own login, written as one migration line plus one saved setting. This is the base that the short-lived access in C would build on. It also commits us to a "rotate five passwords" step in the secrets skill. |

### C: B, plus no saved passwords at all, and the web API narrowed

> **For a hafiz:** the same as B, but no long-lived database password exists on the laptop at
> all, and the web door can reach only the four list actions.

Everything in B, plus:
- **Short-lived, sign-in-based database access** [3.6], [3.6b]: each tool asks for an access
  window when it runs, tied to the owner's Supabase sign-in and to that tool's own login.
- **The four list actions move to their own web-facing area** (for example `api`), and the web
  API stops serving `public` [3.2].
- **The old keys, and the secret that signed them, are switched off** [3.4], [3.22]. Strictly
  this belongs in B too; see step 5.

| Pros | Cons | Implications |
| --- | --- | --- |
| No password left to leak. The web door can reach exactly four actions and nothing else, even if a future table forgets its rights. | Short-lived access is an "experimental" preview [3.6b]. It needs a recent database version and encrypted connections forced [3.6], and it is not documented for unattended scripts. Moving the actions changes the website's call addresses, and touches the web API settings another session owns [0.6]. | Ties the tools to a preview feature. Moving the actions needs the App Store launch work's web API question settled first. Best taken as a follow-up once B is in and the preview is out of preview. |

**Recommendation: B.** It closes the gap the owner's "any address" choice made biggest, using
only stable, documented features, in about a day. Take the web-area move from C once the web
API conflict is settled.

## In what order would B be done?

<details>
<summary>The steps, with sketches (descriptions, not real migrations)</summary>

**Step 0 · Confirm on the local copy, not the live store.** Start the local database
(`supabase start`) and read the answers:

```sql
select rolname, rolbypassrls, rolsuper from pg_roles
 where rolname in ('postgres','service_role','anon','authenticated');
select defaclrole::regrole, defaclnamespace::regnamespace, defaclobjtype, defaclacl
  from pg_default_acl;
select grantee, table_schema, table_name, privilege_type
  from information_schema.role_table_grants
 where grantee = 'service_role' and table_schema in ('public','notify');
```

The first query settles whether `FORCE` can bind the owner at all [3.1]. The last settles
whether the background role really holds rights on the library tables in a fresh copy [3.3].

**Step 1 · One migration: shut the gaps.**

```sql
-- the background role: nothing on our tables unless named
revoke all on table public.qul_page_lines, public.qul_layout_info, public.qul_words
  from service_role;
revoke all on all tables in schema notify from service_role;

-- new functions start shut to everyone, everywhere (the line we lack) [2.4], [3.2]
alter default privileges for role postgres revoke execute on functions from public;
-- and the background role in the existing per-area lines
alter default privileges for role postgres in schema public
  revoke all on tables from service_role;  -- likewise sequences, functions

-- insurance only; it binds the owner only if the owner lacks bypass (step 0)
alter table public.qul_words force row level security;  -- likewise the other four
```

**Step 2 · Local checks** (all run before the push, none in hosted CI):
- **Widen the offline migration check:**
  - every `create table` in any schema has row rules on and a revoke for every web role;
  - every `create function` has `set search_path = ''` and a revoke from everyone in the
    same file;
  - every `create view` has `security_invoker = true`.
  - Watch it fail first on a made-up migration that breaks each rule.
- **A new database test file, role by role.** For each of anyone, the public key, the
  signed-in role and the background role:
  - reading each of the five tables throws "permission denied";
  - the five functions can be run only by the roles that should run them;
  - the row rules are on (`pg_class.relrowsecurity`) for every table in `public` and `notify`.

  The shape:

  ```sql
  set local role service_role;
  select throws_ok('select count(*) from public.qul_words', '42501');
  ```

- **The linter:** `supabase db advisors --type security --fail-on warn` against the local copy
  [3.11]. Its findings are compared with a short checked-in list of deliberate exceptions:
  - 0008: tables with rules on and none written. That is five tables until step 3, then only
    the list's key table;
  - 0028: the four list actions the public key may run.

  The check fails on anything new. It is wired as a `make` target and run in the pre-push hook,
  per the repo's "checks run on this laptop" rule.

**Step 3 · One login per tool.**

```sql
create role hifth_library_loader login;   -- the password is set by the owner, never in git
grant usage on schema public to hifth_library_loader;
grant select, insert, update on public.qul_page_lines, public.qul_layout_info, public.qul_words
  to hifth_library_loader;
create policy library_loader_all on public.qul_words
  for all to hifth_library_loader using (true) with check (true);   -- likewise the other two

create role hifth_list_counter login;
grant usage on schema notify to hifth_list_counter;
grant execute on function notify.count_people() to hifth_list_counter;  -- a new owner-rights function returning only a number

create role hifth_list_backup login;
grant usage on schema notify to hifth_list_backup;
grant select on notify.people to hifth_list_backup;
create policy list_backup_read on notify.people for select to hifth_list_backup using (true);
alter role hifth_list_backup set default_transaction_read_only = on;
```

Notes on step 3:
- The backup then runs with `--enable-row-security --inserts` [2.5]. This avoids giving it
  bypass, as Supabase's own example does [3.9].
- An upsert needs read rights as well as write rights, which is why the loader gets `select`.
- **The migration never contains a password.** The owner sets each one in their own terminal and
  saves it through `make`, as with every other secret.
- The secrets skill gains one setting per login, in place of the one owner connection string.

**Step 4 · Retire the saved owner password.**
- Each tool switches to its own setting.
- The owner resets the owner password in the dashboard and removes the old setting.
- The "does it connect" check uses the connect-only login.

**Step 5 · The old keys.**
- In the dashboard, the owner confirms the old public and service keys are disabled.
- They then retire the secret that signed them [3.4], [3.22].
- The website already uses the new publishable key [0.5], so nothing should break. Confirm that
  by watching the list form work after the switch.

**Step D1 · The reader database** (can run in parallel with steps 1–5):
- **Add the missing test:** a second reader's write (PUT) to the marks address leaves the first
  reader's copy unchanged, and creates or changes only their own.
- **Add a check over the source.** Every read, update or delete of a reader table
  (`marks_copies`, `sessions`, `apple_tickets`, `accounts`) must be keyed by something only that
  reader holds:
  - their account id, taken from the session;
  - their session token's hash;
  - or Apple's signed user id.

  Whole-table sweeps of expired rows are listed by name as exceptions, and inserts are exempt
  [0.10]. Any other query fails the check, with a message naming the file and line.
- **Keep the account id coming only from the session**, never from the request body. A test can
  send a body carrying a different `account_id` and prove it is ignored.

</details>

## What else could be considered, and why is it not here?

- **Turning address limits on.** The owner decided against it on 2026-12-01. Address limits also
  never covered the web API [3.18].
- **One D1 database per reader** [5.1]. That is far more machinery than one table of marks needs.
  Pinning each query to the reader, with tests, is the standard alternative.
- **Moving reader rows into Supabase to use its row rules.** It would break "Supabase never
  holds accounts" [0.12], and would put readers' data behind the same password this page is
  trying to shrink.
- **An automatic "turn row rules on for every new table" trigger** [3.21] (snippet only). The
  widened offline check catches the same slip before the push and runs without a database, so
  the trigger would be a second net, not a first.
- **A record of who read what** (pgaudit). Not researched. It would be the next step if the
  owner wants proof, not only prevention.
- **Locking the marks copy on the device before it leaves.** That is the only thing that hides
  a reader's rows from us. It is a privacy decision of its own, not a row-rules one.

## What would change the answer?

- **If step 0 shows the owner does *not* skip row rules,** then `FORCE` plus a policy for each
  tool login is a real second lock. Without it, `FORCE` is insurance only.
- **If short-lived database access leaves preview and works for unattended scripts,** then C's
  "no saved passwords" step moves up to the main plan.
- **If any reader data ever has to live in Supabase,** then policies with `to authenticated`,
  `(select auth.uid())` and an index on the owner column become required (see the appendix).
  So does a test of each policy, for each role, from a second user.
- **If the web API question settles as "off",** then the list form needs another route. The
  background-role revoke matters less, and the web-area move from C is moot.
- **If Cloudflare tokens can be limited to one D1 database,** then the D1 side gets its own
  "one job per token" step, mirroring B. Today a D1 token reads every database in the account
  [5.3] (snippet only).

## What is this not settling?

- **Whether the web API is on or off** [0.6]. That belongs to the App Store launch work.
- **Whether the store check's function count is wrong** [0.9]. It is likely; confirm it by
  running the check, then fix it in the store-check change, not here.
- **The address allow-list.** It was settled by the owner. The supabase-move page still says
  "open" and needs updating by its owner [0.13].
- **Whether the marks copy should be locked on the device.**
- **The date the old keys stop working.** "Early 2027" per the page as fetched today [3.4];
  "end of 2026" per the earlier research. Step 5 does not depend on it.

<details>
<summary>Appendix · if reader rows ever did live in Supabase (they should not)</summary>

The shape Supabase recommends [3.1], [3.17]:

```sql
create table private_notes (id uuid primary key default gen_random_uuid(),
                            owner uuid not null, body text not null);
alter table private_notes enable row level security;
create index on private_notes (owner);
create policy own_rows on private_notes for all to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
```

What each part is for:
- **`to authenticated`** keeps the policy away from the public key.
- **`(select auth.uid())`** is worked out once per query, not once per row. That took 179 to 9
  in Supabase's own measurements [3.17].
- **The index** stops each policy check from scanning the whole table.

And the test Supabase prescribes [3.14]: sign in as a second user, then prove they can't read,
update or delete the first user's rows.

</details>
