-- Try explicit policy that should definitely work
drop policy if exists properties_select on public.properties;

create policy properties_select on public.properties
  for select to authenticated
  using (auth.uid() is not null);