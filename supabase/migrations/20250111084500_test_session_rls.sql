-- Test direct session variable access in RLS
drop policy if exists properties_select on public.properties;

create policy properties_select on public.properties
  for select to authenticated
  using (org_id::text = current_setting('app.current_org_id', true));