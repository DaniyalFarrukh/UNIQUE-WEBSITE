"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ChevronRight, Layers, Utensils } from "lucide-react";
import type { StorefrontProduct } from "@/lib/storefront/queries";
import { ProductCard } from "./ProductCard";

type TabId = "all" | "body" | "nutrition";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = [
  { id: "all", label: "All Scales", icon: Layers },
  { id: "body", label: "Body Composition", icon: Activity },
  { id: "nutrition", label: "Nutrition", icon: Utensils },
];

export function HomeEcosystemSection({
  products,
  currency,
}: {
  products: StorefrontProduct[];
  currency: string;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("all");

  const visibleProducts = useMemo(() => {
    if (activeTab === "all") return products;
    return products.filter((p) => p.category === activeTab);
  }, [products, activeTab]);

  return (
    <section className="w-full bg-[#F2EEEA] py-14 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <h2 className="text-[32px] font-normal leading-[1.15] tracking-[-0.02em] text-[#0F0F0F] sm:text-[42px]">
            Unique Ecosystem
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.45] text-[#0F0F0F]/70 sm:text-[16px]">
            Precision scales and kitchen sensors engineered to work seamlessly with the Unique Health app.
          </p>
        </div>

        {/* Category Tabs + Right Link (matching Withings Ecosystem bar) */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#C9C9C9]">
          <div className="flex flex-wrap items-center gap-6" role="tablist" aria-label="Scale categories">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 border-b-2 pb-3.5 text-[14.5px] transition-colors ${
                    isActive
                      ? "border-[#0F0F0F] font-medium text-[#0F0F0F]"
                      : "border-transparent font-normal text-[#0F0F0F]/60 hover:text-[#0F0F0F]"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href="/shop"
            className="mb-3 inline-flex items-center gap-1 text-[14px] font-medium text-[#6784FE] transition-opacity hover:opacity-80"
          >
            <span>All scales</span>
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>

        {/* Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="mt-8 rounded-[6px] border border-[#C9C9C9] bg-[#FFFFFF] p-10 text-center text-[14px] text-[#0F0F0F]/65">
            No active scales found in this category.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                surfaceTone="neutral"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
