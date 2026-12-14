import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type {
  ProductMediaRecord,
  ProductRecord,
  ProductVariantRecord,
} from "@/lib/types/database";
import { FALLBACK_PRODUCTS } from "./fallback-catalog";

export interface StorefrontProduct extends ProductRecord {
  product_variants: ProductVariantRecord[];
  product_media: ProductMediaRecord[];
}

export interface PublicReview {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  title: string;
  body: string;
  verified_purchase: boolean;
  created_at: string;
}

export interface PublicStoreConfig {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  shippingRates: Array<{
    id: string;
    label: string;
    amount: number;
    free_over?: number;
    estimated_days?: string;
  }>;
  paymentMethods: {
    cod?: { enabled: boolean; label: string; instructions: string };
    bank_transfer?: { enabled: boolean; label: string; instructions: string };
  };
  ga4MeasurementId: string | null;
  gscVerificationToken: string | null;
}

export interface MenuItem {
  label: string;
  href: string;
}

export interface StorefrontShellData {
  config: PublicStoreConfig;
  announcement: { enabled: boolean; text: string; link_label?: string; link_href?: string };
  menus: {
    header: MenuItem[];
    footer_company: MenuItem[];
    footer_policies: MenuItem[];
  };
}

function hasPublicSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function hasAdminSupabaseEnv(): boolean {
  return hasPublicSupabaseEnv() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function getPublicStoreConfig(): Promise<PublicStoreConfig> {
  if (!hasAdminSupabaseEnv()) {
    return {
      storeName: "Unique Scales",
      supportEmail: "support@example.com",
      supportPhone: "",
      currency: "PKR",
      shippingRates: [],
      paymentMethods: {},
      ga4MeasurementId: null,
      gscVerificationToken: null,
    };
  }
  try {
    const admin = createAdminSupabaseClient();
    const { data } = await admin
      .from("store_settings")
      .select(
        "store_name, support_email, support_phone, currency, shipping_rates, payment_methods, ga4_measurement_id, gsc_verification_token"
      )
      .eq("id", 1)
      .maybeSingle();

    return {
      storeName: data?.store_name || "Unique Scales",
      supportEmail: data?.support_email || "support@example.com",
      supportPhone: data?.support_phone || "",
      currency: data?.currency || "PKR",
      shippingRates: Array.isArray(data?.shipping_rates) ? data.shipping_rates : [],
      paymentMethods: (data?.payment_methods as PublicStoreConfig["paymentMethods"]) || {},
      ga4MeasurementId: data?.ga4_measurement_id ?? null,
      gscVerificationToken: data?.gsc_verification_token ?? null,
    };
  } catch (err) {
    console.error("getPublicStoreConfig failed:", err);
    return {
      storeName: "Unique Scales",
      supportEmail: "support@example.com",
      supportPhone: "",
      currency: "PKR",
      shippingRates: [],
      paymentMethods: {},
      ga4MeasurementId: null,
      gscVerificationToken: null,
    };
  }
}

export async function getSiteContentMap(keys: string[]) {
  const map = new Map<
    string,
    {
      key: string;
      slug: string | null;
      seo_title: string | null;
      seo_description: string | null;
      content: Record<string, unknown>;
    }
  >();

  if (!hasPublicSupabaseEnv()) {
    return map;
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("site_content")
      .select("key, slug, seo_title, seo_description, content")
      .in("key", keys)
      .eq("is_published", true);

    for (const row of data ?? []) {
      map.set(row.key, row);
    }
  } catch (err) {
    console.error("getSiteContentMap failed:", err);
  }
  return map;
}

export async function getStorefrontShellData(): Promise<StorefrontShellData> {
  const [config, contentMap] = await Promise.all([
    getPublicStoreConfig(),
    getSiteContentMap(["announcement_bar", "menus"]),
  ]);

  const ann = (contentMap.get("announcement_bar")?.content ?? {}) as {
    enabled?: boolean;
    text?: string;
    link_label?: string;
    link_href?: string;
  };
  const menus = (contentMap.get("menus")?.content ?? {}) as {
    header?: MenuItem[];
    footer_company?: MenuItem[];
    footer_policies?: MenuItem[];
  };

  return {
    config,
    announcement: {
      enabled: ann.enabled ?? false,
      text: ann.text ?? "",
      link_label: ann.link_label,
      link_href: ann.link_href,
    },
    menus: {
      header: menus.header ?? [
        { label: "Shop", href: "/shop" },
        { label: "Pro 8-Electrode", href: "/products/pro-8-electrode" },
        { label: "Handle Edition", href: "/products/handle-edition" },
        { label: "Smart Food Scale", href: "/products/smart-food-scale" },
      ],
      footer_company: menus.footer_company ?? [
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
      footer_policies: menus.footer_policies ?? [
        { label: "Returns & Warranty", href: "/returns" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  };
}

export async function getActiveProducts(): Promise<StorefrontProduct[]> {
  if (!hasPublicSupabaseEnv()) {
    return FALLBACK_PRODUCTS;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("products")
      .select("*, product_variants(*), product_media(*)")
      .eq("status", "active")
      .order("sort_order", { ascending: true });

    const list = ((data ?? []) as StorefrontProduct[]).map((p) => ({
      ...p,
      product_variants: [...(p.product_variants ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
      product_media: [...(p.product_media ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
    }));
    return list.length > 0 ? list : FALLBACK_PRODUCTS;
  } catch (err) {
    console.error("getActiveProducts failed:", err);
    return FALLBACK_PRODUCTS;
  }
}

export async function getProductBySlug(slug: string): Promise<{
  product: StorefrontProduct | null;
  reviews: PublicReview[];
  related: StorefrontProduct[];
}> {
  if (!hasPublicSupabaseEnv()) {
    const product = FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null;
    const related = product
      ? FALLBACK_PRODUCTS.filter((item) => item.id !== product.id)
      : [];
    return { product, reviews: [], related };
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("products")
    .select("*, product_variants(*), product_media(*)")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (!data) {
    return { product: null, reviews: [], related: [] };
  }

  const product: StorefrontProduct = {
    ...(data as StorefrontProduct),
    product_variants: [...((data as StorefrontProduct).product_variants ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
    product_media: [...((data as StorefrontProduct).product_media ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  };

  const [{ data: reviews }, allActive] = await Promise.all([
    supabase
      .from("reviews")
      .select("id, product_id, author_name, rating, title, body, verified_purchase, created_at")
      .eq("product_id", product.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false }),
    getActiveProducts(),
  ]);

  const related = allActive.filter((item) => item.id !== product.id);
  return {
    product,
    reviews: (reviews ?? []) as PublicReview[],
    related,
  };
}

export async function getPublishedPage(key: string) {
  if (!hasPublicSupabaseEnv()) {
    return null;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("site_content")
      .select("key, slug, seo_title, seo_description, content")
      .eq("key", key)
      .eq("is_published", true)
      .maybeSingle();
    return data;
  } catch (err) {
    console.error("getPublishedPage failed:", err);
    return null;
  }
}
