"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bluetooth,
  Maximize2,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  Truck,
  Wifi,
  X,
} from "lucide-react";
import { formatPrice, formatSpecValue } from "@/lib/format";
import type { PublicReview, StorefrontProduct } from "@/lib/storefront/queries";
import { useCart } from "./CartProvider";
import { BodySegmentExplorer } from "./BodySegmentExplorer";
import { FaqAccordion } from "./HomeInteractive";
import { MotionCard } from "@/components/ui/motion-primitives";

const ON_SCREEN_METRICS = [
  { label: "Weight", sample: "68.4 kg", note: "Primary weight readout" },
  { label: "Heart Rate", sample: "64 bpm", note: "Resting pulse estimate" },
  { label: "BMI", sample: "22.1", note: "Body mass index" },
  { label: "Body Fat", sample: "18.4 %", note: "Whole-body estimate" },
  { label: "Muscle Mass", sample: "52.8 kg", note: "Skeletal & lean estimate" },
  { label: "Body Water", sample: "58.2 %", note: "Hydration balance estimate" },
  { label: "14-Day Trend", sample: "-0.4 kg", note: "On-scale two-week delta" },
];

const FOOD_UNITS = ["g", "kg", "oz", "lb:oz", "ml", "fl oz", "mg"] as const;

export function ProductDetailClient({
  product,
  reviews,
  related,
  currency,
}: {
  product: StorefrontProduct;
  reviews: PublicReview[];
  related: StorefrontProduct[];
  currency: string;
}) {
  const router = useRouter();
  const { addItem } = useCart();

  const variants = product.product_variants;
  const [selectedVariantId, setSelectedVariantId] = useState(
    (variants.find((v) => v.is_default) ?? variants[0])?.id ?? ""
  );
  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];

  const mediaList =
    product.product_media.length > 0
      ? product.product_media
      : [
          {
            id: "fallback",
            product_id: product.id,
            media_type: "image" as const,
            url: "/placeholders/pro-8-electrode-front.svg",
            alt_text: `Image placeholder: ${product.title}`,
            is_placeholder: true,
            sort_order: 1,
          },
        ];

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeMetricsTab, setActiveMetricsTab] = useState(0);
  const [activeDetailTab, setActiveDetailTab] = useState<
    "description" | "specifications" | "metrics" | "shipping"
  >("description");

  // Story-specific interactive state
  const [screenMetricIdx, setScreenMetricIdx] = useState(0);
  const [foodMode, setFoodMode] = useState<"weighing" | "library">("library");
  const [foodUnit, setFoodUnit] = useState<(typeof FOOD_UNITS)[number]>("g");
  const [isTared, setIsTared] = useState(false);

  // Review submission state
  const [reviewName, setReviewName] = useState("");
  const [reviewEmail, setReviewEmail] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [reviewStatus, setReviewStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [reviewFeedback, setReviewFeedback] = useState("");

  const activeMedia = mediaList[activeMediaIndex] ?? mediaList[0];
  const outOfStock =
    !selectedVariant ||
    (selectedVariant.track_inventory && selectedVariant.stock_quantity <= 0);
  const lowStock =
    selectedVariant &&
    selectedVariant.track_inventory &&
    selectedVariant.stock_quantity > 0 &&
    selectedVariant.stock_quantity <= selectedVariant.low_stock_threshold;

  const handleAddToCart = (goToCheckout = false) => {
    if (!selectedVariant || outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        variantId: selectedVariant.id,
        variantTitle: selectedVariant.title,
        sku: selectedVariant.sku,
        unitPrice: Number(selectedVariant.price),
        imageUrl:
          mediaList.find((m) => m.media_type === "image")?.url ??
          "/placeholders/pro-8-electrode-front.svg",
      },
      quantity
    );
    if (goToCheckout) {
      router.push("/checkout");
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewStatus("submitting");
    setReviewFeedback("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: reviewName,
          authorEmail: reviewEmail,
          rating: reviewRating,
          title: reviewTitle,
          body: reviewBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewStatus("error");
        setReviewFeedback(data.error || "Unable to submit review.");
        return;
      }
      setReviewStatus("success");
      setReviewFeedback(data.message || "Submitted for moderation.");
      setReviewName("");
      setReviewEmail("");
      setReviewTitle("");
      setReviewBody("");
    } catch {
      setReviewStatus("error");
      setReviewFeedback("Network error while submitting review.");
    }
  };

  return (
    <div className="pb-24 md:pb-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <li>
            <Link href="/" className="hover:text-[var(--color-brand)]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/shop" className="hover:text-[var(--color-brand)]">
              Shop
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-[var(--text-primary)]">{product.title}</li>
        </ol>
      </nav>

      {/* Hero Buy Box + Gallery */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Gallery */}
          <div className="min-w-0 lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              {activeMedia.is_placeholder && (
                <span className="absolute left-4 top-4 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                  Marked image placeholder
                </span>
              )}

              {activeMedia.media_type === "image" && (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute right-4 top-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:border-[var(--color-brand)] hover:text-[var(--text-primary)]"
                >
                  <Maximize2 className="h-4 w-4" strokeWidth={1.5} />
                </button>
              )}

              {activeMedia.media_type === "video" ? (
                <video
                  src={activeMedia.url}
                  controls
                  className="aspect-[4/3] w-full rounded-xl bg-[var(--color-brand-navy)] object-contain"
                />
              ) : (
                <img
                  src={activeMedia.url}
                  alt={activeMedia.alt_text || product.title}
                  className="aspect-square w-full cursor-zoom-in rounded-xl bg-[#FFFFFF] object-contain p-4"
                  onClick={() => setZoomOpen(true)}
                />
              )}
            </div>

            {mediaList.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {mediaList.map((media, idx) => (
                  <button
                    key={media.id}
                    type="button"
                    onClick={() => setActiveMediaIndex(idx)}
                    aria-label={`View media ${idx + 1}`}
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border bg-[var(--bg-surface)] p-1.5 ${
                      idx === activeMediaIndex
                        ? "border-[var(--color-brand)] ring-1 ring-[var(--color-brand)]"
                        : "border-[var(--border-subtle)]"
                    }`}
                  >
                    {media.media_type === "video" ? (
                      <div className="flex h-full items-center justify-center bg-[var(--bg-muted)] text-xs font-medium text-[var(--text-primary)]">
                        Video
                      </div>
                    ) : (
                      <img
                        src={media.url}
                        alt={media.alt_text || `${product.title} thumbnail ${idx + 1}`}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Buy Box */}
          <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[var(--color-brand)]">
                Works with the Unique Health app
              </span>
              <span
                className={`font-medium ${
                  outOfStock
                    ? "text-[#B91C1C]"
                    : lowStock
                      ? "text-[#B45309]"
                      : "text-[var(--text-muted)]"
                }`}
              >
                {outOfStock
                  ? "Out of stock"
                  : lowStock
                    ? `Low stock (${selectedVariant?.stock_quantity} left)`
                    : "In stock"}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)]">
              {product.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {product.subtitle}
            </p>

            {selectedVariant && (
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {formatPrice(selectedVariant.price, currency)}
                </span>
                {selectedVariant.compare_at_price &&
                  Number(selectedVariant.compare_at_price) > Number(selectedVariant.price) && (
                    <span className="text-base tabular-nums text-[var(--text-muted)] line-through">
                      {formatPrice(selectedVariant.compare_at_price, currency)}
                    </span>
                  )}
              </div>
            )}

            {/* Variants */}
            {variants.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-medium text-[var(--text-muted)]">Edition / Finish</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {variants.map((variant) => {
                    const active = variant.id === selectedVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "border-[var(--color-brand)] bg-[var(--color-brand-soft-bg)] text-[var(--text-primary)]"
                            : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--color-brand)]"
                        }`}
                      >
                        {variant.title}
                      </button>
                    );
                  })}
                </div>
                {selectedVariant && (
                  <p className="mt-1.5 text-xs tabular-nums text-[var(--text-muted)]">
                    SKU: {selectedVariant.sku}
                  </p>
                )}
              </div>
            )}

            {/* Quantity + Buy Buttons */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Minus className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="p-3 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => handleAddToCart(false)}
                  className="flex-1 rounded-lg bg-[var(--color-buy)] px-5 py-3 text-sm font-semibold text-[var(--color-buy-ink)] transition-colors hover:bg-[var(--color-buy-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)] disabled:cursor-not-allowed disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-muted)]"
                >
                  {outOfStock ? "Out of stock" : "Add to cart"}
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => handleAddToCart(true)}
                className="w-full rounded-lg border border-[#10231F] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy now
              </button>
            </div>

            {/* Trust & Returns Block */}
            <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-secondary)]">
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand)]" strokeWidth={1.5} />
                <span>Cash on Delivery and Bank Transfer across Pakistan.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand)]" strokeWidth={1.5} />
                <span>
                  Returns supported on unused items in original packaging.{" "}
                  <Link href="/returns" className="text-[var(--color-brand)] underline">
                    Read returns policy
                  </Link>
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand)]" strokeWidth={1.5} />
                <span>Not a medical device. Readings are estimates.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights (2x2 hairline layout without repetitive icon tiles) */}
      {product.highlights.length > 0 && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:grid-cols-2">
            {product.highlights.map((h, idx) => (
              <div
                key={h.title}
                className={`p-6 ${
                  idx % 2 === 1 ? "sm:border-l sm:border-[var(--border-subtle)]" : ""
                } ${idx >= 2 ? "border-t border-[var(--border-subtle)]" : idx === 1 ? "border-t border-[var(--border-subtle)] sm:border-t-0" : ""}`}
              >
                <h2 className="text-base font-medium text-[var(--text-primary)]">{h.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{h.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Distinct Product Story Block */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        {product.story_template === "pro_8_electrode" && (
          <div className="space-y-8">
            <div className="grid gap-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="min-w-0 lg:col-span-6">
                <p className="text-xs font-medium text-[var(--color-brand)]">Dual-frequency architecture</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                  Full-body 8-electrode sensing built for everyday households
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Four foot electrodes paired with four hand-grip electrodes analyze upper and
                  lower body segments across two frequencies, recognizing users automatically and
                  syncing 57 metrics to the Unique Health app over WiFi or Bluetooth.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                    <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">57</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">App composition metrics</p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                    <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">402 lb</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">About 182 kg max capacity</p>
                  </div>
                </div>
              </div>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:col-span-6">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                  <Wifi className="h-5 w-5 text-[var(--color-brand)]" strokeWidth={1.5} />
                  <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">WiFi + Bluetooth</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Syncs readings without holding your phone next to the scale.
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                  <Bluetooth className="h-5 w-5 text-[var(--color-brand)]" strokeWidth={1.5} />
                  <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                    Automatic recognition
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Assigns readings to the matching household profile automatically.
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 sm:col-span-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    USB-C rechargeable + resting heart rate
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Rechargeable via USB-C and captures resting heart rate during each weigh-in.
                  </p>
                </div>
              </div>
            </div>
            <BodySegmentExplorer />
          </div>
        )}

        {product.story_template === "handle_edition" && (
          <div className="space-y-8">
            <div className="grid gap-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="min-w-0 lg:col-span-6">
                <p className="text-xs font-medium text-[var(--color-brand)]">
                  On-screen display + hand grip
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                  Seven core metrics right at your feet
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Handle Edition puts weight, heart rate, BMI, body fat, muscle mass, body water,
                  and your 14-day weight trend directly on the scale screen—while syncing all 57
                  segmental metrics to the Unique Health app over WiFi + Bluetooth.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {ON_SCREEN_METRICS.map((item, idx) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setScreenMetricIdx(idx)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        idx === screenMetricIdx
                          ? "bg-[var(--color-brand)] text-[#FFFFFF]"
                          : "bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-w-0 lg:col-span-6">
                <div className="rounded-2xl bg-[var(--color-brand-navy)] p-6 text-[#FFFFFF]">
                  <div className="flex items-center justify-between text-xs text-[var(--color-brand-soft)]">
                    <span>On-scale readout preview</span>
                    <span>WiFi + Bluetooth</span>
                  </div>
                  <div className="mt-5">
                    <p className="text-xs text-[var(--color-brand-soft)]">
                      {ON_SCREEN_METRICS[screenMetricIdx].label}
                    </p>
                    <p className="mt-1 text-4xl font-semibold tabular-nums">
                      {ON_SCREEN_METRICS[screenMetricIdx].sample}
                    </p>
                    <p className="mt-2 text-xs text-[var(--color-brand-soft)]/80">
                      {ON_SCREEN_METRICS[screenMetricIdx].note} (sample preview; readings are estimates)
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <BodySegmentExplorer />
          </div>
        )}

        {product.story_template === "smart_food_scale" && (
          <div className="grid gap-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-6">
              <p className="text-xs font-medium text-[var(--color-brand)]">
                TFT display + Unique Health food log
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                10 common metrics on the counter, 28 nutrients in the app
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                Switch between standard Weighing mode and Food Library mode across 7 units with
                one-tap tare. Track calories, protein, carbs, fat, vitamins, minerals, and daily
                goals inside Unique Health.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFoodMode("library")}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
                    foodMode === "library"
                      ? "bg-[var(--color-brand)] text-[#FFFFFF]"
                      : "bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                  }`}
                >
                  Food library mode
                </button>
                <button
                  type="button"
                  onClick={() => setFoodMode("weighing")}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
                    foodMode === "weighing"
                      ? "bg-[var(--color-brand)] text-[#FFFFFF]"
                      : "bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                  }`}
                >
                  Weighing mode
                </button>
                <button
                  type="button"
                  onClick={() => setIsTared((t) => !t)}
                  className="rounded-lg border border-[var(--border-strong)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--color-brand)]"
                >
                  {isTared ? "Reset container" : "Simulate Tare"}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {FOOD_UNITS.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setFoodUnit(u)}
                    className={`rounded px-2.5 py-1 text-xs font-medium tabular-nums ${
                      foodUnit === u
                        ? "bg-[var(--color-brand-soft)] text-[var(--text-primary)]"
                        : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="rounded-2xl bg-[var(--color-brand-navy)] p-6 text-[#FFFFFF]">
                <div className="flex items-center justify-between text-xs text-[var(--color-brand-soft)]">
                  <span>
                    TFT Display · {foodMode === "library" ? "Food Library Mode" : "Weighing Mode"}
                  </span>
                  <span>Unit: {foodUnit}</span>
                </div>
                <p className="mt-4 text-4xl font-semibold tabular-nums">
                  {isTared ? `0 ${foodUnit}` : `150 ${foodUnit}`}
                </p>
                {foodMode === "library" ? (
                  <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                    <div className="rounded-lg bg-[var(--bg-surface)]/10 p-2.5">
                      <p className="text-[var(--color-brand-soft)]">Calories</p>
                      <p className="mt-0.5 font-semibold tabular-nums">
                        {isTared ? "0 kcal" : "248 kcal"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)]/10 p-2.5">
                      <p className="text-[var(--color-brand-soft)]">Protein</p>
                      <p className="mt-0.5 font-semibold tabular-nums">
                        {isTared ? "0 g" : "46.5 g"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)]/10 p-2.5">
                      <p className="text-[var(--color-brand-soft)]">Carbs</p>
                      <p className="mt-0.5 font-semibold tabular-nums">0 g</p>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)]/10 p-2.5">
                      <p className="text-[var(--color-brand-soft)]">Fat</p>
                      <p className="mt-0.5 font-semibold tabular-nums">
                        {isTared ? "0 g" : "5.4 g"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[var(--color-brand-soft)]/80">
                    Raw weight measurement across 7 units with bowl tare.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Clean Tabbed Description & Full-Width Specifications (RB Tech-inspired) */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
          {/* Pill-outlined tab bar */}
          <div
            role="tablist"
            aria-label="Product details"
            className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-5"
          >
            {(
              [
                { id: "description", label: "Description" },
                { id: "specifications", label: "Specifications" },
                { id: "metrics", label: "Tracked Metrics" },
                { id: "shipping", label: "Shipping, Box & FAQs" },
              ] as const
            ).map((tab) => {
              const active = activeDetailTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveDetailTab(tab.id)}
                  className={`rounded-full px-5 py-2.5 text-[13px] font-semibold transition-all ${
                    active
                      ? "bg-[var(--color-brand)] text-[#FFFFFF] shadow-[0_4px_14px_rgba(29,78,216,0.28)]"
                      : "border border-[var(--border-subtle)] bg-[#FFFFFF] text-[var(--text-primary)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeDetailTab === "description" && (
            <div className="mt-8 space-y-10">
              <div className="mx-auto max-w-3xl text-center">
                <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-[30px]">
                  {product.title}
                </h2>
                <div
                  className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15.5px]"
                  dangerouslySetInnerHTML={{ __html: product.description_html }}
                />
                <p className="mt-4 inline-block rounded-full bg-[var(--bg-subtle)] px-4 py-1.5 text-xs text-[var(--text-secondary)]">
                  Works with the Unique Health app (iOS and Android). Independent store — not affiliated with Unique Health.
                </p>
              </div>

              {/* Renpho-Inspired Visual Bento Feature Grid */}
              <div className="grid gap-5 lg:grid-cols-12">
                {/* Left Tall Feature Card with real hardware image */}
                <MotionCard className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-br from-[#0B162C] via-[#132347] to-[#1D4ED8] p-6 text-[#FFFFFF] lg:col-span-4">
                  <div>
                    <h3 className="text-xl font-medium leading-snug">
                      {product.category === "body"
                        ? "Segmental Fat & Muscle Mapping"
                        : "10 On-Scale Metrics, 28 in App"}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                      {product.category === "body"
                        ? "Measures upper, lower, and trunk segments across 57 metrics rather than estimating from feet alone."
                        : "Switch cleanly between Weighing mode and Food Library mode across 7 units with one-tap tare."}
                    </p>
                  </div>
                  <div className="mt-5 overflow-hidden rounded-xl bg-[#FFFFFF] p-2">
                    <img
                      src={mediaList[1]?.url || mediaList[0]?.url}
                      alt={product.title}
                      className="aspect-[16/10] w-full object-contain"
                    />
                  </div>
                </MotionCard>

                {/* Center App & Metrics Visual Card */}
                <MotionCard
                  delay={0.06}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-b from-[#F2F6FC] to-[#FFFFFF] p-6 lg:col-span-4"
                >
                  <div>
                    <h3 className="text-xl font-medium text-[var(--text-primary)]">
                      {product.category === "body" ? "57 In-App Body Metrics" : "28 Tracked Nutrients"}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {product.category === "body"
                        ? "Follow body fat, skeletal muscle, body water, bone mass, visceral fat, BMR, and metabolic age in one place."
                        : "Track calories, protein, carbs, fat, fiber, vitamins, and minerals against daily meal targets."}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[#FFFFFF] p-4 shadow-xs">
                    {(product.category === "body"
                      ? [
                          { k: "Body Fat", v: "18.4%", w: "w-[58%]" },
                          { k: "Skeletal Muscle", v: "44.2%", w: "w-[76%]" },
                          { k: "Body Water", v: "58.6%", w: "w-[72%]" },
                          { k: "Visceral Fat", v: "Level 6", w: "w-[42%]" },
                        ]
                      : [
                          { k: "Calories", v: "248 kcal", w: "w-[62%]" },
                          { k: "Protein", v: "34.2 g", w: "w-[80%]" },
                          { k: "Carbohydrates", v: "18.5 g", w: "w-[46%]" },
                          { k: "Healthy Fats", v: "6.4 g", w: "w-[35%]" },
                        ]
                    ).map((bar) => (
                      <div key={bar.k} className="text-xs">
                        <div className="flex justify-between font-medium text-[var(--text-primary)]">
                          <span>{bar.k}</span>
                          <span className="tabular-nums text-[var(--color-brand)]">{bar.v}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                          <div className={`h-full rounded-full bg-[var(--color-brand)] ${bar.w}`} />
                        </div>
                      </div>
                    ))}
                    <p className="pt-1 text-[11px] text-[var(--text-muted)]">
                      Sample readout · Readings are estimates.
                    </p>
                  </div>
                </MotionCard>

                {/* Right Stacked Hardware Cards */}
                <div className="flex flex-col gap-5 lg:col-span-4">
                  <MotionCard
                    delay={0.1}
                    className="flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[#F2F6FC] p-6"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-brand)]">
                      <Wifi className="h-4 w-4" />
                      <Bluetooth className="h-4 w-4" />
                      <span>Seamless Connectivity</span>
                    </div>
                    <h3 className="mt-3 text-lg font-medium text-[var(--text-primary)]">
                      {product.category === "body"
                        ? "WiFi + Bluetooth Auto-Sync"
                        : "Direct Unique Health Pairing"}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {product.category === "body"
                        ? "Automatic user recognition logs each family member’s weigh-in over WiFi even without opening your phone."
                        : "Sync kitchen portions directly into your Unique Health daily food log without manual entry."}
                    </p>
                  </MotionCard>

                  <MotionCard
                    delay={0.14}
                    className="flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[#0F1E38] p-6 text-[#FFFFFF]"
                  >
                    <span className="text-xs font-medium text-[#93C5FD]">
                      {product.slug === "pro-8-electrode"
                        ? "402 lb (~182 kg) · USB-C"
                        : product.slug === "handle-edition"
                          ? "7 On-Scale Metrics"
                          : "7 Units · Instant Tare"}
                    </span>
                    <h3 className="mt-2 text-lg font-medium">
                      {product.slug === "pro-8-electrode"
                        ? "8-Electrode Dual-Frequency Architecture"
                        : product.slug === "handle-edition"
                          ? "14-Day Trend Right on the Display"
                          : "Built for Fast Meal Prep"}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                      {product.slug === "pro-8-electrode"
                        ? "USB-C rechargeable power and high-capacity tempered glass built for everyday reliability."
                        : product.slug === "handle-edition"
                          ? "Check weight, heart rate, BMI, body fat, muscle, water, and 14-day progress before opening the app."
                          : "Zero out bowls instantly and switch between 7 precision weight units at the tap of a button."}
                    </p>
                  </MotionCard>
                </div>
              </div>

              {/* Renpho-Inspired 3-Column Dark Blue Metric Preview Cards */}
              <div className="grid gap-5 md:grid-cols-3">
                {(product.category === "body"
                  ? [
                      {
                        eyebrow: "Hydration Overview",
                        value: "58.6%",
                        title: "Track daily body water balance",
                        desc: "Follow hydration fluctuations across workouts, sleep, and recovery cycles.",
                        pct: "w-[74%]",
                      },
                      {
                        eyebrow: "Segmental Balance",
                        value: "5 Zones",
                        title: "Map muscle & fat by body region",
                        desc: "Inspect left/right arms, left/right legs, and trunk balance inside Unique Health.",
                        pct: "w-[82%]",
                      },
                      {
                        eyebrow: "Deep Composition",
                        value: "57 Metrics",
                        title: "Beyond subcutaneous readings",
                        desc: "Monitor visceral fat, bone mass, protein, BMR, and metabolic age together.",
                        pct: "w-[66%]",
                      },
                    ]
                  : [
                      {
                        eyebrow: "Daily Intake",
                        value: "28 Nutrients",
                        title: "Calories & macro clarity",
                        desc: "Log protein, carbs, fats, and micronutrients directly to your daily goals.",
                        pct: "w-[78%]",
                      },
                      {
                        eyebrow: "TFT Readout",
                        value: "10 Metrics",
                        title: "Instant counter visibility",
                        desc: "Read primary nutritional values directly on the bright built-in TFT display.",
                        pct: "w-[70%]",
                      },
                      {
                        eyebrow: "Kitchen Precision",
                        value: "7 Units",
                        title: "Weighing & food library modes",
                        desc: "Switch units or tare containers effortlessly while prepping ingredients.",
                        pct: "w-[86%]",
                      },
                    ]
                ).map((card, i) => (
                  <MotionCard
                    key={card.title}
                    delay={i * 0.06}
                    className="rounded-2xl bg-gradient-to-br from-[#091326] via-[#132347] to-[#1E3A8A] p-6 text-[#FFFFFF]"
                  >
                    <p className="text-xs font-medium text-[#93C5FD]">{card.eyebrow}</p>
                    <p className="mt-2 text-3xl font-semibold tabular-nums">{card.value}</p>
                    <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#FFFFFF]/15">
                      <div className={`h-full rounded-full bg-[#60A5FA] ${card.pct}`} />
                    </div>
                    <h4 className="mt-4 text-base font-medium">{card.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">{card.desc}</p>
                  </MotionCard>
                ))}
              </div>

              {/* Clean Full-Width Specifications Sheet */}
              <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#FFFFFF]">
                <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-3 text-[13px] font-semibold text-[var(--text-primary)]">
                  {product.title} Specifications
                </div>
                <dl className="divide-y divide-[var(--border-subtle)]">
                  {product.specifications.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-1 px-5 py-3.5 transition-colors hover:bg-[#F8FBFF] sm:grid-cols-12 sm:gap-6"
                    >
                      <dt className="text-sm font-medium text-[var(--text-secondary)] sm:col-span-4">
                        {row.label}
                      </dt>
                      <dd className="text-sm tabular-nums text-[var(--text-primary)] sm:col-span-8">
                        {formatSpecValue(row.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}

          {activeDetailTab === "specifications" && (
            <div className="mt-8 space-y-8">
              <h2 className="text-center text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-[28px]">
                {product.title} — Full Specifications
              </h2>
              <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#FFFFFF]">
                <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-3 text-[13px] font-semibold text-[var(--text-primary)]">
                  Technical Specifications
                </div>
                <dl className="divide-y divide-[var(--border-subtle)]">
                  {product.specifications.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-1 px-5 py-3.5 transition-colors hover:bg-[#F8FBFF] sm:grid-cols-12 sm:gap-6"
                    >
                      <dt className="text-sm font-medium text-[var(--text-secondary)] sm:col-span-4">
                        {row.label}
                      </dt>
                      <dd className="text-sm tabular-nums text-[var(--text-primary)] sm:col-span-8">
                        {formatSpecValue(row.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}

          {activeDetailTab === "metrics" && (
            <div className="mt-8">
              <h2 className="text-xl font-medium text-[var(--text-primary)]">
                Tracked metrics in hardware & Unique Health
              </h2>
              {product.metrics_tabs.length > 0 && (
                <div className="mt-4">
                  <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
                    {product.metrics_tabs.map((tab, idx) => (
                      <button
                        key={tab.tab}
                        type="button"
                        onClick={() => setActiveMetricsTab(idx)}
                        className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                          idx === activeMetricsTab
                            ? "bg-[var(--color-brand)] text-[#FFFFFF]"
                            : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {tab.tab}
                      </button>
                    ))}
                  </div>
                  <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {(product.metrics_tabs[activeMetricsTab]?.metrics ?? []).map((metric) => (
                      <li
                        key={metric}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                      >
                        {metric}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeDetailTab === "shipping" && (
            <div className="mt-8 grid gap-8 lg:grid-cols-12">
              <div className="min-w-0 space-y-6 lg:col-span-5">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-[var(--color-brand)]" strokeWidth={1.5} />
                    <h3 className="text-base font-medium text-[var(--text-primary)]">What’s in the box</h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                    {product.box_contents.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand)]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[#FFFFFF] p-5">
                  <h3 className="text-base font-medium text-[var(--text-primary)]">Setup guide</h3>
                  <ol className="mt-3 space-y-3">
                    {product.setup_guide.map((step) => (
                      <li key={step.step} className="flex gap-3 text-sm">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--bg-pill)] text-xs font-semibold tabular-nums text-[var(--color-brand)]">
                          {step.step}
                        </span>
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">{step.title}</p>
                          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{step.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[#FFFFFF] p-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  <h3 className="text-base font-medium text-[var(--text-primary)]">Warranty, shipping & returns</h3>
                  <p className="mt-2">
                    <strong className="text-[var(--text-primary)]">Shipping:</strong> Courier delivery across Pakistan with Cash on Delivery and Bank Transfer options.
                  </p>
                  <p className="mt-2">
                    <strong className="text-[var(--text-primary)]">Returns:</strong> See our{" "}
                    <Link href="/returns" className="text-[var(--color-brand)] underline">
                      Returns & Warranty page
                    </Link>{" "}
                    for eligibility and instructions.
                  </p>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <h3 className="mb-4 text-lg font-medium text-[var(--text-primary)]">
                  Product questions
                </h3>
                <FaqAccordion items={product.faqs} />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Related scales</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            {related.map((item) => {
              const v = item.product_variants[0];
              const img =
                item.product_media[0]?.url ?? "/placeholders/pro-8-electrode-front.svg";
              return (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="flex items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--color-brand)]"
                >
                  <img
                    src={img}
                    alt={item.product_media[0]?.alt_text || item.title}
                    className="h-24 w-28 shrink-0 rounded-xl bg-[var(--bg-subtle)] object-contain p-2"
                  />
                  <div>
                    <p className="text-xs font-medium text-[var(--color-brand)]">
                      {item.category === "body" ? "Body scale" : "Nutrition scale"}
                    </p>
                    <h3 className="mt-0.5 text-base font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    {v && (
                      <p className="mt-1 text-sm font-medium tabular-nums text-[var(--text-secondary)]">
                        {formatPrice(v.price, currency)}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Real Customer Reviews + Submission Form */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Customer reviews</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Only verified, moderated customer submissions appear here.
            </p>

            {reviews.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-6 text-sm text-[var(--text-muted)]">
                No published reviews yet for {product.title}. Be the first customer to share your
                experience after using it.
              </div>
            ) : (
              <ul className="mt-6 space-y-4">
                {reviews.map((rev) => (
                  <li
                    key={rev.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4"
                  >
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-primary)]">{rev.author_name}</span>
                      <span className="tabular-nums">{rev.rating} / 5</span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{rev.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{rev.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="min-w-0 lg:col-span-6">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">Write a review</h3>
            <form onSubmit={submitReview} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rev-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Your name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="rev-email" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Email (not published)
                  </label>
                  <input
                    id="rev-email"
                    type="email"
                    required
                    value={reviewEmail}
                    onChange={(e) => setReviewEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rev-rating" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Rating
                  </label>
                  <select
                    id="rev-rating"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rev-title" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Headline
                  </label>
                  <input
                    id="rev-title"
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rev-body" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Review
                </label>
                <textarea
                  id="rev-body"
                  rows={3}
                  required
                  minLength={10}
                  value={reviewBody}
                  onChange={(e) => setReviewBody(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={reviewStatus === "submitting"}
                className="rounded-lg bg-[var(--color-brand)] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[var(--color-brand-hover)] disabled:opacity-60"
              >
                {reviewStatus === "submitting" ? "Submitting..." : "Submit review"}
              </button>

              {reviewFeedback && (
                <p
                  role="status"
                  className={`text-xs ${
                    reviewStatus === "error" ? "text-[#B91C1C]" : "text-[var(--color-brand)]"
                  }`}
                >
                  {reviewFeedback}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Sticky Mobile Add-To-Cart Bar */}
      {selectedVariant && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-lg md:hidden">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[var(--text-muted)]">{product.title}</p>
            <p className="text-base font-semibold tabular-nums text-[var(--text-primary)]">
              {formatPrice(selectedVariant.price, currency)}
            </p>
          </div>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => handleAddToCart(false)}
            className="shrink-0 rounded-lg bg-[var(--color-buy)] px-5 py-2.5 text-sm font-semibold text-[var(--color-buy-ink)] disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-muted)]"
          >
            {outOfStock ? "Out of stock" : "Add to cart"}
          </button>
        </div>
      )}

      {/* Image Zoom Modal */}
      {zoomOpen && activeMedia.media_type === "image" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-brand-navy)]/70 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-[var(--bg-surface)] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute right-3 top-3 rounded-lg bg-[var(--bg-muted)] p-2 text-[var(--text-primary)]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <img
              src={activeMedia.url}
              alt={activeMedia.alt_text || product.title}
              className="max-h-[80vh] w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
