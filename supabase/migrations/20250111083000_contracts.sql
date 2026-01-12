create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  staff_id uuid references public.staff(id) on delete cascade,
  contract_type text not null,
  status text not null default 'active',
  title text,
  description text,
  start_date date,
  end_date date,
  hourly_rate numeric,
  weekly_hours integer,
  total_value numeric,
  payment_terms text,
  special_conditions text,
  document_url text,
  signed_date timestamptz,
  signed_by uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists contracts_org_staff_idx on public.contracts (org_id, staff_id);
create index if not exists contracts_org_status_idx on public.contracts (org_id, status);
create index if not exists contracts_staff_idx on public.contracts (staff_id);

create trigger set_updated_date_contracts
before update on public.contracts
for each row execute function public.set_updated_date();

alter table public.contracts enable row level security;

drop policy if exists contracts_select on public.contracts;
drop policy if exists contracts_insert on public.contracts;
drop policy if exists contracts_update on public.contracts;
drop policy if exists contracts_delete on public.contracts;

create policy contracts_select on public.contracts
  for select to authenticated
  using (true);

create policy contracts_insert on public.contracts
  for insert to authenticated
  with check (true);

create policy contracts_update on public.contracts
  for update to authenticated
  using (true)
  with check (true);

create policy contracts_delete on public.contracts
  for delete to authenticated
  using (true);