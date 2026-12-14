"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GripVertical, Plus, Trash2, Upload } from "lucide-react";
import { ConfirmDialog, UnsavedSaveBar } from "./AdminControls";

export interface EditorVariant {
  id?: string;
  title: string;
  sku: string;
  barcode: string;
  price: number;
  compare_at_price: string;
  cost: string;
  stock_quantity: number;
  low_stock_threshold: number;
  track_inventory: boolean;
  is_default: boolean;
}

export interface EditorMedia {
  id?: string;
  media_type: "image" | "video";
  url: string;
  alt_text: string;
  is_placeholder: boolean;
}

export interface ProductEditorInitial {
  id?: string;
  slug: string;
  title: string;
  subtitle: string;
  category: "body" | "nutrition";
  status: "draft" | "active" | "archived";
  story_template: "pro_8_electrode" | "handle_edition" | "smart_food_scale" | "standard";
  description_html: string;
  highlights: Array<{ title: string; detail: string }>;
  metrics_tabs: Array<{ tab: string; segment: string; metrics: string[] }>;
  specifications: Array<{ label: string; value: string | null }>;
  box_contents: string[];
  setup_guide: Array<{ step: number; title: string; detail: string }>;
  faqs: Array<{ q: string; a: string }>;
  tags: string[];
  seo_title: string;
  seo_description: string;
  collection_id: string;
  variants: EditorVariant[];
  media: EditorMedia[];
}

export function ProductEditorClient({
  initial,
  collections,
}: {
  initial: ProductEditorInitial;
  collections: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const isNew = !initial.id;

  const [form, setForm] = useState<ProductEditorInitial>(initial);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const dirty = useMemo(
    () => isNew || JSON.stringify(form) !== savedSnapshot,
    [form, savedSnapshot, isNew]
  );

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const added: EditorMedia[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/media", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Upload failed");
        added.push({
          media_type: json.media_type,
          url: json.url,
          alt_text: json.alt_text || "",
          is_placeholder: false,
        });
      }
      setForm((f) => ({ ...f, media: [...f.media, ...added] }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setStatusMsg("");
    try {
      const payload = {
        slug: form.slug.trim(),
        title: form.title.trim(),
        subtitle: form.subtitle,
        category: form.category,
        status: form.status,
        story_template: form.story_template,
        description_html: form.description_html,
        highlights: form.highlights.filter((h) => h.title.trim()),
        metrics_tabs: form.metrics_tabs.filter((m) => m.tab.trim()),
        specifications: form.specifications
          .filter((s) => s.label.trim())
          .map((s) => ({
            label: s.label.trim(),
            value: s.value && s.value.trim() ? s.value.trim() : null,
          })),
        box_contents: form.box_contents.filter((b) => b.trim()),
        setup_guide: form.setup_guide.filter((s) => s.title.trim()),
        faqs: form.faqs.filter((q) => q.q.trim() && q.a.trim()),
        tags: form.tags.map((t) => t.trim()).filter(Boolean),
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
        collection_id: form.collection_id || null,
        variants: form.variants.map((v, idx) => ({
          id: v.id,
          title: v.title.trim() || "Default",
          sku: v.sku.trim(),
          barcode: v.barcode.trim() || null,
          price: Number(v.price) || 0,
          compare_at_price: v.compare_at_price.trim()
            ? Number(v.compare_at_price)
            : null,
          cost: v.cost.trim() ? Number(v.cost) : null,
          stock_quantity: Number(v.stock_quantity) || 0,
          low_stock_threshold: Number(v.low_stock_threshold) || 5,
          track_inventory: v.track_inventory,
          is_default: idx === 0,
        })),
        media: form.media.map((m, idx) => ({
          media_type: m.media_type,
          url: m.url,
          alt_text: m.alt_text,
          is_placeholder: m.is_placeholder,
          sort_order: idx + 1,
        })),
      };

      const url = isNew
        ? "/api/admin/products"
        : `/api/admin/products/${initial.id}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");

      if (isNew && json.id) {
        router.push(`/admin/products/${json.id}`);
        return;
      }
      setSavedSnapshot(JSON.stringify(form));
      setStatusMsg("Product saved.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    if (!initial.id) return;
    const res = await fetch(`/api/admin/products/${initial.id}`, {
      method: "POST",
    });
    const json = await res.json();
    if (res.ok && json.id) {
      router.push(`/admin/products/${json.id}`);
    }
  };

  const handleDelete = async () => {
    if (!initial.id) return;
    const res = await fetch(`/api/admin/products/${initial.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/admin/products");
    }
  };

  return (
    <div className="space-y-6">
      <UnsavedSaveBar
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onDiscard={isNew ? undefined : () => setForm(JSON.parse(savedSnapshot))}
        label={isNew ? "New product" : "Unsaved changes"}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/products" className="text-xs text-[var(--color-brand)] hover:underline">
            Back to products
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-[var(--admin-ink)]">
            {isNew ? "Add product" : form.title}
          </h1>
        </div>

        {!isNew && (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/products/${form.slug}`}
              target="_blank"
              className="rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--admin-ink)]"
            >
              Preview
            </Link>
            <button
              type="button"
              onClick={handleDuplicate}
              className="rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--admin-ink)]"
            >
              Duplicate
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="rounded-lg border border-[#B91C1C]/30 bg-[#FEE2E2] px-3.5 py-2 text-xs font-medium text-[#B91C1C]"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm text-[#B91C1C]">
          {error}
        </p>
      )}
      {statusMsg && (
        <p role="status" className="text-sm font-medium text-[var(--color-brand)]">
          {statusMsg}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Column */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* Title & Rich Description */}
          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Subtitle</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Description (HTML)
              </label>
              <textarea
                rows={5}
                value={form.description_html}
                onChange={(e) => setForm({ ...form, description_html: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 font-mono text-xs"
              />
            </div>
          </section>

          {/* Media Drag & Drop + Alt Text */}
          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Media</h2>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    media: [
                      ...form.media,
                      {
                        media_type: "image",
                        url: "/placeholders/pro-8-electrode-front.svg",
                        alt_text: "",
                        is_placeholder: true,
                      },
                    ],
                  })
                }
                className="text-xs font-medium text-[var(--color-brand)] hover:underline"
              >
                + Add media URL
              </button>
            </div>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleUploadFiles(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#C9CCCF] bg-[var(--admin-canvas)] p-6 text-center hover:border-[var(--color-brand)]"
            >
              <Upload className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.5} />
              <span className="mt-2 text-xs font-medium text-[var(--admin-ink)]">
                {uploading ? "Uploading to Supabase Storage..." : "Drop images or videos here, or click to upload"}
              </span>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => handleUploadFiles(e.target.files)}
              />
            </label>

            <div className="space-y-3">
              {form.media.map((m, idx) => (
                <div
                  key={`${m.url}-${idx}`}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx === null || dragIdx === idx) return;
                    const next = [...form.media];
                    const [moved] = next.splice(dragIdx, 1);
                    next.splice(idx, 0, moved);
                    setForm({ ...form, media: next });
                    setDragIdx(null);
                  }}
                  className="flex flex-col gap-3 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] p-3 sm:flex-row sm:items-center"
                >
                  <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-[var(--text-muted)]" />
                  <img
                    src={m.url}
                    alt={m.alt_text || "Media preview"}
                    className="h-14 w-16 shrink-0 rounded bg-[var(--bg-surface)] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex gap-2">
                      <select
                        value={m.media_type}
                        onChange={(e) => {
                          const next = [...form.media];
                          next[idx] = { ...m, media_type: e.target.value as "image" | "video" };
                          setForm({ ...form, media: next });
                        }}
                        className="rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2 py-1 text-xs"
                      >
                        <option value="image">Image</option>
                        <option value="video">Video</option>
                      </select>
                      <input
                        type="text"
                        value={m.url}
                        onChange={(e) => {
                          const next = [...form.media];
                          next[idx] = { ...m, url: e.target.value };
                          setForm({ ...form, media: next });
                        }}
                        placeholder="Media URL"
                        className="min-w-0 flex-1 rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        value={m.alt_text}
                        onChange={(e) => {
                          const next = [...form.media];
                          next[idx] = { ...m, alt_text: e.target.value };
                          setForm({ ...form, media: next });
                        }}
                        placeholder="Editable image alt text for SEO"
                        className="min-w-0 flex-1 rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs"
                      />
                      <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={m.is_placeholder}
                          onChange={(e) => {
                            const next = [...form.media];
                            next[idx] = { ...m, is_placeholder: e.target.checked };
                            setForm({ ...form, media: next });
                          }}
                        />
                        <span>Placeholder</span>
                      </label>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove media"
                    onClick={() =>
                      setForm({ ...form, media: form.media.filter((_, i) => i !== idx) })
                    }
                    className="self-end p-1.5 text-[var(--text-muted)] hover:text-[#B91C1C] sm:self-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Variants & Pricing */}
          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Variants, pricing & inventory</h2>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    variants: [
                      ...form.variants,
                      {
                        title: "New Variant",
                        sku: `${form.slug.toUpperCase()}-${form.variants.length + 1}`,
                        barcode: "",
                        price: 0,
                        compare_at_price: "",
                        cost: "",
                        stock_quantity: 10,
                        low_stock_threshold: 5,
                        track_inventory: true,
                        is_default: false,
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-brand)] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add variant</span>
              </button>
            </div>

            <div className="space-y-4">
              {form.variants.map((v, idx) => (
                <div
                  key={v.id || idx}
                  className="grid gap-3 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] p-4 sm:grid-cols-4"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-[var(--text-secondary)]">Variant title</label>
                    <input
                      type="text"
                      value={v.title}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...v, title: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      className="mt-1 w-full rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--text-secondary)]">SKU</label>
                    <input
                      type="text"
                      value={v.sku}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...v, sku: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      className="mt-1 w-full rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--text-secondary)]">Barcode</label>
                    <input
                      type="text"
                      value={v.barcode}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...v, barcode: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      className="mt-1 w-full rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[var(--text-secondary)]">Price (PKR)</label>
                    <input
                      type="number"
                      min={0}
                      value={v.price}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...v, price: Number(e.target.value) };
                        setForm({ ...form, variants: next });
                      }}
                      className="mt-1 w-full rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--text-secondary)]">Compare at</label>
                    <input
                      type="number"
                      min={0}
                      value={v.compare_at_price}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...v, compare_at_price: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      className="mt-1 w-full rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--text-secondary)]">Cost per item</label>
                    <input
                      type="number"
                      min={0}
                      value={v.cost}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...v, cost: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      className="mt-1 w-full rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--text-secondary)]">Stock qty</label>
                    <input
                      type="number"
                      min={0}
                      value={v.stock_quantity}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...v, stock_quantity: Number(e.target.value) };
                        setForm({ ...form, variants: next });
                      }}
                      className="mt-1 w-full rounded border border-[var(--admin-border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs tabular-nums"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Structured Highlights, Specs, Box, Setup, FAQs */}
          <section className="space-y-5 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">
              Specifications, highlights, box contents & FAQs
            </h2>

            {/* Highlights */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Highlights</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      highlights: [...form.highlights, { title: "", detail: "" }],
                    })
                  }
                  className="text-xs text-[var(--color-brand)] hover:underline"
                >
                  + Add highlight
                </button>
              </div>
              <div className="mt-2 space-y-2">
                {form.highlights.map((h, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      value={h.title}
                      placeholder="Title"
                      onChange={(e) => {
                        const next = [...form.highlights];
                        next[i] = { ...h, title: e.target.value };
                        setForm({ ...form, highlights: next });
                      }}
                      className="rounded border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-2.5 py-1.5 text-xs sm:col-span-4"
                    />
                    <input
                      type="text"
                      value={h.detail}
                      placeholder="Detail"
                      onChange={(e) => {
                        const next = [...form.highlights];
                        next[i] = { ...h, detail: e.target.value };
                        setForm({ ...form, highlights: next });
                      }}
                      className="rounded border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-2.5 py-1.5 text-xs sm:col-span-7"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          highlights: form.highlights.filter((_, idx) => idx !== i),
                        })
                      }
                      className="text-xs text-[#B91C1C] sm:col-span-1"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Specifications */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Specifications (blank = &ldquo;Specifications to be confirmed&rdquo;)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      specifications: [...form.specifications, { label: "", value: null }],
                    })
                  }
                  className="text-xs text-[var(--color-brand)] hover:underline"
                >
                  + Add spec
                </button>
              </div>
              <div className="mt-2 space-y-2">
                {form.specifications.map((s, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      value={s.label}
                      placeholder="Spec name"
                      onChange={(e) => {
                        const next = [...form.specifications];
                        next[i] = { ...s, label: e.target.value };
                        setForm({ ...form, specifications: next });
                      }}
                      className="rounded border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-2.5 py-1.5 text-xs sm:col-span-5"
                    />
                    <input
                      type="text"
                      value={s.value ?? ""}
                      placeholder="Specifications to be confirmed"
                      onChange={(e) => {
                        const next = [...form.specifications];
                        next[i] = { ...s, value: e.target.value || null };
                        setForm({ ...form, specifications: next });
                      }}
                      className="rounded border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-2.5 py-1.5 text-xs sm:col-span-6"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          specifications: form.specifications.filter((_, idx) => idx !== i),
                        })
                      }
                      className="text-xs text-[#B91C1C] sm:col-span-1"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Box contents */}
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                What’s in the box (one item per line)
              </label>
              <textarea
                rows={3}
                value={form.box_contents.join("\n")}
                onChange={(e) =>
                  setForm({ ...form, box_contents: e.target.value.split("\n") })
                }
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
              />
            </div>

            {/* FAQs */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Product FAQs</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, faqs: [...form.faqs, { q: "", a: "" }] })
                  }
                  className="text-xs text-[var(--color-brand)] hover:underline"
                >
                  + Add FAQ
                </button>
              </div>
              <div className="mt-2 space-y-2">
                {form.faqs.map((faq, i) => (
                  <div key={i} className="space-y-1.5 rounded border border-[var(--admin-border)] p-2.5">
                    <input
                      type="text"
                      value={faq.q}
                      placeholder="Question"
                      onChange={(e) => {
                        const next = [...form.faqs];
                        next[i] = { ...faq, q: e.target.value };
                        setForm({ ...form, faqs: next });
                      }}
                      className="w-full rounded border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-2.5 py-1.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={faq.a}
                      placeholder="Answer"
                      onChange={(e) => {
                        const next = [...form.faqs];
                        next[i] = { ...faq, a: e.target.value };
                        setForm({ ...form, faqs: next });
                      }}
                      className="w-full rounded border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Search Engine Listing (SEO + Slug + 301 info) */}
          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Search engine listing (SEO)</h2>
            <div className="rounded-lg bg-[var(--admin-canvas)] p-3">
              <p className="text-sm font-medium text-[#1A0DAB]">
                {form.seo_title || form.title || "Product Title"}
              </p>
              <p className="text-xs text-[#006621]">/products/{form.slug || "slug"}</p>
              <p className="mt-1 text-xs text-[#545454]">
                {form.seo_description || form.subtitle || "Add a unique SEO meta description."}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                URL slug (changing an existing slug creates a 301 redirect automatically)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) =>
                  setForm({
                    ...form,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                  })
                }
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">SEO title</label>
              <input
                type="text"
                value={form.seo_title}
                onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                SEO meta description
              </label>
              <textarea
                rows={2}
                value={form.seo_description}
                onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
              />
            </div>
          </section>
        </div>

        {/* Right Sidebar: Status & Organization */}
        <div className="min-w-0 space-y-6 lg:col-span-4">
          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Status</h2>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as ProductEditorInitial["status"],
                })
              }
              className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
            >
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </section>

          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Product organization</h2>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as "body" | "nutrition" })
                }
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
              >
                <option value="body">Body scale</option>
                <option value="nutrition">Nutrition scale</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Story layout</label>
              <select
                value={form.story_template}
                onChange={(e) =>
                  setForm({
                    ...form,
                    story_template: e.target.value as ProductEditorInitial["story_template"],
                  })
                }
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
              >
                <option value="pro_8_electrode">Pro 8-Electrode story</option>
                <option value="handle_edition">Handle Edition story</option>
                <option value="smart_food_scale">Smart Food Scale story</option>
                <option value="standard">Standard</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Collection</label>
              <select
                value={form.collection_id}
                onChange={(e) => setForm({ ...form, collection_id: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Tags (comma separated)</label>
              <input
                type="text"
                value={form.tags.join(", ")}
                onChange={(e) =>
                  setForm({
                    ...form,
                    tags: e.target.value.split(",").map((s) => s.trim()),
                  })
                }
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
              />
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete product?"
        message="This permanently removes the product and its variants. Consider setting Status to Archived instead."
        confirmLabel="Delete product"
        destructive
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
