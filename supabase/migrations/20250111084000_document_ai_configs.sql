create table if not exists public.document_ai_configs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  name text not null,
  description text,
  provider text not null default 'openai',
  model text not null,
  api_key_encrypted text,
  temperature numeric default 0.1,
  max_tokens integer default 4000,
  system_prompt text,
  is_active boolean not null default false,
  usage_count integer not null default 0,
  total_tokens_used integer not null default 0,
  last_used_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists document_ai_configs_org_active_idx on public.document_ai_configs (org_id, is_active);
create index if not exists document_ai_configs_provider_idx on public.document_ai_configs (provider);

create trigger set_updated_date_document_ai_configs
before update on public.document_ai_configs
for each row execute function public.set_updated_date();

alter table public.document_ai_configs enable row level security;

drop policy if exists document_ai_configs_select on public.document_ai_configs;
drop policy if exists document_ai_configs_insert on public.document_ai_configs;
drop policy if exists document_ai_configs_update on public.document_ai_configs;
drop policy if exists document_ai_configs_delete on public.document_ai_configs;

create policy document_ai_configs_select on public.document_ai_configs
  for select to authenticated
  using (true);

create policy document_ai_configs_insert on public.document_ai_configs
  for insert to authenticated
  with check (true);

create policy document_ai_configs_update on public.document_ai_configs
  for update to authenticated
  using (true)
  with check (true);

create policy document_ai_configs_delete on public.document_ai_configs
  for delete to authenticated
  using (true);