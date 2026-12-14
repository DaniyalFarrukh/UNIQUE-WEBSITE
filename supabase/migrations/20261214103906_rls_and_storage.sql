-- Phase 2: Row Level Security (RLS) & Storage Policies

-- Private helper functions (not exposed via PostgREST `public` schema)
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.staff_users
    where auth_user_id = (select auth.uid())
      and is_active = true
  );
$$;

create or replace function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.staff_users
    where auth_user_id = (select auth.uid())
      and is_active = true
      and role = 'owner'
  );
$$;

create or replace function private.current_customer_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id
  from public.customers
  where auth_user_id = (select auth.uid())
  limit 1;
$$;

-- Allow RLS policy evaluation to call private helpers, while `private` schema remains unexposed in Data API
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_owner() to authenticated;
grant execute on function private.current_customer_id() to authenticated;

-- Enable RLS on ALL tables
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_media enable row level security;
alter table public.customers enable row level security;
alter table public.discounts enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.reviews enable row level security;
alter table public.review_contacts enable row level security;
alter table public.site_content enable row level security;
alter table public.store_settings enable row level security;
alter table public.staff_users enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.url_redirects enable row level security;

-- 1. Collections: public read, admin write
create policy "collections_public_select" on public.collections
  for select to anon, authenticated
  using (true);

create policy "collections_admin_all" on public.collections
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 2. Products: public reads active only; admin reads/writes all
create policy "products_public_select_active" on public.products
  for select to anon, authenticated
  using (status = 'active');

create policy "products_admin_all" on public.products
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 3. Product Variants: public reads variants belonging to active products; admin all
create policy "variants_public_select_active" on public.product_variants
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'active'
    )
  );

create policy "variants_admin_all" on public.product_variants
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 4. Product Media: public reads media belonging to active products; admin all
create policy "media_public_select_active" on public.product_media
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'active'
    )
  );

create policy "media_admin_all" on public.product_media
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 5. Customers: customer reads/updates own row; admin all
create policy "customers_own_select" on public.customers
  for select to authenticated
  using (auth_user_id = (select auth.uid()));

create policy "customers_own_insert" on public.customers
  for insert to authenticated
  with check (auth_user_id = (select auth.uid()));

create policy "customers_own_update" on public.customers
  for update to authenticated
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

create policy "customers_admin_all" on public.customers
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 6. Discounts: admin only (server checkout validates discounts with service_role)
create policy "discounts_admin_all" on public.discounts
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 7. Orders: customer reads own orders; admin all (order creation happens server-side)
create policy "orders_own_select" on public.orders
  for select to authenticated
  using (customer_id = (select private.current_customer_id()));

create policy "orders_admin_all" on public.orders
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 8. Order Items: customer reads items on own orders; admin all
create policy "order_items_own_select" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.customer_id = (select private.current_customer_id())
    )
  );

create policy "order_items_admin_all" on public.order_items
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 9. Order Events: customer reads non-internal events on own orders; admin all
create policy "order_events_own_select" on public.order_events
  for select to authenticated
  using (
    is_internal = false
    and exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.customer_id = (select private.current_customer_id())
    )
  );

create policy "order_events_admin_all" on public.order_events
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 10. Reviews: public reads approved reviews on active products; admin moderates all
create policy "reviews_public_select_approved" on public.reviews
  for select to anon, authenticated
  using (
    status = 'approved'
    and exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'active'
    )
  );

create policy "reviews_admin_all" on public.reviews
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Review contacts (author_email): admin only
create policy "review_contacts_admin_all" on public.review_contacts
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 11. Site Content: public reads published only; admin all
create policy "site_content_public_select_published" on public.site_content
  for select to anon, authenticated
  using (is_published = true);

create policy "site_content_admin_all" on public.site_content
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 12. Store Settings: admin read, owner write (protects owner_alert_email from anon)
create policy "store_settings_admin_select" on public.store_settings
  for select to authenticated
  using ((select private.is_admin()));

create policy "store_settings_owner_write" on public.store_settings
  for all to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

-- 13. Staff Users: staff can read own row; owner manages all staff
create policy "staff_users_own_select" on public.staff_users
  for select to authenticated
  using (auth_user_id = (select auth.uid()));

create policy "staff_users_owner_all" on public.staff_users
  for all to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

-- 14. Newsletter Subscribers: admin read/delete (public signup goes through rate-limited API)
create policy "newsletter_admin_all" on public.newsletter_subscribers
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 15. Contact Submissions: admin read/delete (public submit goes through rate-limited API)
create policy "contact_admin_all" on public.contact_submissions
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 16. Admin Audit Logs: admin read/insert only (immutable: no update/delete)
create policy "audit_logs_admin_select" on public.admin_audit_logs
  for select to authenticated
  using ((select private.is_admin()));

create policy "audit_logs_admin_insert" on public.admin_audit_logs
  for insert to authenticated
  with check ((select private.is_admin()));

-- 17. URL Redirects: public read (for 301 lookup), admin write
create policy "redirects_public_select" on public.url_redirects
  for select to anon, authenticated
  using (true);

create policy "redirects_admin_all" on public.url_redirects
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Storage Buckets
insert into storage.buckets (id, name, public)
values
  ('product-media', 'product-media', true),
  ('store-assets', 'store-assets', true)
on conflict (id) do nothing;

-- Storage Policies (upsert requires SELECT + INSERT + UPDATE)
create policy "storage_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('product-media', 'store-assets'));

create policy "storage_admin_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('product-media', 'store-assets')
    and (select private.is_admin())
  );

create policy "storage_admin_update" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('product-media', 'store-assets')
    and (select private.is_admin())
  )
  with check (
    bucket_id in ('product-media', 'store-assets')
    and (select private.is_admin())
  );

create policy "storage_admin_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('product-media', 'store-assets')
    and (select private.is_admin())
  );
