import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getPublicStoreConfig, type PublicStoreConfig } from "@/lib/storefront/queries";

export const checkoutItemSchema = z.object({
  variantId: z.string().uuid("Invalid variant"),
  quantity: z.number().int().min(1).max(20),
});

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  line1: z.string().trim().min(4, "Street address is required").max(250),
  line2: z.string().trim().max(250).optional().default(""),
  city: z.string().trim().min(2, "City is required").max(100),
  province: z.string().trim().max(100).optional().default(""),
  postalCode: z.string().trim().max(30).optional().default(""),
  country: z.string().trim().min(2).max(80).default("Pakistan"),
});

export const quoteRequestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Cart cannot be empty").max(30),
  discountCode: z.string().trim().max(40).optional().default(""),
});

export const checkoutSubmitSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Cart cannot be empty").max(30),
  discountCode: z.string().trim().max(40).optional().default(""),
  paymentMethod: z.enum(["cod", "bank_transfer"]),
  email: z.string().trim().email("Enter a valid email address").max(200),
  phone: z.string().trim().min(7, "Phone number is required").max(30),
  shippingAddress: shippingAddressSchema,
});

export interface VariantPriceRow {
  id: string;
  product_id: string;
  title: string;
  sku: string;
  price: number;
  stock_quantity: number;
  track_inventory: boolean;
  product_title: string;
  product_status: string;
}

export interface DiscountRow {
  code: string;
  type: "percentage" | "fixed" | "free_shipping";
  value: number;
  min_order_amount: number;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

export interface PricedLineItem {
  variantId: string;
  productId: string;
  productTitle: string;
  variantTitle: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PricingQuote {
  currency: string;
  items: PricedLineItem[];
  subtotal: number;
  discountCode: string | null;
  discountAmount: number;
  discountNote: string | null;
  shippingAmount: number;
  shippingLabel: string;
  total: number;
}

export function computeQuotePure(params: {
  requestedItems: Array<{ variantId: string; quantity: number }>;
  variantMap: Map<string, VariantPriceRow>;
  config: PublicStoreConfig;
  discount: DiscountRow | null;
  discountCodeInput?: string;
  now?: Date;
}): PricingQuote {
  const now = params.now ?? new Date();
  const merged = new Map<string, number>();
  for (const item of params.requestedItems) {
    merged.set(item.variantId, (merged.get(item.variantId) ?? 0) + item.quantity);
  }

  const items: PricedLineItem[] = [];
  let subtotal = 0;

  for (const [variantId, quantity] of merged.entries()) {
    const v = params.variantMap.get(variantId);
    if (!v || v.product_status !== "active") {
      throw new Error("One or more items in your cart are unavailable");
    }
    if (v.track_inventory && v.stock_quantity < quantity) {
      throw new Error(
        `Only ${v.stock_quantity} unit(s) left for ${v.product_title} (${v.title})`
      );
    }
    const unitPrice = Number(v.price);
    const lineTotal = Math.round(unitPrice * quantity * 100) / 100;
    subtotal += lineTotal;
    items.push({
      variantId: v.id,
      productId: v.product_id,
      productTitle: v.product_title,
      variantTitle: v.title,
      sku: v.sku,
      quantity,
      unitPrice,
      lineTotal,
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;

  const rate = params.config.shippingRates[0] ?? {
    id: "standard",
    label: "Standard Shipping",
    amount: 0,
  };
  let shippingAmount =
    rate.free_over !== undefined && subtotal >= rate.free_over
      ? 0
      : Number(rate.amount || 0);

  let appliedCode: string | null = null;
  let discountAmount = 0;
  let discountNote: string | null = null;

  const trimmedCode = params.discountCodeInput?.trim().toUpperCase() || "";
  if (trimmedCode) {
    const d = params.discount;
    if (!d || !d.is_active) {
      throw new Error(`Discount code "${trimmedCode}" is invalid or inactive`);
    }
    if (d.starts_at && new Date(d.starts_at) > now) {
      throw new Error(`Discount code "${trimmedCode}" is not active yet`);
    }
    if (d.ends_at && new Date(d.ends_at) < now) {
      throw new Error(`Discount code "${trimmedCode}" has expired`);
    }
    if (d.usage_limit !== null && d.used_count >= d.usage_limit) {
      throw new Error(`Discount code "${trimmedCode}" has reached its usage limit`);
    }
    if (subtotal < Number(d.min_order_amount || 0)) {
      throw new Error(
        `Minimum order of ${params.config.currency} ${Number(
          d.min_order_amount
        )} required for "${trimmedCode}"`
      );
    }

    appliedCode = d.code;
    if (d.type === "percentage") {
      discountAmount = Math.min(
        subtotal,
        Math.round(subtotal * (Number(d.value) / 100) * 100) / 100
      );
      discountNote = `${Number(d.value)}% off`;
    } else if (d.type === "fixed") {
      discountAmount = Math.min(subtotal, Number(d.value));
      discountNote = `${params.config.currency} ${Number(d.value)} off`;
    } else if (d.type === "free_shipping") {
      shippingAmount = 0;
      discountAmount = 0;
      discountNote = "Free shipping applied";
    }
  }

  const total = Math.max(
    0,
    Math.round((subtotal - discountAmount + shippingAmount) * 100) / 100
  );

  return {
    currency: params.config.currency,
    items,
    subtotal,
    discountCode: appliedCode,
    discountAmount,
    discountNote,
    shippingAmount,
    shippingLabel: rate.label || "Standard Shipping",
    total,
  };
}

export async function resolveCheckoutQuote(
  requestedItems: Array<{ variantId: string; quantity: number }>,
  discountCodeInput?: string
): Promise<{ quote: PricingQuote; config: PublicStoreConfig }> {
  const admin = createAdminSupabaseClient();
  const variantIds = [...new Set(requestedItems.map((i) => i.variantId))];

  const [config, { data: variantRows, error: varErr }, discountRes] =
    await Promise.all([
      getPublicStoreConfig(),
      admin
        .from("product_variants")
        .select(
          "id, product_id, title, sku, price, stock_quantity, track_inventory, products!inner(title, status)"
        )
        .in("id", variantIds),
      discountCodeInput?.trim()
        ? admin
            .from("discounts")
            .select(
              "code, type, value, min_order_amount, usage_limit, used_count, starts_at, ends_at, is_active"
            )
            .eq("code", discountCodeInput.trim().toUpperCase())
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

  if (varErr) throw new Error("Unable to load product pricing");

  const variantMap = new Map<string, VariantPriceRow>();
  for (const row of variantRows ?? []) {
    const prod = Array.isArray(row.products) ? row.products[0] : row.products;
    variantMap.set(row.id, {
      id: row.id,
      product_id: row.product_id,
      title: row.title,
      sku: row.sku,
      price: Number(row.price),
      stock_quantity: row.stock_quantity,
      track_inventory: row.track_inventory,
      product_title: prod?.title ?? "",
      product_status: prod?.status ?? "draft",
    });
  }

  const quote = computeQuotePure({
    requestedItems,
    variantMap,
    config,
    discount: (discountRes.data as DiscountRow | null) ?? null,
    discountCodeInput,
  });

  return { quote, config };
}
