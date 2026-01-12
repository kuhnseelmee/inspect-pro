create table if not exists public.generated_documents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  template_id uuid references public.document_templates(id) on delete set null,
  participant_id uuid references public.participants(id) on delete set null,
  property_id uuid references public.properties(id) on delete set null,
  title text not null,
  file_url text,
  file_name text,
  file_size bigint,
  generation_status text not null default 'pending',
  variables_used jsonb,
  metadata jsonb,
  error_message text,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists generated_documents_org_created_idx on public.generated_documents (org_id, created_date desc);
create index if not exists generated_documents_template_idx on public.generated_documents (template_id);
create index if not exists generated_documents_participant_idx on public.generated_documents (participant_id);
create index if not exists generated_documents_property_idx on public.generated_documents (property_id);
create index if not exists generated_documents_status_idx on public.generated_documents (generation_status);

create trigger set_updated_date_generated_documents
before update on public.generated_documents
for each row execute function public.set_updated_date();

alter table public.generated_documents enable row level security;

drop policy if exists generated_documents_select on public.generated_documents;
drop policy if exists generated_documents_insert on public.generated_documents;
drop policy if exists generated_documents_update on public.generated_documents;
drop policy if exists generated_documents_delete on public.generated_documents;

create policy generated_documents_select on public.generated_documents
  for select to authenticated
  using (true);

create policy generated_documents_insert on public.generated_documents
  for insert to authenticated
  with check (true);

create policy generated_documents_update on public.generated_documents
  for update to authenticated
  using (true)
  with check (true);

create policy generated_documents_delete on public.generated_documents
  for delete to authenticated
  using (true);