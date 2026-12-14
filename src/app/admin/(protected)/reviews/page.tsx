"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/admin/AdminControls";

interface AdminReviewRow {
  id: string;
  author_name: string;
  rating: number;
  title: string;
  body: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  products: { title: string; slug: string } | null;
  review_contacts: { author_email: string } | Array<{ author_email: string }> | null;
}

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ reviews: AdminReviewRow[] }>({
    queryKey: ["admin-reviews"],
    queryFn: async () => {
      const res = await fetch("/api/admin/reviews");
      return res.json();
    },
  });

  const modMut = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-reviews"] }),
  });

  const delMut = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Reviews moderation</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Only approved real customer submissions appear on product pages.
        </p>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <p className="text-sm text-[var(--text-muted)]">Loading reviews...</p>
        ) : (data?.reviews ?? []).length === 0 ? (
          <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
            No customer reviews submitted yet.
          </div>
        ) : (
          (data?.reviews ?? []).map((rev) => {
            const contact = Array.isArray(rev.review_contacts)
              ? rev.review_contacts[0]
              : rev.review_contacts;
            return (
              <div
                key={rev.id}
                className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--admin-ink)]">
                      {rev.title} ({rev.rating}/5)
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {rev.author_name} ({contact?.author_email || "—"}) · Product:{" "}
                      {rev.products?.title || "—"}
                    </p>
                  </div>
                  <span className="rounded bg-[var(--admin-sidebar)] px-2.5 py-0.5 text-xs font-medium capitalize">
                    {rev.status}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[var(--text-secondary)]">{rev.body}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => modMut.mutate({ id: rev.id, status: "approved" })}
                    className="rounded-lg bg-[var(--color-brand)] px-3 py-1.5 text-xs font-medium text-[#FFFFFF]"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => modMut.mutate({ id: rev.id, status: "rejected" })}
                    className="rounded-lg border border-[var(--admin-border)] px-3 py-1.5 text-xs font-medium text-[var(--admin-ink)]"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(rev.id)}
                    className="rounded-lg border border-[#B91C1C]/30 bg-[#FEE2E2] px-3 py-1.5 text-xs font-medium text-[#B91C1C]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete review?"
        message="This permanently deletes the customer review submission."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && delMut.mutate(deleteId)}
      />
    </div>
  );
}
