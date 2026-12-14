import { describe, expect, it } from "vitest";
import {
  parseShopifyCsv,
  serializeProductsToShopifyCsv,
} from "@/lib/admin/shopify-csv";

describe("Phase 5: Shopify CSV Import & Export", () => {
  it("serializes and parses Shopify product CSV cleanly", () => {
    const csv = serializeProductsToShopifyCsv([
      {
        slug: "pro-8-electrode",
        title: "Pro 8-Electrode",
        description_html: "<p>Dual-frequency scale</p>",
        category: "body",
        tags: ["body-scale", "wifi"],
        status: "active",
        seo_title: "Pro 8-Electrode SEO",
        seo_description: "57 metrics in Unique Health",
        product_variants: [
          {
            title: "Graphite Matte",
            sku: "CAL-PRO8-BLK",
            barcode: "1234567890",
            stock_quantity: 15,
            price: 29500,
            compare_at_price: 34000,
            cost: 18000,
          },
          {
            title: "Pearl Mist",
            sku: "CAL-PRO8-WHT",
            barcode: null,
            stock_quantity: 8,
            price: 29500,
            compare_at_price: null,
            cost: 18000,
          },
        ],
        product_media: [
          {
            url: "/placeholders/pro-8-electrode-front.svg",
            alt_text: "Pro 8-Electrode front view",
          },
        ],
      },
    ]);

    const parsed = parseShopifyCsv(csv);
    expect(parsed.length).toBe(2);
    expect(parsed[0].handle).toBe("pro-8-electrode");
    expect(parsed[0].title).toBe("Pro 8-Electrode");
    expect(parsed[0].sku).toBe("CAL-PRO8-BLK");
    expect(parsed[0].price).toBe(29500);
    expect(parsed[0].compareAtPrice).toBe(34000);
    expect(parsed[0].cost).toBe(18000);
    expect(parsed[0].published).toBe(true);
    expect(parsed[0].imageAlt).toBe("Pro 8-Electrode front view");
    expect(parsed[0].seoTitle).toBe("Pro 8-Electrode SEO");

    expect(parsed[1].handle).toBe("pro-8-electrode");
    expect(parsed[1].sku).toBe("CAL-PRO8-WHT");
    expect(parsed[1].optionValue).toBe("Pearl Mist");
  });

  it("rejects invalid CSV missing Handle/Title headers", () => {
    expect(() => parseShopifyCsv("Foo,Bar\n1,2")).toThrow(/Handle/);
  });
});
