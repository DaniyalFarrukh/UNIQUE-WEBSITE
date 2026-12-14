import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { computeQuotePure, type VariantPriceRow } from "@/lib/checkout/pricing";
import { getPaymentProvider } from "@/lib/payments";
import { signOrderAccessToken, verifyOrderAccessToken } from "@/lib/checkout/token";
import { NodemailerEmailProvider } from "@/lib/email";
import {
  buildOrderCancelledEmail,
  buildOrderConfirmationEmail,
  buildOrderShippedEmail,
  buildOwnerLowStockEmail,
  buildOwnerNewOrderEmail,
} from "@/lib/email/templates";
import type { PublicStoreConfig } from "@/lib/storefront/queries";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const mockConfig: PublicStoreConfig = {
  storeName: "Calibre",
  supportEmail: "support@example.com",
  supportPhone: "",
  currency: "PKR",
  shippingRates: [{ id: "std", label: "Standard Courier", amount: 350, free_over: 25000 }],
  paymentMethods: {
    cod: { enabled: true, label: "Cash on Delivery", instructions: "Pay cash on delivery." },
    bank_transfer: { enabled: true, label: "Bank Transfer", instructions: "IBAN PK00..." },
  },
  ga4MeasurementId: null,
  gscVerificationToken: null,
};

const variantMap = new Map<string, VariantPriceRow>([
  [
    "v1",
    {
      id: "v1",
      product_id: "p1",
      title: "Standard",
      sku: "SKU-1",
      price: 9500,
      stock_quantity: 10,
      track_inventory: true,
      product_title: "Smart Food Scale",
      product_status: "active",
    },
  ],
  [
    "v2",
    {
      id: "v2",
      product_id: "p2",
      title: "Graphite",
      sku: "SKU-2",
      price: 29500,
      stock_quantity: 3,
      track_inventory: true,
      product_title: "Pro 8-Electrode",
      product_status: "active",
    },
  ],
]);

describe("Phase 4: Checkout Pricing, Payments, Email & Tokens", () => {
  it("computes subtotal, shipping threshold, and discounts server-side", () => {
    const q1 = computeQuotePure({
      requestedItems: [{ variantId: "v1", quantity: 1 }],
      variantMap,
      config: mockConfig,
      discount: null,
    });
    expect(q1.subtotal).toBe(9500);
    expect(q1.shippingAmount).toBe(350);
    expect(q1.total).toBe(9850);

    // Free shipping threshold (>= 25000)
    const qFree = computeQuotePure({
      requestedItems: [{ variantId: "v2", quantity: 1 }],
      variantMap,
      config: mockConfig,
      discount: null,
    });
    expect(qFree.shippingAmount).toBe(0);
    expect(qFree.total).toBe(29500);

    // 10% percentage discount
    const qPct = computeQuotePure({
      requestedItems: [{ variantId: "v1", quantity: 1 }],
      variantMap,
      config: mockConfig,
      discountCodeInput: "SAVE10",
      discount: {
        code: "SAVE10",
        type: "percentage",
        value: 10,
        min_order_amount: 0,
        usage_limit: 5,
        used_count: 0,
        starts_at: null,
        ends_at: null,
        is_active: true,
      },
    });
    expect(qPct.discountAmount).toBe(950);
    expect(qPct.total).toBe(8900);
  });

  it("rejects out-of-stock requests and expired discounts", () => {
    expect(() =>
      computeQuotePure({
        requestedItems: [{ variantId: "v2", quantity: 4 }],
        variantMap,
        config: mockConfig,
        discount: null,
      })
    ).toThrow(/Only 3 unit/);

    expect(() =>
      computeQuotePure({
        requestedItems: [{ variantId: "v1", quantity: 1 }],
        variantMap,
        config: mockConfig,
        discountCodeInput: "OLD",
        discount: {
          code: "OLD",
          type: "fixed",
          value: 500,
          min_order_amount: 0,
          usage_limit: null,
          used_count: 0,
          starts_at: null,
          ends_at: "2020-01-01T00:00:00Z",
          is_active: true,
        },
      })
    ).toThrow(/expired/);
  });

  it("abstracts COD and Bank Transfer behind PaymentProvider", () => {
    const cod = getPaymentProvider("cod", mockConfig).initiate(mockConfig);
    expect(cod.method).toBe("cod");
    expect(cod.paymentStatus).toBe("pending");

    const bank = getPaymentProvider("bank_transfer", mockConfig).initiate(mockConfig);
    expect(bank.method).toBe("bank_transfer");
    expect(bank.instructions).toContain("IBAN");
  });

  it("signs and verifies confirmation tokens and builds all 5 email templates", async () => {
    const token = signOrderAccessToken("CAL-261214-ABCD", "Buyer@Example.com");
    expect(verifyOrderAccessToken("CAL-261214-ABCD", "buyer@example.com", token)).toBe(true);
    expect(verifyOrderAccessToken("CAL-261214-ABCD", "other@example.com", token)).toBe(false);

    const ctx = {
      storeName: "Calibre",
      orderNumber: "CAL-261214-ABCD",
      customerName: "Ali",
      customerEmail: "ali@example.com",
      currency: "PKR",
      subtotal: 9500,
      discountAmount: 0,
      shippingAmount: 350,
      total: 9850,
      paymentLabel: "Cash on Delivery",
      paymentInstructions: "Pay cash on arrival.",
      items: [
        {
          title: "Smart Food Scale",
          variantTitle: "Brushed Mist",
          sku: "CAL-FOOD-TFT",
          quantity: 1,
          lineTotal: 9500,
        },
      ],
      trackUrl: "http://localhost:3000/track-order",
    };

    expect(buildOrderConfirmationEmail(ctx).subject).toContain("CAL-261214-ABCD");
    expect(buildOwnerNewOrderEmail("owner@example.com", ctx).subject).toContain("New order");
    expect(
      buildOwnerLowStockEmail("owner@example.com", "Calibre", [
        {
          sku: "CAL-FOOD-TFT",
          product_title: "Smart Food Scale",
          variant_title: "Brushed Mist",
          stock_quantity: 2,
          low_stock_threshold: 5,
        },
      ]).subject
    ).toContain("Low stock");
    expect(
      buildOrderShippedEmail({
        storeName: "Calibre",
        orderNumber: "CAL-261214-ABCD",
        customerEmail: "ali@example.com",
        trackingNumber: "TCS-991",
        trackUrl: ctx.trackUrl,
      }).text
    ).toContain("TCS-991");
    expect(
      buildOrderCancelledEmail({
        storeName: "Calibre",
        orderNumber: "CAL-261214-ABCD",
        customerEmail: "ali@example.com",
      }).subject
    ).toContain("cancelled");

    // Without SMTP creds in test env, Nodemailer provider skips cleanly without throwing
    const origUser = process.env.SMTP_USER;
    process.env.SMTP_USER = "";
    const result = await new NodemailerEmailProvider().sendMail(buildOrderConfirmationEmail(ctx));
    process.env.SMTP_USER = origUser;
    expect(result.skipped).toBe(true);
  });

  it("executes create_order_atomic exclusively via service_role and blocks anon", async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    const anon = createClient(url, anonKey, { auth: { persistSession: false } });
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

    const { error: anonErr } = await anon.rpc("create_order_atomic", {
      p_order_number: "HACK-1",
      p_customer_id: null,
      p_guest_email: "hack@example.com",
      p_guest_phone: "0300",
      p_shipping_address: {},
      p_payment_method: "cod",
      p_payment_status: "pending",
      p_discount_code: null,
      p_subtotal: 1,
      p_discount_amount: 0,
      p_shipping_amount: 0,
      p_total: 1,
      p_currency: "PKR",
      p_items: [],
      p_event_message: "hack",
    });
    expect(anonErr).not.toBeNull();

    const { data: variant } = await admin
      .from("product_variants")
      .select("id, price, stock_quantity")
      .eq("sku", "CAL-FOOD-TFT")
      .single();
    expect(variant).toBeTruthy();

    const orderNumber = `CAL-TEST-${Date.now().toString(36).toUpperCase()}`;
    const { data: placed, error: placeErr } = await admin.rpc("create_order_atomic", {
      p_order_number: orderNumber,
      p_customer_id: null,
      p_guest_email: "phase4-test@example.com",
      p_guest_phone: "03001234567",
      p_shipping_address: { fullName: "Test Buyer", line1: "123 Street", city: "Lahore", country: "Pakistan" },
      p_payment_method: "cod",
      p_payment_status: "pending",
      p_discount_code: null,
      p_subtotal: Number(variant!.price),
      p_discount_amount: 0,
      p_shipping_amount: 350,
      p_total: Number(variant!.price) + 350,
      p_currency: "PKR",
      p_items: [
        {
          variant_id: variant!.id,
          quantity: 1,
          unit_price: Number(variant!.price),
          line_total: Number(variant!.price),
        },
      ],
      p_event_message: "Order placed via Cash on Delivery",
    });
    expect(placeErr).toBeNull();
    expect(placed.order_number).toBe(orderNumber);

    const { data: afterVariant } = await admin
      .from("product_variants")
      .select("stock_quantity")
      .eq("id", variant!.id)
      .single();
    expect(afterVariant!.stock_quantity).toBe(variant!.stock_quantity - 1);

    // Cleanup test order & restore stock
    await admin.from("orders").delete().eq("id", placed.order_id);
    await admin
      .from("product_variants")
      .update({ stock_quantity: variant!.stock_quantity })
      .eq("id", variant!.id);
  });
});
