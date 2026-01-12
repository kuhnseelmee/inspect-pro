create table if not exists public.entry_notices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  property_id uuid references public.properties(id) on delete cascade,
  notice_type text not null default 'entry',
  status text not null default 'draft',
  tenant_name text,
  tenant_address text,
  entry_date date,
  entry_time_start time,
  entry_time_end time,
  entry_purpose text,
  entry_reason text,
  lessor_name text,
  lessor_address text,
  notice_date date not null default current_date,
  expiry_date date,
  special_instructions text,
  contact_details jsonb,
  attachments jsonb not null default '[]'::jsonb,
  generated_pdf_url text,
  sent_via_email boolean not null default false,
  sent_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists entry_notices_org_property_idx on public.entry_notices (org_id, property_id);
create index if not exists entry_notices_org_status_idx on public.entry_notices (org_id, status);
create index if not exists entry_notices_entry_date_idx on public.entry_notices (entry_date);

create trigger set_updated_date_entry_notices
before update on public.entry_notices
for each row execute function public.set_updated_date();

alter table public.entry_notices enable row level security;

drop policy if exists entry_notices_select on public.entry_notices;
drop policy if exists entry_notices_insert on public.entry_notices;
drop policy if exists entry_notices_update on public.entry_notices;
drop policy if exists entry_notices_delete on public.entry_notices;

create policy entry_notices_select on public.entry_notices
  for select to authenticated
  using (true);

create policy entry_notices_insert on public.entry_notices
  for insert to authenticated
  with check (true);

create policy entry_notices_update on public.entry_notices
  for update to authenticated
  using (true)
  with check (true);

create policy entry_notices_delete on public.entry_notices
  for delete to authenticated
  using (true);