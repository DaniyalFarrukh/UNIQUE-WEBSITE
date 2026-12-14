"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";

interface CustomerRow {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  order_count: number;
  total_spent: number;
}

export default function AdminCustomersPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery<{ customers: CustomerRow[] }>({
    queryKey: ["admin-customers", search],
    queryFn: async () => {
      const res = await fetch(`/api/admin/customers?q=${encodeURIComponent(search)}`);
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Customers</h1>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email"
          className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm sm:w-64"
        />
      </div>

      <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-4">
        {isLoading ? (
          <p className="py-8 text-sm text-[var(--text-muted)]">Loading customers...</p>
        ) : !data || data.customers.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--text-muted)]">No customers yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--admin-border)] text-xs text-[var(--text-muted)]">
                  <th className="py-2 font-medium">Customer</th>
                  <th className="py-2 font-medium">Email</th>
                  <th className="py-2 font-medium">Orders</th>
                  <th className="py-2 text-right font-medium">Amount spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--admin-border)]">
                {data.customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 font-medium">
                      <Link
                        href={`/admin/customers/${c.id}`}
                        className="text-[var(--color-brand)] hover:underline"
                      >
                        {c.full_name || "Guest customer"}
                      </Link>
                    </td>
                    <td className="py-3 text-[var(--text-secondary)]">{c.email}</td>
                    <td className="py-3 tabular-nums">{c.order_count}</td>
                    <td className="py-3 text-right font-medium tabular-nums">
                      {formatPrice(c.total_spent, "PKR")}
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
