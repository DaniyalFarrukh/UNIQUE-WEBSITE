import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getPublicEnv } from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  checkoutSubmitSchema,
  resolveCheckoutQuote,
} from "@/lib/checkout/pricing";
import { signOrderAccessToken } from "@/lib/checkout/token";
import { getPaymentProvider } from "@/lib/payments";
import { getEmailProvider } from "@/lib/email";
import {
  buildOrderConfirmationEmail,
  buildOwnerLowStockEmail,
  buildOwnerNewOrderEmail,
} from "@/lib/email/templates";

function generateOrderNumber(): string {
  const now = new Date();
  const yymmdd = now.toISOString().slice(2, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `CAL-${yymmdd}-${rand}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`checkout:${ip}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = checkoutSubmitSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your checkout details" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const emailLower = data.email.toLowerCase();

  try {
    const [{ quote, config }, ssrClient] = await Promise.all([
      resolveCheckoutQuote(data.items, data.discountCode),
      createServerSupabaseClient(),
    ]);

    const provider = getPaymentProvider(data.paymentMethod, config);
    const paymentResult = provider.initiate(config);

    const {
      data: { user },
    } = await ssrClient.auth.getUser();

    const admin = createAdminSupabaseClient();

    // Link or upsert customer profile
    let customerId: string | null = null;
    if (user) {
      const { data: existingByAuth } = await admin
        .from("customers")
        .select("id")
        .eq("auth_user_id", user.id)
        .maybeSingle();

      if (existingByAuth) {
        customerId = existingByAuth.id;
        await admin
          .from("customers")
          .update({
            full_name: data.shippingAddress.fullName,
            phone: data.phone,
            default_address: data.shippingAddress,
          })
          .eq("id", customerId);
      }
    }

    if (!customerId) {
      const { data: upsertedCustomer } = await admin
        .from("customers")
        .upsert(
          {
            email: emailLower,
            auth_user_id: user?.id ?? null,
            full_name: data.shippingAddress.fullName,
            phone: data.phone,
            default_address: data.shippingAddress,
          },
          { onConflict: "email" }
        )
        .select("id")
        .maybeSingle();
      customerId = upsertedCustomer?.id ?? null;
    }

    const orderNumber = generateOrderNumber();

    const rpcItems = quote.items.map((item) => ({
      variant_id: item.variantId,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      line_total: item.lineTotal,
    }));

    const { data: rpcResult, error: rpcError } = await admin.rpc(
      "create_order_atomic",
      {
        p_order_number: orderNumber,
        p_customer_id: customerId,
        p_guest_email: emailLower,
        p_guest_phone: data.phone,
        p_shipping_address: data.shippingAddress,
        p_payment_method: paymentResult.method,
        p_payment_status: paymentResult.paymentStatus,
        p_discount_code: quote.discountCode,
        p_subtotal: quote.subtotal,
        p_discount_amount: quote.discountAmount,
        p_shipping_amount: quote.shippingAmount,
        p_total: quote.total,
        p_currency: quote.currency,
        p_items: rpcItems,
        p_event_message: `Order placed via ${paymentResult.label}`,
      }
    );

    if (rpcError) {
      return NextResponse.json(
        { error: rpcError.message || "Unable to place order" },
        { status: 400 }
      );
    }

    const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
    const token = signOrderAccessToken(orderNumber, emailLower);
    const confirmationUrl = `/order-confirmation/${orderNumber}?t=${token}`;
    const trackUrl = `${siteUrl}/track-order?order=${encodeURIComponent(orderNumber)}`;

    // Send transactional notifications (non-blocking if SMTP not yet configured)
    const { data: ownerSetting } = await admin
      .from("store_settings")
      .select("owner_alert_email")
      .eq("id", 1)
      .maybeSingle();

    const emailProvider = getEmailProvider();
    const emailContext = {
      storeName: config.storeName,
      orderNumber,
      customerName: data.shippingAddress.fullName,
      customerEmail: emailLower,
      currency: quote.currency,
      subtotal: quote.subtotal,
      discountAmount: quote.discountAmount,
      shippingAmount: quote.shippingAmount,
      total: quote.total,
      paymentLabel: paymentResult.label,
      paymentInstructions: paymentResult.instructions,
      items: quote.items.map((i) => ({
        title: i.productTitle,
        variantTitle: i.variantTitle,
        sku: i.sku,
        quantity: i.quantity,
        lineTotal: i.lineTotal,
      })),
      trackUrl,
    };

    const emailJobs: Promise<unknown>[] = [
      emailProvider.sendMail(buildOrderConfirmationEmail(emailContext)).catch((e) => {
        console.error("Customer confirmation email failed:", e);
      }),
    ];

    const ownerEmail = ownerSetting?.owner_alert_email?.trim();
    if (ownerEmail) {
      emailJobs.push(
        emailProvider
          .sendMail(buildOwnerNewOrderEmail(ownerEmail, emailContext))
          .catch((e) => {
            console.error("Owner new-order alert failed:", e);
          })
      );

      const lowStockItems = Array.isArray(rpcResult?.low_stock_items)
        ? rpcResult.low_stock_items
        : [];
      if (lowStockItems.length > 0) {
        emailJobs.push(
          emailProvider
            .sendMail(
              buildOwnerLowStockEmail(ownerEmail, config.storeName, lowStockItems)
            )
            .catch((e) => {
              console.error("Owner low-stock alert failed:", e);
            })
        );
      }
    }

    await Promise.all(emailJobs);

    return NextResponse.json(
      {
        orderNumber,
        confirmationUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout failed" },
      { status: 400 }
    );
  }
}
