alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists account_type text;

create or replace function public.current_org_id()
returns uuid
language sql
stable
as $$
  select coalesce(
    (select org_id from public.profiles where id = auth.uid()),
    (select org_id from public.user_roles where user_id = auth.uid() limit 1)
  );
$$;

create or replace function public.current_user_email()
returns text
language sql
stable
as $$
  select email from public.profiles where id = auth.uid();
$$;

create or replace function public.set_org_id()
returns trigger
language plpgsql
as $$
begin
  if new.org_id is null then
    new.org_id := public.current_org_id();
  end if;
  return new;
end;
$$;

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
begin
  v_full_name := coalesce(new.raw_user_meta_data->>'full_name', new.email);
  v_org_name := coalesce(new.raw_user_meta_data->>'organization', v_full_name || '''s Org');

  insert into public.organizations (name, created_by)
  values (v_org_name, new.id)
  returning id into v_org_id;

  v_permissions_role := coalesce(new.raw_user_meta_data->>'permissions_role', new.raw_user_meta_data->>'role', 'admin');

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
    coalesce(new.raw_user_meta_data->>'role', 'org_admin'),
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

  select id into v_role_id from public.roles where name = 'org_admin';
  if v_role_id is not null then
    insert into public.user_roles (user_id, role_id, org_id)
    values (new.id, v_role_id, v_org_id)
    on conflict do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
