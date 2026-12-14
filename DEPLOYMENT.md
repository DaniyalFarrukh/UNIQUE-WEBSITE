# Deployment Guide (Vercel + Supabase)

## 1. Supabase Setup
1. Open your Supabase project (`Unique Health Website` or a fresh project) → **SQL Editor**.
2. Run `supabase/cloud-setup.sql` (or apply the migrations in `supabase/migrations/` in order followed by `supabase/seed.sql`).
3. Confirm in **Database → Tables** that Row Level Security (RLS) is enabled on every table and that `product-media` and `store-assets` buckets exist in **Storage**.
4. In **Authentication → Providers**, keep Email enabled. Optionally enable **Leaked Password Protection** in Auth Password Security settings.

## 2. Environment Variables
Copy `.env.example` to `.env.local` for local runs, and set the same variables in **Vercel → Project Settings → Environment Variables**:

- `NEXT_PUBLIC_SUPABASE_URL` — Project URL (`https://<ref>.supabase.co`)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Public `anon` key
- `NEXT_PUBLIC_SITE_URL` — Production URL (e.g. `https://yourdomain.com`) used for `sitemap.xml`, `robots.txt`, canonical URLs, and email tracking links
- `SUPABASE_SERVICE_ROLE_KEY` — **Server-only secret** (never prefix with `NEXT_PUBLIC_`)

### Transactional Email (Nodemailer SMTP)
Works with any free-tier SMTP relay (Gmail SMTP with App Password, or Brevo SMTP):
- `SMTP_HOST` (e.g. `smtp.gmail.com` or `smtp-relay.brevo.com`)
- `SMTP_PORT` (`587` or `465`)
- `SMTP_SECURE` (`false` for `587`, `true` for `465`)
- `SMTP_USER`
- `SMTP_PASS`
- `EMAIL_FROM` (e.g. `"Calibre Store <orders@yourdomain.com>"`)

## 3. Bootstrap Real Owner Account
1. Temporarily set `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` to your real Owner credentials in `.env.local`.
2. Run:
   ```bash
   node scripts/bootstrap-owner.mjs
   ```
3. Sign in at `/admin/login`, go to **Settings → Staff roles**, verify your Owner account, and remove/disable any temporary test accounts (`owner@example.com`).

## 4. Deploy to Vercel
1. Push the repository to GitHub/GitLab/Bitbucket (verify `.env.local` is gitignored and never committed).
2. Import the repository in **Vercel** (Next.js preset, root directory `./`).
3. Add all environment variables above and deploy.

## 5. Google Analytics (GA4) & Search Console
1. Sign in to `/admin/settings` as **Owner**.
2. Enter your **GA4 Measurement ID** (`G-...`) and **Google Search Console verification token** (HTML tag `content` value), then click **Save**.
3. In Google Search Console, verify ownership and submit `https://yourdomain.com/sitemap.xml`.
