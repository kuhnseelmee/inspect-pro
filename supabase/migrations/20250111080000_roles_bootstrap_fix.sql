create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_full_name text;
  v_org_name text;
  v_role_id uuid;
  v_permissions_role text;
  v_role_name text;
begin
  -- Ensure core roles exist (seed.sql normally does this).
  insert into public.roles (name, description)
  values
    ('super_admin', 'Full access across org'),
    ('org_admin', 'Org administrator'),
    ('care_coordinator', 'Care coordination'),
    ('support_worker', 'Support worker'),
    ('auditor', 'Audit read access'),
    ('readonly', 'Read-only access'),
    ('participant_portal', 'Participant portal (future)')
  on conflict (name) do nothing;

  v_full_name := coalesce(new.raw_user_meta_data->>'full_name', new.email);
  v_org_name := coalesce(new.raw_user_meta_data->>'organization', v_full_name || '''s Org');

  insert into public.organizations (name, created_by)
  values (v_org_name, new.id)
  returning id into v_org_id;

  v_permissions_role := coalesce(new.raw_user_meta_data->>'permissions_role', new.raw_user_meta_data->>'role', 'admin');

  -- Legacy compatibility: some UI flows still use "admin".
  v_role_name := coalesce(new.raw_user_meta_data->>'role', 'org_admin');
  if v_role_name = 'admin' then
    v_role_name := 'org_admin';
  end if;

  insert into public.profiles (
    id,
    org_id,
    full_name,
    role,
    permissions_role,
    phone,
    organization,
    email,
    account_type
  )
  values (
    new.id,
    v_org_id,
    v_full_name,
    v_role_name,
    v_permissions_role,
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'organization',
    new.email,
    new.raw_user_meta_data->>'account_type'
  )
  on conflict (id) do update
    set org_id = excluded.org_id,
        full_name = excluded.full_name,
        role = excluded.role,
        permissions_role = excluded.permissions_role,
        phone = excluded.phone,
        organization = excluded.organization,
        email = excluded.email,
        account_type = excluded.account_type;

  select id into v_role_id from public.roles where name = v_role_name;
  if v_role_id is null then
    select id into v_role_id from public.roles where name = 'org_admin';
  end if;

  if v_role_id is not null then
    insert into public.user_roles (user_id, role_id, org_id)
    values (new.id, v_role_id, v_org_id)
    on conflict do nothing;
  end if;

  return new;
end;
$$;

-- Backfill: ensure every profile has org membership.
-- Prefer the profile's role (legacy 'admin' maps to 'org_admin'), fallback to 'org_admin'.
with memberships as (
  select
    p.id as user_id,
    p.org_id,
    coalesce(r_pref.id, r_admin.id) as role_id
  from public.profiles p
  join public.roles r_admin on r_admin.name = 'org_admin'
  left join public.roles r_pref on r_pref.name = case
    when p.role = 'admin' then 'org_admin'
    else p.role
  end
  left join public.user_roles ur on ur.user_id = p.id and ur.org_id = p.org_id
  where p.org_id is not null
    and ur.user_id is null
)
insert into public.user_roles (user_id, role_id, org_id)
select user_id, role_id, org_id
from memberships;
