import type { Metadata } from "next";
import { formatPrice } from "@/lib/format";
import { getActiveProducts, getPublicStoreConfig } from "@/lib/storefront/queries";
import { ShopCatalogClient } from "@/components/storefront/ShopCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products — Unique Scales",
  description:
    "Browse 8-electrode body composition scales and our TFT smart nutrition scale. Works with the Unique Health app.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Products — Unique Scales",
    description:
      "Browse 8-electrode body composition scales and our TFT smart nutrition scale.",
    type: "website",
  },
};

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
    category === "body" || category === "nutrition" ? category : "all";

  const pro8 = products.find((p) => p.slug === "pro-8-electrode");
  const handle = products.find((p) => p.slug === "handle-edition");
  const food = products.find((p) => p.slug === "smart-food-scale");

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-normal tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
          Products
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Filter by Body composition or Nutrition. Works with the Unique Health app. Not a
          medical device. Readings are estimates.
        </p>
      </div>

      <ShopCatalogClient
        products={products}
        currency={config.currency}
        initialCategory={initialCategory}
      />

      {/* Side-by-side comparison table on Products page */}
      <section id="compare" className="mt-16 border-t border-[var(--border-subtle)] pt-12">
        <div className="max-w-xl">
          <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--text-primary)]">
            Compare models side by side
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Unconfirmed hardware details are marked clearly until finalized in Admin.
          </p>
        </div>

        <div className="mt-6 w-full overflow-x-auto rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[#0F1E38] text-[#FFFFFF]">
                <th className="px-6 py-4 font-medium text-[#CBD5E1]">Feature</th>
                <th className="px-6 py-4 font-semibold text-[#FFFFFF]">
                  {pro8?.title || "Pro 8-Electrode"}
                </th>
                <th className="px-6 py-4 font-semibold text-[#FFFFFF]">
                  {handle?.title || "Handle Edition"}
                </th>
                <th className="px-6 py-4 font-semibold text-[#FFFFFF]">
                  {food?.title || "Smart Food Scale"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              <tr>
                <td className="px-6 py-4 text-[var(--text-muted)]">Category</td>
                <td className="px-6 py-4">Body composition scale</td>
                <td className="px-6 py-4">Body composition scale</td>
                <td className="px-6 py-4">Nutrition scale</td>
              </tr>
              <tr>
                <td className="px-6 py-4 text-[var(--text-muted)]">Electrodes / Display</td>
                <td className="px-6 py-4">8-electrode, dual-frequency</td>
                <td className="px-6 py-4">8-electrode, dual-frequency, hand grip</td>
                <td className="px-6 py-4">TFT display</td>
              </tr>
              <tr>
                <td className="px-6 py-4 text-[var(--text-muted)]">Unique Health app</td>
                <td className="px-6 py-4 tabular-nums">57 metrics</td>
                <td className="px-6 py-4 tabular-nums">57 metrics (incl. segmental)</td>
                <td className="px-6 py-4 tabular-nums">28 nutrients (10 on scale)</td>
              </tr>
              <tr>
                <td className="px-6 py-4 text-[var(--text-muted)]">On-screen metrics</td>
                <td className="px-6 py-4 text-[var(--text-muted)]">
                  Specifications to be confirmed
                </td>
                <td className="px-6 py-4">
                  Weight, heart rate, BMI, body fat, muscle, water, 14-day trend
                </td>
                <td className="px-6 py-4">10 common nutrition metrics, 7 units, tare</td>
              </tr>
              <tr>
                <td className="px-6 py-4 text-[var(--text-muted)]">Connectivity</td>
                <td className="px-6 py-4">WiFi + Bluetooth</td>
                <td className="px-6 py-4">WiFi + Bluetooth</td>
                <td className="px-6 py-4">Pairs with Unique Health</td>
              </tr>
              <tr>
                <td className="px-6 py-4 text-[var(--text-muted)]">Power & Capacity</td>
                <td className="px-6 py-4 tabular-nums">
                  USB-C rechargeable · 402 lb (~182 kg)
                </td>
                <td className="px-6 py-4 text-[var(--text-muted)]">
                  Specifications to be confirmed
                </td>
                <td className="px-6 py-4 text-[var(--text-muted)]">
                  Specifications to be confirmed
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 text-[var(--text-muted)]">Price (placeholder)</td>
                <td className="px-6 py-4 font-medium tabular-nums">
                  {pro8?.product_variants[0]
                    ? formatPrice(pro8.product_variants[0].price, config.currency)
                    : "—"}
                </td>
                <td className="px-6 py-4 font-medium tabular-nums">
                  {handle?.product_variants[0]
                    ? formatPrice(handle.product_variants[0].price, config.currency)
                    : "—"}
                </td>
                <td className="px-6 py-4 font-medium tabular-nums">
                  {food?.product_variants[0]
                    ? formatPrice(food.product_variants[0].price, config.currency)
                    : "—"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
