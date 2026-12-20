-- Safe customer order submission: clients cannot set quoted prices or privileged order fields.
create or replace function public.create_customer_order(
  p_items jsonb,
  p_customer_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_order_id uuid;
  item jsonb;
  selected_product public.products%rowtype;
  item_quantity numeric;
begin
  if auth.uid() is null then
    raise exception 'برای ثبت سفارش باید وارد حساب شوید.';
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'سفارش باید دست‌کم یک کالا داشته باشد.';
  end if;

  if jsonb_array_length(p_items) > 100 then
    raise exception 'تعداد اقلام سفارش بیش از حد مجاز است.';
  end if;

  insert into public.orders (customer_id, customer_note)
  values (auth.uid(), nullif(trim(p_customer_note), ''))
  returning id into new_order_id;

  for item in select value from jsonb_array_elements(p_items)
  loop
    item_quantity := (item ->> 'quantity')::numeric;
    if item_quantity is null or item_quantity <= 0 or item_quantity > 100000 then
      raise exception 'تعداد کالا نامعتبر است.';
    end if;

    select * into selected_product
    from public.products
    where id = (item ->> 'product_id')::uuid
      and is_active = true;

    if not found then
      raise exception 'یکی از کالاها موجود یا فعال نیست.';
    end if;

    insert into public.order_items (
      order_id, product_id, product_name_snapshot, quantity, customer_note
    ) values (
      new_order_id,
      selected_product.id,
      selected_product.name,
      item_quantity,
      nullif(trim(item ->> 'customer_note'), '')
    );
  end loop;

  insert into public.order_events (order_id, actor_id, event_type, details)
  values (
    new_order_id,
    auth.uid(),
    'order_submitted',
    jsonb_build_object('item_count', jsonb_array_length(p_items))
  );

  return new_order_id;
end;
$$;

revoke all on function public.create_customer_order(jsonb, text) from public, anon;
grant execute on function public.create_customer_order(jsonb, text) to authenticated;

-- Order creation must go through the validated RPC above.
revoke insert on public.orders from authenticated;
