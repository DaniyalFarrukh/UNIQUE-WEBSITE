-- Unify overlapping permissive RLS policies for `authenticated` so each role/action evaluates a single policy

-- 1. Collections
drop policy "collections_public_select" on public.collections;
drop policy "collections_admin_all" on public.collections;
create policy "collections_select" on public.collections for select to anon, authenticated using (true);
create policy "collections_admin_insert" on public.collections for insert to authenticated with check ((select private.is_admin()));
create policy "collections_admin_update" on public.collections for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "collections_admin_delete" on public.collections for delete to authenticated using ((select private.is_admin()));

-- 2. Products
drop policy "products_public_select_active" on public.products;
drop policy "products_admin_all" on public.products;
create policy "products_anon_select" on public.products for select to anon using (status = 'active');
create policy "products_auth_select" on public.products for select to authenticated using (status = 'active' or (select private.is_admin()));
create policy "products_admin_insert" on public.products for insert to authenticated with check ((select private.is_admin()));
create policy "products_admin_update" on public.products for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "products_admin_delete" on public.products for delete to authenticated using ((select private.is_admin()));

-- 3. Product Variants
drop policy "variants_public_select_active" on public.product_variants;
drop policy "variants_admin_all" on public.product_variants;
create policy "variants_anon_select" on public.product_variants for select to anon using (
  exists (select 1 from public.products p where p.id = product_id and p.status = 'active')
);
create policy "variants_auth_select" on public.product_variants for select to authenticated using (
  exists (select 1 from public.products p where p.id = product_id and p.status = 'active')
  or (select private.is_admin())
);
create policy "variants_admin_insert" on public.product_variants for insert to authenticated with check ((select private.is_admin()));
create policy "variants_admin_update" on public.product_variants for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "variants_admin_delete" on public.product_variants for delete to authenticated using ((select private.is_admin()));

-- 4. Product Media
drop policy "media_public_select_active" on public.product_media;
drop policy "media_admin_all" on public.product_media;
create policy "media_anon_select" on public.product_media for select to anon using (
  exists (select 1 from public.products p where p.id = product_id and p.status = 'active')
);
create policy "media_auth_select" on public.product_media for select to authenticated using (
  exists (select 1 from public.products p where p.id = product_id and p.status = 'active')
  or (select private.is_admin())
);
create policy "media_admin_insert" on public.product_media for insert to authenticated with check ((select private.is_admin()));
create policy "media_admin_update" on public.product_media for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "media_admin_delete" on public.product_media for delete to authenticated using ((select private.is_admin()));

-- 5. Customers
drop policy "customers_own_select" on public.customers;
drop policy "customers_own_insert" on public.customers;
drop policy "customers_own_update" on public.customers;
drop policy "customers_admin_all" on public.customers;
create policy "customers_select" on public.customers for select to authenticated using (auth_user_id = (select auth.uid()) or (select private.is_admin()));
create policy "customers_insert" on public.customers for insert to authenticated with check (auth_user_id = (select auth.uid()) or (select private.is_admin()));
create policy "customers_update" on public.customers for update to authenticated using (auth_user_id = (select auth.uid()) or (select private.is_admin())) with check (auth_user_id = (select auth.uid()) or (select private.is_admin()));
create policy "customers_admin_delete" on public.customers for delete to authenticated using ((select private.is_admin()));

-- 7. Orders
drop policy "orders_own_select" on public.orders;
drop policy "orders_admin_all" on public.orders;
create policy "orders_select" on public.orders for select to authenticated using (customer_id = (select private.current_customer_id()) or (select private.is_admin()));
create policy "orders_admin_insert" on public.orders for insert to authenticated with check ((select private.is_admin()));
create policy "orders_admin_update" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "orders_admin_delete" on public.orders for delete to authenticated using ((select private.is_admin()));

-- 8. Order Items
drop policy "order_items_own_select" on public.order_items;
drop policy "order_items_admin_all" on public.order_items;
create policy "order_items_select" on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select private.current_customer_id()))
  or (select private.is_admin())
);
create policy "order_items_admin_insert" on public.order_items for insert to authenticated with check ((select private.is_admin()));
create policy "order_items_admin_update" on public.order_items for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "order_items_admin_delete" on public.order_items for delete to authenticated using ((select private.is_admin()));

-- 9. Order Events
drop policy "order_events_own_select" on public.order_events;
drop policy "order_events_admin_all" on public.order_events;
create policy "order_events_select" on public.order_events for select to authenticated using (
  (is_internal = false and exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select private.current_customer_id())))
  or (select private.is_admin())
);
create policy "order_events_admin_insert" on public.order_events for insert to authenticated with check ((select private.is_admin()));
create policy "order_events_admin_update" on public.order_events for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "order_events_admin_delete" on public.order_events for delete to authenticated using ((select private.is_admin()));

-- 10. Reviews
drop policy "reviews_public_select_approved" on public.reviews;
drop policy "reviews_admin_all" on public.reviews;
create policy "reviews_anon_select" on public.reviews for select to anon using (
  status = 'approved' and exists (select 1 from public.products p where p.id = product_id and p.status = 'active')
);
create policy "reviews_auth_select" on public.reviews for select to authenticated using (
  (status = 'approved' and exists (select 1 from public.products p where p.id = product_id and p.status = 'active'))
  or (select private.is_admin())
);
create policy "reviews_admin_insert" on public.reviews for insert to authenticated with check ((select private.is_admin()));
create policy "reviews_admin_update" on public.reviews for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "reviews_admin_delete" on public.reviews for delete to authenticated using ((select private.is_admin()));

-- 11. Site Content
drop policy "site_content_public_select_published" on public.site_content;
drop policy "site_content_admin_all" on public.site_content;
create policy "site_content_anon_select" on public.site_content for select to anon using (is_published = true);
create policy "site_content_auth_select" on public.site_content for select to authenticated using (is_published = true or (select private.is_admin()));
create policy "site_content_admin_insert" on public.site_content for insert to authenticated with check ((select private.is_admin()));
create policy "site_content_admin_update" on public.site_content for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "site_content_admin_delete" on public.site_content for delete to authenticated using ((select private.is_admin()));

-- 12. Store Settings
drop policy "store_settings_admin_select" on public.store_settings;
drop policy "store_settings_owner_write" on public.store_settings;
create policy "store_settings_admin_select" on public.store_settings for select to authenticated using ((select private.is_admin()));
create policy "store_settings_owner_insert" on public.store_settings for insert to authenticated with check ((select private.is_owner()));
create policy "store_settings_owner_update" on public.store_settings for update to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "store_settings_owner_delete" on public.store_settings for delete to authenticated using ((select private.is_owner()));

-- 13. Staff Users
drop policy "staff_users_own_select" on public.staff_users;
drop policy "staff_users_owner_all" on public.staff_users;
create policy "staff_users_select" on public.staff_users for select to authenticated using (auth_user_id = (select auth.uid()) or (select private.is_owner()));
create policy "staff_users_owner_insert" on public.staff_users for insert to authenticated with check ((select private.is_owner()));
create policy "staff_users_owner_update" on public.staff_users for update to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "staff_users_owner_delete" on public.staff_users for delete to authenticated using ((select private.is_owner()));

-- 17. URL Redirects
drop policy "redirects_public_select" on public.url_redirects;
drop policy "redirects_admin_all" on public.url_redirects;
create policy "redirects_select" on public.url_redirects for select to anon, authenticated using (true);
create policy "redirects_admin_insert" on public.url_redirects for insert to authenticated with check ((select private.is_admin()));
create policy "redirects_admin_update" on public.url_redirects for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "redirects_admin_delete" on public.url_redirects for delete to authenticated using ((select private.is_admin()));
