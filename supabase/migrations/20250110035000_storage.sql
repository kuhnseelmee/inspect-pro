insert into storage.buckets (id, name, public)
values ('Documents', 'Documents', true)
on conflict (id) do nothing;

create policy "Documents storage read"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'Documents');

create policy "Documents storage insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'Documents');

create policy "Documents storage update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'Documents')
  with check (bucket_id = 'Documents');

create policy "Documents storage delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'Documents');
