# Build prompt: smart scale store (storefront + admin)

## Your role and how to work
You are a senior product designer and full-stack engineer. Build a production-ready, product-focused online store for smart body and nutrition scales, with a Shopify-style admin panel.

Work in the phases listed at the end. First give me an implementation plan, database schema and design tokens, then wait for my approval. After each phase, run the app, test it in the browser at 375px, 768px and 1440px, show screenshots, and stop for review. Do not report anything as working unless you have run it.

## Reference
Layout and product storytelling reference:
https://humehealth.com/en-ie/pages/hume-body-pod
(Open it in the browser. I will also attach screenshots.)

Take from it: the announcement bar, large product hero, scroll-based feature story, "how it works", metric cards, app showcase, comparison table, rich buy box with image gallery, trust and returns block, FAQ accordion.

Do NOT copy its brand, text, images, icons, reviews, testimonials, studies or accuracy claims. Create an original identity.

App the products work with (context only):
https://apps.apple.com/us/app/unique-health/id6447327462
The store is not affiliated with the app. Say "Works with the Unique Health app".

## Stack
- Next.js (App Router), React, TypeScript, Tailwind CSS
- Supabase: Postgres, Auth, Storage, Row Level Security, Edge Functions
- TanStack Query for admin data, Zod for validation
- Deploy target: Vercel
- SQL migrations and seed file in the repo; `.env.example` provided; service role key never reaches the client

## Design direction
- The product is the hero. Big photography, generous space, one clear action per screen.
- Feel: calm, precise, health-tech. Light background (#F6F8F8), ink (#10231F), deep teal (#0E5C52), mint (#BFE8D9), signal coral (#FF6B4A) only for buy buttons.
- One strong sans-serif family (for example Manrope), clear type scale, tabular numbers for specs.
- One signature interaction: on a body scale page, hovering or tapping a body area highlights the matching segmental metrics. Keep other motion subtle and respect reduced motion.
- Mobile first, sticky add-to-cart bar on phones, accessible contrast and keyboard focus.
- Real loading, empty and error states.

## Storefront pages
1. **Home:** announcement bar, hero, the 3 products, "which scale is right for you" helper, how it works (step on, sync, track), app section, comparison table, FAQ, newsletter, footer.
2. **Shop:** filter by category (Body / Nutrition), sort, quick add.
3. **Product page:** each product gets its own story, not one repeated template.
   - Gallery with thumbnails, zoom, video support
   - Price, compare-at price, stock, variants, quantity, Add to cart, Buy now
   - Highlights, full description, every metric grouped in tabs, specifications table, what's in the box, setup guide, app compatibility, warranty, shipping and returns, FAQs, related products, reviews
4. **Cart drawer and checkout:** guest checkout, discount codes, shipping fee, Cash on Delivery and bank transfer. Keep payment providers behind an interface so a card gateway can be added later. Prices and totals are calculated on the server.
5. **Customer account and order tracking.**
6. **About, Contact, Privacy, Terms, Returns.**

Include unique editable SEO title, description and URL slug per page and product; canonical URLs; server-rendered product content; `sitemap.xml` and `robots.txt`; `Product`, `BreadcrumbList` and `FAQPage` structured data; Open Graph tags; editable image alt text in admin; 301 redirects when a slug changes; `noindex` on admin, cart, checkout and account pages; analytics and Google Search Console setup; and optimised images.

## Seed products
Names are working titles. All price and stock values are placeholders, editable in admin. Show "Specifications to be confirmed" wherever a value is missing. Never invent specs.

**1. Body scale: Pro 8-Electrode**
- 8-electrode, dual-frequency body composition analysis
- 57 metrics in the Unique Health app: weight, BMI, body fat, muscle rate, body water, bone mass, visceral fat, protein, BMR, metabolic age, skeletal muscle, subcutaneous fat
- Heart rate, WiFi + Bluetooth, automatic user recognition, USB-C rechargeable
- Capacity 402 lb (about 182 kg)

**2. Body scale: Handle Edition**
- 8-electrode, dual-frequency, with hand grip
- 57 metrics in the app, including segmental fat and muscle analysis
- On-screen weight, heart rate, BMI, body fat, muscle mass, body water and 14-day weight trend
- WiFi + Bluetooth

**3. Nutrition scale: Smart Food Scale**
- TFT display, pairs with Unique Health
- 28 nutrients in the app's food log; 10 common metrics on the scale
- Calories, protein, carbs, fat, vitamins, minerals; daily goals
- Weighing and food library modes, 7 units, tare

## Admin panel (/admin), familiar to a Shopify user
Left sidebar, top search, same vocabulary as Shopify.
- **Home:** sales, orders, average order value, low stock, recent orders, chart by date range
- **Orders:** list with filters; detail with timeline, notes, payment and fulfilment status, tracking number, cancel, refund record, printable invoice; email customer on order confirmation, shipping and cancellation; alert owner on new orders and low stock (via free-tier email service)
- **Products:** create, edit, duplicate, archive; Draft/Active; drag-and-drop media; variants; price, compare-at, cost; SKU, barcode, inventory; rich-text description; editable highlights, specs, metrics, box contents and FAQs; collections; tags; SEO fields; bulk edit; CSV import and export (accept Shopify product CSV)
- **Customers:** profiles, order history, notes
- **Discounts:** percentage, fixed, free shipping, limits, dates
- **Content:** edit announcement bar, hero, home sections, pages and menus without code
- **Reviews:** moderate; only real customer submissions
- **Analytics:** sales and top products
- **Settings:** store details, currency (default PKR), shipping rates, payment methods, staff roles (Owner, Staff)

Actions show clear confirmations, unsaved changes show a Save bar, destructive actions ask first.

## Security
- Row Level Security on every table. Public can read only active products and published content.
- Admin access enforced on the server and in database policies, not just hidden in the UI.
- Rate limit public forms, validate all input, keep an audit log of admin changes.

## Content rules
- No fake reviews, ratings, customer counts, endorsements, countdowns or certifications.
- No medical or accuracy claims (no "DEXA accurate", no "medical grade"). Add: "Not a medical device. Readings are estimates."
- Use clearly marked image placeholders until I upload licensed product photos.

## Phases
1. Plan, schema, design tokens
2. Supabase setup, auth, RLS, seed data
3. Storefront and product pages
4. Cart, checkout, orders
5. Admin panel
6. Testing (including RLS tests), SEO, performance, deployment guide and a short admin user guide for the client

## Skills and references
Skills live in `.agents/skills/` (setup in `SKILLS.md`). Follow `AGENTS.md` for when to use each one.
- UI UX Pro Max (design system): https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Ponytail (simple code): https://github.com/dietrichgebert/ponytail
- unslop (UI audit): https://github.com/heydamir/unslop
- Anthropic skills (frontend-design, skill-creator): https://github.com/anthropics/skills
