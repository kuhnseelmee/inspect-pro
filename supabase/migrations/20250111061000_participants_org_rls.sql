alter table public.participants add column if not exists org_id uuid references public.organizations(id) on delete cascade;

create index if not exists participants_org_id_idx on public.participants (org_id);

create trigger set_org_id_participants
before insert on public.participants
for each row execute function public.set_org_id();

create or replace function public.can_access_participant(p_participant_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.participants p
    left join public.staff s on s.user_id = auth.uid() and s.org_id = p.org_id
    where p.id = p_participant_id
      and p.org_id = public.current_org_id()
      and (
        public.is_org_admin(p.org_id)
        or public.has_role('care_coordinator', p.org_id)
        or (s.id is not null and p.assigned_staff_ids ? s.id::text)
      )
  );
$$;

drop policy if exists participants_select on public.participants;
drop policy if exists participants_insert on public.participants;
drop policy if exists participants_update on public.participants;
drop policy if exists participants_delete on public.participants;

create policy participants_select on public.participants
  for select to authenticated
  using (public.is_org_member(org_id) and public.can_access_participant(id));

create policy participants_insert on public.participants
  for insert to authenticated
  with check (public.is_org_member(org_id));

create policy participants_update on public.participants
  for update to authenticated
  using (public.is_org_member(org_id) and public.can_access_participant(id))
  with check (public.is_org_member(org_id));

create policy participants_delete on public.participants
  for delete to authenticated
  using (public.is_org_admin(org_id));
