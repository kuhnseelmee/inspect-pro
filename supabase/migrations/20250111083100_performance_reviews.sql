create table if not exists public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  staff_id uuid references public.staff(id) on delete cascade,
  reviewer_id uuid references auth.users(id) on delete set null,
  review_period_start date,
  review_period_end date,
  review_date date not null default current_date,
  overall_rating text,
  review_type text not null default 'annual',
  strengths jsonb not null default '[]'::jsonb,
  areas_for_improvement jsonb not null default '[]'::jsonb,
  goals jsonb not null default '[]'::jsonb,
  achievements jsonb not null default '[]'::jsonb,
  feedback text,
  reviewer_comments text,
  employee_comments text,
  status text not null default 'draft',
  is_signed boolean not null default false,
  signed_date timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists performance_reviews_org_staff_idx on public.performance_reviews (org_id, staff_id);
create index if not exists performance_reviews_org_date_idx on public.performance_reviews (org_id, review_date desc);
create index if not exists performance_reviews_staff_idx on public.performance_reviews (staff_id);
create index if not exists performance_reviews_reviewer_idx on public.performance_reviews (reviewer_id);

create trigger set_updated_date_performance_reviews
before update on public.performance_reviews
for each row execute function public.set_updated_date();

alter table public.performance_reviews enable row level security;

drop policy if exists performance_reviews_select on public.performance_reviews;
drop policy if exists performance_reviews_insert on public.performance_reviews;
drop policy if exists performance_reviews_update on public.performance_reviews;
drop policy if exists performance_reviews_delete on public.performance_reviews;

create policy performance_reviews_select on public.performance_reviews
  for select to authenticated
  using (true);

create policy performance_reviews_insert on public.performance_reviews
  for insert to authenticated
  with check (true);

create policy performance_reviews_update on public.performance_reviews
  for update to authenticated
  using (true)
  with check (true);

create policy performance_reviews_delete on public.performance_reviews
  for delete to authenticated
  using (true);