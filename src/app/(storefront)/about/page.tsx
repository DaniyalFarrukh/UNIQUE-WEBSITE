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
import { ScrollReveal } from "@/components/ui/motion-primitives";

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
    <div className="bg-[#FFFFFF]">
      {/* 1. Editorial Hero Header (#F2EEEA Warm Beige) */}
      <section className="w-full bg-[#F2EEEA] py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-3xl text-center">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
              About Unique Scales
            </p>
            <h1 className="mt-3 text-[36px] font-normal leading-[1.1] tracking-[-0.02em] text-[#0F0F0F] sm:text-[52px]">
              Built for people who want clear answers, not guesswork.
            </h1>
            <p className="mt-5 text-[16px] leading-relaxed text-[#0F0F0F]/75 sm:text-[17px]">
              {customIntro ||
                "A regular bathroom scale only tells you one number—and that number shifts every day depending on water, salt, sleep, and meal timing. Unique Scales brings together 8-electrode body composition hardware and a smart TFT kitchen scale so you can see what is actually changing beneath the surface."}
            </p>
            <p className="mt-4 text-[12.5px] text-[#0F0F0F]/55">
              Works with the Unique Health app · Independent store, not affiliated with the app
              developer · Not a medical device. Readings are estimates.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* 2. Why We Built This & Practical Tracking (#FFFFFF) */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <ScrollReveal className="lg:col-span-6">
            <div className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-7 sm:p-10">
              <h2 className="text-[28px] font-normal leading-[1.18] tracking-[-0.02em] text-[#0F0F0F] sm:text-[34px]">
                One place for your body trends and daily meals.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#0F0F0F]/70">
                Most people try to manage fitness by guessing portions in the kitchen and stepping
                on a basic scale once a week. When progress stalls, it is hard to tell whether you
                gained muscle, held onto water, or miscounted a few meals.
              </p>
              <p className="mt-3.5 text-[15px] leading-relaxed text-[#0F0F0F]/70">
                Our scales connect directly to the{" "}
                <strong className="font-medium text-[#0F0F0F]">Unique Health app</strong> over WiFi
                and Bluetooth. Morning body scans and kitchen food logs land in the same timeline,
                so you can connect what you eat with how your muscle, body fat, and hydration respond
                over time.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-[16px] bg-[#6784FE] px-6 py-3 text-[14.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#5570E0]"
                >
                  <span>Explore Our Scales</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <a
                  href="https://apps.apple.com/us/app/unique-health/id6447327462"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-[16px] border border-[#0F0F0F] bg-[#FFFFFF] px-5 py-3 text-[14.5px] font-medium text-[#0F0F0F] transition-colors hover:bg-[#0F0F0F] hover:text-[#FFFFFF]"
                >
                  <Smartphone className="h-4 w-4" strokeWidth={1.75} />
                  <span>View Unique Health App</span>
                </a>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.08} className="lg:col-span-6">
            <div className="rounded-[12px] bg-[#F2EEEA] p-7 sm:p-10">
              <h3 className="text-[22px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
                Practical tracking built for everyday routines
              </h3>
              <ul className="mt-6 space-y-3.5">
                {trackingHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#6784FE] text-[#FFFFFF]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    <span className="text-[14.5px] leading-snug text-[#0F0F0F]/80">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Inside the Unique Health App (#0F0F0F Dark Editorial Band) */}
      <section className="w-full bg-[#0F0F0F] py-16 text-[#FFFFFF] sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-2xl">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#FFFFFF]/60">
              Unique Health+ Ecosystem
            </p>
            <h2 className="mt-2 text-[32px] font-normal leading-[1.15] tracking-[-0.02em] sm:text-[40px]">
              What the Unique Health app gives you
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#FFFFFF]/70">
              Every scale in our lineup works with the Unique Health app, turning quick daily
              weigh-ins and meal prep into clear charts you can actually use.
            </p>
          </ScrollReveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {appCapabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-[8px] border border-[#4E4E4E]/70 bg-[#1A1A1A] p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#6784FE] text-[#FFFFFF]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 text-[17px] font-medium text-[#FFFFFF]">{cap.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#FFFFFF]/70">
                    {cap.detail}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="mt-8 text-[12px] text-[#FFFFFF]/55">
            Works with the Unique Health app. Unique Scales is an independent storefront and is not
            affiliated with Unique Health. Not a medical device. Readings are estimates.
          </p>
        </div>
      </section>

      {/* 4. Ordering & Support Across Pakistan (#FFFFFF) */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col items-start justify-between gap-6 rounded-[12px] bg-[#F2EEEA] p-7 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/60">
              <Truck className="h-4 w-4" />
              <span>Service across Pakistan</span>
            </div>
            <h2 className="mt-2 text-[26px] font-normal tracking-[-0.02em] text-[#0F0F0F] sm:text-[30px]">
              Straightforward ordering, honest specifications.
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#0F0F0F]/70">
              We list real hardware specs without exaggerated promises, ship nationwide with Cash on
              Delivery or Bank Transfer, and keep order tracking simple from checkout to your
              doorstep.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="rounded-[16px] bg-[#6784FE] px-6 py-3 text-[14.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#5570E0]"
            >
              Browse Products
            </Link>
            <Link
              href="/contact"
              className="rounded-[16px] border border-[#0F0F0F] bg-[#FFFFFF] px-5 py-3 text-[14.5px] font-medium text-[#0F0F0F] transition-colors hover:bg-[#0F0F0F] hover:text-[#FFFFFF]"
            >
              Contact Us
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
