"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { ConfirmDialog, UnsavedSaveBar } from "@/components/admin/AdminControls";

interface OrderDetail {
  id: string;
  order_number: string;
  guest_email: string;
  guest_phone: string;
  shipping_address: Record<string, string>;
  payment_method: string;
  payment_status: "pending" | "paid" | "partially_refunded" | "refunded" | "voided";
  fulfilment_status: "unfulfilled" | "fulfilled" | "cancelled";
  tracking_number: string | null;
  discount_code: string | null;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  total: number;
  refunded_amount: number;
  currency: string;
  status: string;
  created_at: string;
  order_items: Array<{
    id: string;
    title_snapshot: string;
    variant_snapshot: string;
    sku_snapshot: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }>;
  order_events: Array<{
    id: string;
    event_type: string;
    is_internal: boolean;
    message: string;
    created_at: string;
  }>;
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<{ order: OrderDetail }>({
    queryKey: ["admin-order", id],
    queryFn: async () => {
      const res = await fetch(`/api/admin/orders/${id}`);
      if (!res.ok) throw new Error("Order not found");
      return res.json();
    },
  });

  const order = data?.order;

  const [paymentStatus, setPaymentStatus] = useState<OrderDetail["payment_status"]>("pending");
  const [fulfilmentStatus, setFulfilmentStatus] =
    useState<OrderDetail["fulfilment_status"]>("unfulfilled");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [feedback, setFeedback] = useState("");

  const [noteText, setNoteText] = useState("");
  const [noteInternal, setNoteInternal] = useState(true);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");

  useEffect(() => {
    if (!order) return;
    setPaymentStatus(order.payment_status);
    setFulfilmentStatus(order.fulfilment_status);
    setTrackingNumber(order.tracking_number || "");
  }, [order]);

  const dirty =
    Boolean(order) &&
    (paymentStatus !== order!.payment_status ||
      fulfilmentStatus !== order!.fulfilment_status ||
      trackingNumber !== (order!.tracking_number || ""));

  const mutateOrder = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Action failed");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-order", id] });
      setFeedback("Order updated.");
    },
    onError: (err) => {
      setFeedback(err instanceof Error ? err.message : "Error updating order");
    },
  });

  if (isLoading) return <p className="text-sm text-[var(--text-muted)]">Loading order...</p>;
  if (!order) return <p className="text-sm text-[#B91C1C]">Order not found.</p>;

  return (
    <div className="space-y-6">
      <UnsavedSaveBar
        dirty={dirty}
        saving={mutateOrder.isPending}
        onSave={() =>
          mutateOrder.mutate({
            action: "update_status",
            paymentStatus,
            fulfilmentStatus,
            trackingNumber: trackingNumber.trim() || null,
            notifyCustomer,
          })
        }
        onDiscard={() => {
          setPaymentStatus(order.payment_status);
          setFulfilmentStatus(order.fulfilment_status);
          setTrackingNumber(order.tracking_number || "");
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <Link href="/admin/orders" className="text-xs text-[var(--color-brand)] hover:underline">
            Back to orders
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-[var(--admin-ink)]">{order.order_number}</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Placed {new Date(order.created_at).toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--admin-ink)] hover:bg-[var(--admin-canvas)]"
          >
            <Printer className="h-4 w-4" strokeWidth={1.5} />
            <span>Print invoice</span>
          </button>
          <button
            type="button"
            onClick={() => setRefundOpen(true)}
            className="rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--admin-ink)] hover:bg-[var(--admin-canvas)]"
          >
            Record refund
          </button>
          {order.status !== "cancelled" && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="rounded-lg border border-[#B91C1C]/30 bg-[#FEE2E2] px-3.5 py-2 text-xs font-medium text-[#B91C1C]"
            >
              Cancel order
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <p role="status" className="text-xs font-medium text-[var(--color-brand)] print:hidden">
          {feedback}
        </p>
      )}

      {/* Printable Invoice Header */}
      <div className="hidden print:block">
        <h2 className="text-xl font-bold">Invoice — {order.order_number}</h2>
        <p className="text-xs">
          Date: {new Date(order.created_at).toLocaleDateString()} · Email: {order.guest_email}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* Items & Totals */}
          <section className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Items</h2>
            <ul className="mt-3 divide-y divide-[var(--admin-border)]">
              {order.order_items.map((item) => (
                <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-[var(--admin-ink)]">
                      {item.title_snapshot} × {item.quantity}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.variant_snapshot} · SKU {item.sku_snapshot}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums">
                    {formatPrice(item.line_total, order.currency)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1.5 border-t border-[var(--admin-border)] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotal, order.currency)}</dd>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-[var(--color-brand)]">
                  <dt>Discount ({order.discount_code})</dt>
                  <dd className="tabular-nums">
                    -{formatPrice(order.discount_amount, order.currency)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Shipping</dt>
                <dd className="tabular-nums">
                  {formatPrice(order.shipping_amount, order.currency)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[var(--admin-border)] pt-2 font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(order.total, order.currency)}</dd>
              </div>
              {Number(order.refunded_amount) > 0 && (
                <div className="flex justify-between text-xs text-[#B91C1C]">
                  <dt>Refunded</dt>
                  <dd className="tabular-nums">
                    -{formatPrice(order.refunded_amount, order.currency)}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Timeline & Notes */}
          <section className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 print:hidden">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Timeline & notes</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteText.trim()) return;
                mutateOrder.mutate(
                  { action: "add_note", message: noteText, isInternal: noteInternal },
                  { onSuccess: () => setNoteText("") }
                );
              }}
              className="mt-3 space-y-2"
            >
              <textarea
                rows={2}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a staff note or customer update..."
                className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={noteInternal}
                    onChange={(e) => setNoteInternal(e.target.checked)}
                  />
                  <span>Internal staff note only</span>
                </label>
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--color-brand)] px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF]"
                >
                  Post note
                </button>
              </div>
            </form>

            <ol className="mt-5 space-y-3 border-t border-[var(--admin-border)] pt-4 text-xs">
              {order.order_events.map((ev) => (
                <li key={ev.id} className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-medium text-[var(--admin-ink)]">{ev.message}</span>
                    {ev.is_internal && (
                      <span className="ml-2 rounded bg-[var(--admin-sidebar)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                        Internal
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 tabular-nums text-[var(--text-muted)]">
                    {new Date(ev.created_at).toLocaleString()}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Right Sidebar: Status & Customer */}
        <div className="min-w-0 space-y-6 lg:col-span-4">
          <section className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 print:hidden">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Fulfilment & payment</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Payment status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as OrderDetail["payment_status"])
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="partially_refunded">Partially refunded</option>
                  <option value="refunded">Refunded</option>
                  <option value="voided">Voided</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Fulfilment status</label>
                <select
                  value={fulfilmentStatus}
                  onChange={(e) =>
                    setFulfilmentStatus(e.target.value as OrderDetail["fulfilment_status"])
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
                >
                  <option value="unfulfilled">Unfulfilled</option>
                  <option value="fulfilled">Fulfilled (shipped)</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Tracking number</label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Courier tracking #"
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={notifyCustomer}
                  onChange={(e) => setNotifyCustomer(e.target.checked)}
                />
                <span>Email customer when marked fulfilled</span>
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 text-sm">
            <h2 className="font-semibold text-[var(--admin-ink)]">Customer & shipping</h2>
            <p className="mt-3 text-[var(--admin-ink)]">{order.shipping_address?.fullName}</p>
            <p className="text-xs text-[var(--text-secondary)]">{order.guest_email}</p>
            <p className="text-xs text-[var(--text-secondary)]">{order.guest_phone}</p>
            <div className="mt-3 border-t border-[var(--admin-border)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <p>{order.shipping_address?.line1}</p>
              {order.shipping_address?.line2 && <p>{order.shipping_address.line2}</p>}
              <p>
                {order.shipping_address?.city}
                {order.shipping_address?.province ? `, ${order.shipping_address.province}` : ""}
              </p>
              <p>{order.shipping_address?.country}</p>
            </div>
          </section>
        </div>
      </div>

      {/* Cancel Modal */}
      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this order?"
        message="This marks the order cancelled and emails the customer if enabled."
        confirmLabel="Cancel order"
        destructive
        busy={mutateOrder.isPending}
        onCancel={() => setCancelOpen(false)}
        onConfirm={() => {
          mutateOrder.mutate(
            { action: "cancel", reason: cancelReason, notifyCustomer: true },
            { onSuccess: () => setCancelOpen(false) }
          );
        }}
      />

      {/* Refund Modal */}
      {refundOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Record refund"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-brand-navy)]/45 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-medium text-[var(--admin-ink)]">Record refund</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">
                  Amount ({order.currency})
                </label>
                <input
                  type="number"
                  min={1}
                  max={Number(order.total)}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Reason</label>
                <input
                  type="text"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundOpen(false)}
                className="rounded-lg border border-[var(--admin-border)] px-4 py-2 text-sm"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const amt = Number(refundAmount);
                  if (!Number.isFinite(amt) || amt <= 0) return;
                  mutateOrder.mutate(
                    { action: "refund", amount: amt, reason: refundReason },
                    { onSuccess: () => setRefundOpen(false) }
                  );
                }}
                className="rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-medium text-[#FFFFFF]"
              >
                Save refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
