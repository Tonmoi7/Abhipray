create extension if not exists pgcrypto;
create sequence if not exists public.abhipray_order_number_seq;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  birthday date,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id text primary key,
  slug text not null unique,
  category_slug text not null references public.categories(slug),
  name text not null,
  description text not null default '',
  description_short text not null default '',
  fabric text not null,
  color_options text[] not null default '{}',
  sku text unique,
  price numeric(12,2) not null check (price >= 0),
  compare_at numeric(12,2) check (compare_at is null or compare_at >= price),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  published boolean not null default false,
  featured boolean not null default false,
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_slug_idx on public.products(category_slug);
create index products_fabric_idx on public.products(fabric);
create index products_published_created_idx on public.products(published, created_at desc);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  name text not null,
  sku text unique,
  stock integer not null default 0 check (stock >= 0),
  price_delta numeric(12,2) not null default 0,
  active boolean not null default true,
  unique (product_id, name)
);
create index product_variants_product_id_idx on public.product_variants(product_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text not null default '',
  position integer not null default 0,
  unique (product_id, position)
);
create index product_images_product_id_idx on public.product_images(product_id);

create table public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text not null check (length(body) between 2 and 4000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
create index product_reviews_product_status_idx on public.product_reviews(product_id, status);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  coupon_code text,
  updated_at timestamptz not null default now()
);
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id text not null references public.products(id),
  variant text not null default '',
  color text not null default '',
  quantity integer not null check (quantity > 0),
  unique (cart_id, product_id, variant, color)
);
create index cart_items_cart_id_idx on public.cart_items(cart_id);

create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (wishlist_id, product_id)
);
create index wishlist_items_wishlist_id_idx on public.wishlist_items(wishlist_id);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  phone text not null,
  street text not null,
  landmark text,
  city text not null,
  district text not null,
  state text not null,
  postal_code text not null check (postal_code ~ '^[0-9]{6}$'),
  label text not null default 'Home',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index addresses_user_id_idx on public.addresses(user_id);

create table public.coupons (
  code text primary key,
  label text not null,
  discount_percent numeric(5,2) not null check (discount_percent > 0 and discount_percent <= 100),
  minimum_amount numeric(12,2) not null default 0 check (minimum_amount >= 0),
  category_slugs text[] not null default '{}',
  first_order_only boolean not null default false,
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (expires_at > starts_at)
);
create index coupons_active_expiry_idx on public.coupons(active, expires_at);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  guest_email text,
  status text not null default 'placed' check (status in ('placed', 'processing', 'packed', 'shipped', 'in_transit', 'delivered', 'cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'due_on_delivery', 'paid', 'failed', 'refunded')),
  payment_method text not null check (payment_method in ('upi', 'card', 'netbanking', 'cod')),
  shipping_method text not null check (shipping_method in ('standard', 'express')),
  address jsonb not null,
  coupon_code text references public.coupons(code),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  shipping_amount numeric(12,2) not null default 0 check (shipping_amount >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or guest_email is not null)
);
create index orders_user_created_idx on public.orders(user_id, created_at desc);
create index orders_status_created_idx on public.orders(status, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  variant text not null default '',
  color text not null default '',
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);
create index order_items_order_id_idx on public.order_items(order_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  gateway text not null,
  gateway_order_id text unique,
  gateway_payment_id text unique,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'INR',
  status text not null default 'created' check (status in ('created', 'authorized', 'captured', 'failed', 'refunded')),
  signature_verified_at timestamptz,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index payments_order_id_idx on public.payments(order_id);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  carrier text,
  tracking_number text,
  tracking_url text,
  status text not null default 'pending',
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.return_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (length(reason) between 3 and 1000),
  status text not null default 'requested' check (status in ('requested', 'approved', 'rejected', 'pickup_scheduled', 'received', 'refunded')),
  resolution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index return_requests_user_created_idx on public.return_requests(user_id, created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_created_idx on public.notifications(user_id, created_at desc);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 160),
  email text not null check (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  subject text not null check (length(subject) between 1 and 200),
  message text not null check (length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to anon, authenticated, service_role;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' and new.role <> 'customer' then
      raise exception 'Customers cannot assign privileged roles';
    elsif tg_op = 'UPDATE' and (new.role is distinct from old.role or new.id is distinct from auth.uid()) then
      raise exception 'Profile role and identity cannot be changed by customers';
    end if;
  end if;
  return new;
end;
$$;
create trigger protect_profile_role_trigger before insert or update on public.profiles
for each row execute function public.protect_profile_role();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    'customer'
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.place_cod_order(
  p_user_id uuid,
  p_guest_email text,
  p_lines jsonb,
  p_address jsonb,
  p_shipping_method text,
  p_coupon_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_line jsonb;
  v_product public.products%rowtype;
  v_coupon public.coupons%rowtype;
  v_order public.orders%rowtype;
  v_order_id uuid := gen_random_uuid();
  v_subtotal numeric(12,2) := 0;
  v_eligible numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_shipping numeric(12,2);
  v_total numeric(12,2);
  v_quantity integer;
  v_variant_stock integer;
  v_variant text;
  v_code text;
  v_year text := to_char(now(), 'YYYY');
begin
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 or jsonb_array_length(p_lines) > 30 then
    raise exception 'Order must contain between 1 and 30 product lines';
  end if;
  if p_shipping_method not in ('standard', 'express') then
    raise exception 'Unsupported shipping method';
  end if;
  if exists (
    select 1
    from jsonb_to_recordset(p_lines) as line(product_id text, variant text, quantity integer)
    group by line.product_id, coalesce(line.variant, '')
    having sum(line.quantity) > coalesce((
      select p.stock from public.products p where p.id = line.product_id and p.published
    ), 0)
    or (coalesce(line.variant, '') <> '' and sum(line.quantity) > coalesce((
      select pv.stock from public.product_variants pv
      where pv.product_id = line.product_id and pv.name = line.variant and pv.active
    ), 0))
  ) then
    raise exception 'Requested quantities exceed available stock';
  end if;
  if jsonb_typeof(p_address) <> 'object'
     or coalesce(length(trim(p_address ->> 'fullName')), 0) < 2
     or coalesce(length(trim(p_address ->> 'street')), 0) < 4
     or coalesce(length(trim(p_address ->> 'city')), 0) < 2
     or coalesce(length(trim(p_address ->> 'state')), 0) < 2
     or coalesce(p_address ->> 'pin', '') !~ '^[0-9]{6}$'
     or coalesce(p_address ->> 'phone', '') !~ '^[6-9][0-9]{9}$'
     or coalesce(p_address ->> 'email', '') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Delivery address is incomplete or invalid';
  end if;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    if coalesce(v_line ->> 'product_id', '') = '' then raise exception 'Invalid product'; end if;
    begin
      v_quantity := (v_line ->> 'quantity')::integer;
    exception when others then
      raise exception 'Invalid product quantity';
    end;
    if v_quantity < 1 or v_quantity > 20 then raise exception 'Product quantity must be between 1 and 20'; end if;
    v_variant := coalesce(v_line ->> 'variant', '');
    select * into v_product from public.products
      where id = v_line ->> 'product_id' and published = true
      for update;
    if not found then raise exception 'A product is no longer available'; end if;
    if v_product.stock < v_quantity then raise exception 'Insufficient stock for %', v_product.name; end if;
    if v_variant <> '' then
      select stock into v_variant_stock from public.product_variants
        where product_id = v_product.id and name = v_variant and active = true
        for update;
      if not found or v_variant_stock < v_quantity then raise exception 'Selected option is unavailable for %', v_product.name; end if;
    end if;
    v_subtotal := v_subtotal + v_product.price * v_quantity;
    if p_coupon_code is null or not exists (
      select 1 from public.coupons c
      where c.code = p_coupon_code and c.active and now() between c.starts_at and c.expires_at
        and (cardinality(c.category_slugs) = 0 or v_product.category_slug = any(c.category_slugs))
    ) then
      continue;
    end if;
    v_eligible := v_eligible + v_product.price * v_quantity;
  end loop;

  if p_coupon_code is not null then
    select * into v_coupon from public.coupons
      where code = p_coupon_code and active and now() between starts_at and expires_at;
    if not found then raise exception 'Coupon is inactive, invalid or expired'; end if;
    if v_eligible < v_coupon.minimum_amount then raise exception 'Coupon minimum or category requirement is not met'; end if;
    if v_coupon.first_order_only and (
      (p_user_id is not null and exists (select 1 from public.orders where user_id = p_user_id))
      or (p_user_id is null and exists (select 1 from public.orders where lower(guest_email) = lower(trim(p_guest_email))))
    ) then
      raise exception 'This coupon is only valid on the first order';
    end if;
    v_discount := round(v_eligible * v_coupon.discount_percent / 100, 2);
  end if;

  v_shipping := case when p_shipping_method = 'express' then 350 when v_subtotal >= 5000 then 0 else 250 end;
  v_total := greatest(0, v_subtotal - v_discount + v_shipping);
  v_code := 'ABH-' || v_year || '-' || lpad(nextval('public.abhipray_order_number_seq')::text, 6, '0');
  insert into public.orders (id, order_number, user_id, guest_email, status, payment_status, payment_method, shipping_method, address, coupon_code, subtotal, discount_amount, shipping_amount, total_amount)
  values (v_order_id, v_code, p_user_id, case when p_user_id is null then lower(trim(p_guest_email)) else null end, 'placed', 'due_on_delivery', 'cod', p_shipping_method, p_address, p_coupon_code, v_subtotal, v_discount, v_shipping, v_total)
  returning * into v_order;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_quantity := (v_line ->> 'quantity')::integer;
    select * into v_product from public.products where id = v_line ->> 'product_id' and published = true;
    update public.products set stock = stock - v_quantity, updated_at = now() where id = v_product.id;
    v_variant := coalesce(v_line ->> 'variant', '');
    if v_variant <> '' then
      update public.product_variants set stock = stock - v_quantity
        where product_id = v_product.id and name = v_variant;
    end if;
    insert into public.order_items (order_id, product_id, product_name, variant, color, unit_price, quantity)
    values (v_order_id, v_product.id, v_product.name, coalesce(v_line ->> 'variant', ''), coalesce(v_line ->> 'color', ''), v_product.price, v_quantity);
  end loop;

  return jsonb_build_object(
    'id', v_order.id,
    'order_number', v_order.order_number,
    'status', v_order.status,
    'payment_status', v_order.payment_status,
    'total_amount', v_order.total_amount,
    'shipping_method', v_order.shipping_method,
    'created_at', v_order.created_at,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('product_name', oi.product_name, 'quantity', oi.quantity, 'unit_price', oi.unit_price)), '[]'::jsonb) from public.order_items oi where oi.order_id = v_order.id)
  );
end;
$$;
revoke all on function public.place_cod_order(uuid, text, jsonb, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.place_cod_order(uuid, text, jsonb, jsonb, text, text) to service_role;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.product_reviews enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.return_requests enable row level security;
alter table public.notifications enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

create policy "profiles_read_own_or_admin" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (id = auth.uid() and role = 'customer');
create policy "profiles_update_own_or_admin" on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy "categories_public_read" on public.categories for select to anon, authenticated using (active or public.is_admin());
create policy "categories_admin_all" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "products_public_read" on public.products for select to anon, authenticated using (published or public.is_admin());
create policy "products_admin_all" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "variants_public_read" on public.product_variants for select to anon, authenticated using (active and exists (select 1 from public.products p where p.id = product_id and p.published) or public.is_admin());
create policy "variants_admin_all" on public.product_variants for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "images_public_read" on public.product_images for select to anon, authenticated using (exists (select 1 from public.products p where p.id = product_id and p.published) or public.is_admin());
create policy "images_admin_all" on public.product_images for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "reviews_public_approved" on public.product_reviews for select to anon, authenticated using (status = 'approved' or user_id = auth.uid() or public.is_admin());
create policy "reviews_insert_own" on public.product_reviews for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy "reviews_update_own_or_admin" on public.product_reviews for update to authenticated using (user_id = auth.uid() or public.is_admin()) with check ((user_id = auth.uid() and status = 'pending') or public.is_admin());
create policy "reviews_admin_delete" on public.product_reviews for delete to authenticated using (public.is_admin());
create policy "carts_own_or_admin" on public.carts for all to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "cart_items_own_or_admin" on public.cart_items for all to authenticated using (exists (select 1 from public.carts c where c.id = cart_id and (c.user_id = auth.uid() or public.is_admin()))) with check (exists (select 1 from public.carts c where c.id = cart_id and (c.user_id = auth.uid() or public.is_admin())));
create policy "wishlists_own_or_admin" on public.wishlists for all to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "wishlist_items_own_or_admin" on public.wishlist_items for all to authenticated using (exists (select 1 from public.wishlists w where w.id = wishlist_id and (w.user_id = auth.uid() or public.is_admin()))) with check (exists (select 1 from public.wishlists w where w.id = wishlist_id and (w.user_id = auth.uid() or public.is_admin())));
create policy "addresses_own_or_admin" on public.addresses for all to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "coupons_public_active_read" on public.coupons for select to anon, authenticated using (active and now() between starts_at and expires_at or public.is_admin());
create policy "coupons_admin_all" on public.coupons for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "orders_read_own_or_admin" on public.orders for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "orders_admin_all" on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "order_items_read_own_or_admin" on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy "order_items_admin_all" on public.order_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "payments_read_own_or_admin" on public.payments for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy "payments_admin_all" on public.payments for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "shipments_read_own_or_admin" on public.shipments for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy "shipments_admin_all" on public.shipments for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "returns_read_own_or_admin" on public.return_requests for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "returns_insert_own_order" on public.return_requests for insert to authenticated with check (user_id = auth.uid() and status = 'requested' and exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "returns_admin_all" on public.return_requests for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "notifications_read_own_or_admin" on public.notifications for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "notifications_update_own_or_admin" on public.notifications for update to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "notifications_admin_all" on public.notifications for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "newsletter_public_insert" on public.newsletter_subscribers for insert to anon, authenticated with check (unsubscribed_at is null);
create policy "newsletter_admin_read" on public.newsletter_subscribers for select to authenticated using (public.is_admin());
create policy "newsletter_admin_update" on public.newsletter_subscribers for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "contact_public_insert" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "contact_admin_read" on public.contact_messages for select to authenticated using (public.is_admin());
create policy "contact_admin_delete" on public.contact_messages for delete to authenticated using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_variants, public.product_images, public.product_reviews, public.coupons to anon, authenticated;
grant select, insert, update, delete on public.categories, public.products, public.product_variants, public.product_images, public.coupons to authenticated;
grant insert, update, delete on public.product_reviews to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.carts, public.cart_items, public.wishlists, public.wishlist_items, public.addresses to authenticated;
grant select on public.orders, public.order_items, public.payments, public.shipments to authenticated;
grant select, insert on public.return_requests to authenticated;
grant select, update on public.notifications to authenticated;
grant insert on public.newsletter_subscribers, public.contact_messages to anon, authenticated;
grant select, update on public.newsletter_subscribers to authenticated;
grant select, delete on public.contact_messages to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('abhipray-product-images', 'abhipray-product-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "product_media_public_read" on storage.objects
for select to anon, authenticated using (bucket_id = 'abhipray-product-images');
create policy "product_media_admin_insert" on storage.objects
for insert to authenticated with check (bucket_id = 'abhipray-product-images' and public.is_admin());
create policy "product_media_admin_update" on storage.objects
for update to authenticated using (bucket_id = 'abhipray-product-images' and public.is_admin())
with check (bucket_id = 'abhipray-product-images' and public.is_admin());
create policy "product_media_admin_delete" on storage.objects
for delete to authenticated using (bucket_id = 'abhipray-product-images' and public.is_admin());
