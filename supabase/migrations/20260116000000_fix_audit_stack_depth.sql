-- Fix stack depth issue in audit_row_change trigger
-- The problem: to_jsonb(new) with nested jsonb fields causes stack overflow
-- Solution: Use row_to_json instead which handles jsonb fields better

create or replace function public.audit_row_change()
returns trigger
language plpgsql
as $$
declare
  v_entity text := coalesce(TG_ARGV[0], tg_table_name);
  v_org_id uuid;
  v_before jsonb;
  v_after jsonb;
begin
  if tg_op = 'INSERT' then
    v_org_id := new.org_id;
    -- Use row_to_json instead of to_jsonb to avoid stack depth issues with nested jsonb
    v_after := row_to_json(new)::jsonb;
    perform public.insert_audit_log(v_org_id, 'insert', v_entity, new.id::text, null, v_after);
    return new;
  end if;

  if tg_op = 'UPDATE' then
    v_org_id := new.org_id;
    v_before := row_to_json(old)::jsonb;
    v_after := row_to_json(new)::jsonb;
    perform public.insert_audit_log(v_org_id, 'update', v_entity, new.id::text, v_before, v_after);
    return new;
  end if;

  if tg_op = 'DELETE' then
    v_org_id := old.org_id;
    v_before := row_to_json(old)::jsonb;
    perform public.insert_audit_log(v_org_id, 'delete', v_entity, old.id::text, v_before, null);
    return old;
  end if;

  return null;
end;
$$;
