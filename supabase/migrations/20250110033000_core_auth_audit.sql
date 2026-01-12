create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  org_id uuid references public.organizations(id) on delete set null,
  full_name text,
  role text,
  permissions_role text,
  phone text,
  organization text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid references auth.users(id) on delete cascade,
  role_id uuid references public.roles(id) on delete cascade,
  org_id uuid references public.organizations(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id, org_id)
);

create index user_roles_org_id_idx on public.user_roles (org_id);
create index user_roles_user_id_idx on public.user_roles (user_id);

create table public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid references public.roles(id) on delete cascade,
  resource text not null,
  action text not null,
  allowed boolean not null default true,
  created_at timestamptz not null default now(),
  unique (role_id, resource, action)
);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  ts timestamptz not null default now(),
  org_id uuid references public.organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_role text,
  ip text,
  user_agent text,
  action text not null,
  entity text not null,
  entity_id text,
  request_id uuid not null default gen_random_uuid(),
  outcome text not null,
  before jsonb,
  after jsonb,
  diff jsonb,
  reason text,
  prev_hash text,
  hash text not null
);

create index audit_log_org_ts_idx on public.audit_log (org_id, ts desc);
create index audit_log_actor_ts_idx on public.audit_log (actor_user_id, ts desc);
create index audit_log_entity_idx on public.audit_log (entity, entity_id);

create or replace function public.is_org_member(p_org_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.org_id = p_org_id
  );
$$;

create or replace function public.has_role(p_role text, p_org_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid()
      and ur.org_id = p_org_id
      and r.name = p_role
  );
$$;

create or replace function public.is_org_admin(p_org_id uuid)
returns boolean
language sql
stable
as $$
  select public.has_role('org_admin', p_org_id)
     or public.has_role('super_admin', p_org_id);
$$;

create or replace function public.can_read_audit_log(p_org_id uuid)
returns boolean
language sql
stable
as $$
  select public.has_role('super_admin', p_org_id)
     or public.has_role('org_admin', p_org_id)
     or public.has_role('auditor', p_org_id);
$$;

create or replace function public.audit_log_set_hash()
returns trigger
language plpgsql
as $$
declare
  v_prev text;
  v_payload jsonb;
begin
  select hash
    into v_prev
    from public.audit_log
    where org_id = new.org_id
    order by ts desc, id desc
    limit 1;

  new.prev_hash = coalesce(v_prev, '');
  v_payload = to_jsonb(new) - 'hash' - 'prev_hash';
  new.hash = encode(digest(coalesce(new.prev_hash, '') || v_payload::text, 'sha256'), 'hex');
  return new;
end;
$$;

create or replace function public.audit_log_immutable()
returns trigger
language plpgsql
as $$
begin
  raise exception 'audit_log is append-only';
end;
$$;

create trigger set_updated_at_organizations
before update on public.organizations
for each row execute function public.set_updated_at();

create trigger set_updated_at_profiles
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger audit_log_hash_trigger
before insert on public.audit_log
for each row execute function public.audit_log_set_hash();

create trigger audit_log_immutable_trigger
before update or delete on public.audit_log
for each row execute function public.audit_log_immutable();

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.audit_log enable row level security;

create policy organizations_select on public.organizations
  for select to authenticated
  using (created_by = auth.uid() or public.is_org_member(id));

create policy organizations_insert on public.organizations
  for insert to authenticated
  with check (created_by = auth.uid());

create policy organizations_update on public.organizations
  for update to authenticated
  using (public.is_org_admin(id))
  with check (public.is_org_admin(id));

create policy organizations_delete on public.organizations
  for delete to authenticated
  using (public.has_role('super_admin', id));

create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_org_admin(org_id));

create policy profiles_insert on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_org_admin(org_id))
  with check (id = auth.uid() or public.is_org_admin(org_id));

create policy roles_select on public.roles
  for select to authenticated
  using (true);

create policy user_roles_select on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.is_org_admin(org_id));

create policy user_roles_insert on public.user_roles
  for insert to authenticated
  with check (public.is_org_admin(org_id));

create policy user_roles_update on public.user_roles
  for update to authenticated
  using (public.is_org_admin(org_id))
  with check (public.is_org_admin(org_id));

create policy user_roles_delete on public.user_roles
  for delete to authenticated
  using (public.is_org_admin(org_id));

create policy role_permissions_select on public.role_permissions
  for select to authenticated
  using (true);

create policy audit_log_select on public.audit_log
  for select to authenticated
  using (public.can_read_audit_log(org_id));

create policy audit_log_insert on public.audit_log
  for insert to authenticated
  with check (actor_user_id = auth.uid());
