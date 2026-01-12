-- Restore proper RLS policies with session-based org context

-- Properties
drop policy if exists properties_select on public.properties;
drop policy if exists properties_insert on public.properties;
drop policy if exists properties_update on public.properties;
drop policy if exists properties_delete on public.properties;

create policy properties_select on public.properties
  for select to authenticated
  using (org_id = public.current_org_id());

create policy properties_insert on public.properties
  for insert to authenticated
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy properties_update on public.properties
  for update to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id))
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy properties_delete on public.properties
  for delete to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));

-- Staff
drop policy if exists staff_select on public.staff;
drop policy if exists staff_insert on public.staff;
drop policy if exists staff_update on public.staff;
drop policy if exists staff_delete on public.staff;

create policy staff_select on public.staff
  for select to authenticated
  using (org_id = public.current_org_id());

create policy staff_insert on public.staff
  for insert to authenticated
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy staff_update on public.staff
  for update to authenticated
  using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

create policy staff_delete on public.staff
  for delete to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));

-- Participants
drop policy if exists participants_select on public.participants;
drop policy if exists participants_insert on public.participants;
drop policy if exists participants_update on public.participants;
drop policy if exists participants_delete on public.participants;

create policy participants_select on public.participants
  for select to authenticated
  using (
    org_id = public.current_org_id()
    and (
      public.is_org_admin(org_id)
      or public.has_role('care_coordinator', org_id)
      or exists (
        select 1
        from public.staff s
        where s.user_id = auth.uid()
          and s.org_id = participants.org_id
          and participants.assigned_staff_ids ? s.id::text
      )
    )
  );

create policy participants_insert on public.participants
  for insert to authenticated
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy participants_update on public.participants
  for update to authenticated
  using (
    org_id = public.current_org_id()
    and (
      public.is_org_admin(org_id)
      or public.has_role('care_coordinator', org_id)
      or exists (
        select 1
        from public.staff s
        where s.user_id = auth.uid()
          and s.org_id = participants.org_id
          and participants.assigned_staff_ids ? s.id::text
      )
    )
  )
  with check (org_id = public.current_org_id());

create policy participants_delete on public.participants
  for delete to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));

-- Contacts
drop policy if exists contacts_select on public.contacts;
drop policy if exists contacts_insert on public.contacts;
drop policy if exists contacts_update on public.contacts;
drop policy if exists contacts_delete on public.contacts;

create policy contacts_select on public.contacts
  for select to authenticated
  using (org_id = public.current_org_id());

create policy contacts_insert on public.contacts
  for insert to authenticated
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy contacts_update on public.contacts
  for update to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id))
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy contacts_delete on public.contacts
  for delete to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));

-- Work Orders
drop policy if exists work_orders_select on public.work_orders;
drop policy if exists work_orders_insert on public.work_orders;
drop policy if exists work_orders_update on public.work_orders;
drop policy if exists work_orders_delete on public.work_orders;

create policy work_orders_select on public.work_orders
  for select to authenticated
  using (org_id = public.current_org_id());

create policy work_orders_insert on public.work_orders
  for insert to authenticated
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy work_orders_update on public.work_orders
  for update to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id))
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy work_orders_delete on public.work_orders
  for delete to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));

-- Leases
drop policy if exists leases_select on public.leases;
drop policy if exists leases_insert on public.leases;
drop policy if exists leases_update on public.leases;
drop policy if exists leases_delete on public.leases;

create policy leases_select on public.leases
  for select to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy leases_insert on public.leases
  for insert to authenticated
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy leases_update on public.leases
  for update to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id))
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy leases_delete on public.leases
  for delete to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));

-- Tenancy Agreements
drop policy if exists tenancy_agreements_select on public.tenancy_agreements;
drop policy if exists tenancy_agreements_insert on public.tenancy_agreements;
drop policy if exists tenancy_agreements_update on public.tenancy_agreements;
drop policy if exists tenancy_agreements_delete on public.tenancy_agreements;

create policy tenancy_agreements_select on public.tenancy_agreements
  for select to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy tenancy_agreements_insert on public.tenancy_agreements
  for insert to authenticated
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy tenancy_agreements_update on public.tenancy_agreements
  for update to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id))
  with check (org_id = public.current_org_id() and public.is_org_admin(org_id));

create policy tenancy_agreements_delete on public.tenancy_agreements
  for delete to authenticated
  using (org_id = public.current_org_id() and public.is_org_admin(org_id));