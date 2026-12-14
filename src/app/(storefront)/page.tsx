import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSiteContentMap } from "@/lib/storefront/queries";
import { GlowHorizonHero } from "@/components/storefront/GlowHorizonHero";
import { SmarterScaleSection } from "@/components/storefront/SmarterScaleSection";
import { TechnologySensorsSection } from "@/components/storefront/TechnologySensorsSection";
import { FaqAccordion } from "@/components/storefront/HomeInteractive";
import { MotionCard, ScrollReveal } from "@/components/ui/motion-primitives";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const contentMap = await getSiteContentMap(["home_sections"]);
  const homeMeta = contentMap.get("home_sections");
  const title =
    homeMeta?.seo_title || "Unique Scales — Smart Body Composition & Nutrition Scales";
  const description =
    homeMeta?.seo_description ||
    "Smart 8-electrode body composition scales and TFT nutrition scales built for daily tracking. Works with the Unique Health app. Not a medical device. Readings are estimates.";

  return {
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default async function HomePage() {
  const contentMap = await getSiteContentMap(["home_sections"]);

  const homeSections = (contentMap.get("home_sections")?.content ?? {}) as {
    how_it_works?: Array<{ step: string; detail: string }>;
    home_faqs?: Array<{ q: string; a: string }>;
  };

  const howItWorksCards = [
    {
      step: "01",
      title: "Dual-Frequency Body Scan",
      detail:
        "Step onto the platform barefoot and hold the retractable grip. Eight electrodes map upper, lower, and core composition across 57 metrics in seconds.",
      image: "/products/pro-8-electrode-2.jpg",
      alt: "Dual-frequency 8-electrode body composition measurement",
    },
    {
      step: "02",
      title: "Live Readouts & App Sync",
      detail:
        "See weight, heart rate, BMI, and 14-day weight trends right on the scale while WiFi and Bluetooth send every session to the Unique Health app.",
      image: "/products/handle-edition-2.jpg",
      alt: "On-scale readout and automatic Unique Health app sync",
    },
    {
      step: "03",
      title: "Pair Meals With Trends",
      detail:
        "Weigh ingredients on our TFT nutrition scale to log 28 food nutrients alongside your body composition history so every habit stays connected.",
      image: "/products/smart-food-scale-1.jpg",
      alt: "Smart Food Scale pairing nutrition tracking with body trends",
    },
  ];

  const faqs = homeSections.home_faqs ?? [
    {
      q: "Are these scales medical devices?",
      a: "No. Not a medical device. Readings are estimates intended for personal wellness tracking.",
    },
    {
      q: "Are you affiliated with Unique Health?",
      a: "No. Our scales work with the Unique Health app, and this store operates independently.",
    },
    {
      q: "Which payment methods are supported?",
      a: "Cash on Delivery and Bank Transfer across Pakistan.",
    },
  ];

  return (
    <div className="bg-[var(--bg-canvas)]">
      {/* 1. Light Blue & White Glow Horizon Hero */}
      <GlowHorizonHero />

      {/* 2. The Smarter Scale — Clean centered header + 3D anatomical comparison */}
      <SmarterScaleSection />

      {/* 3. How Unique Scale Works — Photo-backed 3-step showcase */}
      <section id="how-it-works" className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[36px]">
              How Unique Scale Works
            </h2>
            <p className="mt-2 text-[15px] text-[var(--text-secondary)]">
              Three simple steps connecting body sensing and daily nutrition in the Unique Health app.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 self-start rounded-full bg-[var(--color-brand)] px-6 py-3 text-[14px] font-semibold text-[#FFFFFF] shadow-[0_6px_18px_rgba(29,78,216,0.22)] transition-colors hover:bg-[var(--color-brand-hover)]"
          >
            <span>Explore Products</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </ScrollReveal>

        <div className="mt-8 grid gap-7 md:grid-cols-3">
          {howItWorksCards.map((card, idx) => (
            <MotionCard
              key={card.step}
              delay={idx * 0.08}
              className="flex flex-col overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_6px_24px_rgba(15,30,56,0.06)]"
            >
              <div className="border-b border-[var(--border-subtle)] bg-[#FFFFFF] p-4">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="aspect-[16/11] w-full rounded-2xl object-contain"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <span className="inline-block w-fit rounded-full bg-[var(--color-brand)] px-3.5 py-1 text-[12px] font-semibold tabular-nums text-[#FFFFFF]">
                  Step {card.step}
                </span>
                <h3 className="mt-3.5 text-[19px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  {card.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                  {card.detail}
                </p>
              </div>
            </MotionCard>
          ))}
        </div>
      </section>

      {/* 4. Interactive Technology & Sensors Side-Boxes */}
      <TechnologySensorsSection />

      {/* 5. FAQ */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
        <ScrollReveal className="grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-4">
            <h2 className="text-[28px] font-normal leading-[1.15] tracking-[-0.03em] text-[var(--text-primary)]">
              You might have a few questions now.
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--text-secondary)]">
              About compatibility, shipping across Pakistan, and support.{" "}
              <Link href="/contact" className="text-[var(--color-brand)] underline underline-offset-4">
                Contact us
              </Link>
            </p>
          </div>
          <div className="min-w-0 lg:col-span-8">
            <FaqAccordion items={faqs} />
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
