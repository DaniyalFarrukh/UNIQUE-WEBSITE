import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronRight,
  Cpu,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import { getActiveProducts, getPublicStoreConfig } from "@/lib/storefront/queries";
import { ShopCatalogClient } from "@/components/storefront/ShopCatalogClient";
import { FaqAccordion } from "@/components/storefront/HomeInteractive";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Smart Scales — Body Composition & Nutrition | Unique Scales",
  description:
    "Browse 8-electrode body composition scales and our TFT smart nutrition scale. Works with the Unique Health app. Not a medical device. Readings are estimates.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Smart Scales — Body Composition & Nutrition | Unique Scales",
    description:
      "Browse 8-electrode body composition scales and our TFT smart nutrition scale.",
    type: "website",
  },
};

const SCALE_BENEFITS = [
  {
    step: "01 · UNDERSTAND",
    title: "See beyond body weight",
    detail:
      "Separate muscle, body water, visceral fat, and bone mass from daily fluctuations using dual-frequency 8-electrode sensing.",
    image: "/products/pro-8-electrode-2.jpg",
    alt: "8-electrode body composition scale platform",
  },
  {
    step: "02 · PROGRESS",
    title: "Follow real trends calmly",
    detail:
      "Track 14-day weight trends right on the Handle Edition display and review 57 metrics over time inside the Unique Health app.",
    image: "/products/handle-edition-2.jpg",
    alt: "Handle Edition smart scale screen readout",
  },
  {
    step: "03 · PAIR MEALS",
    title: "Connect nutrition to results",
    detail:
      "Weigh portions on the Smart Food Scale across 7 units and log 28 nutrients so daily meals and body metrics stay aligned.",
    image: "/products/smart-food-scale-1.jpg",
    alt: "Smart Food Scale with TFT nutrition display",
  },
];

const SHOP_FAQS = [
  {
    q: "Which app do these scales connect to?",
    a: "All three scales work with the Unique Health app on iOS and Android. This store operates independently and is not affiliated with Unique Health.",
  },
  {
    q: "What is the difference between Pro 8-Electrode and Handle Edition?",
    a: "Both use 8-electrode, dual-frequency sensing and sync 57 metrics to Unique Health over WiFi + Bluetooth. Pro 8-Electrode adds USB-C rechargeable power and 402 lb capacity, while Handle Edition shows 7 core metrics including a 14-day weight trend directly on the scale screen.",
  },
  {
    q: "Are these medical devices?",
    a: "No. Not a medical device. Readings are estimates intended for personal fitness and nutrition awareness.",
  },
  {
    q: "How do payment and delivery work?",
    a: "We ship across Pakistan with Cash on Delivery and Bank Transfer, and every order includes live status tracking.",
  },
];

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, products, config] = await Promise.all([
    searchParams,
    getActiveProducts(),
    getPublicStoreConfig(),
  ]);

  const initialCategory =
    category === "body" || category === "nutrition" || category === "segmental"
      ? category
      : "all";

  return (
    <div className="bg-[#FFFFFF]">
      {/* 1. Compact Header + Products Grid Placed First (matching reference /shop placement) */}
      <section className="mx-auto max-w-[1440px] px-4 pb-6 pt-6 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-[12.5px] text-[#0F0F0F]/55">
            <li>
              <Link href="/" className="hover:text-[#0F0F0F]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li className="text-[#0F0F0F]">Smart Scales</li>
          </ol>
        </nav>

        <div className="max-w-2xl">
          <h1 className="text-[12px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/65">
            SMART SCALES
          </h1>
          <h2 className="mt-2 text-[32px] font-normal leading-[1.1] tracking-[-0.02em] text-[#0F0F0F] sm:text-[42px]">
            Know your body, not just your weight.
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.5] text-[#0F0F0F]/70">
            8-electrode dual-frequency body composition scales and a TFT smart nutrition scale.
            Works with the Unique Health app. Not a medical device. Readings are estimates.
          </p>
        </div>
      </section>

      {/* 2. Interactive Category Tab Bar & Product Grid */}
      <section id="scales-catalog" className="mx-auto max-w-[1440px] px-4 pb-16 pt-2 sm:px-6 lg:px-8">
        <ShopCatalogClient
          products={products}
          currency={config.currency}
          initialCategory={initialCategory}
        />
      </section>

      {/* 3. Dark Hardware & Sensing Band (#0F0F0F) */}
      <section className="w-full bg-[#0F0F0F] py-16 text-[#FFFFFF] sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#FFFFFF]/60">
                THE ARCHITECTURE BEHIND IT
              </p>
              <p className="mt-4 text-[64px] font-normal leading-none tracking-[-0.03em] text-[#FFFFFF] sm:text-[84px]">
                57
              </p>
              <h2 className="mt-3 text-[26px] font-normal leading-[1.2] tracking-[-0.02em] text-[#FFFFFF] sm:text-[32px]">
                Body metrics mapped across arms, torso, and legs with dual-frequency sensing.
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-[#FFFFFF]/70">
                Standard 4-electrode bathroom scales only pass current through your legs. Our
                8-electrode body scales add a retractable hand grip so upper and lower body segments
                are evaluated together, while the Smart Food Scale logs 28 kitchen nutrients.
              </p>
              <p className="mt-3 text-[12px] text-[#FFFFFF]/55">
                Not a medical device. Readings are estimates.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[12px] border border-[#4E4E4E]/60">
                <img
                  src="/smarter-scale-anatomy.jpg"
                  alt="8-electrode vs 4-electrode sensing comparison"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-8 border-t border-[#4E4E4E]/70 pt-10 md:grid-cols-3">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#4E4E4E] text-[#FFFFFF]">
                <Cpu className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <div>
                <h3 className="text-[16px] font-medium text-[#FFFFFF]">8-Electrode Sensing</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-[#FFFFFF]/65">
                  Foot pads plus hand-grip electrodes capture full-body segmental impedance.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#4E4E4E] text-[#FFFFFF]">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <div>
                <h3 className="text-[16px] font-medium text-[#FFFFFF]">Dual-Frequency Analysis</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-[#FFFFFF]/65">
                  Multi-frequency measurements separate hydration, muscle, and body fat trends.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#4E4E4E] text-[#FFFFFF]">
                <Utensils className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <div>
                <h3 className="text-[16px] font-medium text-[#FFFFFF]">28 Kitchen Nutrients</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-[#FFFFFF]/65">
                  Smart Food Scale brings 10 on-screen metrics and 28 app nutrients into one place.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Smart Scale Benefits 3-Step Strip (#F2EEEA) */}
      <section className="w-full bg-[#F2EEEA] py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <h2 className="text-[32px] font-normal leading-[1.15] tracking-[-0.02em] text-[#0F0F0F] sm:text-[40px]">
            What are the benefits of a smart scale?
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {SCALE_BENEFITS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col overflow-hidden rounded-[8px] bg-[#FFFFFF]"
              >
                <div className="border-b border-[#EFEFEF] bg-[#F7F7F7] p-6">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="aspect-[16/11] w-full object-contain"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
                    {item.step}
                  </p>
                  <h3 className="mt-2 text-[20px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#0F0F0F]/70">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Shop by Goal Grid (#FFFFFF) */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
          SHOP BY GOAL
        </p>
        <h2 className="mt-2 text-[32px] font-normal leading-[1.15] tracking-[-0.02em] text-[#0F0F0F] sm:text-[40px]">
          Measure what matters. Whatever your goal.
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              goal: "I want full segmental body recomposition tracking",
              rec: "Pro 8-Electrode",
              slug: "pro-8-electrode",
              desc: "57 metrics, USB-C rechargeable, automatic user recognition, and 402 lb capacity.",
            },
            {
              goal: "I want instant stats & a 14-day trend right on the scale",
              rec: "Handle Edition",
              slug: "handle-edition",
              desc: "Displays 7 core metrics on the scale while syncing 57 segmental metrics to Unique Health.",
            },
            {
              goal: "I want accurate meal macros & calories alongside weigh-ins",
              rec: "Smart Food Scale",
              slug: "smart-food-scale",
              desc: "TFT display, 7 units, instant tare, 10 on-scale metrics, and 28 nutrients in the app.",
            },
          ].map((card) => (
            <div
              key={card.slug}
              className="flex flex-col justify-between rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] p-6 sm:p-7"
            >
              <div>
                <span className="inline-block rounded-[6px] bg-[#FFFFFF] px-2.5 py-1 text-[11.5px] font-medium text-[#0F0F0F]">
                  Recommended: {card.rec}
                </span>
                <h3 className="mt-4 text-[21px] font-normal leading-snug tracking-[-0.02em] text-[#0F0F0F]">
                  {card.goal}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#0F0F0F]/65">
                  {card.desc}
                </p>
              </div>
              <Link
                href={`/products/${card.slug}`}
                className="mt-6 inline-flex items-center gap-1 text-[14px] font-medium text-[#0F0F0F] underline underline-offset-4 hover:text-[#6784FE]"
              >
                <span>See {card.rec}</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Dark FAQ Accordion (#0F0F0F) */}
      <section className="w-full bg-[#0F0F0F] py-16 text-[#FFFFFF] sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-[34px] font-normal leading-[1.15] tracking-[-0.02em] text-[#FFFFFF] sm:text-[42px]">
                FAQ
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#FFFFFF]/70">
                Common questions about our smart body and kitchen scales.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={SHOP_FAQS} theme="dark" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
