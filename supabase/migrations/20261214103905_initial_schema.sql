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
