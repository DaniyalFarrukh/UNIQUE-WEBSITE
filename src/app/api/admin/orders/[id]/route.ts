import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";
import { getPublicEnv } from "@/lib/env";
import { getEmailProvider } from "@/lib/email";
import {
  buildOrderCancelledEmail,
  buildOrderShippedEmail,
} from "@/lib/email/templates";

const patchOrderSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_status"),
    paymentStatus: z
      .enum(["pending", "paid", "partially_refunded", "refunded", "voided"])
      .optional(),
    fulfilmentStatus: z.enum(["unfulfilled", "fulfilled", "cancelled"]).optional(),
    trackingNumber: z.string().trim().max(120).optional().nullable(),
    notifyCustomer: z.boolean().optional().default(true),
  }),
  z.object({
    action: z.literal("add_note"),
    message: z.string().trim().min(1).max(1000),
    isInternal: z.boolean().default(true),
  }),
  z.object({
    action: z.literal("cancel"),
    reason: z.string().trim().max(500).optional().default(""),
    notifyCustomer: z.boolean().optional().default(true),
  }),
  z.object({
    action: z.literal("refund"),
    amount: z.number().positive(),
    reason: z.string().trim().max(500).optional().default(""),
  }),
]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { data: order, error } = await auth.admin
    .from("orders")
    .select("*, order_items(*), order_events(*), customers(id, full_name, email, phone)")
    .eq("id", id)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  order.order_events = [...(order.order_events ?? [])].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const parsed = patchOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    );
  }

  const { data: existing } = await auth.admin
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const { data: settings } = await auth.admin
    .from("store_settings")
    .select("store_name")
    .eq("id", 1)
    .maybeSingle();
  const storeName = settings?.store_name || "Calibre";
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const emailProvider = getEmailProvider();

  const body = parsed.data;

  if (body.action === "add_note") {
    await auth.admin.from("order_events").insert({
      order_id: id,
      event_type: "note",
      is_internal: body.isInternal,
      message: body.message,
      actor_id: auth.session.userId,
    });
    await recordAdminAudit({
      actorUserId: auth.session.userId,
      action: "order.note",
      entityType: "orders",
      entityId: id,
      diff: { isInternal: body.isInternal },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "update_status") {
    const updates: Record<string, unknown> = {};
    if (body.paymentStatus) updates.payment_status = body.paymentStatus;
    if (body.fulfilmentStatus) updates.fulfilment_status = body.fulfilmentStatus;
    if (body.trackingNumber !== undefined) updates.tracking_number = body.trackingNumber;

    const { error } = await auth.admin.from("orders").update(updates).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    const becameShipped =
      body.fulfilmentStatus === "fulfilled" &&
      existing.fulfilment_status !== "fulfilled";

    await auth.admin.from("order_events").insert({
      order_id: id,
      event_type: body.fulfilmentStatus ? "fulfilment" : "payment",
      is_internal: false,
      message: becameShipped
        ? `Order marked fulfilled${body.trackingNumber ? ` (Tracking: ${body.trackingNumber})` : ""}`
        : `Updated order status`,
      metadata: updates,
      actor_id: auth.session.userId,
    });

    if (becameShipped && body.notifyCustomer) {
      await emailProvider
        .sendMail(
          buildOrderShippedEmail({
            storeName,
            orderNumber: existing.order_number,
            customerEmail: existing.guest_email,
            trackingNumber: body.trackingNumber ?? existing.tracking_number ?? null,
            trackUrl: `${siteUrl}/track-order?order=${encodeURIComponent(existing.order_number)}`,
          })
        )
        .catch((e) => console.error("Shipped email failed:", e));
    }

    await recordAdminAudit({
      actorUserId: auth.session.userId,
      action: "order.update_status",
      entityType: "orders",
      entityId: id,
      diff: updates,
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "cancel") {
    const { error } = await auth.admin
      .from("orders")
      .update({ status: "cancelled", fulfilment_status: "cancelled" })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await auth.admin.from("order_events").insert({
      order_id: id,
      event_type: "cancelled",
      is_internal: false,
      message: body.reason ? `Order cancelled: ${body.reason}` : "Order cancelled",
      actor_id: auth.session.userId,
    });

    if (body.notifyCustomer) {
      await emailProvider
        .sendMail(
          buildOrderCancelledEmail({
            storeName,
            orderNumber: existing.order_number,
            customerEmail: existing.guest_email,
            reason: body.reason || undefined,
          })
        )
        .catch((e) => console.error("Cancelled email failed:", e));
    }

    await recordAdminAudit({
      actorUserId: auth.session.userId,
      action: "order.cancel",
      entityType: "orders",
      entityId: id,
      diff: { reason: body.reason },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "refund") {
    const newRefunded = Math.min(
      Number(existing.total),
      Number(existing.refunded_amount || 0) + body.amount
    );
    const nextPayStatus =
      newRefunded >= Number(existing.total) ? "refunded" : "partially_refunded";

    const { error } = await auth.admin
      .from("orders")
      .update({ refunded_amount: newRefunded, payment_status: nextPayStatus })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await auth.admin.from("order_events").insert({
      order_id: id,
      event_type: "refund",
      is_internal: false,
      message: `Refund recorded: ${existing.currency} ${body.amount}${
        body.reason ? ` (${body.reason})` : ""
      }`,
      actor_id: auth.session.userId,
    });

    await recordAdminAudit({
      actorUserId: auth.session.userId,
      action: "order.refund",
      entityType: "orders",
      entityId: id,
      diff: { amount: body.amount, totalRefunded: newRefunded },
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
