"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-analytics", range],
    queryFn: async () => {
      const res = await fetch(`/api/admin/overview?range=${range}`);
      return res.json();
    },
  });

  if (isLoading || !data) {
    return <p className="text-sm text-[var(--text-muted)]">Loading analytics...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Analytics</h1>
        <div className="flex rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] p-0.5 text-xs">
          {(["7d", "30d", "90d"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-md px-3 py-1.5 font-medium ${
                range === r ? "bg-[var(--color-brand)] text-[#FFFFFF]" : "text-[var(--text-secondary)]"
              }`}
            >
              Last {r.replace("d", " days")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Gross sales</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {formatPrice(data.kpis.totalSales, data.currency)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Orders</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{data.kpis.orderCount}</p>
        </div>
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Average order value</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {formatPrice(data.kpis.averageOrderValue, data.currency)}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Top products by revenue</h2>
        {(data.topProducts ?? []).length === 0 ? (
          <p className="mt-4 text-sm text-[var(--text-muted)]">No product sales recorded in this period.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--admin-border)] text-xs text-[var(--text-muted)]">
                  <th className="py-2 font-medium">Product</th>
                  <th className="py-2 font-medium">SKU</th>
                  <th className="py-2 text-right font-medium">Units sold</th>
                  <th className="py-2 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--admin-border)]">
                {data.topProducts.map(
                  (p: { title: string; sku: string; units: number; revenue: number }) => (
                    <tr key={p.sku}>
                      <td className="py-3 font-medium text-[var(--admin-ink)]">{p.title}</td>
                      <td className="py-3 font-mono text-xs text-[var(--text-muted)]">{p.sku}</td>
                      <td className="py-3 text-right tabular-nums">{p.units}</td>
                      <td className="py-3 text-right font-medium tabular-nums">
                        {formatPrice(p.revenue, data.currency)}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
