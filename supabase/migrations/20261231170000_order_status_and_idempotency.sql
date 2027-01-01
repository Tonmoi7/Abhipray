-- Expand order states for fulfilment and returns.
do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conname = 'orders_status_check'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders drop constraint orders_status_check;
  end if;
  alter table public.orders add constraint orders_status_check
    check (status in (
      'placed',
      'processing',
      'packed',
      'shipped',
      'in_transit',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'returned'
    ));
exception
  when duplicate_object then
    null;
end;
$$;

create table if not exists public.order_checkout_requests (
  idempotency_key text primary key,
  user_id uuid references public.profiles(id) on delete set null,
  guest_email text,
  order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists order_checkout_requests_order_id_idx
  on public.order_checkout_requests(order_id);

alter table public.order_checkout_requests enable row level security;

revoke all on table public.order_checkout_requests from public, anon, authenticated;
grant select, insert, update on table public.order_checkout_requests to service_role;
