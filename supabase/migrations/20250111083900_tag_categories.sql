create table if not exists public.tag_categories (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  name text not null,
  description text,
  color text,
  icon text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists tag_categories_org_active_idx on public.tag_categories (org_id, is_active);
create index if not exists tag_categories_org_sort_idx on public.tag_categories (org_id, sort_order);

create trigger set_updated_date_tag_categories
before update on public.tag_categories
for each row execute function public.set_updated_date();

alter table public.tag_categories enable row level security;

drop policy if exists tag_categories_select on public.tag_categories;
drop policy if exists tag_categories_insert on public.tag_categories;
drop policy if exists tag_categories_update on public.tag_categories;
drop policy if exists tag_categories_delete on public.tag_categories;

create policy tag_categories_select on public.tag_categories
  for select to authenticated
  using (true);

create policy tag_categories_insert on public.tag_categories
  for insert to authenticated
  with check (true);

create policy tag_categories_update on public.tag_categories
  for update to authenticated
  using (true)
  with check (true);

create policy tag_categories_delete on public.tag_categories
  for delete to authenticated
  using (true);