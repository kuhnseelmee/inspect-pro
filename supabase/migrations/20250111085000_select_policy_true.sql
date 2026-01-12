-- Change SELECT policy to use true for all authenticated users
drop policy if exists properties_select on public.properties;

create policy properties_select on public.properties
  for select to authenticated
  using (true);