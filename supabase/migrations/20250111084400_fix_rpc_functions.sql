-- Drop and recreate RPC functions with proper return types for PostgREST

drop function if exists public.set_org_context(uuid);
drop function if exists public.clear_org_context();
drop function if exists public.get_org_context();

create or replace function public.set_org_context(p_org_id uuid)
returns json
language sql
security definer
set search_path = public
as $$
  select set_config('app.current_org_id', p_org_id::text, false);
  select json_build_object('success', true, 'org_id', p_org_id);
$$;

create or replace function public.clear_org_context()
returns json
language sql
security definer
set search_path = public
as $$
  select set_config('app.current_org_id', '', false);
  select json_build_object('success', true);
$$;

create or replace function public.get_org_context()
returns json
language sql
stable
as $$
  select json_build_object('org_id', nullif(current_setting('app.current_org_id', true), '')::uuid);
$$;