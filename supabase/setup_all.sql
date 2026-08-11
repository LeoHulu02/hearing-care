-- =============================================================================
-- Hearing Care — SETUP ALL-IN-ONE (Phase 1)
-- Paste SELURUH file ini ke Supabase SQL Editor → Run (sekali saja)
-- Urutan: schema → RLS → RPC/triggers → storage → seed produk
-- =============================================================================


-- >>> BEGIN supabase\migrations\20260811000000_init_schema.sql <<<

-- Hearing Care â€” Phase 1 schema
-- Jalankan berurutan di Supabase SQL Editor, atau via supabase db push

create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'customer');

create type public.order_status as enum (
  'pending',
  'processing',
  'completed',
  'cancelled'
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Profiles (1:1 dengan auth.users)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  phone varchar(20),
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_email_unique unique (email)
);

create index profiles_role_idx on public.profiles (role);
create index profiles_created_at_idx on public.profiles (created_at desc);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Signup selalu jadi customer (abaikan metadata role dari client)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), new.email),
    new.email,
    nullif(trim(new.raw_user_meta_data->>'phone'), ''),
    'customer'::public.user_role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_path text,
  price numeric(15, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_unique unique (name)
);

create index products_stock_idx on public.products (stock);
create index products_name_idx on public.products (name);
create index products_updated_at_idx on public.products (updated_at desc);

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  order_code varchar(50) not null,
  total_price numeric(15, 2) not null default 0 check (total_price >= 0),
  status public.order_status not null default 'pending',
  stock_decremented boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_order_code_unique unique (order_code)
);

create index orders_user_id_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_created_at_idx on public.orders (status, created_at desc);

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

-- Order items
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id),
  quantity integer not null check (quantity > 0),
  price numeric(15, 2) not null check (price >= 0),
  subtotal numeric(15, 2) not null check (subtotal >= 0)
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);


-- >>> END supabase\migrations\20260811000000_init_schema.sql <<<


-- >>> BEGIN supabase\migrations\20260811000001_helpers_rls.sql <<<

-- Helpers + RLS

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.is_customer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'customer'
  );
$$;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- PROFILES
create policy "profiles_select_own_or_admin"
on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (
  id = auth.uid()
  and role = (select p.role from public.profiles p where p.id = auth.uid())
);

create policy "profiles_admin_update"
on public.profiles for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "profiles_admin_delete"
on public.profiles for delete to authenticated
using (public.is_admin());

-- PRODUCTS
create policy "products_select_authenticated"
on public.products for select to authenticated
using (true);

create policy "products_admin_insert"
on public.products for insert to authenticated
with check (public.is_admin());

create policy "products_admin_update"
on public.products for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "products_admin_delete"
on public.products for delete to authenticated
using (public.is_admin());

-- ORDERS
create policy "orders_select_own_or_admin"
on public.orders for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "orders_no_direct_insert"
on public.orders for insert to authenticated
with check (false);

create policy "orders_admin_update"
on public.orders for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "orders_admin_delete"
on public.orders for delete to authenticated
using (public.is_admin());

-- ORDER ITEMS
create policy "order_items_select_own_or_admin"
on public.order_items for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.orders o
    where o.id = order_items.order_id and o.user_id = auth.uid()
  )
);

create policy "order_items_no_direct_write"
on public.order_items for insert to authenticated
with check (false);

create policy "order_items_admin_delete"
on public.order_items for delete to authenticated
using (public.is_admin());


-- >>> END supabase\migrations\20260811000001_helpers_rls.sql <<<


-- >>> BEGIN supabase\migrations\20260811000002_order_rpc_triggers.sql <<<

-- Order RPC + stock trigger (parity Laravel OrderService + OrderObserver)

create or replace function public.generate_order_code()
returns text
language plpgsql
as $$
declare
  v_year text := to_char(timezone('Asia/Jakarta', now()), 'YYYY');
  v_prefix text := 'ORD-' || v_year || '-';
  v_latest text;
  v_seq int := 1;
begin
  select o.order_code
    into v_latest
  from public.orders o
  where o.order_code like v_prefix || '%'
  order by o.order_code desc
  limit 1
  for update;

  if v_latest is not null then
    v_seq := substring(v_latest from length(v_latest) - 3 for 4)::int + 1;
  end if;

  return v_prefix || lpad(v_seq::text, 4, '0');
end;
$$;

create or replace function public.create_order(
  p_product_id uuid,
  p_quantity integer
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_role public.user_role;
  v_product public.products%rowtype;
  v_order public.orders%rowtype;
  v_subtotal numeric(15, 2);
  v_attempt int;
begin
  if v_user_id is null then
    raise exception 'Unauthenticated';
  end if;

  if p_quantity is null or p_quantity < 1 then
    raise exception 'Quantity must be at least 1';
  end if;

  select role into v_role from public.profiles where id = v_user_id;
  if v_role is distinct from 'customer' then
    raise exception 'Only customers can create orders';
  end if;

  for v_attempt in 1..3 loop
    begin
      select * into v_product
      from public.products
      where id = p_product_id
      for update;

      if not found then
        raise exception 'Product not found';
      end if;

      if p_quantity > v_product.stock then
        raise exception 'Available stock is %', v_product.stock;
      end if;

      v_subtotal := v_product.price * p_quantity;

      insert into public.orders (user_id, order_code, total_price, status)
      values (v_user_id, public.generate_order_code(), v_subtotal, 'pending')
      returning * into v_order;

      insert into public.order_items (order_id, product_id, quantity, price, subtotal)
      values (v_order.id, v_product.id, p_quantity, v_product.price, v_subtotal);

      return v_order;
    exception
      when unique_violation then
        if v_attempt = 3 then
          raise exception 'Unable to generate a unique order code. Please try again.';
        end if;
    end;
  end loop;

  raise exception 'Unable to create order';
end;
$$;

revoke all on function public.create_order(uuid, integer) from public;
grant execute on function public.create_order(uuid, integer) to authenticated;

-- Decrement stock once when status becomes completed
create or replace function public.handle_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  updated_rows int;
begin
  if tg_op = 'UPDATE'
     and new.status is distinct from old.status
     and new.status = 'completed'
     and new.stock_decremented = false then

    for r in
      select product_id, quantity
      from public.order_items
      where order_id = new.id
    loop
      update public.products
      set stock = stock - r.quantity
      where id = r.product_id
        and stock >= r.quantity;

      get diagnostics updated_rows = row_count;

      if updated_rows = 0 then
        raise exception 'Unable to complete order %: insufficient stock.', new.order_code;
      end if;
    end loop;

    new.stock_decremented := true;
  end if;

  return new;
end;
$$;

create trigger orders_status_stock_effect
before update of status on public.orders
for each row execute function public.handle_order_status_change();


-- >>> END supabase\migrations\20260811000002_order_rpc_triggers.sql <<<


-- >>> BEGIN supabase\migrations\20260811000003_storage_policies.sql <<<

-- Storage bucket for product images

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

create policy "products_images_public_read"
on storage.objects for select
using (bucket_id = 'products');

create policy "products_images_admin_insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'products' and public.is_admin());

create policy "products_images_admin_update"
on storage.objects for update to authenticated
using (bucket_id = 'products' and public.is_admin());

create policy "products_images_admin_delete"
on storage.objects for delete to authenticated
using (bucket_id = 'products' and public.is_admin());


-- >>> END supabase\migrations\20260811000003_storage_policies.sql <<<


-- >>> BEGIN supabase\seed.sql <<<

-- Seed produk SAJA.
-- âš ï¸ JANGAN jalankan file ini sendiri jika tabel belum ada.
--    Pakai supabase/setup_all.sql (disarankan), ATAU jalankan migrations
--    000 â†’ 001 â†’ 002 â†’ 003 dulu, baru seed ini.
-- Admin/customer auth users dibuat via Dashboard / Auth API,
-- lalu promote admin dengan:
--   update public.profiles set role = 'admin' where email = 'admin@hearingcare.test';

insert into public.products (name, image_path, price, stock, description)
values
  ('HearClear Basic BTE', null, 3500000, 25, 'Behind-the-ear hearing aid for mild hearing loss.'),
  ('HearClear Pro RIC', null, 7200000, 15, 'Receiver-in-canal device with adaptive noise reduction.'),
  ('HearClear Premium ITC', null, 9800000, 10, 'In-the-canal model with premium sound personalization.'),
  ('Audiva Invisible IIC', null, 12500000, 8, 'Ultra-discreet invisible-in-canal hearing aid. Custom molded to fit perfectly inside your ear canal.'),
  ('SonicBoost Recharge BTE', null, 8500000, 20, 'Rechargeable Behind-The-Ear model. Up to 24 hours of battery life on a single charge.'),
  ('Connect Max RIC (Bluetooth)', null, 11000000, 12, 'Receiver-In-Canal with direct Bluetooth connectivity to smartphones and TVs.'),
  ('ClearTone Pediatric BTE', null, 5500000, 5, 'Specially designed Behind-The-Ear hearing aid for children with secure battery doors and robust casing.'),
  ('EcoHear Value CIC', null, 4200000, 30, 'Completely-In-Canal entry-level hearing aid offering great value and decent sound clarity.'),
  ('AquaShield Waterproof BTE', null, 14000000, 7, 'IP68 rated waterproof hearing aid for active lifestyles. Perfect for sports and humid environments.'),
  ('HearSense AI Pro', null, 18500000, 4, 'Alat bantu dengar dengan kecerdasan buatan (AI) yang dapat beradaptasi secara otomatis dengan lingkungan sekitar Anda.'),
  ('ClearVoice Tinnitus Masker', null, 9200000, 11, 'Alat bantu dengar yang dilengkapi fitur khusus untuk meredam dan mengurangi dengingan pada telinga (tinnitus).'),
  ('Zenith Power BTE SP', null, 16000000, 9, 'Super Power BTE untuk gangguan pendengaran sangat berat. Menghasilkan amplifikasi maksimal tanpa distorsi.')
on conflict (name) do update
set
  price = excluded.price,
  stock = excluded.stock,
  description = excluded.description,
  updated_at = now();


-- >>> END supabase\seed.sql <<<

