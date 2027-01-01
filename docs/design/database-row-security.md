# Should each laptop tool get its own narrow login, so one leaked password no longer opens the whole email list?

*Written 2026-12-01 by the checker, from two independent researches (A and B, linked at the end).
Every claim the plan leans on was re-opened at its source or settled by reading this repo's code;
the table near the end says which. Nothing here has been built yet, and nothing here connected to
the live database.*

> [!note] Decided 2026-12-01 by the owner: **B**, all five steps. Being built on the branch
> `row-security`; the owner's own part (step 4) is on the waiting list.
>
> **Since 2026-12-03** the laptop's tools each sign in with a login of their own, and each login
> holds exactly its written rights. The rest of this page describes how things stood before that.

*This note is the record. Its page is [database-row-security.html](database-row-security.html), on
the site at <https://design.hifth.app/docs/design/database-row-security.html>, and it is
rebuilt from this note by `scripts/build-design-note.mjs`. It answers item ⑥ of
[the Supabase move](supabase-move.md).*

> [!tip] Short version
> **The fundamental.** Row rules only bind a login that does not have the power to skip them. Every tool on this laptop signs in as the database's owner, and the owner has that power. So the rules are switched on, but against a leaked password they do nothing.
> **Recommended: option B, in five steps.**
> 1. **Checks first.** A local test lists every table, function and view and refuses any that the website's keys can reach without a reason written down.
> 2. **Close two small gaps** in one migration: no migration ever took the server's secret key's rights away (the live check shows whether it has any), and new functions start callable by everyone.
> 3. **One login per tool.** The library loader, the library reader, the list counter and the list backup each get a login that reaches only its own table.
> 4. **Retire the saved owner password.** Migrations already go through the Supabase account's own short-lived sign-in, so nothing needs the password. Switch off the old keys and turn on two-step sign-in for the account.
> 5. **Reader accounts on Cloudflare.** A check that every statement touching a reader's rows names that reader, and a test per table that one reader cannot reach another's. This must land before the first tester signs in.
> **For a hafiz: nothing changes on screen.** What changes is who could read the email list and, soon, their saved marks if one laptop secret leaked.

## What do the words on this page mean?

- **Row rules** (row-level security): a switch on a table that hides every row from a login unless a written rule (a *policy*) lets that login see it. With the switch on and no rule, the answer is "no rows".
- **Login** (a database *role*): a name and password the database knows. Each has its own rights on each table.
- **The owner login**: the database's main login, `postgres`. It created our tables, and it holds the power to skip row rules.
- **Skip-the-rules power**: a flag a login can carry (Postgres calls it `BYPASSRLS`) that makes row rules not apply to it at all.
- **The website's keys**: the *publishable key* the web page uses (the database sees it as the login `anon`), and the *secret key* a server would use (`service_role`, which also skips row rules).
- **The account's short sign-in**: when the Supabase command-line tool runs without a database password, it signs in with the owner's Supabase account and makes a short-lived admin login for that one command.
- **The library**: the three tables holding the outside Qur'an data the tools compare against (word positions, pages; none of it ships).
- **The list**: the notify-me email list, two tables: the people on it, and the site's own key for adding to it.
- **Reader accounts**: who signed in with Apple, their sessions, and the copy of their marks. They live in Cloudflare's small database (called D1), which has no row rules of its own.

## What is the same whichever option is chosen?

- **The website's keys stay shut out.** Today the publishable key can read no table, and only four list actions (join, confirm, leave, tidy) run for it. Every option keeps that and adds a test that proves it.
- **The database stays reachable from any address.** The owner decided that on 2026-12-01. So the only lock on the database is who holds a working password or key, and that is what every option is about.
- **Reader accounts stay on Cloudflare** (decided 2026-11-18). Their protection has to be in our code, because D1 has no row rules to switch on.

## What does this change for a hafiz?

> **For a hafiz: nothing they can see.** The list, the library and the reader accounts all work the same. What changes is what one leaked laptop secret could expose: today it is every email on the list and, once testers sign in, every reader's marks. After this plan it is one table per secret, and the email list's only full reader is a backup login used a few times a month.

## Why is this being asked now?

- **The owner asked** on 2026-12-01 for proper row-level security, researched first.
- **Testers are about to arrive.** Once a tester signs in, the Cloudflare database holds a real reader's marks, and the email list already holds real addresses. A leak after that is a leak of people's data, not test rows.
- **Supabase has changed its defaults.** New tables are no longer opened automatically to the website's keys or the secret key: for new projects from 30 May 2026, and for existing projects from 30 October 2026. Our project was made on 2026-11-12, so it probably started under the new default, but Supabase warns that defaults "differ between projects, depending on when the project was created". Our migrations shut the tables by hand either way; the change is a reason to prove it with a test rather than trust the defaults. The old keys are being retired in early 2027.

## What happens if nobody decides?

The tables stay shut to the website, which is the larger risk and is already closed. What stays open:

- **One password reads everything.** Six tools on this laptop sign in with the saved owner password. Anyone who gets it, from a backup of the laptop, a shell history or a leaked env file, reads the whole email list and can change or drop any table.
- **No test notices a new opening.** The current offline check only looks at tables named `public.…`, so a new table in the list's own area, a new function, or a view would go unchecked.
- **Reader accounts have no check that a statement names its reader.** All 19 statements are correct today; nothing stops the twentieth from being wrong.

Nothing else is waiting on this decision, so it can be taken step by step. Step 5 has a deadline: the first tester's sign-in.

## What can each login reach today?

Read from the migrations and the tools' code on 2026-12-01, not tried against the live database.

| Who signs in | How | What it can reach |
| --- | --- | --- |
| The web page | publishable key (`anon`) | No table. Can run the four list actions, which check their own inputs. |
| A server with the secret key | secret key (`service_role`, skips row rules) | Nothing uses it. The migrations that shut the tables never named it, so whatever the project's defaults gave it is still there. On a project made after 30 May 2026 that is probably nothing; the live check in step 0 says. |
| Six laptop tools | saved owner password | **Everything.** The library loader, the library page fixtures (two tools), the list counter, the list backup, and the "can I connect" check. |
| Migrations, the list key change, the library posture check | the account's short sign-in | Everything, for a few minutes per command. |
| The Cloudflare site | its binding to D1 | Every reader row. Each statement picks its rows by the signed-in reader, except the sweep of expired sessions. |
| The laptop's Cloudflare token | Cloudflare's web API | Every reader row, if the token carries D1 rights. |

## What do people outside this project do about it?

- **Supabase's own guidance** (re-opened): turn row rules on for every table the web can reach; the owner and the secret key skip them ("On Supabase the owner is `postgres`, which has `bypassrls`."); make views obey the caller's rights; and revoke the default "anyone can run new functions" grant with one global line, because "a revoke limited to one schema can't remove it."
- **Postgres** (re-opened): "Superusers and roles with the `BYPASSRLS` attribute always bypass the row security system." Forcing row rules on a table binds an owner only if that owner lacks the skip power.
- **Supabase's checker** (its advisors, built from the open-source linter) has named checks for each of these mistakes: tables with rules off, functions with a loose search path, and functions the website can run that act with the owner's rights.
- **What happens without it.** Generated apps that shipped Supabase tables with missing rules let anyone read or write them (a 2025 security advisory; seen only as a search summary, not re-opened).
- **For Cloudflare's database**, the standard advice is OWASP's top API risk, [broken object-level authorisation](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization) (re-opened): "Use the authorization mechanism to check if the logged-in user has access to perform the requested action on the record", "Write tests to evaluate the vulnerability of the authorization mechanism", and "Do not deploy changes that make the tests fail."

## What have we already decided that constrains this?

- **The list lives in Supabase** (`notify-list-store`, decided A). So the list's protection is Supabase's rights and rules.
- **Reader accounts live on Cloudflare** (`sign-in-accounts-home`, decided A). So their protection is our code plus tests, not row rules.
- **The database stays open to all addresses** (owner, 2026-12-01). So a network allow-list is not an option on this page.
- **The website API switch is owned by the App Store launch work.** `supabase/config.toml` says the web API is off, while the live project serves the list's four actions through it. Which one is right is that session's call, and this page does not change it.

## Should a shut table have no rules at all, or a rule that says "nobody"?

No rules. With row rules on, no rule already means no rows for every login that cannot skip them, and Postgres documents that default. A "nobody" rule adds nothing and makes the checker quieter about a table that really has no readers. Supabase's checker reports "rules on, no rule written" as information only, so it is expected on all five tables. Both researches agree.

## What are the options?

Doing nothing is the status quo described above. All three options include the checks (step 1), the small migration (step 2), switching off the old keys, and the Cloudflare checks (step 5), because each of those is cheap and closes a real gap.

| | **A. Tighten and test, keep the one owner password** | **B. Also one login per tool, owner password retired — recommended** | **C. B, plus no saved passwords at all** |
| --- | --- | --- | --- |
| What it is | Steps 1, 2 and 5. The six tools keep the owner password. | Steps 1 to 5. Four narrow logins replace the owner password in the tools; admin goes only through the account's short sign-in. | B, then the tools sign in with short-lived tokens from the owner's Supabase account instead of passwords (Supabase's "temporary access"), and the list's four actions move out of the website's default area. |
| Pros | A morning's work. Catches every future opening the website could reach. | A leaked tool password opens one table. The email list's full reader is one backup login. Nothing new for the owner to learn: the tools read their address from the same encrypted file. | No password to leak at all; each sign-in expires. |
| Cons | A leaked owner password still reads the whole list and can drop tables. | Four new saved addresses to keep and change, through the secrets skill. About a day of work. A narrow login can surprise a tool the first time (it needs exactly the right rights). | Temporary access is off by default and needs the database to refuse unencrypted connections first, which our settings file does not turn on. Moving the list actions touches the web API setting the launch work owns. Supabase calls it "an experimental feature". |
| Implications | The next leak review starts from "everything". Readers' data on Supabase later would need this step anyway. | Sets the shape for any future table: it gets a login, a grant, and a row in the catalogue test. Opens the door to C later without redoing anything. | Waits on the launch session's API decision and on turning on encrypted-only connections. |
| **For a hafiz** | **Nothing visible. Their email stays one leaked password away from being read.** | **Nothing visible. Their email is readable only by the backup login.** | **Nothing visible. The same as B, with nothing long-lived to steal.** |

**Recommended: B.** It turns "one secret opens everything" into "one secret opens one table" for about a day's work, it builds on how migrations are already run, and it leaves C open for when the launch work settles the web API.

## What exactly is in the recommended plan, step by step?

```mermaid
flowchart TB
  S0["0. Settle the unknowns on the local copy"]:::ours
  S1["1. Checks: a test that lists every table, function and view"]:::ours
  S2["2. Close the two small gaps in one migration"]:::ours
  S3["3. One login per tool, and fix the backup's table list"]:::ours
  S4["4. Retire the saved owner password, switch off old keys, two-step sign-in"]:::person
  S5["5. Reader accounts: scoping check and one test per table"]:::ours
  T(["First tester signs in"]):::other
  S0 --> S1 --> S2 --> S3 --> S4
  S0 --> S5 --> T
  classDef person fill:#fde7c8,stroke:#b4690e,color:#3d2a0f
  classDef ours fill:#dcefe2,stroke:#2f7a4a,color:#10301c
  classDef other fill:#f6dede,stroke:#a33a3a,color:#3d1010
```

Orange is the owner's part (only the owner can reset the password and change account settings); green is ours. Step 5 runs beside steps 1 to 4 and has the tester deadline.

### Step 1: what local test refuses a new opening?

Three layers, all on this laptop, all before the push.

- **Widen the offline check** (`scripts/supabase-migrations.test.mjs`). Today it only matches `create table public.…`. It should match a table in any schema, require row rules on for each, require a revoke from `anon`, `authenticated` and `service_role` for each, require every new function to carry its own `revoke … from public` (so we never depend on the default), and refuse a view without `security_invoker = true`. An allow-list file names the four list actions the website may run, with the reason for each.
- **A catalogue test** in pgTAP beside `supabase/tests/notify_list.test.sql`, run by `make notify-db-test` on the local copy. It asks the database itself, so a change made by hand or by a Supabase default is caught too:
  - every table in `public` and `notify` has `relrowsecurity` on;
  - `information_schema.role_table_grants` shows no right for `anon`, `authenticated` or `service_role` on any of them;
  - in our two schemas (`public` and `notify`), the functions `anon` or `authenticated` can run (through a direct grant or through `PUBLIC`, read from `pg_proc.proacl` with `aclexplode`) are exactly the four list actions; Supabase's own schemas are left out, because many of their functions are open to everyone on purpose;
  - every security-definer function has `search_path=''` set;
  - every view has `security_invoker` on.
- **Supabase's advisors on the local copy**: `supabase db advisors --type security --fail-on warn`. The installed tool (3.4.0) carries the checker's tests only up to number 24 (the names of tests 26 to 29 are not in it), so it cannot report "a function the website can run acts with the owner's rights". The catalogue test above carries that one.

### Step 2: which small gaps does one migration close?

- **Revoke the secret key's rights** on all five tables: `revoke all on all tables in schema public, notify from service_role;`. Our migrations never named the secret key, so whatever the project's defaults gave it is still there; on our project that may well be nothing (see "Why is this being asked now?"). The revoke is harmless either way, nothing uses the secret key, and the catalogue test then holds it at zero.
- **Stop new functions starting public**: `alter default privileges for role postgres revoke execute on functions from public;`. This is Supabase's own documented line. Its caveat: every function the owner makes after this must be granted to whoever calls it. The four list actions already carry their own grants, so they keep working; step 0 proves it.
- **Force row rules** on the five tables, as insurance only. It does not bind `postgres`, which skips the rules whatever the table says; it would matter only if a table were ever owned by a login without the skip power.

### Step 3: what login does each tool get?

| Tool | Login | Rights | Why |
| --- | --- | --- | --- |
| Library loader (`ingest-qul-supabase.mjs`) | `qul_loader` | select, insert, update on the three library tables; `temporary` on the database; with the skip power (see "What the build found") | It upserts and stages rows in a temporary table. It never deletes or empties a table, so it gets no delete or truncate. |
| Library page fixtures (two tools) | `qul_reader` | select on the three library tables; with the skip power | They only read. |
| List counter (`list-count.mjs`) | `list_counter` | usage on the `notify` schema; execute on one new function, `notify.list_counts()`, which returns numbers only | It needs a count, never an address. |
| List backup (`backup-reader-data.mjs`) | `list_backup` | usage on the `notify` schema; select on `notify.people` only; with the skip power | See below. |
| "Can I connect" check (`db-connects.mjs`) | none new | — | It already takes `--name` to check any saved address; `--logins` (`make db-logins-check`) checks all four at once and names the command that saves a missing one. |

Each login is made `nologin` with a small connection limit by the migration, so no password ever appears in the repo. The owner then turns on login and sets each password in the dashboard, and saves each address through `make` (the secrets skill). Through the shared pooler the username is the login's name, a dot, then the project's reference. After a password change the shared pooler can refuse the new password for a short while; Supabase's advice is to confirm it on a direct connection, then retry the pooler a few times.

**Why the backup login skips row rules.** Two ways work, and they fail differently:

- **With the skip power** (B's way). The login's only right is reading `notify.people`, so the skip power reaches nothing else. If its right is ever lost, the copy *stops with an error*.
- **Without it** (A's way): a rule that lets this login see every row, and the dump told to obey rules (`--enable-row-security`). If that rule is ever changed or dropped, the copy *succeeds with fewer rows*, and the tool's own count, made by the same login, agrees with it. Nothing notices.

The project's rule is to fail loud, so the skip power wins. Supabase let the owner create logins with it from March 2023. A's other worry, that a dump obeying rules needs the slower row-by-row format, does not bite either way: the restore practice loads the copy as the database's superuser.

**A gap neither research found: the backup's "new table" guard goes blind.** Before copying, the backup lists the list's tables and stops if one was neither copied nor named as left out. It reads that list from `information_schema.tables`, and Postgres documents that this view shows "only those tables and views … that the current user has access to". Signed in as a login that can read one table, it would see one table, and a new table holding real data would pass silently. The fix ships in step 3 with its test: read the list from `pg_class` and `pg_namespace`, which show every table whatever the login's rights.

**And the library posture check.** It runs through the account's short sign-in, which can already do everything, so giving it a narrow login changes little (B suggested it; the account's two-step sign-in is the real lock there). Its check itself needs fixing: it looks only at the `public` schema, and it would count the four list actions as a problem while missing a function opened through `PUBLIC`. It should reuse the catalogue test's queries and the same allow-list.

**What the build found (2026-12-01).**

- **The library logins need the skip power too.** The library tables have row rules on and no rule that lets anyone in, so a login without the skip power reads *no rows*, with no error: the page drawer would draw empty pages and the loader's "already there?" checks would always say no. That is the soft failure the backup's choice above rules out, so the loader and the drawer carry the skip power as well. Each still has rights on the three library tables only, so the power reaches nothing else. Only the counter, which reads no table, goes without it.
- **The password stayed off the command line.** The tools used to hand psql the whole address, password inside, as an argument, which every other program on the laptop can read while it runs. Now each tool splits the address into psql's own settings and passes them in psql's environment, and a test refuses any tool that puts an address back on the command line.
- **The posture check asks the catalogue test's questions.** It now covers both our schemas and all three keys, reads the website's functions from the same allow-list, and checks forced rules, owners, views, search paths and the defaults for things made later. `--local` asks the same of a local copy; it was proven there clean, then with four holes opened on purpose (each was caught).

### Step 4: what does the owner do, and what retires?

- **Reset the owner password and stop saving it.** Migrations (`db push`) and the list key change already run through the account's short sign-in, so after step 3 nothing on the laptop needs it. Keep it only in the owner's password manager for emergencies.
- **Turn on two-step sign-in for the Supabase account.** After step 4 the account is the one key that opens everything.
- **Switch off the old `anon` and `service_role` keys** in the dashboard. Nothing in the repo uses them: the website uses the new publishable key. Supabase retires them in early 2027 anyway, but they stay valid until switched off.

### Step 5: how are reader accounts on Cloudflare protected?

D1 has no row rules, so the rule lives in code and tests.

- **A static check over every statement.** All 19 statements that touch the four reader tables (accounts, sessions, Apple tickets, copies of marks) are `prepare(…)` calls in two files. Eighteen pick their rows by a value that came from a proven sign-in: the Apple user id from Apple's signed note, the account id from a checked session, or the session's own hash. The nineteenth is the sweep of expired sessions, which is meant to touch everyone's and goes on a named allow-list. The check fails any new statement on a reader table that does not name the reader (the Apple user id, the account id or the session hash) in its `WHERE` or in the values it inserts, unless it is allow-listed with a reason. The sign-in word tables are not per reader and are left out by name.
- **A two-reader test per table.** Copies of marks already have one ("each reader sees only their own copy"). Accounts, sessions and Apple tickets get the same: sign in two made-up readers, act as one, check the other's rows are untouched and unseen.
- **The laptop's Cloudflare token** should carry only the rights the deploy needs. Whether a token can be limited to one D1 database is not settled (see below).

**What was built (2026-12-01).** The check is `apps/landing/lib/reader-rows.test.mjs`, run with the other script tests on every push. It reads every `prepare(…)` in the website's server code, finds the statements on the four reader tables, and refuses any that does not pick its rows by the reader. It refuses to pass if it finds fewer than 19, so the day the code moves elsewhere it says so instead of checking nothing. With the expired-session sweep taken off its allow-list, it went red on exactly that statement, so it is wired to the real code. Two two-reader tests joined `accounts.test.mjs`: one reader signing out leaves the other signed in, and each reader keeps their own Apple ticket. Both passed at once, because the code already scoped them right; they are there to catch the day it stops. With the account-deletion, Apple-notice and copy-of-marks tests already there, every reader table now has a two-reader test.

### When testers and reader accounts grow, what changes?

- **If readers' data ever moves to Supabase**, each table gets row rules with one rule per action for signed-in readers, written as `(select auth.uid()) = reader_id`, with an index on `reader_id`, and the catalogue test gains a check that every such table has them. Not today: readers live on Cloudflare.
- **A new table anywhere** gets a login, a grant and a row in the catalogue test's allow-list, or the test fails.

## Where the two researches agreed, disagreed, and what only one found

"Reopened" means the checker fetched the page on 2026-12-01 and quoted it; "repo" means the checker read the code.

| Claim | A | B | What the source says | Verdict |
| --- | --- | --- | --- | --- |
| How many tools use the saved owner password | 5 | 6 | Repo: the loader, two page-fixture tools (A missed the "all pages" one), the counter, the backup, the connect check. | **B** |
| Keep the owner password for migrations and the list key | Retire it | Keep it for those two | Repo: the database skill pushes migrations with the account's short sign-in; the key change script does the same. | **A**. Nothing needs the password. |
| The loader's rights | select, insert, update | adds delete, truncate, temporary | Repo: upserts and a temporary staging table; no delete or truncate. | **A's rights plus `temporary`** (B was right about that one). |
| How the backup login reads the list | No skip power, rule for it, `--enable-row-security`, row-by-row format | Skip power | [pg_dump docs](https://www.postgresql.org/docs/current/app-pgdump.html), reopened: the option sets row rules on, "allowing the user to dump the parts of the contents of the table that they have access to"; the row-by-row format is advised because "the `COPY FROM` during restore does not support row security". Repo: the restore practice loads as superuser. | **B**, because A's way fails soft (above). A's row-by-row format is not needed. |
| Can the owner create a login with the skip power | — | Yes | [Supabase discussion 9314](https://github.com/orgs/supabase/discussions/9314), reopened: "you should now be able to create `bypassrls` roles without being superuser" (Mar 2023). | **B**. Step 0 confirms locally. |
| A connect-only login for the connect check | Yes | No | Repo: the check already takes `--name`. | **Not needed.** |
| Force row rules on the tables | Add, as insurance | Does not bind the owner | [Postgres](https://www.postgresql.org/docs/17/ddl-rowsecurity.html), reopened: bypass roles "always bypass the row security system". | **Both right.** Kept as insurance, not counted as protection. |
| The global "new functions are not public" line | Include | Doubted it was allowed | [Supabase hardening page](https://supabase.com/docs/guides/database/hardening-data-api), reopened: lists that exact line, with the caveat that each later function needs its own grant. | **Include.** Documented. |
| Where to revoke the secret key's rights | All five tables | The three library tables only; the list "needs no secret-key revoke: its tables were revoked from all three roles when made" | Repo: the list migration's revokes name `public`, `anon` and `authenticated`, not `service_role`, so B's reason is wrong. The [hardening page](https://supabase.com/docs/guides/database/hardening-data-api), reopened: "Default privileges differ between projects, depending on when the project was created". | **A: revoke on all five.** Harmless, and step 0 shows what the live project has. |
| Whether the secret key holds any rights on our tables today | Implies yes | Says yes, on the library | [Changelog 45329](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically), reopened: the old default granted to "`anon`, `authenticated` and `service_role`"; the new one grants none, for new projects from 30 May 2026; "Existing tables are not affected". Our project was made on 2026-11-12. | **Probably none, not proven.** Neither research weighed the project's date. The revoke stays, as insurance, and the live check settles it. |
| Local advisors cover the "website can run an owner-rights function" check | Unsure | Only one blog says no | [GuardLayer](https://www.guardlayer.io/blog/supabase-db-advisors), reopened: CLI 3.0.0 "contains lints 0001 to 0024". [Linter list](https://github.com/supabase/splinter/tree/main/lints), reopened: that check is 0028. Repo: the installed CLI 3.4.0 holds test 24's name and not 26 to 29. | **Not covered locally.** The catalogue test carries it. |
| Lint 24 would flag a "see every row" rule | — | — | [Linter source](https://github.com/supabase/splinter/blob/main/lints/0024_rls_policy_always_true.sql), reopened: "SELECT policies with `USING (true)` are intentionally excluded", and only for the website's logins. | Moot after choosing the skip power. |
| When the old keys stop working | Early 2027 (notes an earlier draft said end of 2026) | Early 2027 | [API keys page](https://supabase.com/docs/guides/api/api-keys), reopened: "deprecating the `anon` and `service_role` keys in early 2027"; they "stay valid until you disable them". | **Early 2027.** Switch them off by hand now. |
| Pooler username for a custom login | Snippet only | Fetched | [Tenant or user not found](https://supabase.com/docs/guides/troubleshooting/tenant-or-user-not-found), reopened: "the username is `[ROLE].[PROJECT-REF]`". | **Confirmed.** |
| Pooler refusing a new password briefly | — | Snippet only | [Password authentication failed](https://supabase.com/kb/troubleshooting/fatal-password-authentication-failed), reopened: "The pooler may still use cached credentials briefly." | **Confirmed.** Add the retry to the connect check. |
| What the account's short sign-in is | Admin for a few minutes | The same | [Supabase troubleshooting](https://supabase.com/docs/guides/troubleshooting/permission-denied-when-deleting-the-cli_login_postgres-role-808bae), reopened: "only generated when the CLI runs a command against a linked project without a database password"; "set to expire within a few hundred seconds". | **Agree.** |
| Temporary access (option C) | Preview, off by default | — | [Temporary access](https://supabase.com/docs/guides/platform/temporary-access), reopened: "disabled by default"; needs "Enforce SSL"; Postgres 17.6.1.081 or later. [Changelog 46346](https://supabase.com/changelog/46346-feature-preview-temporary-token-based-database-access), reopened: "We are enabling an experimental feature". | **Agree.** Not now. |
| How the library posture check signs in | The account's short sign-in, not the password | The same | Repo: it runs `supabase db query --remote`. | **Agree.** |
| Move the library posture check off the short sign-in | — | Yes | Reasoning: that sign-in is the owner's account, which can already do everything. | **Little gain**; fix what the check counts instead. |
| 18 of 19 reader statements are scoped | — | Yes | Repo: 14 statements in the accounts code, 5 in the marks code, all `prepare(…)`; one unscoped sweep. | **B.** |
| A Cloudflare token with D1 rights can read every reader row | — | Yes | [D1 query endpoint](https://developers.cloudflare.com/api/resources/d1/subresources/database/methods/query/), reopened: accepts a token with "D1 Metadata Read", "D1 Read" or "D1 Write". | **B.** Any such token on the laptop is a full reader of the accounts. |
| A Cloudflare token can be limited to one D1 database | Snippet | Snippet | [Cloudflare permissions](https://developers.cloudflare.com/fundamentals/api/reference/permissions/), reopened: lists "D1 Read" and "D1 Edit" at account level only; neither it nor the query endpoint says anything about one database. | **Not settled.** |
| D1 has no row rules of its own | Snippet | Snippet (a third-party package page) | Not found on any Cloudflare page. It follows from D1 being SQLite, which has no logins or rules. | **Accepted, not proven from Cloudflare.** The plan does not depend on it: step 5 protects reader rows in code either way. |
| What the outside advice for per-user data is | Scope each query to the user | The same | [OWASP API1](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization), reopened: check "the logged-in user has access to perform the requested action on the record"; "Write tests"; "Do not deploy changes that make the tests fail." | **Agree.** Step 5's check and two-reader tests. |
| Drop the GraphQL extension | — | Snippet | Not reopened. Touches the web API setting the launch work owns. | **Handed to the launch work.** |
| Generated apps leaked through missing rules (the 2025 advisory) | Snippet | Snippet | Not reopened; the official record page returned no text to either. | **Illustration only**, nothing rests on it. |
| The backup's "new table" guard goes blind under a narrow login | — | — | [Postgres information schema](https://www.postgresql.org/docs/17/infoschema-tables.html), reopened: "Only those tables and views are shown that the current user has access to". Repo: the guard reads that view. | **Found by the checker.** Fixed in step 3. |
| Which login ends up owning objects a migration makes through the short sign-in | — | — | No committed schema dump shows owners; no source found. | **Not settled.** Step 0, and the per-function revoke in step 1 makes the plan not depend on it. |

## What stays unknown until someone runs it (step 0)?

Each is settled on the local copy (`supabase start`, then `psql` against the address `supabase status` prints) unless it says live. Nothing here reads a row of the list.

| Unknown | The check that settles it |
| --- | --- |
| Do the four list actions still work after the global function revoke? | Apply the step 2 migration locally, then `make notify-db-test` (all 19 list tests must pass). |
| Does `postgres` really carry the skip power, and does `service_role`? | `select rolname, rolsuper, rolbypassrls from pg_roles where rolname in ('postgres','service_role','anon','authenticated');` |
| Can `postgres` create a login with the skip power here? | `create role probe_skip nologin bypassrls; drop role probe_skip;` |
| What rights do the website's logins and the secret key hold today, locally? | `select grantee, table_schema, table_name, privilege_type from information_schema.role_table_grants where table_schema in ('public','notify') and grantee in ('anon','authenticated','service_role');` |
| What do the advisors say before and after? | `supabase db advisors --type security --level info` (expect "rules on, no rule written" on all five tables, as information). |
| Do the loader and the page-fixture tools run with only their new rights? | Make `qul_loader` and `qul_reader` locally, then run each tool against the local copy signed in as its login, with made-up rows. A missing right (a sequence, the temporary table) shows up as an error. |
| Does the backup run as `list_backup`, and does the new table guard still see every table? | Make the login locally, point the backup's drill at it, add a made-up table to `notify`, and confirm the backup stops. |
| Live: which login owns the tables and functions, and what rights the secret key holds on the live project | The library posture check, widened as in step 3, run through the account's short sign-in. It reads only the catalogue. |
| Live: does each new login connect through the pooler? | `node .claude/skills/secrets/scripts/db-connects.mjs --name <each new address>` after the owner sets the password. |

## What else could we consider, and why is it not here?

- **Shut the database to all but a few addresses.** The owner decided on 2026-12-01 that it stays open to all.
- **A trigger that turns row rules on for every new table automatically.** Supabase documents one (seen only as a search summary). The catalogue test catches the same mistake and also says which table, so the trigger adds a second place for the rule to live.
- **A "nobody" rule on every shut table.** No rule already means no rows (above).
- **Have the website's server use the secret key.** Nothing needs it, and it skips every rule.

## What would change the answer?

- **Readers' data moving to Supabase.** Then the row rules for signed-in readers stop being a footnote and become step 2.
- **Temporary access leaving preview**, with encrypted-only connections turned on. Then C costs little more than B, and it removes the saved passwords entirely.
- **A tool that needs to write the list** (an unsubscribe from the laptop, say). It would get its own login, not the backup's.
- **Step 0 showing the global function revoke breaks a list action.** Then each function gets its own revoke and grant instead, which the step 1 check already requires.

## What does this not settle?

- **Whether the web API should be on.** `supabase/config.toml` says it is off, while the live list's four actions depend on it. The App Store launch session owns that switch; this plan works either way, and moving the list actions to their own area (part of C) waits on it.
- **Whether a Cloudflare token can be limited to one D1 database.** The permissions page does not say.
- **Which login owns objects that migrations create through the short sign-in.** Step 0, live.
- **How often to change the four new passwords.** That belongs to the secrets skill's schedule.

## Where are the sources?

- Research A: [findings](../research/2026-12-01-database-row-security-a-findings.md) and [design](../research/2026-12-01-database-row-security-a-design.md).
- Research B: [findings](../research/2026-12-01-database-row-security-b-findings.md) and [design](../research/2026-12-01-database-row-security-b-design.md).
- Every page re-opened by the checker is linked in the table above.

## So what is being decided?

**Should each laptop tool get its own narrow login, so one leaked password no longer opens the whole email list?**

- **A.** Tighten the rights and add the checks, and keep the one owner password in the tools.
- **B.** Also give each tool its own narrow login and retire the saved owner password. **Recommended.**
- **C.** Also replace the tools' passwords with short-lived sign-ins from the owner's account, once that feature leaves preview.
