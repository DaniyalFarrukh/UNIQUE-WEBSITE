# Phase 1: Implementation Plan, Page List & Database Schema

## 1. Architecture & Tech Stack
- **Framework:** Next.js (App Router), React, TypeScript, Tailwind CSS v4 (consuming `design-system/tokens.css`).
- **Backend / BaaS:** Supabase (Postgres, Auth, Storage, Row Level Security, Edge Functions for rate-limited public forms / order notifications if needed, plus Next.js Route Handlers / Server Actions for server-authoritative checkout & admin mutations).
- **Data Fetching & Validation:** TanStack Query in `/admin` for optimistic/cached admin tables and forms; Zod for all API, Server Action, and CSV import schemas.
- **Deployment:** Vercel (`vercel.json` / environment variables; `.env.example` committed; `SUPABASE_SERVICE_ROLE_KEY` strictly server-only, never `NEXT_PUBLIC_*`).
- **Payments & Email Abstraction:**
  - `PaymentProvider` interface in `lib/payments/` with `CashOnDeliveryProvider` and `BankTransferProvider` (ready for future card gateways).
  - `EmailProvider` interface in `lib/email/` using **Nodemailer** (`nodemailer` over SMTP — compatible with free-tier SMTP relays such as Gmail SMTP with App Password or Brevo SMTP) for transactional customer emails (order confirmation, shipping, cancellation) and owner alerts (new order, low stock). Requires server-only env vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, plus `owner_alert_email` in `store_settings`.
- **Server-Authoritative Pricing:** Cart items store `{ product_id, variant_id, quantity }` client-side; checkout and order creation resolve prices, compare-at prices, discount rules, and shipping rates exclusively on the server from Postgres.

---

## 2. Phase Breakdown (Phases 2–6)
- **Phase 2 — Supabase Setup, Auth, RLS, Seed Data:**
  - Initialize Next.js + TypeScript + Tailwind project structure and `.env.example`.
  - Write SQL migrations (`supabase/migrations/`) for all tables, indexes, helper functions (`is_admin()`, `is_owner()`), triggers (`updated_at`, audit log), and strict RLS policies.
  - Create storage buckets (`product-media`, `store-assets`) with public read for active assets and admin-only write.
  - Include `url_redirects` table for automatic 301 redirects when product/page slugs change, and SEO/analytics/email columns in `site_content` and `store_settings`.
  - Seed the 3 products (`Pro 8-Electrode`, `Handle Edition`, `Smart Food Scale`), default store settings (`PKR`), default shipping rate, CMS content blocks (announcement bar, hero, home sections, navigation menus, legal pages with unique slugs/SEO fields), and initial Owner bootstrap script/instructions.
- **Phase 3 — Storefront & Product Pages:**
  - Storefront shell: CMS-driven announcement bar, header navigation, search/cart trigger, footer with newsletter signup and `"Not a medical device. Readings are estimates."` + `"Works with the Unique Health app"` disclaimers.
  - Home page: Hero, 3-product showcase, "Which scale is right for you" interactive helper, "How it works" (Step on, Sync, Track), App showcase, Comparison table, FAQ accordion, Newsletter.
  - Shop page (`/shop`): Category filter (Body / Nutrition), sort, quick-add to cart.
  - Distinct Product Pages (`/products/[slug]`): tailored storytelling per product, gallery with thumbnails/zoom/video support, marked image placeholders, variant & stock selector, quantity, Coral `Add to cart` & `Buy now`, sticky mobile ATC bar, interactive SVG body-area segmental metric explorer on body scales, tabbed metrics, specs table (`"Specifications to be confirmed"` for null/missing values), what's in the box, setup guide, app compatibility, warranty, shipping/returns, FAQs, related products, and real customer reviews (moderated) + review submission form.
  - Static/CMS pages: `/about`, `/contact`, `/privacy`, `/terms`, `/returns`.
  - **Post-Phase 3:** Run `unslop` UI audit, list issues, and apply fixes after approval. Verify screenshots at `375px`, `768px`, `1440px`.
- **Phase 4 — Cart, Checkout & Orders:**
  - Slide-over Cart Drawer (persisted in localStorage/cookie, synced with server stock/prices).
  - Checkout (`/checkout`): Guest checkout & signed-in customer checkout, shipping address, discount code validation, shipping fee calculation, PaymentProvider selection (`Cash on Delivery` / `Bank Transfer` with bank details), server-side order creation with atomic stock decrement, rate-limited submission.
  - Transactional Emails on Checkout: send customer order confirmation email, send owner new-order alert email, and send owner low-stock alert email when any variant's stock drops to or below `low_stock_threshold`.
  - Customer Account (`/account`) & Order Tracking (`/track-order`): Login/signup via Supabase Auth, saved profile/addresses, order history, and public guest order tracking by order number + email/phone.
  - Verify screenshots at `375px`, `768px`, `1440px`.
- **Phase 5 — Shopify-Style Admin Panel (`/admin`):**
  - Protected server-side layout & middleware checking `staff_users` role (`owner` or `staff`).
  - Left sidebar + top global search + unsaved-changes Save bar + confirmation dialogs for destructive actions.
  - Modules: Home (KPIs, low stock, recent orders, date-range chart), Orders (filters, detail, timeline, internal notes, payment/fulfilment status, tracking number, cancel, refund record, printable invoice, automatic customer emails on shipping/fulfilment & cancellation), Products (CRUD, duplicate, archive, Draft/Active, drag-and-drop media with editable alt text, variants, pricing/cost, SKU/barcode/inventory, rich-text description, editable highlights/specs/metrics/box/FAQs, collections/tags, unique editable SEO title/description/slug with automatic 301 redirect on slug change, bulk edit, Shopify-compatible CSV import/export), Customers (profiles, order history, notes), Discounts (percentage/fixed/free shipping, usage limits, date windows), Content (announcement bar, hero, home sections, pages with editable slug/SEO title/description, menus), Reviews (moderation queue), Analytics (sales & top products), Settings (store details, PKR default, shipping rates, payment methods, owner alert email, GA4 measurement ID, Google Search Console verification token, staff roles Owner/Staff).
  - **Post-Phase 5:** Run `unslop` UI audit, list issues, and apply fixes after approval. Verify screenshots at `375px`, `768px`, `1440px`.
- **Phase 6 — Testing, SEO, Performance & Docs:**
  - Automated tests: Zod validation & server-side pricing/discount calculation unit tests, API/checkout integration tests, and **RLS policy tests** verifying anonymous/customer users cannot read draft products, other users' orders, or mutate admin tables.
  - SEO: server-rendered product & CMS content, unique editable SEO title/description/slug per page and product, canonical URLs, Open Graph tags, JSON-LD (`Product`, `BreadcrumbList`, `FAQPage`), editable image alt text, 301 redirects via `url_redirects` on slug change, `noindex` on `/admin`, `/cart`, `/checkout`, `/account`, `/track-order`, and `/order-confirmation`, dynamic `sitemap.xml` & `robots.txt`, GA4 & Google Search Console verification setup, and Next.js `Image` optimization.
  - Deliverables: `DEPLOYMENT.md` (Vercel + Supabase setup) and `ADMIN_GUIDE.md` (client guide for managing products, orders, content, and settings).

---

## 3. Page List

### Storefront & Customer Routes
| Route | Purpose |
|---|---|
| `/` | Home: announcement bar, hero, 3 products, scale selector helper, how it works, app showcase, comparison table, FAQ, newsletter, footer |
| `/shop` | Catalog with category filter (All / Body / Nutrition), sort, quick add |
| `/products/[slug]` | Distinct product storytelling page (`pro-8-electrode`, `handle-edition`, `smart-food-scale`) with gallery, buy box, interactive body-segment explorer (body scales), metrics tabs, specs, box contents, setup, warranty, FAQs, related products, reviews |
| `/checkout` | Guest or authenticated checkout with discount codes, shipping, COD / Bank Transfer |
| `/order-confirmation/[orderNumber]` | Order summary, bank transfer instructions (if applicable), tracking link |
| `/track-order` | Public order status lookup by order number + email |
| `/account` | Customer login/register, profile, saved addresses, order history |
| `/about`, `/contact`, `/privacy`, `/terms`, `/returns` | CMS-backed informational & legal pages (Contact includes rate-limited inquiry form) |
| `/sitemap.xml`, `/robots.txt` | SEO crawl & indexing endpoints |

### Admin Routes (`/admin`, Owner & Staff only)
| Route | Purpose |
|---|---|
| `/admin/login` | Admin sign-in (standard Supabase Auth, role-verified on server) |
| `/admin` | Home dashboard: sales, orders, AOV, low stock alerts, recent orders, date-range chart |
| `/admin/orders` | Orders list with status/payment/fulfilment filters & search |
| `/admin/orders/[id]` | Order detail: timeline, notes, payment/fulfilment updates, tracking number, cancel, refund record, printable invoice |
| `/admin/products` | Product list, Draft/Active filter, bulk edit, Shopify CSV import/export |
| `/admin/products/new` & `/admin/products/[id]` | Full Shopify-style product editor (media DnD, variants, pricing/cost, inventory, rich text, structured specs/metrics/box/FAQs, SEO, duplicate, archive) |
| `/admin/customers` & `/admin/customers/[id]` | Customer directory, profiles, order history, staff notes |
| `/admin/discounts` | Discount codes CRUD (percentage, fixed, free shipping, limits, active dates) |
| `/admin/content` | Live editor for announcement bar, hero, home sections, CMS pages, navigation menus |
| `/admin/reviews` | Moderate real customer-submitted reviews (Pending / Approved / Rejected) |
| `/admin/analytics` | Sales over time, order volume, top products |
| `/admin/settings` | Store details, currency (`PKR`), shipping rates, payment methods (COD / Bank Transfer), staff roles (`Owner`, `Staff`) |

---

## 4. Database Schema (Supabase / PostgreSQL)

### Core Catalog
1. **`collections`** — `id (uuid pk)`, `slug (unique)`, `title`, `description`, `sort_order`, `created_at`
2. **`products`** — `id (uuid pk)`, `slug (unique)`, `title`, `subtitle`, `category ('body' | 'nutrition')`, `status ('draft' | 'active' | 'archived')`, `story_template ('pro_8_electrode' | 'handle_edition' | 'smart_food_scale' | 'standard')`, `description_html (text)`, `highlights (jsonb)`, `metrics_tabs (jsonb)`, `specifications (jsonb)`, `box_contents (jsonb)`, `setup_guide (jsonb)`, `faqs (jsonb)`, `tags (text[])`, `seo_title`, `seo_description`, `collection_id (fk)`, `created_at`, `updated_at`
3. **`product_variants`** — `id (uuid pk)`, `product_id (fk)`, `title`, `sku (unique)`, `barcode`, `price_pkr (integer, minor/major unit consistent)`, `compare_at_price_pkr (integer nullable)`, `cost_pkr (integer nullable)`, `stock_quantity (integer)`, `low_stock_threshold (integer default 5)`, `track_inventory (boolean default true)`, `options (jsonb)`, `is_default (boolean)`, `created_at`, `updated_at`
4. **`product_media`** — `id (uuid pk)`, `product_id (fk)`, `media_type ('image' | 'video')`, `url (text)`, `alt_text`, `is_placeholder (boolean default true)`, `sort_order (integer)`, `created_at`

### Customers, Orders & Reviews
5. **`customers`** — `id (uuid pk)`, `auth_user_id (uuid nullable unique fk auth.users)`, `email (unique)`, `full_name`, `phone`, `default_address (jsonb)`, `notes (text)`, `created_at`, `updated_at`
6. **`discounts`** — `id (uuid pk)`, `code (unique uppercase)`, `type ('percentage' | 'fixed' | 'free_shipping')`, `value (integer)`, `min_order_pkr (integer default 0)`, `usage_limit (integer nullable)`, `used_count (integer default 0)`, `starts_at (timestamptz nullable)`, `ends_at (timestamptz nullable)`, `is_active (boolean default true)`, `created_at`
7. **`orders`** — `id (uuid pk)`, `order_number (unique text)`, `customer_id (fk nullable)`, `guest_email`, `guest_phone`, `shipping_address (jsonb)`, `payment_method ('cod' | 'bank_transfer')`, `payment_status ('pending' | 'paid' | 'partially_refunded' | 'refunded' | 'voided')`, `fulfilment_status ('unfulfilled' | 'fulfilled' | 'cancelled')`, `tracking_number`, `discount_code`, `subtotal_pkr (integer)`, `discount_pkr (integer)`, `shipping_pkr (integer)`, `total_pkr (integer)`, `currency (text default 'PKR')`, `status ('open' | 'cancelled' | 'archived')`, `created_at`, `updated_at`
8. **`order_items`** — `id (uuid pk)`, `order_id (fk)`, `product_id (fk)`, `variant_id (fk)`, `title_snapshot`, `variant_snapshot`, `sku_snapshot`, `quantity (integer)`, `unit_price_pkr (integer)`, `line_total_pkr (integer)`
9. **`order_events`** — `id (uuid pk)`, `order_id (fk)`, `event_type ('created' | 'note' | 'payment' | 'fulfilment' | 'refund' | 'cancelled')`, `message (text)`, `metadata (jsonb)`, `actor_id (uuid nullable)`, `created_at`
10. **`reviews`** — `id (uuid pk)`, `product_id (fk)`, `customer_id (fk nullable)`, `author_name`, `author_email`, `rating (integer 1..5)`, `title`, `body`, `status ('pending' | 'approved' | 'rejected')`, `verified_purchase (boolean default false)`, `created_at`

### CMS, Settings, Security & Audit
11. **`site_content`** — `id (uuid pk)`, `key (unique text: 'announcement_bar', 'hero', 'home_sections', 'menus', 'page_about', 'page_contact', 'page_privacy', 'page_terms', 'page_returns')`, `slug (text nullable unique)`, `seo_title (text nullable)`, `seo_description (text nullable)`, `content (jsonb)`, `is_published (boolean default true)`, `updated_by (uuid nullable)`, `updated_at`
12. **`store_settings`** — `id (integer pk default 1)`, `store_name`, `support_email`, `support_phone`, `owner_alert_email`, `currency (text default 'PKR')`, `shipping_rates (jsonb)`, `payment_methods (jsonb)`, `ga4_measurement_id (text nullable)`, `gsc_verification_token (text nullable)`, `updated_at`
13. **`staff_users`** — `id (uuid pk)`, `auth_user_id (uuid unique fk auth.users)`, `email`, `full_name`, `role ('owner' | 'staff')`, `is_active (boolean default true)`, `created_at`
14. **`newsletter_subscribers`** — `id (uuid pk)`, `email (unique)`, `created_at`
15. **`contact_submissions`** — `id (uuid pk)`, `name`, `email`, `subject`, `message`, `created_at`
16. **`admin_audit_logs`** — `id (uuid pk)`, `actor_user_id (uuid)`, `action (text)`, `entity_type (text)`, `entity_id (text)`, `diff (jsonb)`, `created_at`
17. **`url_redirects`** — `id (uuid pk)`, `source_path (unique text)`, `target_path (text)`, `status_code (integer default 301)`, `created_at`

### Row Level Security (RLS) Summary
- **RLS enabled on every table.**
- **Public (`anon` / `authenticated`):**
  - `SELECT` only on `products` where `status = 'active'`, their `product_variants` & `product_media`, `collections`, `site_content` where `is_published = true`, and `reviews` where `status = 'approved'`.
  - `INSERT` allowed on `newsletter_subscribers`, `contact_submissions`, and `reviews` (forced `status = 'pending'`) via rate-limited server endpoints.
- **Authenticated Customers:**
  - `SELECT` / `UPDATE` own `customers` row (`auth_user_id = auth.uid()`).
  - `SELECT` own `orders`, `order_items`, `order_events` (excluding internal staff-only notes).
- **Admin (`is_admin()` helper checking `staff_users` where `auth_user_id = auth.uid() AND is_active = true`):**
  - Full read/write on catalog, orders, customers, discounts, reviews, content, newsletter/contact lists, and `url_redirects`.
  - `store_settings` & `staff_users` write restricted to `is_owner()` (`role = 'owner'`).
  - `admin_audit_logs`: `INSERT` via server/triggers, `SELECT` for admins only, `UPDATE`/`DELETE` denied.

---

## 5. Phase Coverage Checklist (SEO & Admin)

### SEO Features
| Feature | Phase |
|---|---|
| Schema: `seo_title`, `seo_description`, `slug`, `alt_text`, `url_redirects`, `ga4_measurement_id`, `gsc_verification_token` | Phase 2 |
| Server-rendered product & CMS page content + canonical URLs | Phase 3 |
| Structured data (`Product`, `BreadcrumbList`, `FAQPage` JSON-LD) & Open Graph tags | Phase 3 (verified & audited in Phase 6) |
| `noindex` on `/cart`, `/checkout`, `/account`, `/track-order`, `/order-confirmation`, `/admin` | Phase 4 (storefront) & Phase 5 (`/admin`) |
| Admin editing of SEO title, description, slug, and image `alt` text + auto 301 redirect creation | Phase 5 |
| Dynamic `sitemap.xml`, `robots.txt`, 301 redirect middleware, GA4 & Google Search Console verification tags | Phase 6 |

### Admin & Order Notification Features
| Feature | Phase |
|---|---|
| Schema & RLS for `orders`, `order_events`, `products`, `customers`, `discounts`, `site_content`, `reviews`, `store_settings`, `staff_users`, `admin_audit_logs` | Phase 2 |
| Customer order confirmation email + Owner new-order & low-stock alerts (Nodemailer SMTP) | Phase 4 |
| Admin Home (KPIs, low stock, recent orders, date-range chart) | Phase 5 |
| Admin Orders (filters, detail, timeline, notes, payment/fulfilment, tracking, cancel, refund record, printable invoice, shipping & cancellation emails) | Phase 5 |
| Admin Products (CRUD, duplicate, archive, Draft/Active, media DnD + alt text, variants, pricing/cost, SKU/barcode/inventory, rich text, specs/metrics/box/FAQs, collections/tags, SEO, bulk edit, Shopify CSV import/export) | Phase 5 |
| Admin Customers, Discounts, Content, Reviews moderation, Analytics, Settings (`PKR`, shipping, payments, GA4/GSC, Owner/Staff roles) | Phase 5 |
| Unsaved-changes Save bar, destructive-action confirmations, audit logging, and RLS/integration tests | Phase 5 & Phase 6 |

