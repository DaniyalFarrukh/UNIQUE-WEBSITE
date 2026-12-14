import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import {
  getActiveProducts,
  getPublicStoreConfig,
  getSiteContentMap,
} from "@/lib/storefront/queries";
import { GlowHorizonHero } from "@/components/storefront/GlowHorizonHero";
import { SmarterScaleSection } from "@/components/storefront/SmarterScaleSection";
import {
  FaqAccordion,
  ScaleSelectorHelper,
} from "@/components/storefront/HomeInteractive";
import { ScrollReveal } from "@/components/ui/motion-primitives";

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
  const [contentMap, products, config] = await Promise.all([
    getSiteContentMap(["hero", "home_sections"]),
    getActiveProducts(),
    getPublicStoreConfig(),
  ]);

  const heroCfg = (contentMap.get("hero")?.content ?? {}) as {
    eyebrow?: string;
    headline?: string;
    subheadline?: string;
    disclaimer?: string;
  };

  const homeSections = (contentMap.get("home_sections")?.content ?? {}) as {
    how_it_works?: Array<{ step: string; detail: string }>;
    home_faqs?: Array<{ q: string; a: string }>;
  };

  const howItWorksCards = [
    {
      step: "01",
      title: "Step on or weigh",
      detail:
        "8-electrode body sensing across hands and feet, or 7-unit kitchen weighing with instant tare on the Smart Food Scale.",
      image: "/products/pro-8-electrode-2.jpg",
      alt: "Dual-frequency 8-electrode body composition measurement",
      href: "/products/pro-8-electrode",
    },
    {
      step: "02",
      title: "Sync automatically",
      detail:
        "Body scales connect over WiFi + Bluetooth with automatic user recognition; the food scale pairs directly with Unique Health.",
      image: "/products/handle-edition-2.jpg",
      alt: "On-scale readout and automatic Unique Health app sync",
      href: "/products/handle-edition",
    },
    {
      step: "03",
      title: "Track trends calmly",
      detail:
        "Review 57 body composition metrics or 28 food nutrients against daily goals inside one unified timeline.",
      image: "/products/smart-food-scale-1.jpg",
      alt: "Smart Food Scale pairing nutrition tracking with body trends",
      href: "/products/smart-food-scale",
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
    <div className="bg-[#FFFFFF]">
      {/* 1. Full-Bleed Hero Showcase */}
      <GlowHorizonHero
        eyebrow={heroCfg.eyebrow || "YOUR DAILY WELLNESS COMPANION"}
        headline={heroCfg.headline || "Measured daily, understood for life."}
        subheadline={
          heroCfg.subheadline ||
          "Two 8-electrode body composition scales and a TFT smart food scale engineered for calm, daily tracking. Works with the Unique Health app."
        }
        disclaimer={heroCfg.disclaimer || "Not a medical device. Readings are estimates."}
      />

      {/* 2. Scale Selector Helper + 8-Electrode Anatomy (#F2EEEA) */}
      <section className="w-full bg-[#F2EEEA] py-14 sm:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <ScaleSelectorHelper products={products} currency={config.currency} variant="white" />
          <SmarterScaleSection />
        </div>
      </section>

      {/* 6. How It Works — 3-Card Media Strip (#F2EEEA) */}
      <section id="how-it-works" className="w-full bg-[#F2EEEA] pb-16 pt-4">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="border-t border-[#C9C9C9] pt-14">
            <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
                  How It Works
                </p>
                <h2 className="mt-2 text-[32px] font-normal leading-[1.15] tracking-[-0.02em] text-[#0F0F0F] sm:text-[40px]">
                  Focus on what matters for you
                </h2>
              </div>
              <Link
                href="/compare"
                className="inline-flex items-center gap-1 text-[14px] font-medium text-[#6784FE] hover:opacity-80"
              >
                <span>Compare all scales</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </ScrollReveal>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {howItWorksCards.map((card) => (
                <div key={card.step} className="group flex flex-col">
                  <Link
                    href={card.href}
                    className="block overflow-hidden rounded-[6px] bg-[#FFFFFF] p-5"
                  >
                    <img
                      src={card.image}
                      alt={card.alt}
                      className="aspect-[16/11] w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="mt-4 flex flex-1 flex-col">
                    <span className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/50 tabular-nums">
                      {card.step} · Routine
                    </span>
                    <h3 className="mt-1.5 text-[20px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
                      {card.title}
                    </h3>
                    <p className="mt-2 flex-1 text-[14px] leading-relaxed text-[#0F0F0F]/70">
                      {card.detail}
                    </p>
                    <Link
                      href={card.href}
                      className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium text-[#6784FE] hover:underline"
                    >
                      <span>Know more</span>
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Banner CTA (#FFFFFF) */}
      <section className="w-full border-t border-[#E5E5E5] bg-[#FFFFFF] py-12">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-[24px] font-normal tracking-[-0.02em] text-[#0F0F0F] sm:text-[28px]">
              Not sure which scale matches your setup?
            </h2>
            <p className="mt-1.5 text-[14.5px] text-[#0F0F0F]/65">
              Compare Pro 8-Electrode, Handle Edition, and Smart Food Scale side by side.
            </p>
          </div>
          <Link
            href="/compare"
            className="inline-flex shrink-0 items-center gap-2 rounded-[16px] border border-[#0F0F0F] bg-[#FFFFFF] px-6 py-3 text-[14.5px] font-medium text-[#0F0F0F] transition-colors hover:bg-[#0F0F0F] hover:text-[#FFFFFF]"
          >
            <span>Compare all scales</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </section>

      {/* 10. Dark FAQ Accordion Band (#0F0F0F .color-scheme-5) */}
      <section className="w-full bg-[#0F0F0F] py-16 text-[#FFFFFF] sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-4">
              <h2 className="text-[34px] font-normal leading-[1.15] tracking-[-0.02em] text-[#FFFFFF] sm:text-[42px]">
                FAQ
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#FFFFFF]/70">
                Answers about app compatibility, shipping across Pakistan, and payment options.{" "}
                <Link
                  href="/contact"
                  className="text-[#6784FE] underline underline-offset-4 hover:opacity-85"
                >
                  Contact support
                </Link>
              </p>
            </div>
            <div className="min-w-0 lg:col-span-8">
              <FaqAccordion items={faqs} theme="dark" />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
