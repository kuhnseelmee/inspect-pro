drop trigger if exists audit_work_orders_trigger on public.work_orders;
create trigger audit_work_orders_trigger
after insert or update or delete on public.work_orders
for each row execute function public.audit_row_change('work_orders');
