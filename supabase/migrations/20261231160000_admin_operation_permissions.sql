-- Privileged operations remain protected by the existing is_admin() RLS policies.
grant update on public.orders to authenticated;
grant select, insert, update, delete on public.shipments to authenticated;
grant select, insert, update, delete on public.return_requests to authenticated;
grant select, insert, update, delete on public.product_reviews to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert, update, delete on public.newsletter_subscribers to authenticated;

-- Explicitly protect privileged operations at the table trigger layer as well.
create or replace function public.admin_only_order_change()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.status is distinct from old.status
      or new.payment_status is distinct from old.payment_status
      or new.address is distinct from old.address
      or new.total_amount is distinct from old.total_amount
      or new.shipping_method is distinct from old.shipping_method
    then
      raise exception 'Customers cannot modify privileged order fields';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists admin_only_order_change_trigger on public.orders;
create trigger admin_only_order_change_trigger
before update on public.orders
for each row execute function public.admin_only_order_change();
