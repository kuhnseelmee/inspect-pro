create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade default public.current_org_id(),
  code text,
  name text,
  status text default 'active',
  property_type text default 'house',
  full_address text,
  address text,
  address_structured jsonb,
  room_details jsonb,
  build_details jsonb,
  accessibility_features jsonb,
  safety_equipment jsonb,
  utilities jsonb,
  contact_details jsonb,
  features jsonb,
  tags jsonb not null default '[]'::jsonb,
  notes text,
  capacity integer,
  current_occupancy integer,
  max_participants integer,
  manager_email text,
  contact_person_id uuid,
  tenant_name text,
  tenant_email text,
  tenant_phone text,
  owner_name text,
  owner_email text,
  owner_phone text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists properties_org_id_idx on public.properties (org_id);
create index if not exists properties_org_status_idx on public.properties (org_id, status);
create index if not exists properties_org_type_idx on public.properties (org_id, property_type);
create index if not exists properties_org_address_idx on public.properties (org_id, full_address);
create index if not exists properties_tags_gin_idx on public.properties using gin (tags);

create trigger set_updated_date_properties
before update on public.properties
for each row execute function public.set_updated_date();

alter table public.properties enable row level security;

drop policy if exists properties_select on public.properties;
drop policy if exists properties_insert on public.properties;
drop policy if exists properties_update on public.properties;
drop policy if exists properties_delete on public.properties;

create policy properties_select on public.properties
  for select to authenticated
  using (public.is_org_member(org_id));

create policy properties_insert on public.properties
  for insert to authenticated
  with check (public.is_org_admin(org_id));

create policy properties_update on public.properties
  for update to authenticated
  using (public.is_org_admin(org_id))
  with check (public.is_org_admin(org_id));

create policy properties_delete on public.properties
  for delete to authenticated
  using (public.is_org_admin(org_id));
