import { z } from "zod";

export const variantSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(120),
  sku: z.string().trim().min(1).max(80),
  barcode: z.string().trim().max(80).nullable().optional(),
  price: z.number().min(0),
  compare_at_price: z.number().min(0).nullable().optional(),
  cost: z.number().min(0).nullable().optional(),
  stock_quantity: z.number().int().min(0),
  low_stock_threshold: z.number().int().min(0).default(5),
  track_inventory: z.boolean().default(true),
  is_default: z.boolean().default(false),
});

export const mediaSchema = z.object({
  id: z.string().uuid().optional(),
  media_type: z.enum(["image", "video"]).default("image"),
  url: z.string().trim().min(1),
  alt_text: z.string().trim().max(250).default(""),
  is_placeholder: z.boolean().default(false),
  sort_order: z.number().int().min(0).default(0),
});

export const productPayloadSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  title: z.string().trim().min(2).max(200),
  subtitle: z.string().trim().max(500).default(""),
  category: z.enum(["body", "nutrition"]),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
  story_template: z
    .enum(["pro_8_electrode", "handle_edition", "smart_food_scale", "standard"])
    .default("standard"),
  description_html: z.string().default(""),
  highlights: z
    .array(z.object({ title: z.string(), detail: z.string() }))
    .default([]),
  metrics_tabs: z
    .array(
      z.object({
        tab: z.string(),
        segment: z.string().default("whole_body"),
        metrics: z.array(z.string()),
      })
    )
    .default([]),
  specifications: z
    .array(z.object({ label: z.string(), value: z.string().nullable() }))
    .default([]),
  box_contents: z.array(z.string()).default([]),
  setup_guide: z
    .array(
      z.object({ step: z.number().int(), title: z.string(), detail: z.string() })
    )
    .default([]),
  faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  tags: z.array(z.string()).default([]),
  seo_title: z.string().trim().max(160).nullable().optional(),
  seo_description: z.string().trim().max(320).nullable().optional(),
  collection_id: z.string().uuid().nullable().optional(),
  variants: z.array(variantSchema).min(1, "At least one variant is required"),
  media: z.array(mediaSchema).default([]),
});
