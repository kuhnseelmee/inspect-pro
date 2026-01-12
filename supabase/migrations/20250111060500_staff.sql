create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  staff_name text,
  first_name text,
  last_name text,
  preferred_name text,
  email text,
  phone text,
  mobile_phone text,
  position text,
  emp_basis text,
  status text,
  is_inspector boolean default false,
  contractor_specializations jsonb,
  comments text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists staff_org_id_idx on public.staff (org_id);
create index if not exists staff_user_id_idx on public.staff (user_id);
create index if not exists staff_status_idx on public.staff (org_id, status);

create trigger set_org_id_staff
before insert on public.staff
for each row execute function public.set_org_id();

create trigger set_updated_date_staff
before update on public.staff
for each row execute function public.set_updated_date();

alter table public.staff enable row level security;

drop policy if exists staff_select on public.staff;
drop policy if exists staff_insert on public.staff;
drop policy if exists staff_update on public.staff;
drop policy if exists staff_delete on public.staff;

create policy staff_select on public.staff
  for select to authenticated
  using (public.is_org_member(org_id));

create policy staff_insert on public.staff
  for insert to authenticated
  with check (public.is_org_admin(org_id));

create policy staff_update on public.staff
  for update to authenticated
  using (public.is_org_admin(org_id))
  with check (public.is_org_admin(org_id));

create policy staff_delete on public.staff
  for delete to authenticated
  using (public.is_org_admin(org_id));

