create table if not exists public.inspections (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  template_id uuid references public.inspection_templates(id) on delete set null,
  property_id uuid references public.properties(id) on delete cascade,
  inspector_id uuid references auth.users(id) on delete set null,
  status text not null default 'scheduled',
  inspection_type text not null default 'routine',
  scheduled_date timestamptz,
  completed_date timestamptz,
  title text,
  description text,
  areas jsonb not null default '[]'::jsonb,
  findings jsonb not null default '[]'::jsonb,
  recommendations jsonb not null default '[]'::jsonb,
  overall_rating text,
  compliance_score integer,
  requires_followup boolean not null default false,
  followup_date timestamptz,
  attachments jsonb not null default '[]'::jsonb,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists inspections_org_scheduled_idx on public.inspections (org_id, scheduled_date desc);
create index if not exists inspections_org_property_idx on public.inspections (org_id, property_id);
create index if not exists inspections_org_status_idx on public.inspections (org_id, status);
create index if not exists inspections_template_idx on public.inspections (template_id);

create trigger set_updated_date_inspections
before update on public.inspections
for each row execute function public.set_updated_date();

alter table public.inspections enable row level security;

drop policy if exists inspections_select on public.inspections;
drop policy if exists inspections_insert on public.inspections;
drop policy if exists inspections_update on public.inspections;
drop policy if exists inspections_delete on public.inspections;

create policy inspections_select on public.inspections
  for select to authenticated
  using (true);

create policy inspections_insert on public.inspections
  for insert to authenticated
  with check (true);

create policy inspections_update on public.inspections
  for update to authenticated
  using (true)
  with check (true);

create policy inspections_delete on public.inspections
  for delete to authenticated
  using (true);