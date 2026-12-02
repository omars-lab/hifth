-- Let the "tell me when the Mac app is out" list reach its database through the web door
-- (decision notify-list-data-door, option A; docs/issues/notify-list-data-door.md).
--
-- Until now the list's four functions sat in `public`, next to the outside library's tables, and
-- the web door (Supabase's Data API) was off to keep that library shut. So no call from the site
-- could land. This moves the four functions to a schema of their own, `notify_api`, which holds
-- them and nothing else: no table, no view. The door is switched on showing only that schema
-- (config.toml, [api] schemas), and the store check (make qul-store-check) fails if anything else
-- appears there.
--
-- A new file, not an edit of 20261113000001 and 20261119000001: those two were applied to the
-- real project on 2026-11-29, so an edit to them would never run there. It runs after
-- 20261201000001 and 20261201000002 (the secret key closed, the tools' own logins), which still
-- name the four functions under `public`.
--
-- The rows themselves stay in `notify`, which the door does not show. Moving a function keeps
-- its body, its owner and its rights; the rights are set again below, the secret key's too, so
-- this file says, on its own, who may run each one.

create schema if not exists notify_api;
revoke all on schema notify_api from public, anon, authenticated;
grant usage on schema notify_api to anon;
-- A function added here later runs for nobody until it is granted by name.
alter default privileges in schema notify_api revoke execute on functions from public;

alter function public.notify_add(text, text, text, text) set schema notify_api;
alter function public.notify_confirm(text, text) set schema notify_api;
alter function public.notify_leave(text, text) set schema notify_api;
alter function public.notify_tidy(text) set schema notify_api;

revoke all on function notify_api.notify_add(text, text, text, text) from public, anon, authenticated, service_role;
revoke all on function notify_api.notify_confirm(text, text) from public, anon, authenticated, service_role;
revoke all on function notify_api.notify_leave(text, text) from public, anon, authenticated, service_role;
revoke all on function notify_api.notify_tidy(text) from public, anon, authenticated, service_role;
grant execute on function notify_api.notify_add(text, text, text, text) to anon;
grant execute on function notify_api.notify_confirm(text, text) to anon;
grant execute on function notify_api.notify_leave(text, text) to anon;
grant execute on function notify_api.notify_tidy(text) to anon;
