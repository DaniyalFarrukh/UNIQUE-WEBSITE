"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/admin/AdminControls";

interface DiscountItem {
  id: string;
  code: string;
  type: "percentage" | "fixed" | "free_shipping";
  value: number;
  min_order_amount: number;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

export default function AdminDiscountsPage() {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [type, setType] = useState<DiscountItem["type"]>("percentage");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [usageLimit, setUsageLimit] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [err, setErr] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ discounts: DiscountItem[] }>({
    queryKey: ["admin-discounts"],
    queryFn: async () => {
      const res = await fetch("/api/admin/discounts");
      return res.json();
    },
  });

  const createMut = useMutation({
    mutationFn: async () => {
      setErr("");
      const res = await fetch("/api/admin/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          type,
          value: Number(value) || 0,
          min_order_amount: Number(minOrder) || 0,
          usage_limit: usageLimit ? Number(usageLimit) : null,
          starts_at: startsAt ? new Date(startsAt).toISOString() : null,
          ends_at: endsAt ? new Date(endsAt).toISOString() : null,
          is_active: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
    },
    onSuccess: () => {
      setCode("");
      queryClient.invalidateQueries({ queryKey: ["admin-discounts"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Error"),
  });

  const toggleMut = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      await fetch(`/api/admin/discounts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-discounts"] }),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`/api/admin/discounts/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ["admin-discounts"] });
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Discounts</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          createMut.mutate();
        }}
        className="grid gap-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 sm:grid-cols-6"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs text-[var(--text-secondary)]">Code</label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="WELCOME10"
            className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm uppercase"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as DiscountItem["type"])}
            className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (PKR)</option>
            <option value="free_shipping">Free shipping</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Value</label>
          <input
            type="number"
            min={0}
            disabled={type === "free_shipping"}
            value={type === "free_shipping" ? "0" : value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Min order (PKR)</label>
          <input
            type="number"
            min={0}
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Usage limit</label>
          <input
            type="number"
            min={1}
            placeholder="Unlimited"
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[var(--text-secondary)]">Starts at (optional)</label>
          <input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[var(--text-secondary)]">Ends at (optional)</label>
          <input
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
          />
        </div>
        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            disabled={createMut.isPending}
            className="w-full rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-medium text-[#FFFFFF]"
          >
            Create discount
          </button>
        </div>
        {err && <p className="text-xs text-[#B91C1C] sm:col-span-6">{err}</p>}
      </form>

      <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-4">
        {isLoading ? (
          <p className="py-6 text-sm text-[var(--text-muted)]">Loading discounts...</p>
        ) : (data?.discounts ?? []).length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--text-muted)]">No discount codes created yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--admin-border)] text-xs text-[var(--text-muted)]">
                  <th className="py-2 font-medium">Code</th>
                  <th className="py-2 font-medium">Type</th>
                  <th className="py-2 font-medium">Uses</th>
                  <th className="py-2 font-medium">Status</th>
                  <th className="py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--admin-border)]">
                {(data?.discounts ?? []).map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 font-mono font-semibold">{d.code}</td>
                    <td className="py-3 tabular-nums">
                      {d.type === "percentage"
                        ? `${d.value}%`
                        : d.type === "fixed"
                          ? `PKR ${d.value}`
                          : "Free shipping"}
                    </td>
                    <td className="py-3 tabular-nums">
                      {d.used_count} / {d.usage_limit ?? "∞"}
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() =>
                          toggleMut.mutate({ id: d.id, is_active: !d.is_active })
                        }
                        className={`rounded px-2 py-0.5 text-xs font-medium ${
                          d.is_active
                            ? "bg-[#DDF3EB] text-[var(--color-brand)]"
                            : "bg-[var(--admin-sidebar)] text-[var(--text-muted)]"
                        }`}
                      >
                        {d.is_active ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteId(d.id)}
                        className="text-xs text-[#B91C1C] hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete discount code?"
        message="Customers will no longer be able to apply this code at checkout."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
      />
    </div>
  );
}
