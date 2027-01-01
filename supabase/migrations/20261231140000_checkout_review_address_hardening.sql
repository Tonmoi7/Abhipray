-- Prevent customers from submitting reviews unless they purchased and received the product.
create or replace function public.require_delivered_purchase()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.user_id is distinct from auth.uid() then
      raise exception 'A review must belong to the signed-in customer';
    end if;
    if not exists (
      select 1
      from public.orders o
      join public.order_items oi on oi.order_id = o.id
      where o.user_id = auth.uid()
        and o.status = 'delivered'
        and oi.product_id = new.product_id
    ) then
      raise exception 'Only customers with a delivered purchase may review this product';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists require_delivered_purchase_trigger on public.product_reviews;
create trigger require_delivered_purchase_trigger
before insert on public.product_reviews
for each row execute function public.require_delivered_purchase();

-- Keep only one default delivery address per customer.
create or replace function public.normalize_default_address()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if new.is_default then
    update public.addresses
    set is_default = false
    where user_id = new.user_id
      and id is distinct from new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists normalize_default_address_trigger on public.addresses;
create trigger normalize_default_address_trigger
after insert or update of is_default on public.addresses
for each row execute function public.normalize_default_address();
