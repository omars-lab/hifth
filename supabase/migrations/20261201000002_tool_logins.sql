-- One narrow login per laptop tool, instead of every tool holding the owner's password.
--
-- Each login can do its one job and nothing else. All four start unable to sign in: the owner
-- turns sign-in on and sets each password in the project's SQL editor (step 4 of the design),
-- and saves the address with `make env-set`. A login nobody has turned on is harmless.
--
--   qul_loader    the library loader: reads and writes the three library tables
--   qul_reader    the page drawer: reads the three library tables
--   list_counter  "how many are on the list": runs notify.list_counts(), sees no address
--   list_backup   the nightly copy of the list: reads notify.people, never the site key
--
-- The loader, the drawer and the backup are given the skip power (bypassrls). Without it a
-- login with no row rule written sees no rows and no error, so a lost right would look like an
-- empty library or an empty list. With it, a lost right fails loudly ("permission denied"),
-- and what each can reach is still only what is granted below. The counter needs no skip power:
-- its one function runs as the owner.
--
-- Decided 2026-12-01 (docs/design/database-row-security.md, B). Checked by
-- supabase/tests/logins.test.sql.

do $$
declare
  r record;
begin
  for r in select * from (values
    ('qul_loader', true), ('qul_reader', true), ('list_counter', false), ('list_backup', true)
  ) as t(name, skip)
  loop
    if not exists (select 1 from pg_roles where rolname = r.name) then
      execute format('create role %I nologin noinherit connection limit 3 %s', r.name,
                     case when r.skip then 'bypassrls' else 'nobypassrls' end);
    end if;
  end loop;
end $$;

-- The library.
grant usage on schema public to qul_loader, qul_reader;
grant select, insert, update on public.qul_page_lines, public.qul_layout_info, public.qul_words to qul_loader;
grant select on public.qul_page_lines, public.qul_layout_info, public.qul_words to qul_reader;
-- The loader stages the word list in a table of its own that is dropped when it finishes.
do $$ begin execute format('grant temporary on database %I to qul_loader', current_database()); end $$;

-- The list's count: numbers only.
create function notify.list_counts(out confirmed bigint, out waiting bigint)
language sql stable security definer set search_path = ''
as $$
  select count(*) filter (where p.confirmed_at is not null),
         count(*) filter (where p.confirmed_at is null)
  from notify.people p;
$$;
revoke all on function notify.list_counts() from public, anon, authenticated, service_role;
grant usage on schema notify to list_counter, list_backup;
grant execute on function notify.list_counts() to list_counter;

-- The list's backup: the addresses, and not the site key (a restore makes a new one).
grant select on notify.people to list_backup;
