"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";

interface OverviewResponse {
  currency: string;
  range: string;
  kpis: {
    totalSales: number;
    orderCount: number;
    averageOrderValue: number;
    lowStockCount: number;
  };
  chart: Array<{ date: string; sales: number }>;
  lowStock: Array<{
    id: string;
    title: string;
    sku: string;
    stock_quantity: number;
    low_stock_threshold: number;
    products: { id: string; title: string } | Array<{ id: string; title: string }>;
  }>;
  recentOrders: Array<{
    id: string;
    order_number: string;
    guest_email: string;
    total: number;
    currency: string;
    payment_status: string;
    fulfilment_status: string;
    created_at: string;
  }>;
}

export default function AdminHomePage() {
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");

  const { data, isLoading, error } = useQuery<OverviewResponse>({
    queryKey: ["admin-overview", range],
    queryFn: async () => {
      const res = await fetch(`/api/admin/overview?range=${range}`);
      if (!res.ok) throw new Error("Failed to load overview");
      return res.json();
    },
  });

  if (isLoading) {
    return <p className="text-sm text-[var(--text-muted)]">Loading dashboard...</p>;
  }
  if (error || !data) {
    return (
      <p className="text-sm text-[#B91C1C]">
        Could not load dashboard metrics. Please refresh.
      </p>
    );
  }

  const maxSale = Math.max(1, ...data.chart.map((c) => c.sales));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Home</h1>
        <div className="flex rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] p-0.5 text-xs">
          {(["7d", "30d", "90d"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-md px-3 py-1.5 font-medium ${
                range === r
                  ? "bg-[var(--color-brand)] text-[#FFFFFF]"
                  : "text-[var(--text-secondary)] hover:text-[var(--admin-ink)]"
              }`}
            >
              Last {r.replace("d", " days")}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total sales</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--admin-ink)]">
            {formatPrice(data.kpis.totalSales, data.currency)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Orders</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--admin-ink)]">
            {data.kpis.orderCount}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Average order value</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--admin-ink)]">
            {formatPrice(data.kpis.averageOrderValue, data.currency)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Low stock variants</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--admin-ink)]">
            {data.kpis.lowStockCount}
          </p>
        </div>
      </div>

      {/* Sales Chart + Low Stock */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="min-w-0 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">
              Sales over time ({data.currency})
            </h2>
            <span className="text-xs text-[var(--text-muted)]">Last {range.replace("d", " days")}</span>
          </div>
          {data.kpis.totalSales === 0 ? (
            <div className="mt-6 flex h-52 items-center justify-center rounded-lg border border-dashed border-[var(--admin-border)] bg-[var(--admin-canvas)] text-sm text-[var(--text-muted)]">
              No sales recorded in this period.
            </div>
          ) : (
            <>
              <div className="mt-6 flex h-52 items-end gap-1 border-b border-[var(--admin-border)] pb-2">
                {data.chart.map((point) => {
                  const pct = Math.max(2, Math.round((point.sales / maxSale) * 100));
                  return (
                    <div
                      key={point.date}
                      title={`${point.date}: ${formatPrice(point.sales, data.currency)}`}
                      className="group relative flex h-full flex-1 items-end"
                    >
                      <div
                        style={{ height: `${point.sales > 0 ? pct : 2}%` }}
                        className={`w-full rounded-t ${
                          point.sales > 0 ? "bg-[var(--color-brand)]" : "bg-[var(--admin-border)]"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex justify-between text-xs tabular-nums text-[var(--text-muted)]">
                <span>{data.chart[0]?.date}</span>
                <span>{data.chart[data.chart.length - 1]?.date}</span>
              </div>
            </>
          )}
        </section>

        <section className="min-w-0 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
          <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Low stock alerts</h2>
          {data.lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-muted)]">All tracked variants are stocked.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.lowStock.map((v) => {
                const prod = Array.isArray(v.products) ? v.products[0] : v.products;
                return (
                  <li
                    key={v.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[var(--admin-canvas)] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${prod?.id}`}
                        className="block truncate font-medium text-[var(--admin-ink)] hover:text-[var(--color-brand)]"
                      >
                        {prod?.title}
                      </Link>
                      <span className="text-[var(--text-muted)]">{v.sku}</span>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-[#B45309]">
                      {v.stock_quantity} left
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Recent Orders */}
      <section className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Recent orders</h2>
          <Link href="/admin/orders" className="text-xs font-medium text-[var(--color-brand)] hover:underline">
            View all orders
          </Link>
        </div>

        {data.recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--text-muted)]">No orders placed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--admin-border)] text-xs text-[var(--text-muted)]">
                  <th className="py-2 font-medium">Order</th>
                  <th className="py-2 font-medium">Customer</th>
                  <th className="py-2 font-medium">Payment</th>
                  <th className="py-2 font-medium">Fulfilment</th>
                  <th className="py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--admin-border)]">
                {data.recentOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 font-medium">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="text-[var(--color-brand)] hover:underline"
                      >
                        {ord.order_number}
                      </Link>
                    </td>
                    <td className="py-3 text-[var(--text-secondary)]">{ord.guest_email}</td>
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
      </section>
    </div>
  );
}
