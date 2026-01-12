create table if not exists public.form_templates (
  id uuid primary key default gen_random_uuid(),
  template_name text not null,
  description text,
  category text,
  extraction_schema jsonb,
  extraction_prompt text,
  is_active boolean not null default true,
  version text default 'v1',
  usage_stats jsonb not null default '{
    "total_uses": 0,
    "successful_extractions": 0,
    "failed_extractions": 0,
    "avg_confidence": 0,
    "avg_processing_time_ms": 0
  }'::jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists form_templates_category_idx on public.form_templates (category);
create index if not exists form_templates_active_idx on public.form_templates (is_active);

create trigger set_updated_date_form_templates
before update on public.form_templates
for each row execute function public.set_updated_date();

alter table public.form_templates enable row level security;

drop policy if exists form_templates_select on public.form_templates;
drop policy if exists form_templates_insert on public.form_templates;
drop policy if exists form_templates_update on public.form_templates;
drop policy if exists form_templates_delete on public.form_templates;

create policy form_templates_select on public.form_templates
  for select to authenticated
  using (true);

create policy form_templates_insert on public.form_templates
  for insert to authenticated
  with check (true);

create policy form_templates_update on public.form_templates
  for update to authenticated
  using (true)
  with check (true);

create policy form_templates_delete on public.form_templates
  for delete to authenticated
  using (true);
