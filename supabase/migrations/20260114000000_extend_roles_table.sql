-- Extend roles table with additional fields for app roles
-- This migration adds fields for role metadata, UI display, and role hierarchy

-- Add new columns to roles table
alter table public.roles add column if not exists key text unique;
alter table public.roles add column if not exists inherits_roles jsonb default '[]'::jsonb;
alter table public.roles add column if not exists is_system_role boolean default false;
alter table public.roles add column if not exists status text default 'active';
alter table public.roles add column if not exists color text;
alter table public.roles add column if not exists icon text;
alter table public.roles add column if not exists updated_at timestamptz default now();

-- Create index on key for faster lookups
create index if not exists roles_key_idx on public.roles(key);

-- Create index on status for filtering active roles
create index if not exists roles_status_idx on public.roles(status);

-- Add trigger to update updated_at timestamp
create or replace function public.update_roles_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at_roles on public.roles;
create trigger set_updated_at_roles
  before update on public.roles
  for each row
  execute function public.update_roles_updated_at();

-- Update existing roles to have keys based on their names
-- This is a one-time update for existing data
update public.roles
set key = lower(replace(name, ' ', '_'))
where key is null;

-- Add comment explaining the table structure
comment on table public.roles is 'Application roles with metadata for permissions, UI display, and role hierarchy';
comment on column public.roles.key is 'Unique identifier key for the role (e.g., admin, support_worker)';
comment on column public.roles.inherits_roles is 'Array of role keys this role inherits permissions from';
comment on column public.roles.is_system_role is 'System-defined role that cannot be deleted';
comment on column public.roles.status is 'Role status: active, inactive, archived';
comment on column public.roles.color is 'Hex color code for UI display (e.g., #EF4444)';
comment on column public.roles.icon is 'Icon identifier for UI display (e.g., Shield, Heart)';
