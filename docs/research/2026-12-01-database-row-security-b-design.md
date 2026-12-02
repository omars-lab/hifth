# Who can read which rows in Hifth's databases, and what should we change? (design, researcher B)

Written 2026-12-01. Built on [the findings](2026-12-01-database-row-security-b-findings.md); the
numbers in brackets, like (12), point at a source there. A second researcher answered the same
question separately, and a third person checks both.

## The short version

- **What is being decided:** what "proper row-level security" means for our two databases, and what to change, in what order. The two databases are the Supabase store (the outside library and the email list) and the Cloudflare D1 store (reader accounts and the marks copy).
- **The doors are already shut to the public.** All five Supabase tables have row rules on, and the public key can reach only the four email-list functions. Each of those checks the site's own list key.
- **The gap is the keys we hold ourselves.** Every laptop tool signs in as the database owner, `postgres`, and Supabase gives that role a permanent bypass of row rules (1, 18). So a leaked database password, or the command-line login, reads every email address on the list. The database stays open to every internet address (decided 2026-12-01), so that password is the one thing in the way.
- **`FORCE ROW LEVEL SECURITY` does not close it.** It makes an owner obey row rules, but a bypass always wins (2). The fix is one narrow login per tool.
- **Our own checks have blind spots.** The offline migration check only looks at tables in `public`. The database test only acts as the public key. Nothing checks functions. And nothing in our files ever takes the secret key's rights off the library tables. Whether it holds them on the live project depends on the project's age (5); step 1's test settles it.
- **Recommendation: option A.** Do it in order:
  1. Close the check gaps.
  2. Take the secret key's rights off the library tables.
  3. Give each laptop tool its own narrow login.
  4. Keep the owner's password for migrations only.
  5. Keep every per-reader row in D1, behind one "who is signed in" helper and a test per table.

> **For a hafiz: barely, today.** Nothing a reader sees changes. What it protects is the email address someone left on the "tell me when it's ready" form. Later it protects their marks and revision record, if those ever leave the laptop. The reader is promised that no one else sees their data until they press a button that says so; a leaked admin password would break that promise silently.

<details>
<summary>Words used here</summary>

- **Row rules**: Postgres's *row-level security*. When it is on for a table, a login sees only the rows a *policy* lets it see. With no policy, it sees none.
- **Policy**: one "who may see or change which rows" rule on one table.
- **Login / role**: a database user. `postgres` is the owner. `anon` is the public key's role, `authenticated` is a caller signed in to Supabase's own sign-in (we do not use it), and `service_role` is the secret key's role.
- **Bypass**: a role marked `BYPASSRLS` ignores row rules entirely. `postgres` and `service_role` have it on Supabase (1, 3).
- **Web API**: Supabase's automatic web address for every table and function it is told to expose (Supabase calls it the Data API).
- **Owner-rights function**: a *security-definer* function. It runs with its maker's rights, not the caller's.
- **pgTAP**: the test framework `supabase test db` runs, inside a throwaway local database.
- **D1**: Cloudflare's database for the website (SQLite). It has no logins or row rules of its own.

</details>

---

## Why is this being asked now?

- The owner asked for it on 2026-12-01, the same day the decision was made to leave the database open to any internet address. With no address list, each login is the only thing standing between the internet and the rows.
- Testers and reader accounts are close: Sign in with Apple and the marks copy are built on D1. The email form goes live with the first hifth.app upload. Personal data is arriving, so this is the moment to set the pattern.
- Supabase retires its old `anon` and `service_role` keys in early 2027 (3). They must be switched off by hand anyway.

## What happens if nobody decides?

- The doors stay as they are. The public key stays shut out; the library and the list stay readable to anyone holding the owner password or the command-line login.
- The next table or function added by hand can be left open without a check noticing. The offline check misses any table not written `public.<name>`, and every function. On top of that, a new function can be run by anyone with the public key unless it revokes that right itself (12).
- The live posture check is likely to fail on the four list functions (findings, part A). If it does, someone will either loosen it by hand or stop running it.

## What does the app do today, and what does that cost?

| Who holds what | Can do | Row rules stop it? |
| --- | --- | --- |
| Anyone with the public key (it ships in nothing today, but lives in the website's server settings) | call `notify_add / confirm / leave / tidy` with the right list key | not needed: no table rights, functions check the list key |
| The website's server | the same four functions | — |
| Anyone with the secret key | whatever the default grants gave it. Our files never revoke it on the three library tables; whether the live project granted it depends on the project's age (5), and that was not looked at | **no**, it bypasses (3) |
| Anyone with the database password | everything, including every email on the list | **no**, owner bypasses, and forcing does not help (2, 18) |
| Anyone with the owner's Supabase command-line login | everything (a temporary admin login is made for them) (15) | **no** |
| Anyone with the Cloudflare token | read and write every D1 row, accounts and marks included (30, snippet) | D1 has no row rules (29, snippet) |

Measured on the repo, not the live database: 5 tables, 5 owner-rights functions, 0 policies, and
6 laptop tools that use the owner password. One more tool uses the command-line login. The offline
check covers 3 of the 5 tables and 0 of the 5 functions. The database test acts as 1 of the 3 web
API roles.

## What do others do?

- **Supabase's own guidance:**
  - turn row rules on for every table and add policies that name their role (1, 24);
  - one login per service (4);
  - a dedicated bypass login for backups, not the owner password (19);
  - keep the secret key off the browser (3);
  - expose only a dedicated schema to the web API (5);
  - run the Security Advisor (6, 24).
- **Postgres:**
  - forcing row rules does not affect a bypass role (2);
  - an owner-rights function must set its search path and revoke public execute when it is created (11);
  - only a global default-rights change can stop new functions being runnable by everyone (12).
- **Starter kits:**
  - test "a second user can't read, update, or delete the first user's rows" for each table (21, 23);
  - check that every table in a schema has row rules on (22).
- **Cloudflare:** a database per customer, or row-level isolation in a shared database. For the second, the queries themselves must carry the rule (28).
- **What happens when it goes wrong:** Lovable's generated apps shipped with missing or weak row rules. Anyone could read or write their tables (31, snippet).
- **Not looked at:** how other Qur'an or revision apps run their databases. None was searched for.

## What have we already decided that constrains this?

- The database stays reachable from every internet address (2026-12-01). Not reopened here.
- "The existing Supabase store must never hold accounts" (`docs/design/sign-in.md`). Accounts, sign-in and the marks copy live in D1.
- The marks copy in D1 is not locked with a reader's own key (owner, 2026-11-18). Not reopened here.
- The held outside library is "for the building tools alone" and must never ship.
- The web API being switched off in `config.toml` while the email form uses it belongs to the App Store launch work. **Noted, not settled here.** Option C depends on how it is settled.

---

## The options

### A. Narrow logins, closed checks, and per-reader rows kept in D1 (recommended)

Close the checks first, then cut the owner password down to migrations only. The steps are below.

| | |
| --- | --- |
| **Pros** | Each tool can only reach what it needs, so a leaked fixture-tool password reads the library but never the list. Supabase records each login's queries separately (4). Every future table and function is checked before it can merge. It matches Supabase's own advice (4, 19). |
| **For a hafiz** | The email they left, and later any reader data, can only leak through the one backup login or the owner password, not through any of the everyday tools. |
| **Cons** | Four more passwords to save and rotate through `make` (the secrets skill), and four more `SUPABASE_*_URL` settings. The global "new functions are not public" line (step 2) applies to every schema `postgres` makes functions in, not just ours, so a function Supabase or an extension expects to be public must then be granted by hand. Rotating a custom login's password through the shared pooler (the connection gateway) can be slow to take; making a new login is the work-around (32, snippet). About a day of work, most of it the tests. |
| **Implications** | Every new laptop tool must name a login, not reach for the owner one. The backup login still bypasses row rules (pg_dump needs it (19, 20)), so it stays the most sensitive after the owner. The owner password is then used only by `supabase db push` and the one-off key-hash insert. |

### B. Close the checks only; keep the owner login for tools

Do steps 1 and 2 below (the tests and the secret-key revoke), and stop there.

| | |
| --- | --- |
| **For a hafiz** | No new table or function can leave their data open by mistake, but a leaked tool password still exposes the email list. |
| **Pros** | Half a day. Catches the next open table or function before merge. No new secrets to look after. |
| **Cons** | One password still reads every email on the list, and six tools carry it. Forcing row rules does not change that (2). |
| **Implications** | The first time a laptop tool leaks its environment, the list leaks with it. When reader data grows, this has to be redone under pressure. |

### C. Option A, and also move the four list functions into their own exposed schema

Put `notify_add / confirm / leave / tidy` in a small schema, say `list_api`, that is the only one
the web API exposes. `public` (with the library) then leaves the exposed list.

| | |
| --- | --- |
| **For a hafiz** | The same as A. The only extra protection is against a forgotten grant on a library table, which holds no reader data. |
| **Pros** | Follows Supabase's advice that internal tables and helpers stay in unexposed schemas (5). A forgotten grant on a library table can no longer reach the web. Answers Supabase's warning against owner-rights functions in an exposed schema (1): the only ones exposed are the four we mean to expose. |
| **Cons** | Changes the web API's schema list in `config.toml` and the matching setting on the live project. The website's calls need a profile header for the new schema. It touches the same setting the App Store launch work owns. |
| **Implications** | Has to wait for, or be done together with, the decision on whether the web API is on. If that decision turns the API off and moves the form to another route, C is moot. |

### D. Do nothing

| | |
| --- | --- |
| **For a hafiz** | Nothing changes until a password leaks. If one does, every email on the list is exposed. |
| **Pros** | No work. The public key is already shut out. |
| **Cons** | Everything in "What happens if nobody decides". |
| **Implications** | Reader data arrives on top of an owner password that six tools carry. |

**Why A:** it is the only option that makes a leaked tool secret smaller than "everything". B is
its first half and lands first anyway. C is worth doing once the API on/off question is settled.

### What else could be considered, and why is it not here?

- **`FORCE ROW LEVEL SECURITY` on every table.**
  - Harmless, and stops a future owner that is not `postgres` from skipping rules.
  - Does nothing against `postgres`, which bypasses (2).
  - Can be added to A's migration as a belt-and-braces line, but it is not a fix.
- **Explicit "deny everything" policies.**
  - They add nothing: a table with row rules on and no permissive policy already denies (16).
  - Supabase's own check 0008 only reports "no policy" as information (6).
- **An address allow-list.** Decided against on 2026-12-01. It would not cover the web API anyway (25).
- **A database per reader on D1 (28).** Far more than our few readers need. The marks copy is one row per account.

---

## What exactly would option A change, in what order?

```mermaid
flowchart TD
  S1["1 · Close the checks\n(offline check + database tests + advisors)"] --> S2["2 · Take the secret key off the library tables\n+ stop new functions being public"]
  S2 --> S3["3 · One login per laptop tool"]
  S3 --> S4["4 · Owner password for migrations only;\nswitch off the old keys"]
  S1 --> S5["5 · D1: one 'who is signed in' helper,\na check per table"]
```

### Step 1. Can the next open table or function be caught before it merges?

**Offline check** (`scripts/supabase-migrations.test.mjs`):
- Match `create table <schema>.<name>` for every schema, and unqualified names too, not only `public.`.
- Require row rules on, and a revoke from `anon, authenticated` (and `public` for non-public schemas).
- New: every `create function` either says `security invoker` or carries `set search_path = ''`.
- New: every function has a `revoke execute … from public` in the same file. Any `grant execute … to anon` must be on a short named allow-list: today the four list functions.
- New: a `grant … to service_role` must be on the same kind of allow-list (empty today).

**Database tests** (a new `supabase/tests/row_security.test.sql`, run by `make notify-db-test`). Checks over the whole catalogue:

```sql
-- every table in our schemas has row rules on
select is_empty($$
  select n.nspname||'.'||c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where c.relkind in ('r','p') and n.nspname in ('public','notify') and not c.relrowsecurity
$$, 'every table has row rules on');

-- the web API roles hold no table rights at all
select is_empty($$
  select table_schema||'.'||table_name||' '||grantee||' '||privilege_type
  from information_schema.role_table_grants
  where table_schema in ('public','notify') and grantee in ('anon','authenticated','service_role')
$$, 'no table rights for the public, signed-in or secret-key roles');

-- no function anyone can run by default (PUBLIC), and only the four list functions for anon
select is_empty($$
  select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname in ('public','notify')
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')  -- skip extensions' own
    and ( p.proacl is null                                    -- never revoked: PUBLIC can run it
          or exists (select 1 from aclexplode(p.proacl) a     -- grantee 0 means PUBLIC
                     where a.grantee = 0 and a.privilege_type = 'EXECUTE')
          or (has_function_privilege('anon', p.oid, 'execute')
              and p.proname not in ('notify_add','notify_confirm','notify_leave','notify_tidy')))
$$, 'functions are closed unless named');

-- every owner-rights function pins its search path
select is_empty($$
  select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname in ('public','notify') and p.prosecdef
    and not exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%')
$$, 'owner-rights functions set search_path');
```

`has_function_privilege` cannot ask about PUBLIC, because PUBLIC is not a role. So the sketch reads
the function's rights list directly: an empty list means "never changed", which means PUBLIC can
run it. Write this test first, watch it go red on a local function made without a revoke, then
fix the cause.

- **Views.** There are none today. If one is ever added, it must say `with (security_invoker = true)`. Otherwise it reads its tables with its owner's rights, and the owner bypasses row rules (1, 13). The offline check refuses a `create view` without it. The catalogue test asserts that every view in our schemas has `security_invoker=true` in `pg_class.reloptions`. Supabase's check 0010 also flags it (6).

- **Test the default rights** (12). In the test, create a throwaway function in `public` with no revoke, then assert `anon` cannot run it.
  - Today this is expected to fail. The per-schema default-rights line cannot remove the built-in PUBLIC grant, and that is exactly the gap to prove.
  - Step 2 makes it pass.
- **Act as the secret key too.** `set local role service_role`, and assert `select` on each library table and on `notify.people` is refused (42501). This passes after step 2.
- **Act as each new login** from step 3, and assert each can do its one job and nothing else (the table in step 3).

**Advisors:**
- Add a `make db-advisors` target: `supabase db advisors --type security --fail-on warn` on the local stack (7).
- Our four list functions will show as 0028 by design, once a check that includes 0028 runs. The advisors check has no list of allowed findings, so the make target filters 0028 for exactly those four names and fails on any other.
- `supabase db lint` is a different tool. It checks our functions for type errors (9), not security, so it is not part of this. It could still be added to the same target.
- One source says the local run stops at check 0024 (9). So also run splinter's single query file (10) against the local database in the same target, with `pgrst.db_schemas` set to our exposed list, so 0028 and later are covered. Check which is true when wiring it.

### Step 2. Can the secret key, or a new function, reach the library?

One migration:

```sql
-- the secret key loses its default rights on the library (it never needed them)
revoke all on table public.qul_page_lines, public.qul_layout_info, public.qul_words from service_role;
alter default privileges for role postgres in schema public revoke all on tables    from service_role;
alter default privileges for role postgres in schema public revoke all on sequences from service_role;
alter default privileges for role postgres in schema public revoke all on functions from service_role;

-- new functions no longer start runnable by everyone (global, not per-schema: see (12))
alter default privileges for role postgres revoke execute on functions from public;
```

- The last line is what Postgres says is required (12). No Supabase page was found that confirms it is allowed on hosted Supabase. Try it on the local stack first; if the live push refuses it, the step 1 check still catches every function by hand.
- `notify` needs no secret-key revoke: its tables were revoked from all three roles when made.
- Leave the list functions' grants to `anon` as they are.

### Step 3. Which login does each laptop tool use?

| New login | For | Rights | Row rules |
| --- | --- | --- | --- |
| `qul_loader` | `ingest-qul-supabase.mjs`, `qul-store.mjs load` | `select, insert, update, delete, truncate` on the three library tables; `temporary` on the database (it uses a temp table) | a policy `for all to qul_loader using (true) with check (true)` on each library table |
| `qul_reader` | the two fixture tools, `qul-store.mjs fingerprint` | `select` on the three library tables | a policy `for select to qul_reader using (true)` |
| `list_counter` | `list-count.mjs` | `execute` on a new owner-rights function `notify.list_counts()` that returns only the two counts | none needed: it never touches the table |
| `list_backup` | `backup-reader-data.mjs` | `select` on `notify.people` only; `bypassrls` (pg_dump refuses to dump a table row rules would filter (20)) | bypasses, by necessity (19) |

```sql
create role qul_reader nologin connection limit 3;   -- the owner turns on login and sets the password, by hand
grant usage on schema public to qul_reader;
grant select on public.qul_page_lines, public.qul_layout_info, public.qul_words to qul_reader;
create policy qul_reader_reads on public.qul_words for select to qul_reader using (true);
-- … the same for the other two tables, and the same shape for qul_loader

create role list_counter nologin connection limit 1;
grant usage on schema notify to list_counter;
grant execute on function notify.list_counts() to list_counter;   -- returns two numbers, never a row

create role list_backup nologin bypassrls connection limit 1;
grant usage on schema notify to list_backup;
grant select on notify.people to list_backup;                     -- not server_keys
```

- Passwords never go in a migration. The migration makes each role `nologin`. The owner turns each one into a login with a password, once, in their own terminal, through a new `make` target the secrets skill lists, and saves the address as `SUPABASE_QUL_READER_URL` (and so on).
- The pooler user name is `<role>.<project>` (14). The tool builds it from the saved address and never prints it.
- Each tool refuses to start, with a message naming the `make` target, if its own address is missing. It does not fall back to `SUPABASE_DB_URL`.
- `qul-store.mjs` stops using the command-line login for reads. `supabase db query --remote` without a password makes a temporary admin login (15), which is a second everything-key. Its `posture` and `load` commands either take the matching narrow address or stay with the owner's password, said out loud.
- Fix `qul-store.mjs posture` in the same change. Look at both schemas, allow exactly the four list functions for `anon`, and also count rights held through PUBLIC.

### Step 4. What is the owner password still for?

- `supabase db push` (migrations) and the one-off insert of the list key's hash. Nothing else.
- Switch off the old `anon` and `service_role` keys in the dashboard (3). Nothing in the repo uses them: the website uses the new publishable key, and no tool uses a secret key. Supabase retires them in early 2027 anyway.
- If the GraphQL web API is not used, drop `pg_graphql` and take `graphql_public` out of the exposed schemas (33, snippet). This touches the same setting the App Store launch work owns, so it goes in that decision.
- Turn on two-step sign-in for the Supabase account (24), if it is not on. That account can mint every key above.

### Step 5. What does "row-level" mean on D1, and should reader rows ever move to Supabase?

D1 has no logins or row rules (29, snippet). The whole website's server holds one connection that
can read every row. So on D1, "row-level" is a rule the code keeps:

- **Only proven identities pick a row.** Every per-reader table (`accounts`, `sessions`, `apple_tickets`, `marks_copies`, and any later one) is reached by a key the code has proven. That is one of:
  - the account id from `reader()` in `sign-in-api.mjs`, which takes it from the session or answers 401;
  - a session's own scrambled token;
  - Apple's user id from a note Apple signed (sign-in, and Apple's notices).

  This is already how the code works.
- **A check that refuses a statement that skips it.** A static test reads `apps/landing/lib/*.mjs` and finds every `prepare(…)` that names a per-reader table. It fails unless one of these is true:
  - the statement is keyed by `account_id = ?`, `id = ?` (accounts), `token_hash = ?` (sessions) or `apple_user = ?` (accounts);
  - it is an `INSERT`;
  - it is on a short named allow-list.

  Measured 2026-12-01: 19 statements touch those four tables (14 in `accounts.mjs`, 5 in `marks-copy.mjs`). 18 pass that rule as the code stands. One needs the allow-list: `DELETE FROM sessions WHERE expires_at < ?`, which clears run-out sessions for everyone. The sign-in word and count tables hold no reader's identity and are left out.
- **A test per table.** "Reader A cannot read, change or delete reader B's row" (21, 23). Much of it exists already:
  - "each reader sees only their own copy" (marks copy);
  - "deleting an account removes the account, every session and the ticket", which checks that a second reader's account, sessions and ticket survive;
  - "signing out on one device ends that session only";
  - "nothing, or a session nobody was given, finds no one".

  What is missing is a named cross-reader test for each table, so a new per-reader table cannot arrive without one. The static check can require that: each per-reader table named in a migration must appear in a test whose name says "another reader" or similar.
- **The Cloudflare token is D1's owner password.** It can read every row over the web (30, snippet). Keep the token the laptop uses scoped to the Pages and D1 rights the deploy needs, and never put it in the website's own settings.

**Should per-reader rows ever live in Supabase?** Not now. Accounts must not live there (decided).
Moving reader rows there would put them next to the outside library and behind the same owner
password. If it is ever reconsidered, the pattern is:
- a table with `account_id uuid not null`;
- policies `to authenticated` using `account_id = (select auth.uid())` (the `select` wrapper makes the check run once per query, not once per row (1));
- a btree index starting with `account_id` (1);
- a cross-reader pgTAP test as in (21).

That would also mean turning on Supabase's own sign-in, which is off today.

## What would change the answer?

- If the web API is switched off for good and the form moves to a direct connection, option C goes away. The public-key half of the tests shrinks, and `list_writer` becomes a fifth login.
- If Supabase refuses the global default-rights line on the live project, step 2's second half falls to the step 1 check alone.
- If testing shows a local advisors run already covers 0028, the splinter half of the make target can go.
- If reader data (marks, revision record) is ever stored server-side beyond one copy per account, a database per reader on D1 (28) becomes worth weighing.
- If more people than the owner ever run the laptop tools, each person gets their own logins, not shared ones.

## What is this not settling?

- Whether the web API is on or off, and the `config.toml` contradiction with the form. That is the App Store launch work's.
- The address allow-list (decided 2026-12-01: none).
- Whether the marks copy is locked with the reader's own key (decided 2026-11-18: not locked).
- How passwords are rotated and how often. The secrets skill owns that; this only adds entries to it.
- Anything about what the outside library may hold or ship. That is the licence decisions'.
