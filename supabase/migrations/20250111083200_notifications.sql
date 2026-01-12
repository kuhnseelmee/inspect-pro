create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade default public.current_org_id(),
  recipient_id uuid references auth.users(id) on delete cascade,
  notification_type text not null,
  title text not null,
  message text,
  priority text not null default 'normal',
  status text not null default 'unread',
  related_entity_type text,
  related_entity_id uuid,
  action_url text,
  metadata jsonb,
  sent_at timestamptz,
  read_at timestamptz,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create index if not exists notifications_org_recipient_idx on public.notifications (org_id, recipient_id);
create index if not exists notifications_org_status_idx on public.notifications (org_id, status);
create index if not exists notifications_recipient_unread_idx on public.notifications (recipient_id, status) where status = 'unread';
create index if not exists notifications_related_entity_idx on public.notifications (related_entity_type, related_entity_id);

create trigger set_updated_date_notifications
before update on public.notifications
for each row execute function public.set_updated_date();

alter table public.notifications enable row level security;

drop policy if exists notifications_select on public.notifications;
drop policy if exists notifications_insert on public.notifications;
drop policy if exists notifications_update on public.notifications;
drop policy if exists notifications_delete on public.notifications;

create policy notifications_select on public.notifications
  for select to authenticated
  using (recipient_id = auth.uid() or org_id = public.current_org_id());

create policy notifications_insert on public.notifications
  for insert to authenticated
  with check (org_id = public.current_org_id());

create policy notifications_update on public.notifications
  for update to authenticated
  using (recipient_id = auth.uid() or org_id = public.current_org_id())
  with check (recipient_id = auth.uid() or org_id = public.current_org_id());

create policy notifications_delete on public.notifications
  for delete to authenticated
  using (recipient_id = auth.uid() or org_id = public.current_org_id());