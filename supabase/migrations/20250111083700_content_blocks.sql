create table if not exists public.content_blocks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  name text not null,
  block_type text not null,
  content text,
  properties jsonb not null default '{}'::jsonb,
  is_system boolean not null default false,
  is_active boolean not null default true,
  usage_count integer not null default 0,
  tags jsonb not null default '[]'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists content_blocks_org_active_idx on public.content_blocks (org_id, is_active);
create index if not exists content_blocks_type_idx on public.content_blocks (block_type);
create index if not exists content_blocks_system_idx on public.content_blocks (is_system);
create index if not exists content_blocks_tags_gin_idx on public.content_blocks using gin (tags);

create trigger set_updated_date_content_blocks
before update on public.content_blocks
for each row execute function public.set_updated_date();

alter table public.content_blocks enable row level security;

drop policy if exists content_blocks_select on public.content_blocks;
drop policy if exists content_blocks_insert on public.content_blocks;
drop policy if exists content_blocks_update on public.content_blocks;
drop policy if exists content_blocks_delete on public.content_blocks;

create policy content_blocks_select on public.content_blocks
  for select to authenticated
  using (true);

create policy content_blocks_insert on public.content_blocks
  for insert to authenticated
  with check (true);

create policy content_blocks_update on public.content_blocks
  for update to authenticated
  using (true)
  with check (true);

create policy content_blocks_delete on public.content_blocks
  for delete to authenticated
  using (true);