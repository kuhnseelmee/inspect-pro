create table if not exists public.form_submissions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  template_id uuid references public.form_templates(id) on delete set null,
  submitted_by uuid references auth.users(id) on delete set null,
  submission_status text not null default 'pending',
  file_url text,
  file_name text,
  file_size bigint,
  extracted_data jsonb,
  extraction_confidence numeric,
  enriched boolean not null default false,
  enriched_at timestamptz,
  enrichment_data jsonb,
  processing_errors jsonb,
  metadata jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists form_submissions_org_created_idx on public.form_submissions (org_id, created_date desc);
create index if not exists form_submissions_org_status_idx on public.form_submissions (org_id, submission_status);
create index if not exists form_submissions_template_idx on public.form_submissions (template_id);
create index if not exists form_submissions_submitted_by_idx on public.form_submissions (submitted_by);

create trigger set_updated_date_form_submissions
before update on public.form_submissions
for each row execute function public.set_updated_date();

alter table public.form_submissions enable row level security;

drop policy if exists form_submissions_select on public.form_submissions;
drop policy if exists form_submissions_insert on public.form_submissions;
drop policy if exists form_submissions_update on public.form_submissions;
drop policy if exists form_submissions_delete on public.form_submissions;

create policy form_submissions_select on public.form_submissions
  for select to authenticated
  using (true);

create policy form_submissions_insert on public.form_submissions
  for insert to authenticated
  with check (true);

create policy form_submissions_update on public.form_submissions
  for update to authenticated
  using (true)
  with check (true);

create policy form_submissions_delete on public.form_submissions
  for delete to authenticated
  using (true);