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
        <div className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-8">
          <h1 className="text-[26px] font-normal text-[#0F0F0F]">Order verification required</h1>
          <p className="mt-2 text-[14px] text-[#0F0F0F]/70">
            Use the order tracking page with your order number and email to view this order.
          </p>
          <Link
            href={`/track-order?order=${encodeURIComponent(order.order_number)}`}
            className="mt-6 inline-block rounded-[16px] bg-[#6784FE] px-5 py-2.5 text-[14px] font-medium text-[#FFFFFF]"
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
      <div className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-10">
        <div className="flex items-center gap-2.5 text-[#6784FE]">
          <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
          <span className="text-[13px] font-medium">Order confirmed</span>
        </div>

        <h1 className="mt-3 text-[32px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
          Order {order.order_number}
        </h1>
        <p className="mt-2 text-[14px] text-[#0F0F0F]/70">
          Confirmation sent to {order.guest_email}.
        </p>

        <div className="mt-6 rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] p-4">
          <p className="text-[14px] font-medium text-[#0F0F0F]">
            {paymentCfg?.label ||
              (order.payment_method === "bank_transfer"
                ? "Bank Transfer"
                : "Cash on Delivery")}
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#0F0F0F]/70">
            {paymentCfg?.instructions ||
              "Keep your order number handy for delivery or payment verification."}
          </p>
        </div>

        <ul className="mt-6 divide-y divide-[#E5E5E5] border-t border-[#E5E5E5]">
          {(order.order_items ?? []).map(
            (item: {
              id: string;
              title_snapshot: string;
              variant_snapshot: string;
              quantity: number;
              line_total: number;
            }) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-[14px]">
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

        <dl className="mt-4 space-y-2 border-t border-[#E5E5E5] pt-4 text-[14px]">
          <div className="flex justify-between">
            <dt className="text-[#0F0F0F]/70">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(order.subtotal, order.currency)}</dd>
          </div>
          {Number(order.discount_amount) > 0 && (
            <div className="flex justify-between text-[#6784FE]">
              <dt>Discount</dt>
              <dd className="tabular-nums">
                -{formatPrice(order.discount_amount, order.currency)}
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-[#0F0F0F]/70">Shipping</dt>
            <dd className="tabular-nums">
              {Number(order.shipping_amount) === 0
                ? "Free"
                : formatPrice(order.shipping_amount, order.currency)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-[#E5E5E5] pt-2 text-[16px] font-medium">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(order.total, order.currency)}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={`/track-order?order=${encodeURIComponent(order.order_number)}`}
            className="rounded-[16px] bg-[#6784FE] px-5 py-2.5 text-[14px] font-medium text-[#FFFFFF] hover:bg-[#5570E0]"
          >
            Track order
          </Link>
          <Link
            href="/shop"
            className="rounded-[16px] border border-[#0F0F0F] bg-[#FFFFFF] px-5 py-2.5 text-[14px] font-medium text-[#0F0F0F] hover:bg-[#0F0F0F] hover:text-[#FFFFFF]"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
