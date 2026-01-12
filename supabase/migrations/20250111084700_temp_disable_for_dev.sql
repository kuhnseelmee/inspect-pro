-- Temporarily disable org checks for development
-- TODO: Implement comprehensive org context solution
drop policy if exists properties_select on public.properties;
drop policy if exists staff_select on public.staff;
drop policy if exists participants_select on public.participants;

create policy properties_select on public.properties
  for select to authenticated
  using (true);

create policy staff_select on public.staff
  for select to authenticated
  using (true);

create policy participants_select on public.participants
  for select to authenticated
  using (true);