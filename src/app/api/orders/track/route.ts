import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const trackSchema = z.object({
  orderNumber: z.string().trim().min(4, "Order number is required").max(40),
  email: z.string().trim().email("Enter the email used on the order").max(200),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`track:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many tracking requests. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid lookup fields" },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();
  const orderNum = parsed.data.orderNumber.toUpperCase();
  const email = parsed.data.email.toLowerCase();

  const { data: order } = await admin
    .from("orders")
    .select(
      "id, order_number, payment_method, payment_status, fulfilment_status, tracking_number, subtotal, discount_amount, shipping_amount, total, currency, status, created_at, order_items(id, title_snapshot, variant_snapshot, sku_snapshot, quantity, unit_price, line_total)"
    )
    .eq("order_number", orderNum)
    .eq("guest_email", email)
    .maybeSingle();

  if (!order) {
    return NextResponse.json(
      { error: "No order found matching that order number and email." },
      { status: 404 }
    );
  }

  const { data: events } = await admin
    .from("order_events")
    .select("id, event_type, message, created_at")
    .eq("order_id", order.id)
    .eq("is_internal", false)
    .order("created_at", { ascending: true });

  return NextResponse.json({
    order: {
      ...order,
      events: events ?? [],
    },
  });
}
