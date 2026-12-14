"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { formatPrice } from "@/lib/format";
import type { StorefrontProduct } from "@/lib/storefront/queries";
import { MotionCard } from "@/components/ui/motion-primitives";
import { QuickAddButton } from "./QuickAddButton";

type CategoryFilter = "all" | "body" | "nutrition";
type SortOption = "featured" | "price_asc" | "price_desc";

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
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {(
            [
              { id: "all", label: "All scales" },
              { id: "body", label: "Body composition" },
              { id: "nutrition", label: "Nutrition" },
            ] as const
          ).map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(tab.id)}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-[#FFFFFF]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="shop-filter-pill"
                    transition={{ type: "spring", stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[var(--color-brand)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="shop-sort" className="text-sm text-[var(--text-muted)]">
            Sort
          </label>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--color-brand)] focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
          <p className="text-base font-semibold text-[var(--text-primary)]">No scales match this filter</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Switch back to all scales to view every available body and nutrition model.
          </p>
          <button
            type="button"
            onClick={() => setCategory("all")}
            className="mt-5 rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-medium text-[#FFFFFF]"
          >
            Show all scales
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, idx) => {
            const variant =
              product.product_variants.find((v) => v.is_default) ??
              product.product_variants[0];
            const image =
              product.product_media.find((m) => m.media_type === "image")?.url ??
              "/placeholders/pro-8-electrode-front.svg";
            const alt =
              product.product_media[0]?.alt_text ||
              `Image placeholder: ${product.title}`;
            const inStock =
              !variant?.track_inventory || (variant?.stock_quantity ?? 0) > 0;

            return (
              <MotionCard
                key={product.id}
                delay={idx * 0.06}
                className="group flex flex-col overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_2px_14px_rgba(15,30,56,0.04)] transition-shadow hover:shadow-[0_10px_30px_rgba(29,78,216,0.1)]"
              >
                <Link
                  href={`/products/${product.slug}`}
                  className="block border-b border-[var(--border-subtle)] bg-[#FFFFFF] p-6"
                >
                  <img
                    src={image}
                    alt={alt}
                    className="aspect-square w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-[var(--bg-pill)] px-3 py-1 font-semibold text-[var(--color-brand)]">
                      {product.category === "body" ? "Body scale" : "Nutrition scale"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-medium ${
                        inStock
                          ? "bg-[#ECFDF3] text-[#027A48]"
                          : "bg-[#FEF2F2] text-[#B91C1C]"
                      }`}
                    >
                      {inStock ? "In stock" : "Out of stock"}
                    </span>
                  </div>

                  <h2 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                    <Link href={`/products/${product.slug}`} className="hover:text-[var(--color-brand)]">
                      {product.title}
                    </Link>
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {product.subtitle}
                  </p>

                  {variant && (
                    <div className="mt-4 flex items-baseline gap-2.5">
                      <span className="text-xl font-semibold tabular-nums text-[var(--color-brand)]">
                        {formatPrice(variant.price, currency)}
                      </span>
                      {variant.compare_at_price &&
                        Number(variant.compare_at_price) > Number(variant.price) && (
                          <span className="text-sm tabular-nums text-[var(--text-muted)] line-through">
                            {formatPrice(variant.compare_at_price, currency)}
                          </span>
                        )}
                    </div>
                  )}

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <QuickAddButton product={product} label="Quick add" />
                    <Link
                      href={`/products/${product.slug}`}
                      className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-center text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--color-brand)]"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </MotionCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
