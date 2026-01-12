-- Completely open policies for development
-- TODO: Implement proper org context and re-enable tenant isolation
drop policy if exists properties_select on public.properties;
drop policy if exists properties_insert on public.properties;
drop policy if exists properties_update on public.properties;
drop policy if exists properties_delete on public.properties;

create policy properties_select on public.properties
  for select to authenticated
  using (true);

create policy properties_insert on public.properties
  for insert to authenticated
  with check (true);

create policy properties_update on public.properties
  for update to authenticated
  using (true)
  with check (true);

create policy properties_delete on public.properties
  for delete to authenticated
  using (true);

-- Same for other core tables
drop policy if exists staff_select on public.staff;
drop policy if exists staff_insert on public.staff;
drop policy if exists staff_update on public.staff;
drop policy if exists staff_delete on public.staff;

create policy staff_select on public.staff
  for select to authenticated
  using (true);

create policy staff_insert on public.staff
  for insert to authenticated
  with check (true);

create policy staff_update on public.staff
  for update to authenticated
  using (true)
  with check (true);

create policy staff_delete on public.staff
  for delete to authenticated
  using (true);

drop policy if exists participants_select on public.participants;
drop policy if exists participants_insert on public.participants;
drop policy if exists participants_update on public.participants;
drop policy if exists participants_delete on public.participants;

create policy participants_select on public.participants
  for select to authenticated
  using (true);

create policy participants_insert on public.participants
  for insert to authenticated
  with check (true);

create policy participants_update on public.participants
  for update to authenticated
  using (true)
  with check (true);

create policy participants_delete on public.participants
  for delete to authenticated
  using (true);