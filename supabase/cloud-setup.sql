-- Phase 2: Initial Schema for Smart Scale Store
create schema if not exists private;

-- Updated-at trigger helper
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Collections
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text not null default '',
  category text not null check (category in ('body', 'nutrition')),
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  story_template text not null default 'standard' check (
    story_template in ('pro_8_electrode', 'handle_edition', 'smart_food_scale', 'standard')
  ),
  description_html text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  metrics_tabs jsonb not null default '[]'::jsonb,
  specifications jsonb not null default '[]'::jsonb,
  box_contents jsonb not null default '[]'::jsonb,
  setup_guide jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  seo_title text,
  seo_description text,
  collection_id uuid references public.collections(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_status_category_idx on public.products (status, category, sort_order);
create index products_collection_id_idx on public.products (collection_id);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();

-- 3. Product Variants
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  title text not null,
  sku text unique not null,
  barcode text,
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  cost numeric(12,2) check (cost is null or cost >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  track_inventory boolean not null default true,
  options jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index product_variants_product_id_idx on public.product_variants (product_id, sort_order);

create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function private.set_updated_at();

-- 4. Product Media
create table public.product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  url text not null,
  alt_text text not null default '',
  is_placeholder boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_media_product_id_idx on public.product_media (product_id, sort_order);

-- 5. Customers
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  email text unique not null,
  full_name text not null default '',
  phone text not null default '',
  default_address jsonb,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index customers_auth_user_id_idx on public.customers (auth_user_id);

create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function private.set_updated_at();

-- 6. Discounts
create table public.discounts (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text not null check (type in ('percentage', 'fixed', 'free_shipping')),
  value numeric(12,2) not null check (value >= 0),
  min_order_amount numeric(12,2) not null default 0 check (min_order_amount >= 0),
  usage_limit integer check (usage_limit is null or usage_limit >= 1),
  used_count integer not null default 0 check (used_count >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger discounts_set_updated_at
  before update on public.discounts
  for each row execute function private.set_updated_at();

-- 7. Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_id uuid references public.customers(id) on delete set null,
  guest_email text not null,
  guest_phone text not null,
  shipping_address jsonb not null,
  payment_method text not null check (payment_method in ('cod', 'bank_transfer')),
  payment_status text not null default 'pending' check (
    payment_status in ('pending', 'paid', 'partially_refunded', 'refunded', 'voided')
  ),
  fulfilment_status text not null default 'unfulfilled' check (
    fulfilment_status in ('unfulfilled', 'fulfilled', 'cancelled')
  ),
  tracking_number text,
  discount_code text,
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  shipping_amount numeric(12,2) not null default 0 check (shipping_amount >= 0),
  total numeric(12,2) not null check (total >= 0),
  refunded_amount numeric(12,2) not null default 0 check (refunded_amount >= 0),
  currency text not null default 'PKR',
  status text not null default 'open' check (status in ('open', 'cancelled', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_customer_id_idx on public.orders (customer_id);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status, fulfilment_status, payment_status);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();

-- 8. Order Items
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  title_snapshot text not null,
  variant_snapshot text not null,
  sku_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) not null check (line_total >= 0)
);

create index order_items_order_id_idx on public.order_items (order_id);

-- 9. Order Events
create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  event_type text not null check (
    event_type in ('created', 'note', 'payment', 'fulfilment', 'refund', 'cancelled')
  ),
  is_internal boolean not null default false,
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index order_events_order_id_idx on public.order_events (order_id, created_at);

-- 10. Reviews (public fields only; submitter email stored separately in review_contacts)
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text not null default '',
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  verified_purchase boolean not null default false,
  created_at timestamptz not null default now()
);

create index reviews_product_status_idx on public.reviews (product_id, status, created_at desc);

create table public.review_contacts (
  review_id uuid primary key references public.reviews(id) on delete cascade,
  author_email text not null
);

-- 11. Site Content (CMS blocks & pages)
create table public.site_content (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  slug text unique,
  seo_title text,
  seo_description text,
  content jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function private.set_updated_at();

-- 12. Store Settings (singleton row)
create table public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'Calibre',
  support_email text not null default 'support@example.com',
  support_phone text not null default '',
  owner_alert_email text not null default '',
  currency text not null default 'PKR',
  shipping_rates jsonb not null default '[]'::jsonb,
  payment_methods jsonb not null default '{}'::jsonb,
  ga4_measurement_id text,
  gsc_verification_token text,
  updated_at timestamptz not null default now()
);

create trigger store_settings_set_updated_at
  before update on public.store_settings
  for each row execute function private.set_updated_at();

-- 13. Staff Users (Owner / Staff)
create table public.staff_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique not null references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  role text not null check (role in ('owner', 'staff')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index staff_users_auth_user_id_idx on public.staff_users (auth_user_id);

create trigger staff_users_set_updated_at
  before update on public.staff_users
  for each row execute function private.set_updated_at();

-- 14. Newsletter Subscribers
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

-- 15. Contact Submissions
create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- 16. Admin Audit Logs
create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  diff jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index admin_audit_logs_created_at_idx on public.admin_audit_logs (created_at desc);

-- 17. URL Redirects (301 on slug changes)
create table public.url_redirects (
  id uuid primary key default gen_random_uuid(),
  source_path text unique not null,
  target_path text not null,
  status_code integer not null default 301 check (status_code in (301, 302, 307, 308)),
  created_at timestamptz not null default now()
);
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
-- Phase 2: Seed Data (Idempotent)
-- Working titles, placeholder prices/stock (PKR), zero fake reviews, unconfirmed specs marked null.

insert into public.store_settings (
  id,
  store_name,
  support_email,
  support_phone,
  owner_alert_email,
  currency,
  shipping_rates,
  payment_methods
) values (
  1,
  'Calibre',
  'support@example.com',
  '+92 300 0000000',
  'owner@example.com',
  'PKR',
  '[
    {"id": "standard", "label": "Standard Courier Shipping", "amount": 350, "free_over": 25000, "estimated_days": "3-5 business days"}
  ]'::jsonb,
  '{
    "cod": {
      "enabled": true,
      "label": "Cash on Delivery",
      "instructions": "Pay in cash when your order arrives."
    },
    "bank_transfer": {
      "enabled": true,
      "label": "Bank Transfer",
      "instructions": "Bank details to be confirmed in Admin Settings. Include your order number as payment reference."
    }
  }'::jsonb
)
on conflict (id) do nothing;

-- Collections
insert into public.collections (slug, title, description, sort_order)
values
  ('body-scales', 'Body Scales', '8-electrode dual-frequency body composition scales that work with the Unique Health app.', 1),
  ('nutrition-scales', 'Nutrition Scales', 'Smart food scale with TFT display and nutrient tracking in the Unique Health app.', 2)
on conflict (slug) do nothing;

-- Product 1: Pro 8-Electrode
with col_body as (
  select id from public.collections where slug = 'body-scales' limit 1
),
p1 as (
  insert into public.products (
    slug,
    title,
    subtitle,
    category,
    status,
    story_template,
    description_html,
    highlights,
    metrics_tabs,
    specifications,
    box_contents,
    setup_guide,
    faqs,
    tags,
    seo_title,
    seo_description,
    collection_id,
    sort_order
  )
  select
    'pro-8-electrode',
    'Pro 8-Electrode',
    '8-electrode, dual-frequency body composition scale. Works with the Unique Health app.',
    'body',
    'active',
    'pro_8_electrode',
    '<p>Pro 8-Electrode uses dual-frequency bioelectrical impedance across 8 electrodes to estimate full-body and segmental composition, syncing up to 57 metrics to the Unique Health app over WiFi or Bluetooth.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>',
    '[
      {"title": "8-electrode dual-frequency", "detail": "Measures upper and lower body segments rather than estimating from feet alone."},
      {"title": "57 metrics in Unique Health", "detail": "Weight, BMI, body fat, muscle rate, body water, bone mass, visceral fat, protein, BMR, metabolic age, skeletal muscle, subcutaneous fat, and more."},
      {"title": "WiFi + Bluetooth sync", "detail": "Automatic user recognition with automatic background sync and USB-C rechargeable battery."},
      {"title": "402 lb capacity", "detail": "Supports up to 402 lb (about 182 kg) with integrated resting heart rate readout."}
    ]'::jsonb,
    '[
      {
        "tab": "Core Body",
        "segment": "whole_body",
        "metrics": ["Weight", "BMI", "Body Fat %", "Muscle Rate", "Body Water %", "Bone Mass", "Protein %", "BMR", "Metabolic Age"]
      },
      {
        "tab": "Deep & Visceral",
        "segment": "torso",
        "metrics": ["Visceral Fat", "Subcutaneous Fat", "Skeletal Muscle", "Resting Heart Rate"]
      },
      {
        "tab": "Segmental Arms",
        "segment": "arms",
        "metrics": ["Left Arm Muscle", "Right Arm Muscle", "Left Arm Fat", "Right Arm Fat"]
      },
      {
        "tab": "Segmental Legs",
        "segment": "legs",
        "metrics": ["Left Leg Muscle", "Right Leg Muscle", "Left Leg Fat", "Right Leg Fat"]
      }
    ]'::jsonb,
    '[
      {"label": "Electrode architecture", "value": "8-electrode, dual-frequency"},
      {"label": "App metrics", "value": "57 metrics in the Unique Health app"},
      {"label": "Connectivity", "value": "WiFi + Bluetooth"},
      {"label": "User recognition", "value": "Automatic user recognition"},
      {"label": "Heart rate", "value": "Supported"},
      {"label": "Power", "value": "USB-C rechargeable"},
      {"label": "Maximum capacity", "value": "402 lb (about 182 kg)"},
      {"label": "Dimensions & weight", "value": null},
      {"label": "Display type", "value": null},
      {"label": "Warranty period", "value": null}
    ]'::jsonb,
    '[
      "Pro 8-Electrode Smart Scale",
      "USB-C charging cable (to be confirmed)",
      "Quick start guide"
    ]'::jsonb,
    '[
      {"step": 1, "title": "Charge and place", "detail": "Charge via USB-C and set the scale on a flat, hard surface."},
      {"step": 2, "title": "Pair with Unique Health", "detail": "Open the Unique Health app and connect over Bluetooth and WiFi."},
      {"step": 3, "title": "Step on barefoot", "detail": "Stand on the foot electrodes and hold the handle electrodes evenly until the reading completes."}
    ]'::jsonb,
    '[
      {"q": "Which app does Pro 8-Electrode use?", "a": "Works with the Unique Health app on iOS and Android. This store is not affiliated with Unique Health."},
      {"q": "Is this a medical device?", "a": "No. Not a medical device. Readings are estimates intended for general wellness tracking."},
      {"q": "Does it require WiFi every time?", "a": "It supports both WiFi and Bluetooth syncing with automatic user recognition."}
    ]'::jsonb,
    array['body-scale', '8-electrode', 'dual-frequency', 'wifi'],
    'Pro 8-Electrode Smart Body Scale — Works with Unique Health',
    '8-electrode, dual-frequency smart body composition scale with 57 metrics in the Unique Health app, heart rate, WiFi + Bluetooth, and USB-C charging.',
    (select id from col_body),
    1
  on conflict (slug) do nothing
  returning id
)
insert into public.product_variants (product_id, title, sku, price, compare_at_price, cost, stock_quantity, low_stock_threshold, options, is_default, sort_order)
select id, 'Graphite Matte (Placeholder)', 'CAL-PRO8-BLK', 29500, 34000, 18000, 15, 5, '{"finish": "Graphite Matte"}'::jsonb, true, 1
from p1
on conflict (sku) do nothing;

insert into public.product_media (product_id, media_type, url, alt_text, is_placeholder, sort_order)
select p.id, 'image', '/placeholders/pro-8-electrode-front.svg', 'Image placeholder: Pro 8-Electrode smart body scale front view', true, 1
from public.products p
where p.slug = 'pro-8-electrode'
  and not exists (select 1 from public.product_media pm where pm.product_id = p.id);

-- Product 2: Handle Edition
with col_body as (
  select id from public.collections where slug = 'body-scales' limit 1
),
p2 as (
  insert into public.products (
    slug,
    title,
    subtitle,
    category,
    status,
    story_template,
    description_html,
    highlights,
    metrics_tabs,
    specifications,
    box_contents,
    setup_guide,
    faqs,
    tags,
    seo_title,
    seo_description,
    collection_id,
    sort_order
  )
  select
    'handle-edition',
    'Handle Edition',
    '8-electrode, dual-frequency body scale with hand grip and 7 on-screen metrics.',
    'body',
    'active',
    'handle_edition',
    '<p>Handle Edition pairs an 8-electrode retractable hand grip with an informative on-scale display showing weight, heart rate, BMI, body fat, muscle mass, body water, and a 14-day weight trend—while syncing 57 metrics including segmental fat and muscle analysis to the Unique Health app.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>',
    '[
      {"title": "Hand grip 8-electrode sensing", "detail": "Dual-frequency segmental fat and muscle analysis across arms, legs, and torso."},
      {"title": "7 readouts right on the scale", "detail": "View weight, heart rate, BMI, body fat, muscle mass, body water, and 14-day weight trend without opening your phone."},
      {"title": "57 metrics in Unique Health", "detail": "Full segmental and whole-body trend history synced over WiFi + Bluetooth."}
    ]'::jsonb,
    '[
      {
        "tab": "On-Screen Metrics",
        "segment": "whole_body",
        "metrics": ["Weight", "Heart Rate", "BMI", "Body Fat", "Muscle Mass", "Body Water", "14-Day Weight Trend"]
      },
      {
        "tab": "Segmental Muscle",
        "segment": "arms",
        "metrics": ["Left Arm Muscle", "Right Arm Muscle", "Trunk Muscle", "Left Leg Muscle", "Right Leg Muscle"]
      },
      {
        "tab": "Segmental Fat",
        "segment": "legs",
        "metrics": ["Left Arm Fat", "Right Arm Fat", "Trunk Fat", "Left Leg Fat", "Right Leg Fat"]
      }
    ]'::jsonb,
    '[
      {"label": "Electrode architecture", "value": "8-electrode, dual-frequency, with hand grip"},
      {"label": "App metrics", "value": "57 metrics in the Unique Health app, including segmental fat and muscle analysis"},
      {"label": "On-screen metrics", "value": "Weight, heart rate, BMI, body fat, muscle mass, body water, 14-day weight trend"},
      {"label": "Connectivity", "value": "WiFi + Bluetooth"},
      {"label": "Maximum capacity", "value": null},
      {"label": "Power", "value": null},
      {"label": "Dimensions & weight", "value": null},
      {"label": "Warranty period", "value": null}
    ]'::jsonb,
    '[
      "Handle Edition Smart Scale with integrated hand grip",
      "Quick start guide"
    ]'::jsonb,
    '[
      {"step": 1, "title": "Position on a hard floor", "detail": "Place the scale on tile, wood, or concrete away from carpets."},
      {"step": 2, "title": "Connect Unique Health", "detail": "Pair once via Bluetooth and configure WiFi for automatic syncing."},
      {"step": 3, "title": "Hold the grip steady", "detail": "Step onto the platform barefoot and raise the hand grip slightly away from your sides."}
    ]'::jsonb,
    '[
      {"q": "What can I see directly on the scale screen?", "a": "Weight, heart rate, BMI, body fat, muscle mass, body water, and your 14-day weight trend."},
      {"q": "Does it support segmental analysis?", "a": "Yes, 57 metrics in the Unique Health app including segmental fat and muscle analysis."}
    ]'::jsonb,
    array['body-scale', 'handle-edition', 'segmental', 'wifi'],
    'Handle Edition Smart Body Scale — On-Screen Trends & 57 App Metrics',
    '8-electrode, dual-frequency body scale with hand grip, 7 on-screen metrics including 14-day weight trend, and 57 metrics in the Unique Health app.',
    (select id from col_body),
    2
  on conflict (slug) do nothing
  returning id
)
insert into public.product_variants (product_id, title, sku, price, compare_at_price, cost, stock_quantity, low_stock_threshold, options, is_default, sort_order)
select id, 'Slate Teal (Placeholder)', 'CAL-HNDL-TEL', 24500, 28000, 15000, 18, 5, '{"finish": "Slate Teal"}'::jsonb, true, 1
from p2
on conflict (sku) do nothing;

insert into public.product_media (product_id, media_type, url, alt_text, is_placeholder, sort_order)
select p.id, 'image', '/placeholders/handle-edition-front.svg', 'Image placeholder: Handle Edition smart scale with hand grip', true, 1
from public.products p
where p.slug = 'handle-edition'
  and not exists (select 1 from public.product_media pm where pm.product_id = p.id);

-- Product 3: Smart Food Scale
with col_nutr as (
  select id from public.collections where slug = 'nutrition-scales' limit 1
),
p3 as (
  insert into public.products (
    slug,
    title,
    subtitle,
    category,
    status,
    story_template,
    description_html,
    highlights,
    metrics_tabs,
    specifications,
    box_contents,
    setup_guide,
    faqs,
    tags,
    seo_title,
    seo_description,
    collection_id,
    sort_order
  )
  select
    'smart-food-scale',
    'Smart Food Scale',
    'TFT nutrition scale pairing with the Unique Health app for 28 nutrients.',
    'nutrition',
    'active',
    'smart_food_scale',
    '<p>Smart Food Scale combines a clear TFT display with Weighing and Food Library modes across 7 measurement units and instant tare. Track 10 common nutrition metrics directly on the scale and log 28 nutrients with daily goals inside the Unique Health app.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>',
    '[
      {"title": "TFT display + 10 on-scale metrics", "detail": "See key calories and macros on the scale while logging 28 nutrients in the Unique Health app."},
      {"title": "Weighing & food library modes", "detail": "Switch effortlessly between raw weight and built-in food library lookup with daily goal tracking."},
      {"title": "7 units + instant tare", "detail": "Measure across 7 units and zero out bowls or containers with one tap."}
    ]'::jsonb,
    '[
      {
        "tab": "On-Scale (10 Common)",
        "segment": "nutrition_core",
        "metrics": ["Calories", "Protein", "Carbohydrates", "Total Fat", "Dietary Fiber", "Sugar", "Sodium", "Cholesterol", "Calcium", "Iron"]
      },
      {
        "tab": "App Log (28 Nutrients)",
        "segment": "nutrition_full",
        "metrics": ["Calories", "Protein", "Carbs", "Fat", "Vitamins", "Minerals", "Daily Goal Progress", "28-Nutrient Breakdown in Unique Health"]
      }
    ]'::jsonb,
    '[
      {"label": "Display", "value": "TFT display"},
      {"label": "App compatibility", "value": "Pairs with the Unique Health app"},
      {"label": "Nutrients tracked", "value": "28 nutrients in the app food log; 10 common metrics on the scale"},
      {"label": "Nutrient groups", "value": "Calories, protein, carbs, fat, vitamins, minerals; daily goals"},
      {"label": "Modes", "value": "Weighing and food library modes"},
      {"label": "Units", "value": "7 units"},
      {"label": "Tare function", "value": "Supported"},
      {"label": "Maximum capacity", "value": null},
      {"label": "Measurement increment", "value": null},
      {"label": "Power & battery", "value": null},
      {"label": "Warranty period", "value": null}
    ]'::jsonb,
    '[
      "Smart Food Scale (TFT Display)",
      "Quick start guide"
    ]'::jsonb,
    '[
      {"step": 1, "title": "Place on a flat counter", "detail": "Set the Smart Food Scale on a level kitchen surface."},
      {"step": 2, "title": "Pair with Unique Health", "detail": "Open the food log in the Unique Health app to sync ingredients and daily goals."},
      {"step": 3, "title": "Tare and weigh", "detail": "Tap tare with your bowl on the platform, pick your unit or food library mode, and log."}
    ]'::jsonb,
    '[
      {"q": "How many nutrients does it log?", "a": "The scale shows 10 common metrics on its TFT display, while the Unique Health app food log tracks 28 nutrients including calories, macros, vitamins, and minerals."},
      {"q": "Can I use it without opening the app?", "a": "Yes. Both standard Weighing mode (7 units + tare) and Food Library mode work directly on the TFT display."}
    ]'::jsonb,
    array['nutrition-scale', 'food-scale', 'tft-display'],
    'Smart Food Scale — TFT Display & 28 Nutrients in Unique Health',
    'Smart nutrition scale with TFT display, 10 on-scale metrics, 28 nutrients in the Unique Health app, 7 units, tare, and food library mode.',
    (select id from col_nutr),
    3
  on conflict (slug) do nothing
  returning id
)
insert into public.product_variants (product_id, title, sku, price, compare_at_price, cost, stock_quantity, low_stock_threshold, options, is_default, sort_order)
select id, 'Brushed Mist (Placeholder)', 'CAL-FOOD-TFT', 9500, 11500, 5800, 24, 5, '{"finish": "Brushed Mist"}'::jsonb, true, 1
from p3
on conflict (sku) do nothing;

insert into public.product_media (product_id, media_type, url, alt_text, is_placeholder, sort_order)
select p.id, 'image', '/placeholders/smart-food-scale-front.svg', 'Image placeholder: Smart Food Scale with TFT display', true, 1
from public.products p
where p.slug = 'smart-food-scale'
  and not exists (select 1 from public.product_media pm where pm.product_id = p.id);

-- CMS Site Content
insert into public.site_content (key, slug, seo_title, seo_description, content, is_published)
values
  (
    'announcement_bar',
    null,
    null,
    null,
    '{
      "enabled": false,
      "text": "",
      "link_label": "",
      "link_href": ""
    }'::jsonb,
    true
  ),
  (
    'hero',
    null,
    null,
    null,
    '{
      "eyebrow": "Body & nutrition precision",
      "headline": "Know what changes beneath the number.",
      "subheadline": "Two 8-electrode body composition scales and a TFT smart food scale engineered for calm, daily tracking. Works with the Unique Health app.",
      "primary_cta_label": "Shop scales",
      "primary_cta_href": "/shop",
      "secondary_cta_label": "Compare models",
      "secondary_cta_href": "/#compare",
      "disclaimer": "Not a medical device. Readings are estimates."
    }'::jsonb,
    true
  ),
  (
    'home_sections',
    null,
    'Calibre — Smart Body Composition & Nutrition Scales',
    'Shop 8-electrode dual-frequency body scales and our TFT smart food scale. Works with the Unique Health app.',
    '{
      "how_it_works": [
        {"step": "Step on or weigh", "detail": "8-electrode body sensing or 7-unit kitchen weighing with instant tare."},
        {"step": "Sync automatically", "detail": "Body scales connect over WiFi + Bluetooth; the food scale pairs directly with Unique Health."},
        {"step": "Track trends calmly", "detail": "Review 57 body metrics or 28 food nutrients against daily goals."}
      ],
      "home_faqs": [
        {"q": "Are these scales medical devices?", "a": "No. Not a medical device. Readings are estimates for personal fitness and nutrition awareness."},
        {"q": "Are you affiliated with Unique Health?", "a": "No. Our scales work with the Unique Health app, and this store operates independently."},
        {"q": "Which payment methods are accepted?", "a": "Cash on Delivery and Bank Transfer across Pakistan."}
      ]
    }'::jsonb,
    true
  ),
  (
    'menus',
    null,
    null,
    null,
    '{
      "header": [
        {"label": "Shop", "href": "/shop"},
        {"label": "Pro 8-Electrode", "href": "/products/pro-8-electrode"},
        {"label": "Handle Edition", "href": "/products/handle-edition"},
        {"label": "Smart Food Scale", "href": "/products/smart-food-scale"},
        {"label": "Track Order", "href": "/track-order"}
      ],
      "footer_company": [
        {"label": "About", "href": "/about"},
        {"label": "Contact", "href": "/contact"},
        {"label": "Track Order", "href": "/track-order"}
      ],
      "footer_policies": [
        {"label": "Returns & Warranty", "href": "/returns"},
        {"label": "Privacy Policy", "href": "/privacy"},
        {"label": "Terms of Service", "href": "/terms"}
      ]
    }'::jsonb,
    true
  ),
  (
    'page_about',
    'about',
    'About Calibre — Smart Body & Nutrition Scales',
    'Learn about our lineup of 8-electrode body composition scales and smart nutrition scale compatible with the Unique Health app.',
    '{
      "title": "About Calibre",
      "body": "<p>Calibre builds focused, everyday instruments for home body composition and kitchen nutrition tracking. All three scales work with the Unique Health app (this store is not affiliated with Unique Health).</p><p>Not a medical device. Readings are estimates.</p>"
    }'::jsonb,
    true
  ),
  (
    'page_contact',
    'contact',
    'Contact Us — Calibre',
    'Get in touch with our team for order support, bank transfer verification, or product specifications.',
    '{
      "title": "Contact",
      "intro": "Have a question about an order, product availability, or setup? Send us a message below."
    }'::jsonb,
    true
  ),
  (
    'page_privacy',
    'privacy',
    'Privacy Policy — Calibre',
    'How Calibre handles order, shipping, and account information.',
    '{
      "title": "Privacy Policy",
      "body": "<p>We collect only the contact, shipping, and order details needed to fulfil your purchase and send order status notifications. We do not store body composition or nutrition logs—your scale readings sync directly with the Unique Health app.</p>"
    }'::jsonb,
    true
  ),
  (
    'page_terms',
    'terms',
    'Terms of Service — Calibre',
    'Terms governing purchases, pricing, and product disclaimers on Calibre.',
    '{
      "title": "Terms of Service",
      "body": "<p>All scales sold in this store are consumer wellness tools. Not a medical device. Readings are estimates. Prices are listed in PKR unless updated in store settings.</p>"
    }'::jsonb,
    true
  ),
  (
    'page_returns',
    'returns',
    'Returns & Warranty — Calibre',
    'Return eligibility and warranty information for Calibre smart scales.',
    '{
      "title": "Shipping, Returns & Warranty",
      "body": "<p>Unused items in original packaging may be requested for return within the store return window. Warranty terms and specific return window details can be updated by the store owner in Admin Content.</p>"
    }'::jsonb,
    true
  )
on conflict (key) do nothing;
