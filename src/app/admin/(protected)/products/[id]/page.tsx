"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ProductEditorClient,
  type ProductEditorInitial,
} from "@/components/admin/ProductEditorClient";

export default function AdminEditProductPage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-product", id],
    queryFn: async () => {
      const res = await fetch(`/api/admin/products/${id}`);
      if (!res.ok) throw new Error("Product not found");
      return res.json();
    },
  });

  if (isLoading) return <p className="text-sm text-[var(--text-muted)]">Loading product...</p>;
  if (!data?.product) return <p className="text-sm text-[#B91C1C]">Product not found.</p>;

  const p = data.product;
  const initial: ProductEditorInitial = {
    id: p.id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle || "",
    category: p.category,
    status: p.status,
    story_template: p.story_template || "standard",
    description_html: p.description_html || "",
    highlights: p.highlights ?? [],
    metrics_tabs: p.metrics_tabs ?? [],
    specifications: p.specifications ?? [],
    box_contents: p.box_contents ?? [],
    setup_guide: p.setup_guide ?? [],
    faqs: p.faqs ?? [],
    tags: p.tags ?? [],
    seo_title: p.seo_title || "",
    seo_description: p.seo_description || "",
    collection_id: p.collection_id || "",
    variants: (p.product_variants ?? []).map(
      (v: {
        id: string;
        title: string;
        sku: string;
        barcode: string | null;
        price: number;
        compare_at_price: number | null;
        cost: number | null;
        stock_quantity: number;
        low_stock_threshold: number;
        track_inventory: boolean;
        is_default: boolean;
      }) => ({
        id: v.id,
        title: v.title,
        sku: v.sku,
        barcode: v.barcode || "",
        price: Number(v.price),
        compare_at_price: v.compare_at_price !== null ? String(v.compare_at_price) : "",
        cost: v.cost !== null ? String(v.cost) : "",
        stock_quantity: v.stock_quantity,
        low_stock_threshold: v.low_stock_threshold,
        track_inventory: v.track_inventory,
        is_default: v.is_default,
      })
    ),
    media: (p.product_media ?? []).map(
      (m: {
        id: string;
        media_type: "image" | "video";
        url: string;
        alt_text: string;
        is_placeholder: boolean;
      }) => ({
        id: m.id,
        media_type: m.media_type,
        url: m.url,
        alt_text: m.alt_text || "",
        is_placeholder: m.is_placeholder,
      })
    ),
  };

  return <ProductEditorClient initial={initial} collections={data.collections ?? []} />;
}
