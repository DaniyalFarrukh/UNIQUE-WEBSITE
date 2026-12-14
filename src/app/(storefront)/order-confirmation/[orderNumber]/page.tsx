import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { verifyOrderAccessToken } from "@/lib/checkout/token";
import { getPublicStoreConfig } from "@/lib/storefront/queries";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmed — Unique Scales",
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const [{ orderNumber }, { t }, config, ssr] = await Promise.all([
    params,
    searchParams,
    getPublicStoreConfig(),
    createServerSupabaseClient(),
  ]);

  const admin = createAdminSupabaseClient();
  const { data: order } = await admin
    .from("orders")
    .select(
      "id, order_number, customer_id, guest_email, shipping_address, payment_method, payment_status, fulfilment_status, subtotal, discount_amount, shipping_amount, total, currency, created_at, order_items(id, title_snapshot, variant_snapshot, quantity, line_total)"
    )
    .eq("order_number", orderNumber.toUpperCase())
    .maybeSingle();

  if (!order) {
    notFound();
  }

  // Authorize via signed confirmation token OR authenticated owner of the order
  let authorized = Boolean(
    t && verifyOrderAccessToken(order.order_number, order.guest_email, t)
  );
  if (!authorized) {
    const {
      data: { user },
    } = await ssr.auth.getUser();
    if (user && order.customer_id) {
      const { data: cust } = await ssr
        .from("customers")
        .select("id")
        .eq("auth_user_id", user.id)
        .maybeSingle();
      if (cust?.id === order.customer_id) authorized = true;
    }
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
          <h1 className="text-2xl font-medium text-[var(--text-primary)]">Order verification required</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Use the order tracking page with your order number and email to view this order.
          </p>
          <Link
            href={`/track-order?order=${encodeURIComponent(order.order_number)}`}
            className="mt-6 inline-block rounded-lg bg-[var(--color-brand)] px-5 py-2.5 text-sm font-medium text-[#FFFFFF]"
          >
            Track order
          </Link>
        </div>
      </div>
    );
  }

  const paymentCfg = config.paymentMethods[order.payment_method as "cod" | "bank_transfer"];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <div className="flex items-center gap-3 text-[var(--color-brand)]">
          <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
          <span className="text-sm font-medium">Order confirmed</span>
        </div>

        <h1 className="mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)]">
          Order {order.order_number}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Confirmation sent to {order.guest_email}.
        </p>

        <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {paymentCfg?.label ||
              (order.payment_method === "bank_transfer"
                ? "Bank Transfer"
                : "Cash on Delivery")}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {paymentCfg?.instructions ||
              "Keep your order number handy for delivery or payment verification."}
          </p>
        </div>

        <ul className="mt-6 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {(order.order_items ?? []).map(
            (item: {
              id: string;
              title_snapshot: string;
              variant_snapshot: string;
              quantity: number;
              line_total: number;
            }) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                <span>
                  {item.title_snapshot} ({item.variant_snapshot}) × {item.quantity}
                </span>
                <span className="font-medium tabular-nums">
                  {formatPrice(item.line_total, order.currency)}
                </span>
              </li>
            )
          )}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--text-secondary)]">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(order.subtotal, order.currency)}</dd>
          </div>
          {Number(order.discount_amount) > 0 && (
            <div className="flex justify-between text-[var(--color-brand)]">
              <dt>Discount</dt>
              <dd className="tabular-nums">
                -{formatPrice(order.discount_amount, order.currency)}
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-[var(--text-secondary)]">Shipping</dt>
            <dd className="tabular-nums">
              {Number(order.shipping_amount) === 0
                ? "Free"
                : formatPrice(order.shipping_amount, order.currency)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(order.total, order.currency)}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={`/track-order?order=${encodeURIComponent(order.order_number)}`}
            className="rounded-lg bg-[var(--color-brand)] px-5 py-2.5 text-sm font-medium text-[#FFFFFF]"
          >
            Track order
          </Link>
          <Link
            href="/shop"
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)]"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
