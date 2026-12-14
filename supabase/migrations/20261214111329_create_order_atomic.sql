-- Phase 4: Atomic order creation RPC (callable only by service_role)

create or replace function public.create_order_atomic(
  p_order_number text,
  p_customer_id uuid,
  p_guest_email text,
  p_guest_phone text,
  p_shipping_address jsonb,
  p_payment_method text,
  p_payment_status text,
  p_discount_code text,
  p_subtotal numeric,
  p_discount_amount numeric,
  p_shipping_amount numeric,
  p_total numeric,
  p_currency text,
  p_items jsonb,
  p_event_message text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_item jsonb;
  v_variant record;
  v_qty integer;
  v_new_stock integer;
  v_low_stock jsonb := '[]'::jsonb;
  v_discount record;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  if p_discount_code is not null and length(trim(p_discount_code)) > 0 then
    select id, usage_limit, used_count, is_active
    into v_discount
    from public.discounts
    where code = upper(trim(p_discount_code))
    for update;

    if not found or not v_discount.is_active then
      raise exception 'Discount code is no longer active';
    end if;

    if v_discount.usage_limit is not null and v_discount.used_count >= v_discount.usage_limit then
      raise exception 'Discount code usage limit reached';
    end if;

    update public.discounts
    set used_count = used_count + 1
    where id = v_discount.id;
  end if;

  insert into public.orders (
    order_number,
    customer_id,
    guest_email,
    guest_phone,
    shipping_address,
    payment_method,
    payment_status,
    fulfilment_status,
    discount_code,
    subtotal,
    discount_amount,
    shipping_amount,
    total,
    currency,
    status
  ) values (
    p_order_number,
    p_customer_id,
    lower(trim(p_guest_email)),
    trim(p_guest_phone),
    p_shipping_address,
    p_payment_method,
    p_payment_status,
    'unfulfilled',
    case when p_discount_code is not null then upper(trim(p_discount_code)) else null end,
    p_subtotal,
    p_discount_amount,
    p_shipping_amount,
    p_total,
    p_currency,
    'open'
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid item quantity';
    end if;

    select pv.id, pv.product_id, pv.title, pv.sku, pv.stock_quantity, pv.low_stock_threshold, pv.track_inventory,
           p.title as product_title, p.status as product_status
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = (v_item->>'variant_id')::uuid
    for update of pv;

    if not found or v_variant.product_status <> 'active' then
      raise exception 'Product variant is unavailable';
    end if;

    if v_variant.track_inventory then
      if v_variant.stock_quantity < v_qty then
        raise exception 'Insufficient stock for % (%)', v_variant.product_title, v_variant.title;
      end if;

      v_new_stock := v_variant.stock_quantity - v_qty;
      update public.product_variants
      set stock_quantity = v_new_stock
      where id = v_variant.id;

      if v_new_stock <= v_variant.low_stock_threshold then
        v_low_stock := v_low_stock || jsonb_build_object(
          'variant_id', v_variant.id,
          'sku', v_variant.sku,
          'product_title', v_variant.product_title,
          'variant_title', v_variant.title,
          'stock_quantity', v_new_stock,
          'low_stock_threshold', v_variant.low_stock_threshold
        );
      end if;
    end if;

    insert into public.order_items (
      order_id,
      product_id,
      variant_id,
      title_snapshot,
      variant_snapshot,
      sku_snapshot,
      quantity,
      unit_price,
      line_total
    ) values (
      v_order_id,
      v_variant.product_id,
      v_variant.id,
      v_variant.product_title,
      v_variant.title,
      v_variant.sku,
      v_qty,
      (v_item->>'unit_price')::numeric,
      (v_item->>'line_total')::numeric
    );
  end loop;

  insert into public.order_events (
    order_id,
    event_type,
    is_internal,
    message,
    metadata
  ) values (
    v_order_id,
    'created',
    false,
    p_event_message,
    jsonb_build_object('payment_method', p_payment_method)
  );

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', p_order_number,
    'low_stock_items', v_low_stock
  );
end;
$$;

revoke all on function public.create_order_atomic(
  text, uuid, text, text, jsonb, text, text, text, numeric, numeric, numeric, numeric, text, jsonb, text
) from public, anon, authenticated;

grant execute on function public.create_order_atomic(
  text, uuid, text, text, jsonb, text, text, text, numeric, numeric, numeric, numeric, text, jsonb, text
) to service_role;
