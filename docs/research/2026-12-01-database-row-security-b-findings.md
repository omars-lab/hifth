# Who can read which rows in Hifth's databases? (findings, researcher B)

Written 2026-12-01. The raw research behind
[the design](2026-12-01-database-row-security-b-design.md). A second researcher worked on the same
question separately; a third person checks both.

**How to read this file.**
- Each source says **fetched** (the page was opened) or **snippet** (only a search result's summary was seen).
- The page-reading tool hands back a summary of the page, not the raw page. The quotes below are what it returned when asked for exact words. Some are short excerpts, not whole sentences.
- Two pages were longer than the tool reads in one go, and only their first 100,000 characters were read: the database linter page (6) and the command-line advisors reference (7). Each is marked.
- Nothing here connected to the live database, read a saved secret, or used a Supabase project id.

## Words used once, here

- **Row rules**: Postgres's *row-level security*. When it is switched on for a table, a role sees only the rows a *policy* on that table lets it see. With no policy, it sees none.
- **Role**: a database login, or a group of rights. `postgres` owns our tables. `anon` is what Supabase's web API uses for a caller holding the *publishable key*. `authenticated` is that same caller once they are signed in to Supabase's own sign-in. `service_role` is what the *secret key* uses.
- **Bypass**: a role with the `BYPASSRLS` attribute ignores row rules entirely.
- **Web API**: Supabase's automatic web address for each table and function (Supabase calls it the Data API, built on a server called PostgREST).
- **Security-definer function**: a database function that runs with its maker's rights rather than the caller's.

---

## A. What the repo does today (read from the files, 2026-12-01)

| Thing | What the files say |
| --- | --- |
| Tables | `public.qul_page_lines`, `public.qul_layout_info`, `public.qul_words` (the held outside library; only `qul_words` holds text), `notify.people`, `notify.server_keys` |
| Row rules | On for all five; no policies anywhere |
| Grants | All revoked from `anon` and `authenticated` on the three library tables, and from `public, anon, authenticated` on the notify tables; the `notify` schema is revoked from `public, anon, authenticated` |
| Grants **not** revoked | `service_role` (the secret key) is never named in any revoke on the three library tables, so the secret key keeps whatever Supabase gave it when the tables were created |
| Default rights for later objects | `alter default privileges for role postgres in schema public revoke all on tables / sequences / functions from anon, authenticated` (per-schema only; see source 12 on why that cannot remove the built-in `EXECUTE` every role gets on a new function) |
| Functions | `notify.key_ok` (revoked from all three), and `public.notify_add / notify_confirm / notify_leave / notify_tidy`, each `security definer set search_path = ''`, revoked from `public, anon, authenticated`, then granted to `anon` only. Each first checks the site's own list key against a hash in `notify.server_keys` |
| Who calls them | `apps/landing/lib/notify.mjs` `rpc()` posts to `/rest/v1/rpc/<name>` with the publishable key (server-side, in a Cloudflare Pages Function); `apps/landing/tidy/worker.mjs` calls `notify_tidy` once a day |
| `supabase/config.toml` | `[api] enabled = false`, `schemas = ["public", "graphql_public"]`, sign-ups off, network restrictions block not managed (`enabled = false`, all addresses). The API being off while the form uses it is owned by the App Store launch session; noted, not settled here |
| Static check | `scripts/supabase-migrations.test.mjs`: every `create table public.<x>` must have row rules on and revoke `anon` and `authenticated`; default privileges must revoke tables. **Its regex only matches tables written as `public.<name>`.** `notify.people` and `notify.server_keys` are not checked. Functions are not checked. `service_role` is not checked |
| Database test | `supabase/tests/notify_list.test.sql` (pgTAP, 19 checks): all as `anon`. Proves the list and keys cannot be read, `key_ok` cannot be called, wrong/no list key refused, add/confirm/leave/tidy behave. **Never runs as `authenticated` or `service_role`, never touches the library tables, and makes no check over the whole catalogue** (such as "every table has row rules") |
| Live posture check | `.claude/skills/leverage-qul/scripts/qul-store.mjs posture`: looks only at schema `public`. It counts "rights the public roles hold on functions" where the grantee is `anon` or `authenticated`, with no exemption. The four list functions are granted to `anon`, so on a store that has the list migration, this line should report 4 and the check should fail. Either it fails today or it has not been run since the list arrived. It also does not count rights held through `PUBLIC` |

### Which laptop tools touch the database, and with what

| Tool | Signs in with | Touches | Reads or writes |
| --- | --- | --- | --- |
| `packages/etl/scripts/ingest-qul-supabase.mjs` (`make` target near line 1058) | the database password (`SUPABASE_DB_URL`, role `postgres`) | the three library tables, plus a temporary table | writes (`insert … on conflict`, `\copy` into a temp table) |
| `packages/etl/scripts/qul-page-fixture.mjs`, `qul-page-fixtures-all.mjs` | the database password | `qul_words`, `qul_page_lines` | reads |
| `packages/etl/scripts/plugins/held-copy.mjs` | names the password as the plugin's need | (drives the two above) | — |
| `.claude/skills/deploy-site/scripts/list-count.mjs` | the database password | `notify.people` | two counts only |
| `.claude/skills/deploy-site/scripts/backup-reader-data.mjs` | the database password, session port 5432, `pg_dump` | `notify.people` (every row), lists `notify`'s tables | reads all rows |
| `.claude/skills/secrets/scripts/db-connects.mjs` | whichever address it is pointed at | nothing (`select 1`) | — |
| `.claude/skills/leverage-qul/scripts/qul-store.mjs` | **Supabase's command-line login, not the password** (`supabase db query --remote`) | fingerprints every row of the library tables; `load` writes them; `posture` reads the catalogue, `auth.users` and `storage.objects` counts | reads and writes |
| Website form, daily tidy | publishable key → `anon` | the four list functions only | add / confirm / leave / tidy |

So two keys open everything: the database password, and the command-line login. Source 15 says
the command-line login, used without a password, makes a temporary admin role.

---

## B. Sources

### 1. Supabase — Row Level Security guide · fetched
https://supabase.com/docs/guides/database/postgres/row-level-security
- No policy means no rows: "Once RLS is enabled, no data is accessible through the API when using a publishable key, until you create policies."
- The owner bypasses: "On Supabase the owner is `postgres`, which has `bypassrls`."
- The secret key bypasses: "A secret key authorizes access through the `service_role` Postgres role, which has the `bypassrls` attribute." and "A secret key bypasses RLS only when the request carries no user access token."
- Views: "Views bypass RLS by default because they are usually created with the `postgres` user." and "In Postgres 15 and above, make a view obey the RLS policies of its underlying tables" (with `security_invoker`); "A view over a protected table hands out every row its policies were meant to withhold".
- Speed: "Wrapping the function causes an `initPlan` to be run by the Postgres optimizer," and "You can only use this technique if the results of the query or function do not change based on the row data."
- Indexes: "Add an index on every column your policies filter on." and "A column counts as indexed only when it comes first in a `btree` index."
- Name the role: "Always name the role a policy applies to, using the `to` clause." and "A policy with no `to` clause applies to `public`, a role that every role is a member of, including `anon`."
- Security-definer: "Set `search_path = ''` on every `security definer` function and schema-qualify the names inside it." "A `security definer` function in an exposed schema is callable over the Data API with the creator's privileges." "Never create one in a schema listed under "Exposed schemas" in your API settings."
- Bypass guidance: "Never share login credentials for any Postgres Role with this privilege." and "Never use a secret key in the browser or expose it to customers."

### 2. PostgreSQL — Row Security Policies (current docs) · fetched
https://www.postgresql.org/docs/current/ddl-rowsecurity.html
- "If no policy exists for the table, a default-deny policy is used, meaning that no rows are visible or can be modified."
- "Table owners normally bypass row security as well, though a table owner can choose to be subject to row security with ALTER TABLE ... FORCE ROW LEVEL SECURITY."
- "Superusers and roles with the `BYPASSRLS` attribute always bypass the row security system when accessing a table."
- "Referential integrity checks, such as unique or primary key constraints and foreign key references, always bypass row security … Care must be taken … to avoid “covert channel” leaks of information through such referential integrity checks."
- Backups: setting `row_security` to off "does not in itself bypass row security; what it does is throw an error if any query's results would get filtered by a policy."

**Together, 1 and 2 settle one thing.** `FORCE ROW LEVEL SECURITY` makes an owner obey row rules,
but `postgres` on Supabase has `bypassrls`, and bypass always wins. So forcing does nothing
against someone holding the `postgres` password.

### 3. Supabase — API keys · fetched
https://supabase.com/docs/guides/api/api-keys
- Publishable: "Safe to expose online: web page, mobile or desktop app, GitHub actions, CLIs, source code."
- Secret: "Only use in backend components of your app, such as servers, APIs with their own authorization checks, Edge Functions, and microservices."
- "Danger: A secret key bypasses every Row Level Security policy you have." "Policies never apply to a secret key, because `service_role` has the `BYPASSRLS` attribute."
- "A secret key doesn't work in a browser. Supabase matches on the `User-Agent` header and returns HTTP 401 Unauthorized."
- Old keys: `anon` is the "Legacy version of publishable keys", `service_role` the "Legacy version of secret keys". "Creating publishable and secret keys doesn't revoke your legacy keys." They "stay valid until you disable them in the" dashboard's API Keys section.
- "Supabase is deprecating the `anon` and `service_role` keys in early 2027."

### 4. Supabase — Postgres Roles · fetched
https://supabase.com/docs/guides/database/postgres/roles
- `create role "role_name" with login password 'extremely_secure_password';`
- `postgres`: "The default Postgres role. This has admin privileges." "You should *never* give this to third-party service unless you absolutely trust them."
- "we recommend that you create a new user for every service that you want to give access too." The benefit: "you can see every query that each role is executing in your database within `pg_stat_statements`."
- The page does not say how a custom role connects through the pooler (see 14).

### 5. Supabase — Hardening the Data API · fetched
https://supabase.com/docs/guides/api/hardening-data-api
- "On existing projects, new objects in `public` receive the following default privileges:" tables get select, insert, update, delete, truncate, references, trigger (and maintain on 17), functions get execute, sequences get usage, select, update.
- "Default privileges differ between projects, depending on when the project was created and its Data API settings." "Supabase is changing the platform default to revoke these automatic grants so that exposure becomes opt-in."
- "A dedicated schema adds another boundary around your Data API." "Internal tables and helper functions remain in schemas that aren't exposed."
- "With the Data API disabled, none of the auto-generated REST endpoints respond, regardless of grants or RLS."
- "RLS doesn't apply to functions, so grant `execute` only to the roles that need to call them." "New functions are callable by every role".
- On the secret key: "Leave out `service_role` to keep server-side access with a secret key." So the default grants include `service_role`, and our revokes leave it in place.
- A *pre-request function* can refuse "direct access to certain tables, views, or functions in exposed schemas".

### 6. Supabase — Database linter (the Security Advisor's checks) · fetched, **first 100,000 of 104,548 characters only**
https://supabase.com/docs/guides/database/database-linter (also opened with `?lint=0028_…`)
- Check names (selection): `0008_rls_enabled_no_policy`, `0010_security_definer_view`, `0011_function_search_path_mutable`, `0013_rls_disabled_in_public`, `0023_sensitive_columns_exposed`, `0024_permissive_rls_policy`, `0026/0027_pg_graphql_*_table_exposed`, `0028_anon_security_definer_function_executable`, `0029_authenticated_security_definer_function_executable`, `0031/0032_*_dynamic_sql_function_executable`.
- 0008 is "INFO". The remedy offered is "creating a policy on the table".
- 0028 is "WARN": "When a function is declared `SECURITY DEFINER`, it executes with the role of its owner, not the caller." Remedy: "The fix is per-function. For each finding, decide whether `anon` should genuinely be able to invoke the operation".
- 0013 is "ERROR": "Tables in the `public` schema are accessible over Supabase APIs."
- 0011 is "WARN": "We recommend pinning functions' `search_path` to an empty string".
- How to run: Studio's "Security Advisor", the MCP's `get_advisors`, and "CLI: `supabase db advisors`". "Some findings may be intentional, so check them against your intended schema and access model before you change anything."

**What this means here.** Our four list functions will raise 0028 by design. All five tables will
raise 0008 (information only) by design.

### 7. Supabase CLI — `supabase db advisors` · fetched, **first 100,000 of 156,557 characters only**
https://supabase.com/docs/reference/cli/supabase-db-advisors
- "Inspects the database for common security and performance issues." "Inspects the local database by default." `--remote` targets the linked project.
- `--type <all | security | performance>`, `--level <info | warn | error>` (default `warn`), `--fail-on <none | info | warn | error>` (default `none`).
- `--local` and `--linked` "still work in v3 but are deprecated and removed in v4; use `--remote`."

### 8. Supabase — Testing and linting (CLI) · fetched
https://supabase.com/docs/guides/local-development/cli/testing-and-linting
- `supabase test db` "is powered by the pgTAP extension".
- `supabase db lint` "checks the local database by default."
- "Use our GitHub Action to automate your database tests".

### 9. GuardLayer — "supabase db advisors" (third party) · fetched
https://www.guardlayer.io/blog/supabase-db-advisors
- On a local stack it "needs only `supabase start`".
- "The SQL bundled in CLI v3.0.0 contains lints 0001 to 0024, and nothing after." So a local run cannot report 0028/0029.
- "`--fail-on` defaults to `none`, so a plain `supabase db advisors` exits 0 whatever it finds."
- `db lint` is a different tool. It runs "`plpgsql_check` extension over your PL/pgSQL functions" (type errors), not the security checks.
- One vendor blog. The 0001–0024 cut-off is **not** confirmed by a Supabase page.

### 10. Supabase — splinter (the linter's source) · fetched
https://github.com/supabase/splinter
- "a single query containing the latest version of all lints is availble in splinter.sql in the repo root."
- The checks about what the web API exposes "default to the **`public` schema only**" when `pgrst.db_schemas` is not set, which it is not "in a plain `psql` connection".

### 11. PostgreSQL — CREATE FUNCTION, "Writing SECURITY DEFINER Functions Safely" · fetched
https://www.postgresql.org/docs/current/sql-createfunction.html
- "search_path should be set to exclude any schemas writable by untrusted users." "write `pg_temp` as the last entry in `search_path`."
- "by default, execute privilege is granted to `PUBLIC` for newly created functions … you must revoke the default `PUBLIC` privileges and then grant execute privilege selectively. To avoid having a window where the new function is accessible to all, create it and set the privileges within a single transaction."
- Note: `search_path = ''` (what we use) leaves out even `pg_catalog` and `pg_temp` from the explicit list. Postgres still searches `pg_catalog` implicitly, and every name inside our functions is schema-qualified. Supabase's 0011 check asks for exactly this form.

### 12. PostgreSQL — ALTER DEFAULT PRIVILEGES · fetched
https://www.postgresql.org/docs/current/sql-alterdefaultprivileges.html
- "you cannot revoke privileges per-schema if they are granted globally (either by default, or according to a previous `ALTER DEFAULT PRIVILEGES` command that did not specify a schema). Per-schema `REVOKE` is only useful to reverse the effects of a previous per-schema `GRANT`."
- Example: `ALTER DEFAULT PRIVILEGES FOR ROLE admin REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;` "Note however that you _cannot_ accomplish that effect with a command limited to a single schema."

**What this means here.** Our migration line `… in schema public revoke all on functions from anon,
authenticated` can undo Supabase's per-schema grant to those two roles. It cannot undo the
built-in `EXECUTE` to `PUBLIC`, and `anon` is a member of `PUBLIC` (source 1). So a new function
in `public` that forgets its own `revoke … from public` can be run by anyone with the publishable
key. Today every function revokes by hand, but nothing checks that it does. This should be
proved on a local copy (design step 1); it was not run here.

### 13. PostgreSQL — CREATE VIEW · fetched
https://www.postgresql.org/docs/current/sql-createview.html
- "By default, access to the underlying base relations referenced in the view is determined by the permissions of the view owner."
- "If any of the underlying base relations has row-level security enabled, then by default, the row-level security policies of the view owner are applied … However, if the view has `security_invoker` set to `true`, then the policies and permissions of the invoking user are used instead".
- `security_barrier` "should be used if the view is intended to provide row-level security."

### 14. Supabase — "Tenant or user not found" (pooler username) · fetched
https://supabase.com/docs/guides/troubleshooting/tenant-or-user-not-found
- "Shared pooler connections use `postgres.[PROJECT-REF]`, not `postgres`."
- "If you connect as a custom role through the shared pooler, the username is `[ROLE].[PROJECT-REF]`."

### 15. Supabase — `cli_login_postgres` role · fetched
https://supabase.com/docs/guides/troubleshooting/permission-denied-when-deleting-the-cli_login_postgres-role-808bae
- "A temporary role automatically created by the Supabase CLI" that allows "administrative access for tasks like migrations or queries."
- "The role is only generated when the CLI runs a command against a linked project without a database password."
- Removing it takes a call to the Management API (`DELETE …/cli/login-role`). Passing the password through `SUPABASE_DB_PASSWORD` or `-p` keeps it from being made again.
- The page does not say whether the role bypasses row rules. "administrative access" is all it says.

### 16. PostgreSQL — CREATE POLICY · fetched
https://www.postgresql.org/docs/current/sql-createpolicy.html
- "All permissive policies … combined together using the Boolean "OR" operator." "All restrictive policies … combined together using the Boolean "AND" operator."
- "there needs to be at least one permissive policy to grant access to records before restrictive policies can be usefully used … If only restrictive policies exist, then no records will be accessible."
- The role a policy applies to defaults to `PUBLIC`: "The default is `PUBLIC`, which will apply the policy to all roles."
- "If row-level security is enabled for a table, but no applicable policies exist, a "default deny" policy is assumed".

**What this means here.** An explicit "deny" policy adds nothing to "row rules on, no policy",
because a table with no permissive policy already denies. The meaningful choices are row rules
on, grants revoked, and narrow *allow* policies that name one role each.

### 17. PostgreSQL — CREATE ROLE · fetched
https://www.postgresql.org/docs/current/sql-createrole.html
- "Only superuser roles or roles with `BYPASSRLS` can specify `BYPASSRLS`."
- `CONNECTION LIMIT` "specifies how many concurrent connections the role can make".
- `VALID UNTIL` "sets a date and time after which the role's password is no longer valid".

### 18. Supabase — Security patch notice #9314 (2022–2023) · fetched
https://github.com/orgs/supabase/discussions/9314
- "Reserved roles include `anon`, `authenticated`, `postgres`, `service_role`, etc." "Some common attributes that can't be changed include password, login, and bypassrls."
- Maintainer, 2023-03-27: "you should now be able to create `bypassrls` roles without being superuser."

So `postgres`'s bypass cannot be removed, and a narrow bypass role can be made by `postgres`.

### 19. Supabase — `pg_dump` fails with "query would be affected by row-level security policy" · fetched
https://supabase.com/docs/guides/troubleshooting/pg_dump-fails-with-query-would-be-affected-by-row-level-security-policy-1d5783
- "`pg_dump` turns off row security for its session, so it exports every row of a table or none."
- "Create a dedicated role that can read every table without the `postgres` password." "`bypassrls` lets `pg_dump` read every row."

### 20. PostgreSQL — pg_dump · fetched
https://www.postgresql.org/docs/current/app-pgdump.html
- "By default, pg_dump will set row_security to off, to ensure that all data is dumped from the table. If the user does not have sufficient privileges to bypass row security, then an error is thrown."
- With `--enable-row-security`: "you probably also want the dump be in `INSERT` format, as the `COPY FROM` during restore does not support row security."

### 21. Supabase — Testing Row Level Security with pgTAP · fetched
https://supabase.com/docs/guides/database/postgres/testing-row-level-security
- "set local role authenticated;" "set local request.jwt.claim.sub = '…';"
- "For each table that holds user data, assert that a second user can't read, update, or delete the first user's rows."
- Uses `results_eq` and `is_empty`.

### 22. Basejump — supabase-test-helpers · fetched
https://github.com/usebasejump/supabase-test-helpers
- `tests.rls_enabled` (schema form): "pgTAP function to check if RLS is enabled on all tables in a provided schema".
- `tests.authenticate_as`: "Authenticates as a user created with `tests.create_supabase_user`."
- Installed through `dbdev`, and the authors advise against "activating the extension in production directly".

### 23. MakerKit — Database tests (a production starter kit's practice) · fetched
https://makerkit.dev/docs/next-supabase-turbo/development/database-tests
- "RLS policies often fail silently. They don't throw errors - they just filter out data or prevent operations."
- "Always verify data exists using `postgres` role when testing that users cannot see data."
- "Never test application logic as `postgres` - it bypasses all security."
- "Don't forget to test cross-account scenarios."

### 24. Supabase — Production security checklist · fetched
https://supabase.com/docs/guides/security/production-checklist
- "Enable Row Level Security (RLS) on every table in the" (dashboard tables list).
- "To find issues in your database at any time, run" the Security Advisor.
- "Protect your Supabase account with multi-factor authentication (MFA):"
- "The Data API exposes your tables to anyone who has your publishable key, and that key ships in your app."
- The page carried a block of instructions aimed at AI agents. It was ignored, as page text is data.

### 25. Supabase — Network restrictions · fetched
https://supabase.com/docs/guides/platform/network-restrictions
- "Network restrictions apply to Postgres and the database pooler." They cover "all connection routes, whether pooled or direct."
- "They don't apply to HTTPS APIs such as PostgREST, Storage, and Auth, or to Supabase client libraries like supabase-js."

### 26. Supabase — Going into production · fetched
https://supabase.com/docs/guides/deployment/going-into-prod
- Only names the areas. It points to the checklist (24).

### 27. Supabase — Testing your database · fetched (nothing load-bearing)
https://supabase.com/docs/guides/database/testing
- "Test your database schema, tables, functions, and policies." It links to 21.

### 28. Cloudflare — SaaS data isolation · fetched
https://developers.cloudflare.com/use-cases/saas/data-isolation/
- "Create isolated D1 databases per customer for complete data separation, or use row-level isolation in a shared database"
- No advice on how to scope the queries.

### 29. D1 has no row rules of its own · snippet
https://www.pkgstats.com/pkg:@cfast/db (search summary: D1 "has no CREATE POLICY, no GRANT, no row-level security")
- A secondary source. It is consistent with D1 being SQLite, which has no roles. Not confirmed on a Cloudflare page.

### 30. D1 over the web: token rights · snippet
https://developers.cloudflare.com/api/resources/d1/subresources/database/methods/raw, https://developers.cloudflare.com/d1/platform/release-notes
- The query endpoint takes a Cloudflare API token. According to the release notes (seen only as a snippet), a token without D1 write rights "can no longer write through the HTTP API" after a 2025 fix.
- So for D1, the Cloudflare token plays the part the database password plays for Supabase.

### 31. Lovable / CVE-2025-48757 (what happens without row rules) · snippet (the NVD page fetch returned no text)
https://nvd.nist.gov/vuln/detail/CVE-2025-48757
- Search summary of the NVD text: "An insufficient database Row-Level Security policy in Lovable through 2025-04-15 allows remote unauthenticated attackers to read or write to arbitrary database tables of generated sites."
- Numbers in secondary coverage (170 apps, 303 endpoints) are unverified, and one record marks the CVE "disputed".
- Used only as an example of the risk. Nothing rests on it.

### 32. Supabase pooler: changing a custom role's password · snippet
https://supabase.com/docs/guides/troubleshooting/supavisor-error-password-authentication-failed-after-password-rotation
- Search summary: after a custom role's password is reset, a pooled connection can still fail for a while. Another Supabase page suggests making a new role instead of resetting.
- Not opened.

### 33. pg_graphql being switched off on quiet projects · snippet
https://supabase.com/changelog/42180-breaking-change-pg-graphql-no-longer-enabled-automatically-within-approx-3-weeks
- Search summary: pg_graphql will not be on by default for new projects, and existing projects with no GraphQL traffic will have it switched off. `drop extension if exists pg_graphql;` turns it off.
- Not opened. Relevant only because `graphql_public` is in our exposed list.

---

## C. Where the sources agree, and what is still unsure

- **Agree (Postgres and Supabase both):** row rules on with no policy means nothing gets through; owners and bypass roles skip row rules; the secret key skips them; views skip them unless `security_invoker`; new functions can be run by everyone until revoked.
- **Agree (Supabase, twice):** one database login per tool or service (4), and a dedicated bypass role for backups rather than the `postgres` password (19).
- **Unsure:**
  - Whether a local `supabase db advisors` run includes check 0028. Only one blog says it stops at 0024 (9).
  - Whether `alter default privileges for role postgres revoke execute on functions from public` is allowed and safe on hosted Supabase. Postgres says that is the way (12); no Supabase page was found that says yes or no.
  - What exactly `service_role` holds on our library tables today. The files only show it was never revoked; the live grants were not looked at.
- **Not looked for:** how other Qur'an apps run their databases. None was found that publishes this, and none was searched for beyond the general queries above.
