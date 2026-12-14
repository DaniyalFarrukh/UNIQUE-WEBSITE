"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";

interface OrderListRow {
  id: string;
  order_number: string;
  guest_email: string;
  payment_method: string;
  payment_status: string;
  fulfilment_status: string;
  tracking_number: string | null;
  total: number;
  currency: string;
  status: string;
  created_at: string;
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "unfulfilled", label: "Unfulfilled" },
  { id: "fulfilled", label: "Fulfilled" },
  { id: "paid", label: "Paid" },
  { id: "cancelled", label: "Cancelled" },
];

export default function AdminOrdersPage() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery<{ orders: OrderListRow[] }>({
    queryKey: ["admin-orders", status, search],
    queryFn: async () => {
      const res = await fetch(
        `/api/admin/orders?status=${encodeURIComponent(status)}&q=${encodeURIComponent(search)}`
      );
      if (!res.ok) throw new Error("Failed to load orders");
      return res.json();
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Orders</h1>
      </div>

      <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-col justify-between gap-3 border-b border-[var(--admin-border)] pb-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatus(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  status === f.id
                    ? "bg-[var(--color-brand)] text-[#FFFFFF]"
                    : "bg-[var(--admin-canvas)] text-[var(--text-secondary)] hover:text-[var(--admin-ink)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by order # or email"
            className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-1.5 text-sm sm:w-64"
          />
        </div>

        {isLoading ? (
          <p className="py-8 text-sm text-[var(--text-muted)]">Loading orders...</p>
        ) : !data || data.orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--text-muted)]">No matching orders found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--admin-border)] text-xs text-[var(--text-muted)]">
                  <th className="py-2 font-medium">Order</th>
                  <th className="py-2 font-medium">Date</th>
                  <th className="py-2 font-medium">Customer</th>
                  <th className="py-2 font-medium">Method</th>
                  <th className="py-2 font-medium">Payment</th>
                  <th className="py-2 font-medium">Fulfilment</th>
                  <th className="py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--admin-border)]">
                {data.orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[var(--admin-canvas)]/60">
                    <td className="py-3 font-medium">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="text-[var(--color-brand)] hover:underline"
                      >
                        {ord.order_number}
                      </Link>
                    </td>
                    <td className="py-3 text-xs tabular-nums text-[var(--text-muted)]">
                      {new Date(ord.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-[var(--text-secondary)]">{ord.guest_email}</td>
                    <td className="py-3 text-xs uppercase text-[var(--text-secondary)]">
                      {ord.payment_method.replace("_", " ")}
                    </td>
                    <td className="py-3 capitalize text-[var(--text-secondary)]">
                      {ord.payment_status.replace("_", " ")}
                    </td>
                    <td className="py-3 capitalize text-[var(--text-secondary)]">{ord.fulfilment_status}</td>
                    <td className="py-3 text-right font-medium tabular-nums">
                      {formatPrice(ord.total, ord.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
