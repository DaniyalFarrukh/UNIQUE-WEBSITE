export type ProductCategory = "body" | "nutrition";
export type ProductStatus = "draft" | "active" | "archived";
export type StoryTemplate =
  | "pro_8_electrode"
  | "handle_edition"
  | "smart_food_scale"
  | "standard";
export type StaffRole = "owner" | "staff";
export type PaymentMethod = "cod" | "bank_transfer";
export type PaymentStatus =
  | "pending"
  | "paid"
  | "partially_refunded"
  | "refunded"
  | "voided";
export type FulfilmentStatus = "unfulfilled" | "fulfilled" | "cancelled";

export interface ProductHighlight {
  title: string;
  detail: string;
}

export interface ProductMetricsTab {
  tab: string;
  segment: string;
  metrics: string[];
}

export interface ProductSpecRow {
  label: string;
  value: string | null;
}

export interface ProductSetupStep {
  step: number;
  title: string;
  detail: string;
}

export interface ProductFaqItem {
  q: string;
  a: string;
}

export interface ProductRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  status: ProductStatus;
  story_template: StoryTemplate;
  description_html: string;
  highlights: ProductHighlight[];
  metrics_tabs: ProductMetricsTab[];
  specifications: ProductSpecRow[];
  box_contents: string[];
  setup_guide: ProductSetupStep[];
  faqs: ProductFaqItem[];
  tags: string[];
  seo_title: string | null;
  seo_description: string | null;
  collection_id: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariantRecord {
  id: string;
  product_id: string;
  title: string;
  sku: string;
  barcode: string | null;
  price: number;
  compare_at_price: number | null;
  cost: number | null;
  stock_quantity: number;
  low_stock_threshold: number;
  track_inventory: boolean;
  options: Record<string, string>;
  is_default: boolean;
  sort_order: number;
}

export interface ProductMediaRecord {
  id: string;
  product_id: string;
  media_type: "image" | "video";
  url: string;
  alt_text: string;
  is_placeholder: boolean;
  sort_order: number;
}
