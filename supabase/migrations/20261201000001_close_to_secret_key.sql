-- Close our tables and functions to the secret key too, and hold even the tables' owner to
-- their row rules.
--
-- The earlier migrations closed everything to the website's keys (anon, authenticated) but left
-- the secret key (service_role) holding every right on the three library tables and able to run
-- the four sign-up list functions, because Supabase hands it both by default. Nothing of ours
-- uses the secret key, and it skips every row rule, so a leaked copy of it read and wrote
-- everything. Each laptop tool now gets its own narrow login instead (the next migration).
--
-- Found 2026-12-01 on a local copy (docs/design/database-row-security.md, decided B).
-- Checked by scripts/supabase-migrations.test.mjs (the files) and
-- supabase/tests/catalogue.test.sql (the database).

-- The secret key reaches nothing of ours.
revoke all on all tables in schema public, notify from service_role;
revoke all on all sequences in schema public, notify from service_role;
revoke all on function notify.key_ok(text), public.notify_add(text, text, text, text),
  public.notify_confirm(text, text), public.notify_leave(text, text), public.notify_tidy(text)
  from service_role;

-- Anything made later starts closed. Postgres lets every login run a new function unless this
-- line is here (Supabase's own hardening advice), and Supabase hands the secret key every new
-- table, counter and function in public.
alter default privileges for role postgres revoke execute on functions from public;
alter default privileges for role postgres in schema public revoke all on tables    from service_role;
alter default privileges for role postgres in schema public revoke all on sequences from service_role;
alter default privileges for role postgres in schema public revoke all on functions from service_role;

-- Row rules hold for the tables' owner as well. The owner today skips them anyway (it has the
-- skip power), so nothing changes for it; this is insurance for the day a table is owned by a
-- login without that power, which would otherwise read every row with no rule written.
alter table public.qul_page_lines  force row level security;
alter table public.qul_layout_info force row level security;
alter table public.qul_words       force row level security;
alter table notify.people          force row level security;
alter table notify.server_keys     force row level security;
