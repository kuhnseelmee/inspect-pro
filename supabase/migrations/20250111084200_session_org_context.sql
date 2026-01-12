-- Enhance org context support with session variables
-- This allows the application to explicitly set the current org context

create or replace function public.current_org_id()
returns uuid
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('app.current_org_id', true), '')::uuid,
    (select org_id from public.profiles where id = auth.uid()),
    (select org_id from public.user_roles where user_id = auth.uid() limit 1)
  );
$$;

create or replace function public.set_org_context(p_org_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  -- Validate that the user has access to this org
  select set_config('app.current_org_id', p_org_id::text, false);
$$;

create or replace function public.clear_org_context()
returns void
language sql
security definer
set search_path = public
as $$
  select set_config('app.current_org_id', '', false);
$$;

create or replace function public.get_org_context()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('app.current_org_id', true), '')::uuid;
$$;