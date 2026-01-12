create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade default public.current_org_id(),
  contact_type text,
  status text default 'active',
  first_name text,
  last_name text,
  full_name text,
  organization text,
  primary_email text,
  primary_phone text,
  mobile_phone text,
  address text,
  notes text,
  relationships jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists contacts_org_id_idx on public.contacts (org_id);
create index if not exists contacts_org_type_idx on public.contacts (org_id, contact_type);
create index if not exists contacts_org_status_idx on public.contacts (org_id, status);
create index if not exists contacts_org_name_idx on public.contacts (org_id, full_name);
create index if not exists contacts_tags_gin_idx on public.contacts using gin (tags);

create trigger set_updated_date_contacts
before update on public.contacts
for each row execute function public.set_updated_date();

alter table public.contacts enable row level security;

drop policy if exists contacts_select on public.contacts;
drop policy if exists contacts_insert on public.contacts;
drop policy if exists contacts_update on public.contacts;
drop policy if exists contacts_delete on public.contacts;

create policy contacts_select on public.contacts
  for select to authenticated
  using (public.is_org_member(org_id));

create policy contacts_insert on public.contacts
  for insert to authenticated
  with check (public.is_org_admin(org_id));

create policy contacts_update on public.contacts
  for update to authenticated
  using (public.is_org_admin(org_id))
  with check (public.is_org_admin(org_id));

create policy contacts_delete on public.contacts
  for delete to authenticated
  using (public.is_org_admin(org_id));
