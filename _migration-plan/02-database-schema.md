# 02 — Database Schema (Supabase / PostgreSQL)

> Dipetakan dari migrations Laravel di `hearing_care/database/migrations`.  
> Tabel infrastruktur Laravel (`cache`, `jobs`, `sessions`, `password_reset_tokens`) **tidak dimigrasi** — diganti oleh Supabase Auth/Storage/Realtime.

---

## ER Diagram (konseptual)

```
auth.users (Supabase)
    │ 1:1
    ▼
profiles (id = auth.users.id)
    │ 1:N
    ▼
orders
    │ 1:N
    ▼
order_items ──N:1──► products
```

Tidak ada pivot table. Tidak ada polymorphic relation.

---

## Perbandingan kolom: Laravel → PostgreSQL

### `users` → split menjadi `auth.users` + `profiles`

| Laravel `users` | Supabase |
|-----------------|----------|
| `id` bigint | `profiles.id` uuid (= `auth.users.id`) |
| `name` | `profiles.full_name` |
| `email` | `auth.users.email` (+ optional mirror di profiles) |
| `phone` nullable | `profiles.phone` |
| `role` enum admin/customer | `profiles.role` text check |
| `password` | dikelola Supabase Auth |
| `email_verified_at` | `auth.users.email_confirmed_at` |
| `remember_token` | session Supabase |
| `timestamps` | `created_at` / `updated_at` |

💡 Gunakan UUID di semua tabel bisnis agar konsisten dengan Supabase Auth.

---

## SQL siap eksekusi

Jalankan di **Supabase SQL Editor** berurutan.

### 1) Enums & helper

```sql
-- roles
create type public.user_role as enum ('admin', 'customer');

-- order statuses (mirror Laravel)
create type public.order_status as enum (
  'pending',
  'processing',
  'completed',
  'cancelled'
);

-- updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
```

### 2) Table `profiles`

```sql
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
```

### 3) Auto-create profile on signup

```sql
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
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.email,
    new.raw_user_meta_data->>'phone',
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'customer')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
```

⚠️ Jangan izinkan client mengirim `role=admin` di signup metadata tanpa proteksi. Seed admin lewat SQL/service role saja.

### 4) Table `products`

```sql
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_path text, -- path di Storage bucket `products`, bukan URL penuh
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
```

### 5) Table `orders`

```sql
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  order_code varchar(50) not null,
  total_price numeric(15, 2) not null default 0 check (total_price >= 0),
  status public.order_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_order_code_unique unique (order_code)
);

create index orders_user_id_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);
create index orders_created_at_idx on public.orders (created_at desc);

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();
```

### 6) Table `order_items`

```sql
-- Mirror Laravel: tanpa timestamps
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id),
  quantity integer not null check (quantity > 0),
  price numeric(15, 2) not null check (price >= 0), -- snapshot harga
  subtotal numeric(15, 2) not null check (subtotal >= 0)
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);
```

⚠️ FK `product_id` **tanpa** `on delete cascade` (sama seperti Laravel `constrained()` default restrict) — jangan hapus produk yang sudah pernah diorder, atau soft-delete.

💡 Improvement: tambahkan `created_at` di `order_items` untuk audit.

---

## RPC: generate order code + create order (ganti `OrderService`)

```sql
create or replace function public.generate_order_code()
returns text
language plpgsql
as $$
declare
  v_year text := to_char(now() at time zone 'Asia/Jakarta', 'YYYY');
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
    v_seq := substring(v_latest from length(v_latest) - 3)::int + 1;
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
        -- retry
    end;
  end loop;

  raise exception 'Unable to create order';
end;
$$;

revoke all on function public.create_order(uuid, integer) from public;
grant execute on function public.create_order(uuid, integer) to authenticated;
```

🔄 Perilaku stok di Laravel: **tidak** decrement saat create. RPC di atas mirror perilaku itu. Lihat improvement di bawah jika ingin reserve stock.

---

## Trigger: decrement stock on completed (ganti `OrderObserver`)

```sql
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
     and new.status = 'completed' then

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
  end if;

  -- optional: restore stock jika completed → cancelled (tidak ada di Laravel asal)
  -- biarkan unimplemented untuk 1:1 dulu

  return new;
end;
$$;

create trigger orders_status_stock_effect
before update of status on public.orders
for each row execute function public.handle_order_status_change();
```

⚠️ Trigger Laravel `updated` + ValidationException bisa meninggalkan state ambigu di UI. Di Postgres, raise exception akan rollback seluruh update — **lebih aman**.

💡 Tambahkan kolom `stock_applied_at` atau flag agar completed dua kali tidak double-decrement (idempotency). Saat ini Laravel juga rentan jika status di-set completed berulang setelah diubah bolak-balik.

```sql
-- Improvement: cegah double decrement
alter table public.orders
  add column stock_decremented boolean not null default false;

-- Di trigger: hanya jalankan jika old.stock_decremented = false,
-- lalu set new.stock_decremented = true saat completed.
```

---

## Helper: admin check

```sql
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
```

---

## RLS Policies (rekomendasi)

```sql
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
  and role = (select role from public.profiles where id = auth.uid()) -- customer tidak bisa self-promote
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

-- opsional: katalog publik tanpa login
-- create policy "products_select_anon" on public.products for select to anon using (true);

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

-- create lewat RPC security definer; blok insert langsung dari client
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
```

---

## Seed admin (service role / SQL)

```sql
-- Setelah user dibuat di Auth dashboard / Admin API:
-- update public.profiles set role = 'admin' where email = 'admin@hearingcare.test';
```

Akun seeder Laravel asal (untuk referensi data migrasi):

| Email | Role | Password asal |
|-------|------|---------------|
| admin@hearingcare.test | admin | Admin#12345 |
| admin2@hearingcare.test | admin | Admin#12345 |
| customer@hearingcare.test | customer | Customer#12345 |
| budi@hearingcare.test | customer | Customer#12345 |
| siti@hearingcare.test | customer | Customer#12345 |

⚠️ Jangan commit password production. Seed hanya untuk staging.

---

## Index & schema improvements

| # | Saran | Alasan |
|---|-------|--------|
| 1 | UUID PK | Align Supabase Auth |
| 2 | `stock_decremented` flag | Idempotency completed |
| 3 | Soft delete produk (`deleted_at`) | Hindari orphan name di history |
| 4 | Index `(status, created_at)` di orders | Filter admin table |
| 5 | Reserve stock on create | Cegah oversell saat banyak pending |
| 6 | Multi-item order | Saat ini 1 produk/order — schema sudah support N items |
| 7 | Jangan migrasi `cache`/`jobs`/`sessions` | Supabase menggantikan |

---

## Tabel yang TIDAK dimigrasi

| Laravel table | Alasan |
|---------------|--------|
| `sessions` | Supabase Auth cookies / JWT |
| `password_reset_tokens` | Supabase Auth recovery |
| `cache`, `cache_locks` | Next.js / Redis opsional |
| `jobs`, `job_batches`, `failed_jobs` | Tidak ada job custom; pakai Edge Functions bila perlu |
