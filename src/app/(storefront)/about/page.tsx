import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Check,
  Smartphone,
  Truck,
  Utensils,
  Wifi,
} from "lucide-react";
import { getPublishedPage } from "@/lib/storefront/queries";
import { MotionCard, ScrollReveal } from "@/components/ui/motion-primitives";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPage("page_about");
  return {
    title: page?.seo_title || "About Us — Unique Scales",
    description:
      page?.seo_description ||
      "Learn how Unique Scales pairs 8-electrode body composition scales and TFT nutrition scales with the Unique Health app for clear daily tracking.",
    alternates: { canonical: "/about" },
  };
}

const appCapabilities = [
  {
    title: "57 Body Composition Metrics",
    detail:
      "Go beyond plain body weight with body fat, skeletal muscle, body water, bone mass, visceral fat, BMR, metabolic age, and segmental arm, leg, and torso estimates.",
    icon: Activity,
  },
  {
    title: "28 Nutrients in the Food Log",
    detail:
      "Pair the Smart Food Scale with the Unique Health app to weigh ingredients across 7 units and track calories, protein, carbs, fats, vitamins, and minerals.",
    icon: Utensils,
  },
  {
    title: "WiFi & Bluetooth Auto-Sync",
    detail:
      "Step on, get your reading, and let your scale send the session to your phone automatically. Multi-user recognition keeps each family member's history separate.",
    icon: Wifi,
  },
  {
    title: "Long-Term Progress Trends",
    detail:
      "Daily weight moves up and down with water and meals. The app smooths out the noise into weekly and monthly trendlines so you can see real progress.",
    icon: Smartphone,
  },
];

const trackingHighlights = [
  "Weight, BMI & resting heart rate on supported body scales",
  "Dual-frequency 8-electrode sensing for upper, core, and lower body segments",
  "14-day weight trend and 7 key readouts right on the Handle Edition screen",
  "10 instant nutrients on the Smart Food Scale TFT display + 28 in the app",
  "Automatic user recognition for households sharing one scale",
  "USB-C rechargeable battery on the Pro 8-Electrode model",
];

export default async function AboutPage() {
  const page = await getPublishedPage("page_about");
  const customIntro =
    typeof page?.content?.intro === "string" ? page.content.intro : null;

  return (
    <div className="bg-[var(--bg-canvas)] pb-16">
      {/* 1. Hero / Story Header */}
      <section className="mx-auto max-w-[1440px] px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <ScrollReveal className="mx-auto max-w-3xl text-center">
          <h1 className="text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#102A63] sm:text-[46px]">
            Built for people who want clear answers, not guesswork.
          </h1>
          <p className="mt-5 text-[16px] leading-relaxed text-[var(--text-secondary)] sm:text-[17.5px]">
            {customIntro ||
              "A regular bathroom scale only tells you one number—and that number shifts every day depending on water, salt, sleep, and meal timing. Unique Scales brings together 8-electrode body composition hardware and a smart TFT kitchen scale so you can see what is actually changing beneath the surface."}
          </p>
          <p className="mt-4 text-[13px] font-medium text-[var(--text-muted)]">
            Works with the Unique Health app · Independent store, not affiliated
            with the app developer · Not a medical device. Readings are
            estimates.
          </p>
        </ScrollReveal>
      </section>

      {/* 2. Why We Built This & How the App Fits In */}
      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <ScrollReveal className="lg:col-span-6">
            <div className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 shadow-[0_10px_30px_rgba(15,30,56,0.06)] sm:p-10">
              <h2 className="text-[26px] font-semibold leading-[1.2] tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
                One place for your body trends and daily meals.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Most people try to manage fitness by guessing portions in the
                kitchen and stepping on a basic scale once a week. When progress
                stalls, it is hard to tell whether you gained muscle, held onto
                water, or miscounted a few meals.
              </p>
              <p className="mt-3.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Our scales connect directly to the{" "}
                <strong className="font-semibold text-[var(--text-primary)]">
                  Unique Health app
                </strong>{" "}
                over WiFi and Bluetooth. Morning body scans and kitchen food
                logs land in the same timeline, so you can connect what you eat
                with how your muscle, body fat, and hydration respond over time.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-brand)] px-6 py-3 text-[14px] font-semibold text-[#FFFFFF] shadow-[0_6px_18px_rgba(29,78,216,0.24)] transition-colors hover:bg-[var(--color-brand-hover)]"
                >
                  <span>Explore Our Scales</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
                <a
                  href="https://apps.apple.com/us/app/unique-health/id6447327462"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[#FFFFFF] px-5 py-3 text-[14px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                >
                  <Smartphone className="h-4 w-4 text-[var(--color-brand)]" />
                  <span>View Unique Health App</span>
                </a>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.08} className="lg:col-span-6">
            <div className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-7 sm:p-10">
              <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Practical tracking built for everyday routines
              </h3>
              <ul className="mt-6 space-y-3.5">
                {trackingHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand)] text-[#FFFFFF]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    <span className="text-[14.5px] leading-snug text-[var(--text-secondary)]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Inside the Unique Health App */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-[32px] bg-gradient-to-br from-[#061233] via-[#0B1E4E] to-[#040B24] p-7 text-[#FFFFFF] shadow-[0_24px_60px_rgba(6,18,51,0.22)] sm:p-10 lg:p-12">
          <ScrollReveal className="max-w-2xl">
            <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[36px]">
              What the Unique Health app gives you
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#CBD5E1]">
              Every scale in our lineup works with the Unique Health app, turning
              quick daily weigh-ins and meal prep into clear charts you can
              actually use.
            </p>
          </ScrollReveal>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {appCapabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <MotionCard
                  key={cap.title}
                  delay={idx * 0.06}
                  className="rounded-2xl border border-[#FFFFFF]/12 bg-[#0D2359]/70 p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1D4ED8] text-[#FFFFFF]">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <h3 className="mt-4 text-[17px] font-semibold text-[#FFFFFF]">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#CBD5E1]">
                    {cap.detail}
                  </p>
                </MotionCard>
              );
            })}
          </div>

          <p className="mt-7 text-[12px] text-[#94A3B8]">
            Works with the Unique Health app. Unique Scales is an independent
            storefront and is not affiliated with Unique Health. Not a medical
            device. Readings are estimates.
          </p>
        </div>
      </section>

      {/* 4. Ordering & Support Across Pakistan */}
      <section className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 shadow-xs sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--color-brand)]">
              <Truck className="h-4 w-4" />
              <span>Service across Pakistan</span>
            </div>
            <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-[28px]">
              Straightforward ordering, honest specifications.
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
              We list real hardware specs without exaggerated promises, ship
              nationwide with Cash on Delivery or Bank Transfer, and keep order
              tracking simple from checkout to your doorstep.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="rounded-full bg-[var(--color-brand)] px-6 py-3 text-[14px] font-semibold text-[#FFFFFF] shadow-[0_6px_18px_rgba(29,78,216,0.22)] transition-colors hover:bg-[var(--color-brand-hover)]"
            >
              Browse Products
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-[var(--border-strong)] bg-[#FFFFFF] px-5 py-3 text-[14px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
            >
              Contact Us
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
