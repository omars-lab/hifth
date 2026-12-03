-- The laptop tools' own logins: each can do its one job, sees real rows while doing it, and can
-- reach nothing else. Every row here is made up. Design: docs/design/database-row-security.md.
-- Run with: make notify-db-test. The expected lists below are also in supabase/login-rights.json,
-- which the live store check (make qul-store-check) uses; a test keeps the two the same.
begin;
select plan(24);

-- Let this test act as each login (rolled back at the end).
grant qul_loader, qul_reader, list_counter, list_backup to postgres;
-- The test library lives in the extensions schema; the logins need to see it to report back.
grant usage on schema extensions to qul_loader, qul_reader, list_counter, list_backup;

-- Made-up rows, so "sees nothing" can be told apart from "sees rows".
insert into public.qul_page_lines (page_number, line_number, line_type, first_word_id, last_word_id)
  values (900, 1, 'ayah', 1, 2), (900, 2, 'ayah', 3, 4);
insert into public.qul_layout_info (key, value) values ('made-up-count', '2');
insert into public.qul_words (word_id, surah, ayah, position, text)
  values (900001, 1, 1, 1, 'made-up-a'), (900002, 1, 1, 2, 'made-up-b');
insert into notify.people (email, confirm_code, confirmed_at) values
  ('one@example.com', repeat('a', 48), now()),
  ('two@example.com', repeat('b', 48), null),
  ('three@example.com', repeat('c', 48), now());

-- Every login other than the owner and Supabase's own: what it can do to our tables.
create temp view our_logins as
  select rolname from pg_roles
  where rolname !~ '^(pg_|supabase)' and rolname not in ('postgres', 'anon', 'authenticated', 'service_role');
select set_eq($$
  select r.rolname || ' ' || p.priv || ' ' || n.nspname || '.' || c.relname
  from our_logins r
  cross join (values ('select'), ('insert'), ('update'), ('delete'), ('truncate'), ('references'), ('trigger')) p(priv)
  cross join pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('public', 'notify') and c.relkind in ('r', 'p', 'v', 'm')
    and has_table_privilege(r.rolname, c.oid, p.priv)
$$, $$ values
  ('qul_loader select public.qul_page_lines'), ('qul_loader insert public.qul_page_lines'), ('qul_loader update public.qul_page_lines'),
  ('qul_loader select public.qul_layout_info'), ('qul_loader insert public.qul_layout_info'), ('qul_loader update public.qul_layout_info'),
  ('qul_loader select public.qul_words'), ('qul_loader insert public.qul_words'), ('qul_loader update public.qul_words'),
  ('qul_reader select public.qul_page_lines'), ('qul_reader select public.qul_layout_info'), ('qul_reader select public.qul_words'),
  ('list_backup select notify.people')
$$, 'each tool''s login reaches exactly the tables its job needs, and no other login of ours reaches any');

select set_eq($$
  select r.rolname || ' ' || n.nspname || '.' || p.proname
  from our_logins r cross join pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in ('public', 'notify') and has_function_privilege(r.rolname, p.oid, 'execute')
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
$$, $$ values ('list_counter notify.list_counts') $$,
  'only the counter runs a function of ours, and only the count');

select set_eq($$ select rolname from pg_roles where rolbypassrls and rolname !~ '^(pg_|supabase)' and rolname <> 'postgres' $$,
  $$ values ('qul_loader'), ('qul_reader'), ('list_backup'), ('service_role') $$,
  'the skip power is held by the three logins that read rows themselves (and Supabase''s secret key, which reaches nothing of ours)');

select is_empty($$ select rolname from pg_roles where rolname in ('qul_loader', 'qul_reader', 'list_counter', 'list_backup') and rolcanlogin $$,
  'none of the four can sign in until the owner turns it on and sets its password');

-- The page drawer.
set local role qul_reader;
select is((select count(*) from public.qul_words where word_id >= 900001)::int, 2, 'the drawer sees the words');
select is((select count(*) from public.qul_page_lines where page_number = 900)::int, 2, 'the drawer sees the page lines');
select throws_ok($$ insert into public.qul_layout_info (key, value) values ('x', 'y') $$, '42501', null, 'the drawer cannot write');
select throws_ok($$ select * from notify.people $$, '42501', null, 'the drawer cannot read the list');
reset role;

-- The library loader, doing what its script does.
set local role qul_loader;
select lives_ok($$
  insert into public.qul_page_lines (page_number, line_number, line_type, first_word_id, last_word_id)
  values (900, 1, 'ayah', 1, 2) on conflict (page_number, line_number) do update set line_type = excluded.line_type
$$, 'the loader updates a page line in place');
select lives_ok($$ insert into public.qul_layout_info (key, value) values ('made-up-count', '3') on conflict (key) do update set value = excluded.value $$,
  'the loader updates a count in place');
select lives_ok($$ create temp table _qw (like public.qul_words including all) on commit drop $$, 'the loader makes its staging table');
select lives_ok($$
  insert into _qw values (900002, 1, 1, 2, 'made-up-c');
  insert into public.qul_words select * from _qw on conflict (word_id) do update set text = excluded.text
$$, 'the loader moves the staged words in');
select is((select text from public.qul_words where word_id = 900002), 'made-up-c', 'the loader sees what it wrote');
select throws_ok($$ delete from public.qul_words $$, '42501', null, 'the loader cannot delete');
select throws_ok($$ truncate public.qul_page_lines $$, '42501', null, 'the loader cannot empty a table');
select throws_ok($$ select * from notify.people $$, '42501', null, 'the loader cannot read the list');
reset role;

-- The list counter.
set local role list_counter;
select results_eq($$ select confirmed, waiting from notify.list_counts() $$, $$ values (2::bigint, 1::bigint) $$,
  'the counter gets the two numbers');
select throws_ok($$ select * from notify.people $$, '42501', null, 'the counter cannot read the addresses');
select throws_ok($$ select notify_api.notify_add('x', 'someone@example.com', 'en', repeat('d', 48)) $$, '42501', null,
  'the counter cannot add to the list');
reset role;

-- The list backup.
set local role list_backup;
select is((select count(*) from notify.people)::int, 3, 'the backup sees every address');
select throws_ok($$ select * from notify.server_keys $$, '42501', null, 'the backup cannot read the site key');
select throws_ok($$ delete from notify.people $$, '42501', null, 'the backup cannot delete from the list');
select throws_ok($$ select * from public.qul_words $$, '42501', null, 'the backup cannot read the library');
select throws_ok($$ select notify.list_counts() $$, '42501', null, 'the backup cannot run the count');
reset role;

select * from finish();
rollback;
