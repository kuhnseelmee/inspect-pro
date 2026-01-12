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
    v_request_id := nullif(v_headers ->> 'x-request-id', '')::uuid;
  exception when others then
    v_request_id := null;
  end;

  v_request_id := coalesce(v_request_id, gen_random_uuid());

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
