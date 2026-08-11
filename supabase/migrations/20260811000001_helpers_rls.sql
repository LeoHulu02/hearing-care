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
