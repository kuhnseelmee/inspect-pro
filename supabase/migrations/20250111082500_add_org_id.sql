alter table public.inspection_templates add column if not exists org_id uuid references public.organizations(id) on delete cascade default public.current_org_id();

create trigger set_org_id_inspection_templates
before insert on public.inspection_templates
for each row execute function public.set_org_id();