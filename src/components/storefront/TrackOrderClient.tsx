"use client";

import React, { useState } from "react";
import { formatPrice } from "@/lib/format";

interface TrackedOrder {
  order_number: string;
  payment_method: string;
  payment_status: string;
  fulfilment_status: string;
  tracking_number: string | null;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  total: number;
  currency: string;
  status: string;
  created_at: string;
  order_items: Array<{
    id: string;
    title_snapshot: string;
    variant_snapshot: string;
    quantity: number;
    line_total: number;
  }>;
  events: Array<{
    id: string;
    event_type: string;
    message: string;
    created_at: string;
  }>;
}

export function TrackOrderClient({ initialOrder = "" }: { initialOrder?: string }) {
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found");
        return;
      }
      setOrder(data.order);
    } catch {
      setError("Network error while looking up your order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
          Order Status
        </p>
        <h1 className="mt-2 text-[32px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
          Track your order
        </h1>
        <p className="mt-2 text-[14.5px] text-[#0F0F0F]/70">
          Enter your order number and the email address used at checkout.
        </p>

        <form onSubmit={handleLookup} className="mt-6 grid gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <label htmlFor="trk-num" className="block text-[12px] font-medium text-[#0F0F0F]/70">
              Order number
            </label>
            <input
              id="trk-num"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="CAL-261214-..."
              className="mt-1 w-full rounded-[10px] border border-[#C9C9C9] bg-[#FFFFFF] px-3.5 py-2.5 text-base uppercase text-[#0F0F0F] sm:text-[14px]"
            />
          </div>
          <div className="sm:col-span-5">
            <label htmlFor="trk-email" className="block text-[12px] font-medium text-[#0F0F0F]/70">
              Email address
            </label>
            <input
              id="trk-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-[10px] border border-[#C9C9C9] bg-[#FFFFFF] px-3.5 py-2.5 text-base text-[#0F0F0F] sm:text-[14px]"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-[16px] bg-[#6784FE] px-4 py-2.5 text-[14px] font-medium text-[#FFFFFF] hover:bg-[#5570E0] disabled:opacity-60"
            >
              {loading ? "Checking" : "Track"}
            </button>
          </div>
        </form>

        {error && (
          <p role="alert" className="mt-4 text-sm text-[#D93421]">
            {error}
          </p>
        )}

        {order && (
          <div className="mt-8 space-y-6 border-t border-[#E5E5E5] pt-6">
            <div className="grid gap-4 rounded-[8px] bg-[#F7F7F7] p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#0F0F0F]/55">Payment</p>
                <p className="mt-0.5 text-sm font-medium capitalize text-[#0F0F0F]">
                  {order.payment_status.replace("_", " ")}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#0F0F0F]/55">Fulfilment</p>
                <p className="mt-0.5 text-sm font-medium capitalize text-[#0F0F0F]">
                  {order.fulfilment_status}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#0F0F0F]/55">Tracking number</p>
                <p className="mt-0.5 text-sm font-medium tabular-nums text-[#0F0F0F]">
                  {order.tracking_number || "Pending dispatch"}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-medium text-[#0F0F0F]">Items</h2>
              <ul className="mt-2 divide-y divide-[#E5E5E5]">
                {order.order_items.map((item) => (
                  <li key={item.id} className="flex justify-between py-2.5 text-sm">
                    <span>
                      {item.title_snapshot} ({item.variant_snapshot}) × {item.quantity}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatPrice(item.line_total, order.currency)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between border-t border-[#E5E5E5] pt-2 text-sm font-medium">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(order.total, order.currency)}</span>
              </div>
            </div>

            {order.events.length > 0 && (
              <div>
                <h2 className="text-sm font-medium text-[#0F0F0F]">Timeline</h2>
                <ol className="mt-3 space-y-2.5 text-xs text-[#0F0F0F]/70">
                  {order.events.map((ev) => (
                    <li key={ev.id} className="flex items-start justify-between gap-4">
                      <span>{ev.message}</span>
                      <span className="shrink-0 tabular-nums text-[#0F0F0F]/50">
                        {new Date(ev.created_at).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
