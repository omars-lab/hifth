# Who can read which rows in Hifth's databases: raw findings (researcher A)

Written 2026-12-01 by researcher A, for the owner's ask: "web search and enable proper row-level
security", "prepare a design in this regard". The design built from these findings is
`2026-12-01-database-row-security-a-design.md`. A second researcher answered the same question
separately; a checker will compare the two.

**How to read this file.**

- Each source has a number in brackets (for example [1.3]). The design points back to these numbers.
- **How each source was read:**
  - **fetched** means the page was opened and read.
  - **snippet** means only a search result's summary was seen, so treat it as weaker.
- **How sure each quote is:**
  - **verbatim** marks a sentence the page reader returned as an exact quote.
  - **paraphrase** marks a summary in my words. The page-reading tool summarises long pages, so a
    paraphrase should be checked against the page before anyone relies on its exact wording.

**Words used below, defined once.**

- **Row rules**, or *row-level security*, are Postgres's per-row filter. A table with them
  switched on shows a connection only the rows a *policy* allows.
- **A policy** is one rule that names which roles it applies to and which rows they may see or change.
- **A role** is a database login or group, such as `postgres`, `anon` or a tool's own login.
- **Rights**, or *grants*, decide whether a role may touch a table at all. Row rules then decide
  which rows it sees. A role needs both.
- **The web API** is the Data API: Supabase's automatic web door to the database. Callers present
  a key, and Supabase maps the key to a role.
- **A security-definer function** runs with its owner's rights, not its caller's.

No project id, address, password or key appears anywhere in this file. The live database was not
contacted.

---

## 1 · What is in the repo today (read from the files, 2026-12-01, `origin/main` at b1e91f90)

[0.1] **Five tables, all with row rules on and no policies.**
- Three hold the outside library (the Quranic Universal Library, or QUL):
  `public.qul_page_lines`, `public.qul_layout_info` and `public.qul_words`. Only `qul_words`
  holds text.
- Two hold the "tell me when the Mac app is out" list: `notify.people` and `notify.server_keys`.

Sources: `supabase/migrations/20261112000001_close_qul_tables.sql` and
`20261113000001_notify_list.sql`.

[0.2] **Rights taken away, and from whom.**
- **The library tables:** rights are revoked from `anon` and `authenticated` only. Nothing in the
  migrations revokes `service_role`, the role behind Supabase's secret and legacy service keys.
- **The list tables:** rights are revoked from `public`, `anon` and `authenticated`.
- **The `notify` schema:** revoked from `public`, `anon` and `authenticated`.

[0.3] **Default rights for later objects.** These three lines make later tables, sequences and
functions start closed to `anon` and `authenticated`:

```sql
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
-- the same for sequences and functions
```

There is no global (schema-less) line revoking `execute on functions from public`. Compare [2.4]
and [3.2]: a per-schema revoke cannot remove the global grant to everyone, so **a new function
added later is callable by `anon` until its own migration revokes it**. Each of today's five
functions does revoke it explicitly, so none is open now.

[0.4] **Five security-definer functions, each with `set search_path = ''`, and every table name
inside them qualified with its schema.**
- `notify.key_ok` is revoked from `public`, `anon` and `authenticated`.
- `public.notify_add`, `notify_confirm`, `notify_leave` and `notify_tidy` are revoked from all
  three, then granted to `anon` only.
- Each of the four checks the site's own list key (`p_key`) against a SHA-256 hash in
  `notify.server_keys` before doing anything.

[0.5] **The website side.**
- `apps/landing/lib/notify.mjs` calls `/rest/v1/rpc/<name>`.
- It sends the publishable key in the `apikey` header and `p_key: env.LIST_KEY` in the body.
- So the web form needs Supabase's web API on, and `public` exposed.

[0.6] **Settings conflict.**
- `supabase/config.toml` has `[api] enabled = false` and `schemas = ["public", "graphql_public"]`.
- That conflicts with [0.5].
- The App Store launch work owns this conflict (`docs/design/sign-in.md` question ⑦). It is noted
  here, not settled.

[0.7] **The tests that exist.**

`supabase/tests/notify_list.test.sql` (pgTAP, 19 checks, run as `anon`) proves:
- the list and the key table cannot be read;
- `key_ok` cannot be called;
- a wrong or missing list key is refused;
- adding, confirming, leaving and tidying work.

It does **not** check:
- the three library tables;
- `authenticated` or `service_role`;
- that row rules are on;
- that every function has a fixed search path.

`scripts/supabase-migrations.test.mjs` reads the migration text offline. It checks that every
`create table public.<name>` has row rules on and is revoked from `anon` and `authenticated`, and
that the default-rights line for tables exists. It does **not** cover:
- tables in other schemas (`notify.*`);
- a `create table` without the `public.` prefix;
- functions, views or `service_role`.

[0.8] **Who connects as the owner, with the database password (`SUPABASE_DB_URL`).**

| Tool | What it does |
| --- | --- |
| `packages/etl/scripts/ingest-qul-supabase.mjs` | writes the library tables |
| `packages/etl/scripts/qul-page-fixture.mjs` | reads `qul_page_lines` and `qul_words` |
| `.claude/skills/deploy-site/scripts/list-count.mjs` | counts `notify.people` |
| `.claude/skills/deploy-site/scripts/backup-reader-data.mjs` | dumps `notify.people` |
| `.claude/skills/secrets/scripts/db-connects.mjs` | runs `select 1` |

**Correction to the brief:**
- `.claude/skills/leverage-qul/scripts/qul-store.mjs` does **not** use the password.
- It goes through `supabase db query --remote`, which uses the Supabase command-line login. The
  file's own header says so.
- See [3.5]: without a password, that login makes a short-lived admin role. **This is a second
  admin way in, separate from the password.**

[0.9] **The store check (`qul-store.mjs posture`) looks at:**
- tables in `public` without row rules;
- rights `anon` and `authenticated` hold on tables and on functions in `public`;
- policies naming those roles;
- default rights;
- sign-ups;
- whether encrypted connections are required.

It does **not** look at:
- `service_role`;
- the `notify` schema;
- function search paths.

**Likely contradiction (not run, so unproven).** The "rights the public roles hold on functions"
row counts every `anon` grant on a function in `public`. The four list functions are granted to
`anon` on purpose [0.4]. So the check should report at least 4 unless something filters them, and
I found no filter. This is noted beside [0.6], not settled.

[0.10] **Reader accounts live in Cloudflare's D1, not Supabase.**
- `apps/landing/migrations/0001`–`0004` create `accounts`, `sessions`, `sign_in_words`,
  `apple_tickets`, `sign_in_counts` and `marks_copies`.
- Every per-reader query in `lib/marks-copy.mjs` and `lib/accounts.mjs` has
  `WHERE account_id = ?`. The account id is bound from `whoIs(session)`, never from the request
  body.

What the tests prove (`lib/marks-copy.test.mjs`, "each reader sees only their own copy"):
- a second reader's read gets 404;
- a second reader's delete leaves the first reader's copy alone;
- "delete my account deletes the copy too" leaves the other reader's row.

What no test proves:
- that a second reader's *write* leaves the first reader's copy unchanged. This is only partly
  covered: in "delete my account deletes the copy too" the other reader does write their own
  copy, and the test proves a separate row exists, but it never checks the first reader's copy
  still holds what they wrote;
- that every per-reader query is scoped to the signed-in reader. Today that holds only because
  the code was written that way, not because a check enforces it.

How the reader tables are actually keyed in `lib/accounts.mjs` (read 2026-12-01). Not every
query uses `account_id`, so a check must allow these shapes:

| Shape | Example |
| --- | --- |
| a session, by its token's hash, before the account is known | `SELECT account_id FROM sessions WHERE token_hash = ? AND expires_at >= ?` |
| an account, by Apple's signed user id | `SELECT id FROM accounts WHERE apple_user = ?` |
| sweeps of expired rows across all readers | `DELETE FROM sessions WHERE expires_at < ?` |
| inserts, which have no `WHERE` | `INSERT INTO sessions (token_hash, account_id, …)` |
| everything else | `WHERE account_id = ?` or `WHERE id = ?` |

[0.11] **The marks copy is not locked.** The migration says the copy "is not locked, so whoever
runs the server could read it; the button says so". That is consistent with the privacy tenet
("until they press a button that says what goes and to whom").

[0.12] **Accounts never go in the existing Supabase store.** `docs/design/sign-in.md` says: "The
existing Supabase store must never hold accounts. Its settings keep sign-ups off in three places,
and the store check refuses any sign-up."

[0.13] **Network allow-list.**
- `docs/design/supabase-move.md` ④ still reads "open" on `main`.
- The brief says the owner decided on 2026-12-01 to keep the store open to any address.
- The page needs updating by whoever owns it. This research takes the decision as given.

---

## 2 · Postgres itself (the rules underneath Supabase)

[2.1] **Postgres manual, Row Security Policies.** <https://www.postgresql.org/docs/current/ddl-rowsecurity.html>. **Fetched.**
- *Verbatim:* "If no policy exists for the table, a default-deny policy is used, meaning that no rows are visible or can be modified."
- *Verbatim:* "Superusers and roles with the `BYPASSRLS` attribute always bypass the row security system when accessing a table. Table owners normally bypass row security as well, though a table owner can choose to be subject to row security with ALTER TABLE ... FORCE ROW LEVEL SECURITY."
- *Verbatim:* "Referential integrity checks, such as unique or primary key constraints and foreign key references, always bypass row security … Care must be taken … to avoid 'covert channel' leaks."
- *Verbatim:* "Operations that apply to the whole table, such as `TRUNCATE` and `REFERENCES`, are not subject to row security."
- *Verbatim:* permissive policies combine with OR; restrictive ones with AND.

**Why it matters:**
- `FORCE` only catches an owner that lacks `BYPASSRLS`. It does nothing against a superuser or a
  bypass role.
- `TRUNCATE` is governed by rights alone.
- A unique key, such as `notify.people.email` or `confirm_code`, can leak whether a value exists,
  even through row rules. Our functions already answer the same for new and existing addresses.

[2.2] **Postgres manual, CREATE FUNCTION: "Writing SECURITY DEFINER Functions Safely".** <https://www.postgresql.org/docs/current/sql-createfunction.html>. **Fetched.**
- *Verbatim:* "search_path should be set to exclude any schemas writable by untrusted users … Particularly important in this regard is the temporary-table schema, which is searched first by default".
- *Verbatim:* "by default, execute privilege is granted to `PUBLIC` for newly created functions … you must revoke the default `PUBLIC` privileges and then grant execute privilege selectively. To avoid having a window where the new function is accessible to all, create it and set the privileges within a single transaction."

**Why it matters:**
- Our functions set `search_path = ''` and qualify every table, so a temporary table with the
  same name cannot stand in for one of ours.
- A migration file runs in one transaction under the Supabase command line (assumed, not
  checked), so the revoke-in-the-same-transaction advice holds.

[2.3] **Postgres manual, CREATE ROLE.** <https://www.postgresql.org/docs/current/sql-createrole.html>. **Fetched.**
- *Verbatim:* "Only superuser roles or roles with `BYPASSRLS` can specify `BYPASSRLS`."
- *Verbatim:* "You must have `CREATEROLE` privilege or be a database superuser to use this command."
- *Verbatim:* "The `VALID UNTIL` clause sets a date and time after which the role's password is no longer valid."
- *Verbatim:* "the limit is never enforced for superusers" (about `CONNECTION LIMIT`).

[2.4] **Postgres manual, ALTER DEFAULT PRIVILEGES.** <https://www.postgresql.org/docs/current/sql-alterdefaultprivileges.html>. **Fetched.**
- *Verbatim:* "Default privileges that are specified per-schema are added to whatever the global default privileges are … you cannot revoke privileges per-schema if they are granted globally".
- *Verbatim:* "Remove the public EXECUTE permission that is normally granted on functions, for all functions subsequently created by role `admin`: `ALTER DEFAULT PRIVILEGES FOR ROLE admin REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;`"
- *Verbatim:* "This command has no effect, unless it is undoing a matching GRANT: `ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;`"

**Why it matters:** this is the gap in [0.3].

[2.5] **Postgres manual, pg_dump, `--enable-row-security`.** <https://www.postgresql.org/docs/current/app-pgdump.html>. **Fetched.**
- *Verbatim:* "By default, pg_dump will set row_security to off … If the user does not have sufficient privileges to bypass row security, then an error is thrown. This parameter instructs pg_dump to set row_security to on instead, allowing the user to dump the parts of the contents of the table that they have access to."
- *Verbatim:* "you probably also want the dump be in `INSERT` format, as the `COPY FROM` during restore does not support row security."

**Why it matters:** a backup login without bypass rights can still copy the list, if a policy
lets it read every row and the dump runs with this option.

---

## 3 · Supabase's own guidance

[3.1] **Supabase docs, Row Level Security.** <https://supabase.com/docs/guides/database/postgres/row-level-security> (and its `.md` copy). **Fetched, twice.**
- *Verbatim:* "Enable RLS on every table in an exposed schema."
- *Verbatim:* "On projects that still grant `anon` and `authenticated` by default, revoke those grants." … "Adding policies doesn't remove them."
- *Verbatim:* "Once RLS is enabled, no data is accessible through the API when using a publishable key, until you create policies."
- *Verbatim:* "A secret key authorizes access through the `service_role` Postgres role, which has the `bypassrls` attribute."
- *Verbatim:* "The JWT-based `service_role` key is a legacy alternative. Prefer a secret key where possible."
- *Verbatim:* "A secret key bypasses RLS only when the request carries no user access token."
- *Verbatim (in the section on recursive policies):* "This works because the function runs as its owner, and a `security definer` function only skips RLS when its owner can." "On Supabase the owner is `postgres`, which has `bypassrls`." Then: "A function owned by a role without `bypassrls`, or reading a table set to `force row level security`, … evaluates the membership policy again".
- *Verbatim:* "Always name the role a policy applies to, using the `to` clause." "A policy with no `to` clause applies to `public`, a role that every role is a member of, including `anon`."
- *Verbatim:* "Wrapping the function causes an `initPlan` to be run by the Postgres optimizer."
- *Verbatim:* "Add an index on every column your policies filter on."
- *Verbatim:* "A `security definer` function in an exposed schema is callable over the Data API with the creator's privileges."
- *Verbatim:* "Views bypass RLS by default because they are usually created with the `postgres` user." (On Postgres 15 and later, `security_invoker = true` makes a view obey its tables' row rules.)

**Tension to flag.** Supabase says `postgres` has `bypassrls`. Postgres says bypass roles skip row
rules even with `FORCE` [2.1]. Yet the same Supabase paragraph suggests `force row level security`
changes what a `postgres`-owned function sees. One of the two is loose. Either way, **`FORCE` is
not a fix for "the owner's password reads everything"** while the owner has bypass rights. A local
check can read the true answer:

```sql
select rolbypassrls from pg_roles where rolname = 'postgres';
```

[3.2] **Supabase docs, Securing your API (hardening the Data API).** <https://supabase.com/docs/guides/api/securing-your-api> and `.md`. **Fetched.**
- *Verbatim:* "With the Data API disabled, none of the auto-generated REST endpoints respond, regardless of grants or RLS."
- *Verbatim:* "RLS doesn't apply to functions, so grant `execute` only to the roles that need to call them."
- *Verbatim:* "Review every `security definer` function carefully."
- *Verbatim:* "Changes to default privileges, including the platform default change, apply only to new objects."
- *Paraphrase:* a dedicated schema such as `api` defines the exposed surface; internal tables stay in unexposed schemas, which makes the surface easier to audit.
- *Paraphrase, with the SQL as returned:* four statements to run:

```sql
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated, service_role;
alter default privileges for role postgres revoke execute on functions from public;
```

The page adds that the last statement also affects helper functions in other schemas that
policies may need, so grant those explicitly.

**Why it matters:** our migrations have the first three, without `service_role`. They lack the
fourth.

[3.3] **Supabase changelog #45329, "Breaking change: tables not exposed to Data and GraphQL API automatically".** <https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically>. **Fetched.**
- *Verbatim:* "Starting today (April 28, 2026), you can create new Supabase projects" with the opt-out.
- *Verbatim:* it "starts to become the default for all new projects" on May 30, 2026.
- *Verbatim:* "the setting will be applied it to all existing projects" on October 30, 2026.
- *Verbatim:* "Existing tables are not affected in your project, they keep their current grants and stay reachable."

**Why it matters:**
- Our project was created around 2026-11-13, so it probably started with the new default.
- The library tables were created by migrations replayed into it. Whether they picked up
  `service_role` rights depends on that project's default rights. **Not checked against the live
  store.**

[3.4] **Supabase docs, API keys.** <https://supabase.com/docs/guides/api/api-keys>. **Fetched.**
- *Verbatim:* the publishable key is "Safe to expose online"; secret keys: "Only use in backend components".
- *Paraphrase:* publishable key with no user → `anon`; with a signed-in user → `authenticated`; secret key → `service_role` ("`BYPASSRLS` attribute", verbatim).
- *Verbatim:* "Supabase is deprecating the `anon` and `service_role` keys in early 2027."
- *Verbatim:* "Creating publishable and secret keys doesn't revoke your legacy keys." "They stay valid until you disable them in the Settings > API Keys section of the Dashboard, which is a separate step."
- *Verbatim:* "Never put one in a browser, a shipped application, or source control."

**Conflict with earlier repo research.** `docs/research/2026-11-12-mailing-list-a-findings.md`
and `-b-findings.md` quote "by the end of 2026". The page now says "early 2027". Either the date
moved or one quote is wrong.

[3.5] **Supabase troubleshooting, the `cli_login_postgres` role.** <https://supabase.com/docs/guides/troubleshooting/permission-denied-when-deleting-the-cli_login_postgres-role-808bae>. **Fetched.**
- *Verbatim:* "A temporary role automatically created by the Supabase CLI" for administrative access.
- *Verbatim:* "typically set to expire within a few hundred seconds of creation."
- *Verbatim:* "only generated when the CLI runs a command against a linked project without a database password."

The page does not say whether the role has bypass rights. It is described as administrative.

[3.6] **Supabase docs, Temporary access.** <https://supabase.com/docs/guides/platform/temporary-access>. **Fetched.**
- *Verbatim:* "short-lived database connections tied to a Supabase user".
- *Verbatim:* "Projects need to be at least on Postgres 17.6.1.081 (or higher) to enable temporary access."
- *Verbatim:* "This feature does not work with the dedicated pooler." The shared pooler is supported.
- *Verbatim:* "Enforce SSL on incoming connections must be enabled before temporary access can be used."
- *Verbatim:* "Temporary access is disabled by default."

[3.6b] **Changelog #46346, "Feature Preview: Temporary token-based database access".** <https://supabase.com/changelog/46346-feature-preview-temporary-token-based-database-access>. **Fetched.**
- Dated 2026-05-25.
- *Verbatim:* "an experimental feature"; "Access control is fine grained per database role. A user can be granted access to one or more database roles."
- *Verbatim:* access "without ever disclosing the database password".

**Why it matters:** this is the only Supabase-native way found to let the laptop tools connect
without a long-lived password. It is a preview.

[3.7] **Supabase docs, Postgres roles.** <https://supabase.com/docs/guides/database/postgres/roles>. **Fetched.**
- *Verbatim:* `create role "role_name" with login password 'extremely_secure_password';`
- *Verbatim:* "we recommend that you create a new user for every service that you want to give access too."
- *Verbatim (about `postgres`):* "You should *never* give this to third-party service unless you absolutely trust them."
- *Verbatim:* "it's important that every role has a strong, secure password at all times."
- *Paraphrase:* each role's queries show separately in `pg_stat_statements`.

[3.8] **Supabase troubleshooting, "Tenant or user not found".** <https://supabase.com/docs/guides/troubleshooting/tenant-or-user-not-found>. **Fetched.**
- *Verbatim:* "If you connect as a custom role through the shared pooler, the username is `[ROLE].[PROJECT-REF]`."
- **Snippet only:** that a custom login role needs no separate registration with the pooler. The
  fetched page did not say so.

[3.9] **Supabase troubleshooting, pg_dump and row security.** <https://supabase.com/docs/guides/troubleshooting/pg_dump-fails-with-query-would-be-affected-by-row-level-security-policy-1d5783>. **Fetched.**
- *Verbatim:* "`pg_dump` turns off row security for its session, so it exports every row of a table or none."
- *Paraphrase of the fix:* `create role backup_reader login password '…' bypassrls;`, `grant pg_read_all_data to backup_reader;`, and `alter role backup_reader set default_transaction_read_only = on;`.
- *Verbatim:* "The Supabase CLI command switches to the `postgres` role during the export," so run `pg_dump` directly.

**Why it matters:**
- Supabase's own example of a least-rights backup login still gives it bypass rights.
- Ours can be narrower: a read grant on `notify.people` only, plus either bypass rights or a
  policy and `--enable-row-security` [2.5].

[3.10] **Supabase docs, Database Advisors / linter.** <https://supabase.com/docs/guides/database/database-advisors>. **Fetched.**

The lints that matter here:
- `0008_rls_enabled_no_policy`
- `0011_function_search_path_mutable`
- `0013_rls_disabled_in_public`
- `0026/0027_pg_graphql_*_table_exposed`
- `0028_anon_security_definer_function_executable`
- `0029_authenticated_security_definer_function_executable`
- `0031_anon_dynamic_sql_function_executable`

*Verbatim:* "CLI: `supabase db advisors`".

From the linter's per-lint text (same page, `?lint=` view, **fetched**):
- 0008 (*verbatim*): "some users may enable RLS with no policies intentionally to restrict access over APIs."
- 0028 (*verbatim*): "decide whether `anon` should genuinely be able to invoke the operation".
- 0011 (*verbatim*): "We recommend pinning functions' `search_path` to an empty string".

**Why it matters:** our five tables will raise 0008, and our four list functions will raise 0028.
Both are on purpose and must be written down as such.

[3.11] **Supabase CLI reference, `supabase db advisors`.** <https://supabase.com/docs/reference/cli/supabase-db-advisors>. **Fetched.**
- *Verbatim:* "Inspects the local database by default."
- *Verbatim:* `--type <all | security | performance>`, `--level <info | warn | error>` and `--fail-on <none | info | warn | error>`.
- *Verbatim:* "`--linked`, `--project-ref`, `--db-url` and `--local` still work in v3 but are deprecated and removed in v4". Use `--remote` instead.

**Why it matters:** the linter can run on this laptop against the local copy, and fail a check.

[3.12] **Supabase docs, Testing and linting.** <https://supabase.com/docs/guides/local-development/cli/testing-and-linting>. **Fetched.**
- *Paraphrase:* `supabase test db` runs pgTAP against the local database.
- *Paraphrase:* `supabase db lint` "checks the local database by default" and is "powered by plpgsql_check". It checks function bodies, not row rules, so it is a different tool from the advisors.

[3.13] **splinter (the linter's source).** <https://github.com/supabase/splinter>. **Fetched.**
- *Verbatim:* "a single query containing the latest version of all lints is availble in splinter.sql in the repo root."
- *Paraphrase:* `pgrst.db_schemas` is "**not** present in a plain `psql` connection", so set it by hand when running the file outside the web API.
- *Paraphrase:* requires "Supabase PostgreSQL 15+".

[3.14] **Supabase docs, Testing row-level security.** <https://supabase.com/docs/guides/database/postgres/testing-row-level-security>. **Fetched.**
- *Verbatim:* `set local role authenticated;` and `set local request.jwt.claim.sub = '…';`
- *Verbatim:* "assert that a second user can't read, update, or delete the first user's rows".

[3.15] **Supabase docs, pgTAP extension.** <https://supabase.com/docs/guides/database/extensions/pgtap>. **Fetched.**
- *Paraphrase:* shows `policies_are`; lists `policy_roles_are` and `policy_cmd_is`.

**Gap:** no check that row rules are on for every table.

[3.16] **Basejump supabase-test-helpers.** <https://github.com/usebasejump/supabase-test-helpers>. **Fetched.**
- *Verbatim:* `tests.rls_enabled(testing_schema text)`: "pgTAP function to check if RLS is enabled on all tables in a provided schema."

[3.17] **Supabase RLS performance and best practices.** <https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv>. **Fetched.**
- *Verbatim:* "put an index on columns used in the RLS that are not primary keys or unique already."
- *Verbatim:* "Wrapping the function in some SQL causes an `initPlan` to be run by the optimizer". Their tests show `(select auth.uid())` going from 179 to 9 (units not stated).
- *Verbatim:* "Do not rely on RLS for filtering but only for security."
- *Verbatim:* "Always add 'authenticated' to the approved roles instead of nothing or public."

[3.18] **Supabase docs, Network restrictions.** <https://supabase.com/docs/guides/platform/network-restrictions>. **Fetched.**
- *Verbatim:* "Network restrictions apply to Postgres and the database pooler."
- *Verbatim:* "They don't apply to HTTPS APIs such as PostgREST, Storage, and Auth".

[3.19] **Supabase docs, Production checklist.** <https://supabase.com/docs/guides/security/production-checklist>. **Fetched.**
- *Verbatim:* "Enable Row Level Security (RLS) on every table".
- *Verbatim:* "The Data API exposes your tables to anyone who has your publishable key, and that key ships in your app."
- *Verbatim:* "Turn on SSL Enforcement".
- *Verbatim:* "Enable Network Restrictions".
- *Verbatim:* "Protect your Supabase account with multi-factor authentication (MFA)".

[3.20] **Supabase blog, Security retro 2025.** <https://supabase.com/blog/supabase-security-2025-retro>. **Fetched.**
- *Verbatim:* "For tables created via the dashboard, RLS is enabled by default."
- *Verbatim:* "you can use Postgres Event Triggers to enforce RLS automatically."
- *Verbatim:* "Supabase sends email alerts to project owners."
- *Verbatim:* "Projects now use `publishable` keys for low-privilege access and multiple revocable `secret` keys for elevated access."
- *Paraphrase:* pg_graphql "will be disabled by default on new projects" (planned for 2026).

[3.21] **Supabase docs, Event triggers (an `ensure_rls` trigger that turns row rules on for each new table).** <https://supabase.com/docs/guides/database/postgres/event-triggers>. **Snippet only.**
- *Paraphrase from the search summary:* the trigger fires on `ddl_command_end` for `CREATE TABLE`, `CREATE TABLE AS` and `SELECT INTO`. It calls a security-definer function that runs `ALTER TABLE … ENABLE ROW LEVEL SECURITY`.
- The exact body was not read.

[3.22] **Supabase docs, JWT signing keys.** <https://supabase.com/docs/guides/auth/signing-keys>. **Fetched.**
- *Paraphrase:* the legacy secret is "a single shared secret key to sign all JWTs. This includes the `anon` and `service_role` keys" (verbatim fragment).
- *Paraphrase:* before revoking that secret you "must disable the `anon` and `service_role`" (verbatim fragment) legacy keys.
- My inference, not the page's words: whoever holds the legacy secret can forge a `service_role`
  token.

---

## 4 · People running Supabase in production, and incidents

[4.1] **dev.to, "I scanned my own Supabase project and found 17 tables anyone could read with the anon key".** <https://dev.to/perufitlife/i-scanned-my-own-supabase-project-and-found-17-tables-anyone-could-read-with-the-anon-key-5cl5>. **Fetched.**
- *Paraphrase:* "seventeen tables with RLS disabled and anon CRUD grants" (verbatim fragment) out of 139.
- *Paraphrase:* the dashboard advisor warned about the missing row rules but not about the open rights, and the two together were the leak.

The author's fixes (*paraphrase*):
- keep internal-only tables with row rules on and no policies;
- revoke default rights;
- mark the RPCs that are public on purpose as known findings.

[4.2] **CVE-2025-48757 (Lovable-generated Supabase apps).** <https://nvd.nist.gov/vuln/detail/CVE-2025-48757>.
- **Snippet only.** The NVD page fetch returned no text.
- *Paraphrase of the search summary of NVD:* "insufficient database Row-Level Security policy … allows remote unauthenticated attackers to read or write to arbitrary database tables of generated sites".
- The scale figures ("170+ apps") come from vendor posts and are not verified. The CVE is marked
  disputed.

**Why it matters:** this is the failure the publishable key invites, and we already closed it
in [0.1]–[0.2].

[4.3] **GuardLayer blog on `supabase db advisors`.** <https://www.guardlayer.io/blog/supabase-db-advisors>. **Snippet only.**
- *Paraphrase:* the command arrived in CLI v2.81.0.
- *Paraphrase:* the v3 flags are `--type` and `--level`.

The official reference [3.11] agrees on the flags.

---

## 5 · The Cloudflare D1 side (no row rules in the database)

[5.1] **Cloudflare, SaaS data isolation.** <https://developers.cloudflare.com/use-cases/saas/data-isolation/>. **Fetched.**
- *Verbatim:* "Create isolated D1 databases per customer for complete data separation, or use row-level isolation in a shared database."
- The page says nothing about how to enforce access.

**Search summary, snippet only:** D1 has no database-enforced policy layer. The check has to live
in Worker code, with the tenant id taken from the signed-in identity.

[5.2] **OWASP API Security Top 10 (2023), API1 Broken Object Level Authorization.** <https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization>. **Fetched.**
- *Verbatim:* "Use the authorization mechanism to check if the logged-in user has access to perform the requested action on the record".
- *Verbatim:* "Prefer the use of random and unpredictable values as GUIDs for records' IDs."
- *Verbatim:* "Write tests to evaluate the vulnerability of the authorization mechanism. Do not deploy changes that make the tests fail."

**Why it matters:** this is the D1 equivalent of a row rule. Our code already takes the account
from the session and uses random account ids [0.10].

[5.3] **Cloudflare API token permissions.** <https://developers.cloudflare.com/fundamentals/api/reference/permissions>. **Snippet only.**
- *Paraphrase:* "D1 Read" and "D1 Edit" are account-level permissions.
- No evidence was found that a token can be limited to one D1 database.

**Why it matters:**
- Whoever holds a Cloudflare token with D1 rights reads every reader's row, just as the
  `postgres` password reads every Supabase row.
- This is the D1 version of "the owner skips row rules".

---

## 6 · What I did not look at

- **The live Supabase project.** Ruled out by the brief. Every "today" claim above is from the
  repo, not the running database.
- **Supabase's "Automatically expose new tables" setting on our project.** Not checked.
- **Whether our project's legacy keys are switched off.** Not checked.
- **Whether temporary access is turned on for our project.** Not checked.
- **Other mus'haf or Qur'an apps' database security.** Not looked at. None of them publishes it
  that I know of, so prior art here is general web-app practice, not domain practice.
- **pgaudit and logging of who read what.** Not researched. It would be the next step if the
  owner wants a record of reads.
