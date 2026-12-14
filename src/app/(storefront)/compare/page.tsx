import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { getActiveProducts, getPublicStoreConfig } from "@/lib/storefront/queries";
import { ScaleSelectorHelper } from "@/components/storefront/HomeInteractive";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Smart Scales — Pro 8-Electrode vs Handle Edition vs Smart Food Scale",
  description:
    "Compare Unique Scales body composition and TFT nutrition scales side by side. Works with the Unique Health app. Not a medical device. Readings are estimates.",
  alternates: { canonical: "/compare" },
  openGraph: {
    title: "Compare Smart Scales — Unique Scales",
    description:
      "Compare 8-electrode body composition scales and our TFT smart food scale side by side.",
    type: "website",
  },
};

export default async function ComparePage() {
  const [products, config] = await Promise.all([
    getActiveProducts(),
    getPublicStoreConfig(),
  ]);

  const pro8 = products.find((p) => p.slug === "pro-8-electrode");
  const handle = products.find((p) => p.slug === "handle-edition");
  const food = products.find((p) => p.slug === "smart-food-scale");

  const compareRows: Array<{
    feature: string;
    pro8: boolean | string;
    handle: boolean | string;
    food: boolean | string;
  }> = [
    {
      feature: "Category",
      pro8: "Body composition scale",
      handle: "Body composition scale",
      food: "Nutrition scale",
    },
    {
      feature: "Weight, BMI & body composition",
      pro8: true,
      handle: true,
      food: false,
    },
    {
      feature: "8-electrode dual-frequency sensing",
      pro8: true,
      handle: true,
      food: false,
    },
    {
      feature: "Segmental arms, torso & legs (57 metrics)",
      pro8: true,
      handle: true,
      food: false,
    },
    {
      feature: "Standing heart rate",
      pro8: true,
      handle: true,
      food: false,
    },
    {
      feature: "On-screen 14-day weight trend + 7 metrics",
      pro8: false,
      handle: true,
      food: false,
    },
    {
      feature: "TFT nutrition display (10 on scale, 28 in app)",
      pro8: false,
      handle: false,
      food: true,
    },
    {
      feature: "7 units & one-tap tare",
      pro8: false,
      handle: false,
      food: true,
    },
    {
      feature: "WiFi + Bluetooth auto-sync",
      pro8: "WiFi + Bluetooth",
      handle: "WiFi + Bluetooth",
      food: "Unique Health pairing",
    },
    {
      feature: "Automatic user recognition",
      pro8: true,
      handle: "Specifications to be confirmed",
      food: false,
    },
    {
      feature: "USB-C rechargeable",
      pro8: true,
      handle: "Specifications to be confirmed",
      food: "Specifications to be confirmed",
    },
    {
      feature: "Maximum capacity",
      pro8: "402 lb (~182 kg)",
      handle: "Specifications to be confirmed",
      food: "Specifications to be confirmed",
    },
  ];

  const renderCell = (val: boolean | string) => {
    if (val === true) {
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF1FF] text-[#6784FE]">
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
        </span>
      );
    }
    if (val === false) {
      return <Minus className="mx-auto h-4 w-4 text-[#0F0F0F]/30" strokeWidth={1.75} />;
    }
    if (val === "Specifications to be confirmed") {
      return <span className="text-[12.5px] text-[#0F0F0F]/50">{val}</span>;
    }
    return <span className="text-[13.5px] font-medium text-[#0F0F0F]">{val}</span>;
  };

  return (
    <div className="bg-[#FFFFFF]">
      {/* Breadcrumb & Header */}
      <section className="mx-auto max-w-[1440px] px-4 pb-8 pt-6 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex items-center gap-2 text-[12.5px] text-[#0F0F0F]/55">
            <li>
              <Link href="/" className="hover:text-[#0F0F0F]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li className="text-[#0F0F0F]">Compare Scales</li>
          </ol>
        </nav>

        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
              SIDE-BY-SIDE COMPARISON
            </p>
            <h1 className="mt-2 text-[34px] font-normal leading-[1.1] tracking-[-0.02em] text-[#0F0F0F] sm:text-[46px]">
              What each Unique Scale measures
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#0F0F0F]/70">
              Compare every body composition and kitchen nutrition model side by side. Unconfirmed
              hardware details are marked clearly until finalized in Admin. Not a medical device.
              Readings are estimates.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-[16px] bg-[#6784FE] px-6 py-3.5 text-[14.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#5570E0] lg:self-auto"
          >
            <span>Browse all scales</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </section>

      {/* Comparison Matrix */}
      <section className="mx-auto max-w-[1440px] px-4 pb-14 sm:px-6 lg:px-8">
        <div className="w-full overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF]">
          <table className="w-full min-w-[700px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-[#E5E5E5] bg-[#F7F7F7]">
                <th className="w-[34%] px-6 py-5 align-bottom text-[13px] font-medium text-[#0F0F0F]/60">
                  Capability
                </th>
                {[
                  {
                    product: pro8,
                    fallbackTitle: "Pro 8-Electrode",
                    fallbackSlug: "pro-8-electrode",
                    fallbackImg: "/products/pro-8-electrode-1.jpg",
                  },
                  {
                    product: handle,
                    fallbackTitle: "Handle Edition",
                    fallbackSlug: "handle-edition",
                    fallbackImg: "/products/handle-edition-1.jpg",
                  },
                  {
                    product: food,
                    fallbackTitle: "Smart Food Scale",
                    fallbackSlug: "smart-food-scale",
                    fallbackImg: "/products/smart-food-scale-1.jpg",
                  },
                ].map((col) => {
                  const title = col.product?.title || col.fallbackTitle;
                  const slug = col.product?.slug || col.fallbackSlug;
                  const img =
                    col.product?.product_media.find((m) => m.media_type === "image")?.url ||
                    col.fallbackImg;
                  const price = col.product?.product_variants[0]?.price;

                  return (
                    <th key={slug} className="px-5 py-5 text-center align-bottom">
                      <Link
                        href={`/products/${slug}`}
                        className="group inline-flex flex-col items-center"
                      >
                        <img
                          src={img}
                          alt={title}
                          className="h-20 w-24 rounded-[6px] bg-[#FFFFFF] object-contain p-1.5"
                        />
                        <span className="mt-3 text-[15.5px] font-medium text-[#0F0F0F] underline decoration-[#C9C9C9] underline-offset-4 group-hover:decoration-[#0F0F0F]">
                          {title}
                        </span>
                        <span className="mt-1 text-[13px] font-normal tabular-nums text-[#0F0F0F]/65">
                          {price ? formatPrice(price, config.currency) : "—"}
                        </span>
                      </Link>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {compareRows.map((row) => (
                <tr key={row.feature} className="transition-colors hover:bg-[#FAFAFA]">
                  <td className="px-6 py-4 text-[14px] text-[#0F0F0F]/80">{row.feature}</td>
                  <td className="px-5 py-4 text-center">{renderCell(row.pro8)}</td>
                  <td className="px-5 py-4 text-center">{renderCell(row.handle)}</td>
                  <td className="px-5 py-4 text-center">{renderCell(row.food)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Scale Finder */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-8">
        <ScaleSelectorHelper products={products} currency={config.currency} variant="beige" />
      </section>
    </div>
  );
}
