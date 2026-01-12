create table if not exists public.leases (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade default public.current_org_id(),
  property_id uuid,
  lease_number text,
  status text default 'active',
  lease_start_date date,
  lease_end_date date,
  rent_amount numeric,
  rent_frequency text,
  bond_amount numeric,
  tenant_ids jsonb not null default '[]'::jsonb,
  lessor_name text,
  notes text,
  document_ids jsonb not null default '[]'::jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists leases_org_start_idx on public.leases (org_id, lease_start_date desc);
create index if not exists leases_org_property_idx on public.leases (org_id, property_id);
create index if not exists leases_org_status_idx on public.leases (org_id, status);

create trigger set_updated_date_leases
before update on public.leases
for each row execute function public.set_updated_date();

alter table public.leases enable row level security;

drop policy if exists leases_select on public.leases;
drop policy if exists leases_insert on public.leases;
drop policy if exists leases_update on public.leases;
drop policy if exists leases_delete on public.leases;

create policy leases_select on public.leases
  for select to authenticated
  using (public.is_org_admin(org_id));

create policy leases_insert on public.leases
  for insert to authenticated
  with check (public.is_org_admin(org_id));

create policy leases_update on public.leases
  for update to authenticated
  using (public.is_org_admin(org_id))
  with check (public.is_org_admin(org_id));

create policy leases_delete on public.leases
  for delete to authenticated
  using (public.is_org_admin(org_id));
