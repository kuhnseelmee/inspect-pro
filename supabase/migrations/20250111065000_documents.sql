create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade default public.current_org_id(),
  related_entity_type text,
  related_entity_id uuid,
  document_type text not null default 'other',
  title text,
  description text,
  tags jsonb not null default '[]'::jsonb,
  file_url text,
  file_name text,
  file_size bigint,
  file_type text,
  uploaded_by text,
  uploaded_by_user_id uuid references auth.users(id) on delete set null default auth.uid(),
  uploaded_at timestamptz not null default now(),
  issue_date date,
  expiry_date date,
  access_level text not null default 'admin_only',
  ai_enabled boolean not null default false,
  ai_analysis jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists documents_org_uploaded_at_idx on public.documents (org_id, uploaded_at desc);
create index if not exists documents_org_type_idx on public.documents (org_id, document_type);
create index if not exists documents_related_idx on public.documents (org_id, related_entity_type, related_entity_id);
create index if not exists documents_tags_gin_idx on public.documents using gin (tags);

create or replace function public.set_document_defaults()
returns trigger
language plpgsql
as $$
begin
  if new.uploaded_by_user_id is null then
    new.uploaded_by_user_id := auth.uid();
  end if;

  if new.org_id is null then
    new.org_id := public.current_org_id();
  end if;

  if new.uploaded_at is null then
    new.uploaded_at := now();
  end if;

  return new;
end;
$$;

drop trigger if exists set_documents_defaults_trigger on public.documents;
create trigger set_documents_defaults_trigger
before insert on public.documents
for each row execute function public.set_document_defaults();

create trigger set_updated_date_documents
before update on public.documents
for each row execute function public.set_updated_date();

alter table public.documents enable row level security;

drop policy if exists documents_select on public.documents;
drop policy if exists documents_insert on public.documents;
drop policy if exists documents_update on public.documents;
drop policy if exists documents_delete on public.documents;

create policy documents_select on public.documents
  for select to authenticated
  using (
    public.is_org_member(org_id)
    and (
      access_level <> 'admin_only'
      or public.is_org_admin(org_id)
      or uploaded_by_user_id = auth.uid()
    )
  );

create policy documents_insert on public.documents
  for insert to authenticated
  with check (
    public.is_org_member(org_id)
  );

create policy documents_update on public.documents
  for update to authenticated
  using (
    public.is_org_admin(org_id)
    or uploaded_by_user_id = auth.uid()
  )
  with check (
    public.is_org_admin(org_id)
    or uploaded_by_user_id = auth.uid()
  );

create policy documents_delete on public.documents
  for delete to authenticated
  using (
    public.is_org_admin(org_id)
    or uploaded_by_user_id = auth.uid()
  );
