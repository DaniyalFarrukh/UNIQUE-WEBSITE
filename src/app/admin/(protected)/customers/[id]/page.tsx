"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";
import { UnsavedSaveBar } from "@/components/admin/AdminControls";

export default function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-customer", id],
    queryFn: async () => {
      const res = await fetch(`/api/admin/customers/${id}`);
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
  });

  const c = data?.customer;
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!c) return;
    setFullName(c.full_name || "");
    setPhone(c.phone || "");
    setNotes(c.notes || "");
  }, [c]);

  const dirty =
    Boolean(c) &&
    (fullName !== (c.full_name || "") ||
      phone !== (c.phone || "") ||
      notes !== (c.notes || ""));

  const saveMut = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/admin/customers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName, phone, notes }),
      });
      if (!res.ok) throw new Error("Save failed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-customer", id] });
    },
  });

  if (isLoading) return <p className="text-sm text-[var(--text-muted)]">Loading customer...</p>;
  if (!c) return <p className="text-sm text-[#B91C1C]">Customer not found.</p>;

  return (
    <div className="space-y-6">
      <UnsavedSaveBar
        dirty={dirty}
        saving={saveMut.isPending}
        onSave={() => saveMut.mutate()}
        onDiscard={() => {
          setFullName(c.full_name || "");
          setPhone(c.phone || "");
          setNotes(c.notes || "");
        }}
      />

      <div>
        <Link href="/admin/customers" className="text-xs text-[var(--color-brand)] hover:underline">
          Back to customers
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-[var(--admin-ink)]">
          {c.full_name || c.email}
        </h1>
        <p className="text-xs text-[var(--text-muted)]">{c.email}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Profile & notes</h2>
          <div>
            <label className="block text-xs text-[var(--text-secondary)]">Full name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)]">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)]">Staff notes</label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
            />
          </div>
        </section>

        <section className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
          <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Order history</h2>
          {(data.orders ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-muted)]">No orders placed.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--admin-border)]">
              {data.orders.map(
                (o: {
                  id: string;
                  order_number: string;
                  payment_status: string;
                  fulfilment_status: string;
                  total: number;
                  currency: string;
                  created_at: string;
                }) => (
                  <li key={o.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="font-medium text-[var(--color-brand)] hover:underline"
                      >
                        {o.order_number}
                      </Link>
                      <p className="text-xs capitalize text-[var(--text-muted)]">
                        {o.payment_status} · {o.fulfilment_status}
                      </p>
                    </div>
                    <span className="font-medium tabular-nums">
                      {formatPrice(o.total, o.currency)}
                    </span>
                  </li>
                )
              )}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
