create or replace function public.set_updated_date()
returns trigger
language plpgsql
as $$
begin
  new.updated_date = now();
  return new;
end;
$$;

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  shiftcare_id text,
  ndis_number text,
  first_name text,
  last_name text,
  preferred_name text,
  pronouns text,
  email text,
  mobile_phone text,
  date_of_birth text,
  sex_at_birth text,
  cultural_background text,
  languages jsonb,
  communication_style text,
  behavioural_triggers jsonb,
  calming_strategies jsonb,
  daily_routine text,
  sensory_profile text,
  mobility_profile text,
  allergies jsonb,
  dietary_requirements jsonb,
  gp_contact_id text,
  preferred_hospital text,
  risk_tier text,
  consent_flags jsonb,
  plan_manager_contact_id text,
  ndis_plan jsonb,
  goals_summary text,
  profile_vector jsonb,
  pdt_state text,
  property_id text,
  care_level text,
  status text,
  photo_url text,
  tags jsonb,
  funding_type text,
  service_type text,
  ratio text,
  managed_by text,
  last_synced timestamptz,
  deleted_at timestamptz,
  km_per_shift_allowance text,
  km_policy_ref text,
  km_requires_preapproval boolean,
  km_notes text,
  medical_info_share_consent text,
  consent_scope text,
  consent_last_reviewed_at timestamptz,
  assigned_staff_ids jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  created_by text,
  is_sample boolean
);

create trigger set_updated_date_participants
before update on public.participants
for each row execute function public.set_updated_date();

alter table public.participants enable row level security;

create policy participants_select on public.participants
  for select to authenticated
  using (true);

create policy participants_insert on public.participants
  for insert to authenticated
  with check (true);

create policy participants_update on public.participants
  for update to authenticated
  using (true)
  with check (true);

create policy participants_delete on public.participants
  for delete to authenticated
  using (true);
