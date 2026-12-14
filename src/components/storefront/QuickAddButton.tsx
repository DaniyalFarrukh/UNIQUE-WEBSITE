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
      whileHover={outOfStock ? undefined : { scale: 1.015 }}
      whileTap={outOfStock ? undefined : { scale: 0.97 }}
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
      className={`rounded-[16px] bg-[#6784FE] px-5 py-2.5 text-[14px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#5570E0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6784FE] disabled:cursor-not-allowed disabled:bg-[#EFEFEF] disabled:text-[#0F0F0F]/45 ${className}`}
    >
      {outOfStock ? "Out of stock" : label}
    </motion.button>
  );
}
