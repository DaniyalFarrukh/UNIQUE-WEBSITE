"use client";

import React, { useMemo, useState } from "react";
import { Activity, Cpu, Layers, Utensils } from "lucide-react";
import type { StorefrontProduct } from "@/lib/storefront/queries";
import { ProductCard } from "./ProductCard";

type CategoryFilter = "all" | "body" | "segmental" | "nutrition";
type SortOption = "featured" | "price_asc" | "price_desc";

const FILTER_TABS: Array<{
  id: CategoryFilter;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: "all", label: "The range", icon: Layers },
  { id: "body", label: "Body composition", icon: Activity },
  { id: "segmental", label: "Handle for segmental", icon: Cpu },
  { id: "nutrition", label: "Nutrition & food", icon: Utensils },
];

export function ShopCatalogClient({
  products,
  currency,
  initialCategory = "all",
}: {
  products: StorefrontProduct[];
  currency: string;
  initialCategory?: CategoryFilter;
}) {
  const [category, setCategory] = useState<CategoryFilter>(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filtered = useMemo(() => {
    const base =
      category === "all"
        ? products
        : category === "segmental"
          ? products.filter(
              (p) =>
                p.category === "body" &&
                (p.story_template === "handle_edition" ||
                  p.story_template === "pro_8_electrode")
            )
          : products.filter((p) => p.category === category);

    const copy = [...base];
    const priceOf = (p: StorefrontProduct) =>
      Number((p.product_variants.find((v) => v.is_default) ?? p.product_variants[0])?.price ?? 0);

    if (sortBy === "price_asc") {
      copy.sort((a, b) => priceOf(a) - priceOf(b));
    } else if (sortBy === "price_desc") {
      copy.sort((a, b) => priceOf(b) - priceOf(a));
    } else {
      copy.sort((a, b) => a.sort_order - b.sort_order);
    }
    return copy;
  }, [products, category, sortBy]);

  return (
    <div>
      {/* Withings-style Tab Bar with Icons & Bottom Active Underline */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E5] lg:flex-row lg:items-center">
        <div
          className="flex flex-wrap items-center gap-x-7 gap-y-2"
          role="group"
          aria-label="Filter by category"
        >
          {FILTER_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(tab.id)}
                className={`inline-flex items-center gap-2 border-b-2 pb-3.5 text-[14.5px] transition-colors ${
                  active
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

        <div className="mb-3 flex items-center gap-2.5 lg:mb-2">
          <label htmlFor="shop-sort" className="text-[13px] text-[#0F0F0F]/55">
            Sort
          </label>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[40px] rounded-[12px] border border-[#C9C9C9] bg-[#FFFFFF] px-3.5 py-2 text-base text-[#0F0F0F] focus:border-[#0F0F0F] focus:outline-none sm:text-[13.5px]"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] p-12 text-center">
          <p className="text-[16px] font-medium text-[#0F0F0F]">No scales match this filter</p>
          <p className="mt-1 text-[14px] text-[#0F0F0F]/60">
            Switch back to the full range to view every available body and nutrition model.
          </p>
          <button
            type="button"
            onClick={() => setCategory("all")}
            className="mt-5 rounded-[16px] bg-[#6784FE] px-5 py-2.5 text-[14px] font-medium text-[#FFFFFF]"
          >
            Show all scales
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              surfaceTone="white"
            />
          ))}
        </div>
      )}
    </div>
  );
}
