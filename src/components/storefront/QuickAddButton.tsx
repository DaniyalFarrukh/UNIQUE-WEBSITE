"use client";

import React from "react";
import { motion } from "motion/react";
import { useCart } from "./CartProvider";
import type { StorefrontProduct } from "@/lib/storefront/queries";

export function QuickAddButton({
  product,
  label = "Add to cart",
  className = "",
}: {
  product: StorefrontProduct;
  label?: string;
  className?: string;
}) {
  const { addItem } = useCart();
  const defaultVariant =
    product.product_variants.find((v) => v.is_default) ?? product.product_variants[0];
  const primaryImage =
    product.product_media.find((m) => m.media_type === "image")?.url ??
    "/placeholders/pro-8-electrode-front.svg";

  if (!defaultVariant) return null;

  const outOfStock =
    defaultVariant.track_inventory && defaultVariant.stock_quantity <= 0;

  return (
    <motion.button
      type="button"
      disabled={outOfStock}
      whileHover={outOfStock ? undefined : { scale: 1.02 }}
      whileTap={outOfStock ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      onClick={() =>
        addItem({
          productId: product.id,
          slug: product.slug,
          title: product.title,
          variantId: defaultVariant.id,
          variantTitle: defaultVariant.title,
          sku: defaultVariant.sku,
          unitPrice: Number(defaultVariant.price),
          imageUrl: primaryImage,
        })
      }
      className={`rounded-full bg-[var(--color-buy)] px-5 py-2.5 text-sm font-normal text-[var(--color-buy-ink)] transition-colors hover:bg-[var(--color-buy-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)] disabled:cursor-not-allowed disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)] ${className}`}
    >
      {outOfStock ? "Out of stock" : label}
    </motion.button>
  );
}
