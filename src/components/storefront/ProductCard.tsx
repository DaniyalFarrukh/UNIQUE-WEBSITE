"use client";

import React from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { StorefrontProduct } from "@/lib/storefront/queries";
import { QuickAddButton } from "./QuickAddButton";

export function ProductCard({
  product,
  currency,
  surfaceTone = "neutral",
}: {
  product: StorefrontProduct;
  currency: string;
  surfaceTone?: "neutral" | "white";
}) {
  const variant =
    product.product_variants.find((v) => v.is_default) ??
    product.product_variants[0];
  const image =
    product.product_media.find((m) => m.media_type === "image")?.url ??
    "/placeholders/pro-8-electrode-front.svg";
  const alt =
    product.product_media[0]?.alt_text || `Image placeholder: ${product.title}`;
  const inStock =
    !variant?.track_inventory || (variant?.stock_quantity ?? 0) > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF]">
      <Link
        href={`/products/${product.slug}`}
        className={`block border-b border-[#E5E5E5] p-6 ${
          surfaceTone === "white" ? "bg-[#FFFFFF]" : "bg-[#F7F7F7]"
        }`}
      >
        <img
          src={image}
          alt={alt}
          className="aspect-square w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-[#EEF1FF] px-3 py-1 font-medium text-[#6784FE]">
            {product.category === "body" ? "Body scale" : "Nutrition scale"}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-medium ${
              inStock
                ? "bg-[#ECFDF3] text-[#027A48]"
                : "bg-[#FEE2E2] text-[#D93421]"
            }`}
          >
            {inStock ? "In stock" : "Out of stock"}
          </span>
        </div>

        <h3 className="mt-3 text-[20px] font-medium tracking-[-0.02em] text-[#0F0F0F]">
          <Link
            href={`/products/${product.slug}`}
            className="transition-colors hover:text-[#6784FE]"
          >
            {product.title}
          </Link>
        </h3>

        <p className="mt-2 flex-1 text-[14px] leading-relaxed text-[#0F0F0F]/70">
          {product.subtitle}
        </p>

        {variant && (
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="text-[20px] font-medium tabular-nums text-[#0F0F0F]">
              {formatPrice(variant.price, currency)}
            </span>
            {variant.compare_at_price &&
              Number(variant.compare_at_price) > Number(variant.price) && (
                <span className="text-[14px] tabular-nums text-[#0F0F0F]/45 line-through">
                  {formatPrice(variant.compare_at_price, currency)}
                </span>
              )}
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <QuickAddButton product={product} label="Quick add" className="w-full px-4 py-2.5 text-[14px]" />
          <Link
            href={`/products/${product.slug}`}
            className="flex items-center justify-center rounded-[16px] border border-[#C9C9C9] bg-[#FFFFFF] px-4 py-2.5 text-center text-[14px] font-medium text-[#0F0F0F] transition-colors hover:border-[#0F0F0F] hover:bg-[#F7F7F7]"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
