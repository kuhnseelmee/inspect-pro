create table if not exists public.document_templates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  name text not null,
  description text,
  template_type text not null,
  content_blocks jsonb not null default '[]'::jsonb,
  variables jsonb not null default '{}'::jsonb,
  styles jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  version integer not null default 1,
  parent_template_id uuid references public.document_templates(id) on delete set null,
  usage_count integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists document_templates_org_active_idx on public.document_templates (org_id, is_active);
create index if not exists document_templates_type_idx on public.document_templates (template_type);
create index if not exists document_templates_parent_idx on public.document_templates (parent_template_id);

create trigger set_updated_date_document_templates
before update on public.document_templates
for each row execute function public.set_updated_date();

alter table public.document_templates enable row level security;

drop policy if exists document_templates_select on public.document_templates;
drop policy if exists document_templates_insert on public.document_templates;
drop policy if exists document_templates_update on public.document_templates;
drop policy if exists document_templates_delete on public.document_templates;

create policy document_templates_select on public.document_templates
  for select to authenticated
  using (true);

create policy document_templates_insert on public.document_templates
  for insert to authenticated
  with check (true);

create policy document_templates_update on public.document_templates
  for update to authenticated
  using (true)
  with check (true);

create policy document_templates_delete on public.document_templates
  for delete to authenticated
  using (true);