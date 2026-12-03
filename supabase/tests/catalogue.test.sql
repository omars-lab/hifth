-- What the database itself says each key can reach. scripts/supabase-migrations.test.mjs reads
-- the migration files; this asks the database the same questions after they ran, so a right
-- given some other way (Supabase's own defaults, a grant to everyone) is caught too.
-- Design: docs/design/database-row-security.md. Run with: make notify-db-test.
--
-- has_table_privilege and has_function_privilege are used on purpose: they count rights given
-- to everyone (PUBLIC) as well as to the role, where reading the grant lists would miss them.
begin;
select plan(10);

-- Ours: our three schemas (notify_api holds only the list's four functions, and is the one the
-- web door shows), leaving out anything an extension installed there.
create temp view ours as
  select c.oid, n.nspname || '.' || c.relname as name, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.reloptions
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('public', 'notify', 'notify_api') and c.relkind in ('r', 'p', 'v', 'm', 'f', 'S')
    and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e');
create temp view our_functions as
  select p.oid, n.nspname || '.' || p.proname || '(' || replace(oidvectortypes(p.proargtypes), ', ', ',') || ')' as name,
         p.prosecdef, p.proconfig
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in ('public', 'notify', 'notify_api')
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');
-- The functions the website's logins may run. Must match supabase/web-callable.json;
-- scripts/supabase-migrations.test.mjs checks that it does.
create temp table web_callable (role text, name text);
insert into web_callable values
  ('anon', 'notify_api.notify_add(text,text,text,text)'),
  ('anon', 'notify_api.notify_confirm(text,text)'),
  ('anon', 'notify_api.notify_leave(text,text)'),
  ('anon', 'notify_api.notify_tidy(text)');
-- the temp objects above live in pg_temp, not in our schemas, so they are not counted

select ok((select count(*) from ours where relkind in ('r', 'p')) >= 5, 'our tables are found (if not, has a schema moved?)');

select is_empty($$ select name from ours where relkind in ('r', 'p') and not relrowsecurity $$,
  'every table of ours has row rules on');
select is_empty($$ select name from ours where relkind in ('r', 'p') and not relforcerowsecurity $$,
  'every table of ours has row rules forced, so even its owner is held to them');

select is_empty($$
  select o.name || ' → ' || r.role from ours o cross join (values ('anon'), ('authenticated'), ('service_role')) r(role)
  where (o.relkind <> 'S' and has_table_privilege(r.role, o.oid, 'select,insert,update,delete,truncate,references,trigger'))
     or (o.relkind = 'S' and has_sequence_privilege(r.role, o.oid, 'usage,select,update'))
$$, 'no key can read, change or empty any table, view or counter of ours');

select set_eq($$ select name from our_functions where has_function_privilege('anon', oid, 'execute') $$,
  $$ select name from web_callable where role = 'anon' $$,
  'the publishable key can run exactly the functions web-callable.json names');
select set_eq($$ select name from our_functions where has_function_privilege('authenticated', oid, 'execute') $$,
  $$ select name from web_callable where role = 'authenticated' $$,
  'a signed-in web visitor can run exactly the functions web-callable.json names');
select is_empty($$ select name from our_functions where has_function_privilege('service_role', oid, 'execute') $$,
  'the secret key can run none of our functions (nothing of ours uses it)');

select is_empty($$
  select name from our_functions
  where prosecdef and not coalesce(proconfig @> array['search_path=""'] or proconfig @> array['search_path='], false)
$$, 'every function that runs with its maker''s rights has an empty search path, so it cannot be tricked into someone else''s table');

select is_empty($$
  select name from ours
  where relkind = 'v' and not coalesce(reloptions && array['security_invoker=true', 'security_invoker=on'], false)
$$, 'every view of ours reads with the reader''s rights, not its maker''s');

-- Anything added later starts closed: make one of each now, as the migrations' login does.
create table public.zz_probe_table (id int);
create function public.zz_probe_fn() returns int language sql as $$ select 1 $$;
create schema zz_probe_schema;
create function zz_probe_schema.zz_probe_fn() returns int language sql as $$ select 1 $$;
select is_empty($$
  select what || ' → ' || r.role from (values ('anon'), ('authenticated'), ('service_role')) r(role),
  lateral (
    select 'a new table in public' as what where has_table_privilege(r.role, 'public.zz_probe_table', 'select,insert,update,delete')
    union all
    select 'a new function in public' where has_function_privilege(r.role, 'public.zz_probe_fn()', 'execute')
    union all
    select 'a new function in a new schema' where has_function_privilege(r.role, 'zz_probe_schema.zz_probe_fn()', 'execute')
  ) x
$$, 'a table or function made later starts closed to every key');

select * from finish();
rollback;
