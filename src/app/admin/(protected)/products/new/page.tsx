"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductEditorClient } from "@/components/admin/ProductEditorClient";

export default function AdminNewProductPage() {
  const { data } = useQuery<{ collections: Array<{ id: string; title: string }> }>({
    queryKey: ["admin-collections"],
    queryFn: async () => {
      const res = await fetch("/api/admin/products");
      return res.json();
    },
  });

  return (
    <ProductEditorClient
      collections={data?.collections ?? []}
      initial={{
        slug: "",
        title: "",
        subtitle: "",
        category: "body",
        status: "draft",
        story_template: "standard",
        description_html: "",
        highlights: [],
        metrics_tabs: [],
        specifications: [{ label: "Dimensions", value: null }],
        box_contents: [],
        setup_guide: [],
        faqs: [],
        tags: [],
        seo_title: "",
        seo_description: "",
        collection_id: "",
        variants: [
          {
            title: "Standard",
            sku: "",
            barcode: "",
            price: 0,
            compare_at_price: "",
            cost: "",
            stock_quantity: 0,
            low_stock_threshold: 5,
            track_inventory: true,
            is_default: true,
          },
        ],
        media: [],
      }}
    />
  );
}
