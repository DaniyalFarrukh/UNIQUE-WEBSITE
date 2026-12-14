export interface ShopifyCsvRow {
  handle: string;
  title: string;
  bodyHtml: string;
  type: "body" | "nutrition";
  tags: string[];
  published: boolean;
  optionValue: string;
  sku: string;
  barcode: string | null;
  inventoryQty: number;
  price: number;
  compareAtPrice: number | null;
  cost: number | null;
  imageSrc: string | null;
  imageAlt: string;
  seoTitle: string | null;
  seoDescription: string | null;
}

const HEADERS = [
  "Handle",
  "Title",
  "Body (HTML)",
  "Type",
  "Tags",
  "Published",
  "Option1 Name",
  "Option1 Value",
  "Variant SKU",
  "Variant Barcode",
  "Variant Inventory Qty",
  "Variant Price",
  "Variant Compare At Price",
  "Cost per item",
  "Image Src",
  "Image Alt Text",
  "SEO Title",
  "SEO Description",
];

function csvEscape(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function serializeProductsToShopifyCsv(
  products: Array<{
    slug: string;
    title: string;
    description_html: string;
    category: "body" | "nutrition";
    tags: string[];
    status: string;
    seo_title: string | null;
    seo_description: string | null;
    product_variants: Array<{
      title: string;
      sku: string;
      barcode: string | null;
      stock_quantity: number;
      price: number;
      compare_at_price: number | null;
      cost: number | null;
    }>;
    product_media: Array<{ url: string; alt_text: string }>;
  }>
): string {
  const lines: string[] = [HEADERS.map(csvEscape).join(",")];

  for (const p of products) {
    const variants =
      p.product_variants.length > 0
        ? p.product_variants
        : [
            {
              title: "Default Title",
              sku: `${p.slug.toUpperCase()}-1`,
              barcode: null,
              stock_quantity: 0,
              price: 0,
              compare_at_price: null,
              cost: null,
            },
          ];
    const primaryMedia = p.product_media[0];

    variants.forEach((v, idx) => {
      const row = [
        p.slug,
        idx === 0 ? p.title : "",
        idx === 0 ? p.description_html : "",
        idx === 0 ? p.category : "",
        idx === 0 ? (p.tags ?? []).join(", ") : "",
        idx === 0 ? (p.status === "active" ? "TRUE" : "FALSE") : "",
        "Edition",
        v.title || "Default Title",
        v.sku,
        v.barcode ?? "",
        v.stock_quantity,
        v.price,
        v.compare_at_price ?? "",
        v.cost ?? "",
        idx === 0 ? primaryMedia?.url ?? "" : "",
        idx === 0 ? primaryMedia?.alt_text ?? "" : "",
        idx === 0 ? p.seo_title ?? "" : "",
        idx === 0 ? p.seo_description ?? "" : "",
      ];
      lines.push(row.map(csvEscape).join(","));
    });
  }

  return lines.join("\n");
}

function parseCsvMatrix(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export function parseShopifyCsv(csvText: string): ShopifyCsvRow[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    throw new Error("CSV must include a header row and at least one product row");
  }

  const headers = matrix[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => headers.indexOf(name.toLowerCase());

  const idxHandle = col("handle");
  const idxTitle = col("title");
  if (idxHandle === -1 || idxTitle === -1) {
    throw new Error('CSV must include at least "Handle" and "Title" columns');
  }

  const get = (r: string[], name: string) => {
    const idx = col(name);
    return idx >= 0 ? (r[idx] ?? "").trim() : "";
  };

  const results: ShopifyCsvRow[] = [];
  let lastTitle = "";
  let lastBody = "";
  let lastType: "body" | "nutrition" = "body";
  let lastTags: string[] = [];
  let lastPublished = false;

  for (let i = 1; i < matrix.length; i++) {
    const r = matrix[i];
    const handle = get(r, "Handle").toLowerCase().replace(/[^a-z0-9-]/g, "-");
    if (!handle) continue;

    const rawTitle = get(r, "Title");
    if (rawTitle) {
      lastTitle = rawTitle;
      lastBody = get(r, "Body (HTML)");
      const rawType = get(r, "Type").toLowerCase();
      lastType = rawType.includes("nutr") || rawType.includes("food") ? "nutrition" : "body";
      lastTags = get(r, "Tags")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const pub = get(r, "Published").toLowerCase();
      lastPublished = pub === "true" || pub === "1" || pub === "yes";
    }

    const sku = get(r, "Variant SKU") || `${handle.toUpperCase()}-${i}`;
    const price = Number(get(r, "Variant Price") || 0);
    const compareRaw = get(r, "Variant Compare At Price");
    const costRaw = get(r, "Cost per item");
    const qty = parseInt(get(r, "Variant Inventory Qty") || "0", 10);

    results.push({
      handle,
      title: rawTitle || lastTitle || handle,
      bodyHtml: rawTitle ? lastBody : "",
      type: lastType,
      tags: lastTags,
      published: lastPublished,
      optionValue: get(r, "Option1 Value") || "Default",
      sku,
      barcode: get(r, "Variant Barcode") || null,
      inventoryQty: Number.isFinite(qty) && qty >= 0 ? qty : 0,
      price: Number.isFinite(price) && price >= 0 ? price : 0,
      compareAtPrice:
        compareRaw && Number.isFinite(Number(compareRaw)) ? Number(compareRaw) : null,
      cost: costRaw && Number.isFinite(Number(costRaw)) ? Number(costRaw) : null,
      imageSrc: get(r, "Image Src") || null,
      imageAlt: get(r, "Image Alt Text") || "",
      seoTitle: get(r, "SEO Title") || null,
      seoDescription: get(r, "SEO Description") || null,
    });
  }

  return results;
}
