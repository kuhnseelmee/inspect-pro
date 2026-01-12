create or replace function public.jsonb_diff(p_before jsonb, p_after jsonb)
returns jsonb
language plpgsql
immutable
as $$
declare
  v_before jsonb := coalesce(p_before, '{}'::jsonb);
  v_after jsonb := coalesce(p_after, '{}'::jsonb);
  v_key text;
  v_result jsonb := '{}'::jsonb;
begin
  for v_key in
    select key
    from (
      select jsonb_object_keys(v_before) as key
      union
      select jsonb_object_keys(v_after) as key
    ) keys
  loop
    if v_before -> v_key is distinct from v_after -> v_key then
      v_result := v_result || jsonb_build_object(
        v_key,
        jsonb_build_object('from', v_before -> v_key, 'to', v_after -> v_key)
      );
    end if;
  end loop;

  if v_result = '{}'::jsonb then
    return null;
  end if;

  return v_result;
end;
$$;

create or replace function public.insert_audit_log(
  p_org_id uuid,
  p_action text,
  p_entity text,
  p_entity_id text,
  p_before jsonb,
  p_after jsonb
)
returns void
language plpgsql
as $$
declare
  v_headers jsonb;
  v_ip text;
  v_user_agent text;
  v_role text;
  v_request_id uuid;
begin
  begin
    v_headers := nullif(current_setting('request.headers', true), '')::jsonb;
  exception when others then
    v_headers := null;
  end;

  v_ip := coalesce(v_headers ->> 'x-forwarded-for', v_headers ->> 'x-real-ip');
  v_user_agent := v_headers ->> 'user-agent';
  v_role := (select role from public.profiles where id = auth.uid());

  begin
    v_request_id := (v_headers ->> 'x-request-id')::uuid;
  exception when others then
    v_request_id := gen_random_uuid();
  end;

  insert into public.audit_log (
    org_id,
    actor_user_id,
    actor_role,
    ip,
    user_agent,
    action,
    entity,
    entity_id,
    request_id,
    outcome,
    before,
    after,
    diff
  )
  values (
    p_org_id,
    auth.uid(),
    v_role,
    v_ip,
    v_user_agent,
    p_action,
    p_entity,
    p_entity_id,
    v_request_id,
    'success',
    p_before,
    p_after,
    public.jsonb_diff(p_before, p_after)
  );
end;
$$;

create or replace function public.audit_row_change()
returns trigger
language plpgsql
as $$
declare
  v_entity text := coalesce(TG_ARGV[0], tg_table_name);
  v_org_id uuid;
begin
  if tg_op = 'INSERT' then
    v_org_id := new.org_id;
    perform public.insert_audit_log(v_org_id, 'insert', v_entity, new.id::text, null, to_jsonb(new));
    return new;
  end if;

  if tg_op = 'UPDATE' then
    v_org_id := new.org_id;
    perform public.insert_audit_log(v_org_id, 'update', v_entity, new.id::text, to_jsonb(old), to_jsonb(new));
    return new;
  end if;

  if tg_op = 'DELETE' then
    v_org_id := old.org_id;
    perform public.insert_audit_log(v_org_id, 'delete', v_entity, old.id::text, to_jsonb(old), null);
    return old;
  end if;

  return null;
end;
$$;

drop trigger if exists audit_participants_trigger on public.participants;
create trigger audit_participants_trigger
after insert or update or delete on public.participants
for each row execute function public.audit_row_change('participants');

drop trigger if exists audit_staff_trigger on public.staff;
create trigger audit_staff_trigger
after insert or update or delete on public.staff
for each row execute function public.audit_row_change('staff');
