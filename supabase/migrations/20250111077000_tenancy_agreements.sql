create table if not exists public.tenancy_agreements (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade default public.current_org_id(),
  property_id uuid,
  lease_id uuid,
  status text default 'pending_extraction',
  extracted_data jsonb,
  extraction_confidence numeric,
  file_url text,
  document_id uuid,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists tenancy_agreements_org_created_idx on public.tenancy_agreements (org_id, created_date desc);
create index if not exists tenancy_agreements_org_status_idx on public.tenancy_agreements (org_id, status);
create index if not exists tenancy_agreements_org_property_idx on public.tenancy_agreements (org_id, property_id);

create trigger set_updated_date_tenancy_agreements
before update on public.tenancy_agreements
for each row execute function public.set_updated_date();

alter table public.tenancy_agreements enable row level security;

drop policy if exists tenancy_agreements_select on public.tenancy_agreements;
drop policy if exists tenancy_agreements_insert on public.tenancy_agreements;
drop policy if exists tenancy_agreements_update on public.tenancy_agreements;
drop policy if exists tenancy_agreements_delete on public.tenancy_agreements;

create policy tenancy_agreements_select on public.tenancy_agreements
  for select to authenticated
  using (public.is_org_admin(org_id));

create policy tenancy_agreements_insert on public.tenancy_agreements
  for insert to authenticated
  with check (public.is_org_admin(org_id));

create policy tenancy_agreements_update on public.tenancy_agreements
  for update to authenticated
  using (public.is_org_admin(org_id))
  with check (public.is_org_admin(org_id));

create policy tenancy_agreements_delete on public.tenancy_agreements
  for delete to authenticated
  using (public.is_org_admin(org_id));
