"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Plus, Upload } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { UnsavedSaveBar } from "@/components/admin/AdminControls";

interface AdminProductRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: "draft" | "active" | "archived";
  product_variants: Array<{
    id: string;
    sku: string;
    price: number;
    compare_at_price: number | null;
    stock_quantity: number;
  }>;
  product_media: Array<{ url: string; alt_text: string }>;
}

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkEdits, setBulkEdits] = useState<
    Record<string, { status?: string; price?: number; stock_quantity?: number }>
  >({});
  const [csvFeedback, setCsvFeedback] = useState("");

  const { data, isLoading } = useQuery<{ products: AdminProductRow[] }>({
    queryKey: ["admin-products", statusFilter],
    queryFn: async () => {
      const res = await fetch(`/api/admin/products?status=${statusFilter}`);
      if (!res.ok) throw new Error("Failed to load products");
      return res.json();
    },
  });

  const bulkSave = useMutation({
    mutationFn: async () => {
      const updates = Object.entries(bulkEdits).map(([productId, edit]) => {
        const prod = data?.products.find((p) => p.id === productId);
        const variantId = prod?.product_variants[0]?.id;
        return {
          productId,
          status: edit.status,
          variantId,
          price: edit.price,
          stock_quantity: edit.stock_quantity,
        };
      });
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      if (!res.ok) throw new Error("Bulk save failed");
    },
    onSuccess: () => {
      setBulkEdits({});
      setBulkMode(false);
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
  });

  const handleCsvUpload = async (file: File | undefined) => {
    if (!file) return;
    setCsvFeedback("Importing Shopify CSV...");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/products/csv", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      setCsvFeedback(json.error || "CSV import failed");
      return;
    }
    setCsvFeedback(`Imported ${json.importedProducts} product(s) from ${json.totalRows} row(s).`);
    queryClient.invalidateQueries({ queryKey: ["admin-products"] });
  };

  return (
    <div className="space-y-6">
      <UnsavedSaveBar
        dirty={Object.keys(bulkEdits).length > 0}
        saving={bulkSave.isPending}
        onSave={() => bulkSave.mutate()}
        onDiscard={() => setBulkEdits({})}
        label={`Bulk edit (${Object.keys(bulkEdits).length} modified)`}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Products</h1>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/products/csv"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--admin-ink)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </a>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--admin-ink)]">
            <Upload className="h-3.5 w-3.5" />
            <span>Import Shopify CSV</span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleCsvUpload(e.target.files?.[0])}
            />
          </label>
          <button
            type="button"
            onClick={() => setBulkMode((b) => !b)}
            className="rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--admin-ink)]"
          >
            {bulkMode ? "Exit bulk edit" : "Bulk edit"}
          </button>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-brand)] px-3.5 py-2 text-xs font-medium text-[#FFFFFF]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add product</span>
          </Link>
        </div>
      </div>

      {csvFeedback && <p className="text-xs font-medium text-[var(--color-brand)]">{csvFeedback}</p>}

      <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-4">
        <div className="flex gap-1.5 border-b border-[var(--admin-border)] pb-3">
          {["all", "active", "draft", "archived"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                statusFilter === s
                  ? "bg-[var(--color-brand)] text-[#FFFFFF]"
                  : "bg-[var(--admin-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {isLoading ? (
          <p className="py-8 text-sm text-[var(--text-muted)]">Loading products...</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--admin-border)] text-xs text-[var(--text-muted)]">
                  <th className="py-2 font-medium">Product</th>
                  <th className="py-2 font-medium">Status</th>
                  <th className="py-2 font-medium">Category</th>
                  <th className="py-2 font-medium">Inventory</th>
                  <th className="py-2 text-right font-medium">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--admin-border)]">
                {(data?.products ?? []).map((p) => {
                  const v = p.product_variants[0];
                  const edit = bulkEdits[p.id] ?? {};
                  return (
                    <tr key={p.id}>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.product_media[0]?.url || "/placeholders/pro-8-electrode-front.svg"}
                            alt={p.product_media[0]?.alt_text || p.title}
                            className="h-10 w-10 rounded border border-[var(--admin-border)] bg-[var(--admin-canvas)] object-contain p-1"
                          />
                          <div>
                            <Link
                              href={`/admin/products/${p.id}`}
                              className="font-medium text-[var(--admin-ink)] hover:text-[var(--color-brand)]"
                            >
                              {p.title}
                            </Link>
                            <p className="text-xs text-[var(--text-muted)]">/products/{p.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        {bulkMode ? (
                          <select
                            value={edit.status ?? p.status}
                            onChange={(e) =>
                              setBulkEdits((prev) => ({
                                ...prev,
                                [p.id]: { ...prev[p.id], status: e.target.value },
                              }))
                            }
                            className="rounded border border-[var(--admin-border)] px-2 py-1 text-xs"
                          >
                            <option value="active">active</option>
                            <option value="draft">draft</option>
                            <option value="archived">archived</option>
                          </select>
                        ) : (
                          <span className="rounded bg-[var(--admin-sidebar)] px-2 py-0.5 text-xs capitalize">
                            {p.status}
                          </span>
                        )}
                      </td>
                      <td className="py-3 capitalize text-[var(--text-secondary)]">{p.category}</td>
                      <td className="py-3 tabular-nums">
                        {bulkMode && v ? (
                          <input
                            type="number"
                            min={0}
                            value={edit.stock_quantity ?? v.stock_quantity}
                            onChange={(e) =>
                              setBulkEdits((prev) => ({
                                ...prev,
                                [p.id]: {
                                  ...prev[p.id],
                                  stock_quantity: Number(e.target.value),
                                },
                              }))
                            }
                            className="w-20 rounded border border-[var(--admin-border)] px-2 py-1 text-xs"
                          />
                        ) : (
                          <span>{v?.stock_quantity ?? 0} in stock</span>
                        )}
                      </td>
                      <td className="py-3 text-right tabular-nums">
                        {bulkMode && v ? (
                          <input
                            type="number"
                            min={0}
                            value={edit.price ?? v.price}
                            onChange={(e) =>
                              setBulkEdits((prev) => ({
                                ...prev,
                                [p.id]: { ...prev[p.id], price: Number(e.target.value) },
                              }))
                            }
                            className="w-28 rounded border border-[var(--admin-border)] px-2 py-1 text-right text-xs"
                          />
                        ) : (
                          <span>{v ? formatPrice(v.price, "PKR") : "—"}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
