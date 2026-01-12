-- Fix recursive RLS evaluation on participants.
-- The previous policy called can_access_participant(id), which queried participants again,
-- causing stack depth exceeded errors via PostgREST.

-- Keep can_access_participant for future use, but make it SECURITY DEFINER so it can
-- query base tables without being subject to RLS.
create or replace function public.can_access_participant(p_participant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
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
drop policy if exists participants_update on public.participants;

create policy participants_select on public.participants
  for select to authenticated
  using (
    public.is_org_member(org_id)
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

create policy participants_update on public.participants
  for update to authenticated
  using (
    public.is_org_member(org_id)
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
  with check (public.is_org_member(org_id));
