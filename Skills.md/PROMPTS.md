# Prompts (paste one at a time, in order)

## 0. Check setup
Read AGENTS.md and SPEC.md. List the skills you find in .agents/skills/. Summarise the project in 5 lines. Do not write code.

## 1. Plan and design
Do Phase 1 only. Use ui-ux-pro-max and frontend-design to propose design tokens for a health-tech smart scale store, and save them in design-system/. Give the implementation plan and database schema. Stop for approval.

## 2. Supabase
Do Phase 2 only. Write migrations, auth, roles, RLS policies and seed data. Show tests proving a public visitor cannot read orders or edit products. Stop.

## 3. Storefront
Do Phase 3 only. Build the home, shop and product pages from the approved tokens. Show screenshots at 375, 768 and 1440px. Stop.

## 3b. UI audit
Use unslop to audit the storefront. List each problem and where it is. Do not edit until I approve.

## 4. Checkout
Do Phase 4 only. Cart, checkout and orders, with totals calculated on the server. Place a test order and show the result. Stop.

## 5. Admin
Do Phase 5 only. Build the Shopify-style admin. Add, edit and archive a test product and show that the storefront updates. Stop.

## 5b. Admin audit
Use unslop to audit the admin. Keep it plain and familiar to a Shopify user. List problems first.

## 6. Ship
Do Phase 6 only. Run tests, ponytail-review, SEO and performance checks. Write the deployment guide and the client's admin guide.

## If something breaks
Here is the error: [paste]. Find the root cause first, explain it, then make the smallest fix and test it.
