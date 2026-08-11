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
