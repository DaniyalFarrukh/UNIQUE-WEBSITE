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

  const [screenMetricIdx, setScreenMetricIdx] = useState(0);
  const [foodMode, setFoodMode] = useState<"weighing" | "library">("library");
  const [foodUnit, setFoodUnit] = useState<(typeof FOOD_UNITS)[number]>("g");
  const [isTared, setIsTared] = useState(false);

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

  const inputCls =
    "mt-1 w-full rounded-[10px] border border-[#C9C9C9] bg-[#FFFFFF] px-3 py-2.5 text-base text-[#0F0F0F] focus:border-[#0F0F0F] focus:outline-none sm:py-2 sm:text-[14px]";

  return (
    <div className="bg-[#FFFFFF] pb-28 md:pb-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8">
        <ol className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#0F0F0F]/55">
          <li>
            <Link href="/" className="hover:text-[#0F0F0F]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link href="/shop" className="hover:text-[#0F0F0F]">
              Smart Scales
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li className="text-[#0F0F0F]">{product.title}</li>
        </ol>
      </nav>

      {/* Hero Buy Box + Gallery */}
      <section className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Gallery */}
          <div className="min-w-0 lg:col-span-7">
            <div className="relative overflow-hidden rounded-[8px] bg-[#F7F7F7] p-6 sm:p-10">
              {activeMedia.is_placeholder && (
                <span className="absolute left-4 top-4 rounded-[6px] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#0F0F0F]/70">
                  Marked image placeholder
                </span>
              )}

              {activeMedia.media_type === "image" && (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute right-4 top-4 rounded-[10px] border border-[#E5E5E5] bg-[#FFFFFF] p-2.5 text-[#0F0F0F]/75 transition-colors hover:border-[#0F0F0F] hover:text-[#0F0F0F]"
                >
                  <Maximize2 className="h-4 w-4" strokeWidth={1.5} />
                </button>
              )}

              {activeMedia.media_type === "video" ? (
                <video
                  src={activeMedia.url}
                  controls
                  className="aspect-[4/3] w-full rounded-[6px] bg-[#0F0F0F] object-contain"
                />
              ) : (
                <img
                  src={activeMedia.url}
                  alt={activeMedia.alt_text || product.title}
                  className="aspect-[4/3] w-full cursor-zoom-in rounded-[6px] object-contain p-2"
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
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-[6px] border bg-[#F7F7F7] p-1.5 ${
                      idx === activeMediaIndex
                        ? "border-[#0F0F0F] ring-1 ring-[#0F0F0F]"
                        : "border-[#E5E5E5]"
                    }`}
                  >
                    {media.media_type === "video" ? (
                      <div className="flex h-full items-center justify-center bg-[#EFEFEF] text-xs font-medium text-[#0F0F0F]">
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
          <div className="min-w-0 rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="rounded-[6px] bg-[#EEF1FF] px-2.5 py-1 font-medium text-[#6784FE]">
                Works with the Unique Health app
              </span>
              <span
                className={`font-medium ${
                  outOfStock
                    ? "text-[#D93421]"
                    : lowStock
                      ? "text-[#FDAC29]"
                      : "text-[#0F0F0F]/60"
                }`}
              >
                {outOfStock
                  ? "Out of stock"
                  : lowStock
                    ? `Low stock (${selectedVariant?.stock_quantity} left)`
                    : "In stock"}
              </span>
            </div>

            <h1 className="mt-4 text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-[#0F0F0F] sm:text-[36px]">
              {product.title}
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#0F0F0F]/70">
              {product.subtitle}
            </p>

            {selectedVariant && (
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-[26px] font-medium tabular-nums text-[#0F0F0F]">
                  {formatPrice(selectedVariant.price, currency)}
                </span>
                {selectedVariant.compare_at_price &&
                  Number(selectedVariant.compare_at_price) > Number(selectedVariant.price) && (
                    <span className="text-[16px] tabular-nums text-[#0F0F0F]/45 line-through">
                      {formatPrice(selectedVariant.compare_at_price, currency)}
                    </span>
                  )}
              </div>
            )}

            {/* Variants */}
            {variants.length > 0 && (
              <div className="mt-6">
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#0F0F0F]/55">
                  Edition / Finish
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {variants.map((variant) => {
                    const active = variant.id === selectedVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`rounded-[12px] border px-4 py-2 text-[13.5px] font-medium transition-colors ${
                          active
                            ? "border-[#0F0F0F] bg-[#0F0F0F] text-[#FFFFFF]"
                            : "border-[#C9C9C9] bg-[#FFFFFF] text-[#0F0F0F]/80 hover:border-[#0F0F0F]"
                        }`}
                      >
                        {variant.title}
                      </button>
                    );
                  })}
                </div>
                {selectedVariant && (
                  <p className="mt-2 text-xs tabular-nums text-[#0F0F0F]/50">
                    SKU: {selectedVariant.sku}
                  </p>
                )}
              </div>
            )}

            {/* Quantity + Buy Buttons */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-[16px] border border-[#C9C9C9] bg-[#FFFFFF]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3.5 text-[#0F0F0F]/70 hover:text-[#0F0F0F]"
                  >
                    <Minus className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <span className="min-w-8 text-center text-[14px] font-medium tabular-nums text-[#0F0F0F]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="p-3.5 text-[#0F0F0F]/70 hover:text-[#0F0F0F]"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => handleAddToCart(false)}
                  className="flex-1 rounded-[16px] bg-[#6784FE] px-5 py-3.5 text-[15px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#5570E0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6784FE] disabled:cursor-not-allowed disabled:bg-[#EFEFEF] disabled:text-[#0F0F0F]/45"
                >
                  {outOfStock ? "Out of stock" : "Add to cart"}
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => handleAddToCart(true)}
                className="w-full rounded-[16px] border border-[#0F0F0F] bg-[#FFFFFF] px-5 py-3.5 text-[15px] font-medium text-[#0F0F0F] transition-colors hover:bg-[#0F0F0F] hover:text-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy now
              </button>
            </div>

            {/* Trust & Returns Block */}
            <div className="mt-6 space-y-3 border-t border-[#E5E5E5] pt-5 text-[12.5px] text-[#0F0F0F]/70">
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F0F0F]" strokeWidth={1.5} />
                <span>Cash on Delivery and Bank Transfer across Pakistan.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[#0F0F0F]" strokeWidth={1.5} />
                <span>
                  Returns supported on unused items in original packaging.{" "}
                  <Link href="/returns" className="text-[#6784FE] underline">
                    Read returns policy
                  </Link>
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F0F0F]" strokeWidth={1.5} />
                <span>Not a medical device. Readings are estimates.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights (2x2 clean editorial grid) */}
      {product.highlights.length > 0 && (
        <section className="mx-auto mt-14 max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-[#F2EEEA] sm:grid-cols-2">
            {product.highlights.map((h, idx) => (
              <div
                key={h.title}
                className={`p-6 sm:p-8 ${
                  idx % 2 === 1 ? "sm:border-l sm:border-[#C9C9C9]/70" : ""
                } ${
                  idx >= 2
                    ? "border-t border-[#C9C9C9]/70"
                    : idx === 1
                      ? "border-t border-[#C9C9C9]/70 sm:border-t-0"
                      : ""
                }`}
              >
                <h2 className="text-[17px] font-medium text-[#0F0F0F]">{h.title}</h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#0F0F0F]/70">{h.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Distinct Product Story Block */}
      <section className="mx-auto mt-14 max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {product.story_template === "pro_8_electrode" && (
          <div className="space-y-8">
            <div className="grid gap-6 rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="min-w-0 lg:col-span-6">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#6784FE]">
                  Dual-frequency architecture
                </p>
                <h2 className="mt-2 text-[28px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
                  Full-body 8-electrode sensing built for everyday households
                </h2>
                <p className="mt-3 text-[14.5px] leading-relaxed text-[#0F0F0F]/70">
                  Four foot electrodes paired with four hand-grip electrodes analyze upper and
                  lower body segments across two frequencies, recognizing users automatically and
                  syncing 57 metrics to the Unique Health app over WiFi or Bluetooth.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-[8px] bg-[#F7F7F7] p-4">
                    <p className="text-[28px] font-normal tabular-nums text-[#0F0F0F]">57</p>
                    <p className="mt-1 text-xs text-[#0F0F0F]/60">App composition metrics</p>
                  </div>
                  <div className="rounded-[8px] bg-[#F7F7F7] p-4">
                    <p className="text-[28px] font-normal tabular-nums text-[#0F0F0F]">402 lb</p>
                    <p className="mt-1 text-xs text-[#0F0F0F]/60">About 182 kg max capacity</p>
                  </div>
                </div>
              </div>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:col-span-6">
                <div className="rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] p-4">
                  <Wifi className="h-5 w-5 text-[#6784FE]" strokeWidth={1.5} />
                  <h3 className="mt-3 text-[14.5px] font-medium text-[#0F0F0F]">WiFi + Bluetooth</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#0F0F0F]/65">
                    Syncs readings without holding your phone next to the scale.
                  </p>
                </div>
                <div className="rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] p-4">
                  <Bluetooth className="h-5 w-5 text-[#6784FE]" strokeWidth={1.5} />
                  <h3 className="mt-3 text-[14.5px] font-medium text-[#0F0F0F]">
                    Automatic recognition
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#0F0F0F]/65">
                    Assigns readings to the matching household profile automatically.
                  </p>
                </div>
                <div className="rounded-[8px] border border-[#E5E5E5] bg-[#F2EEEA] p-4 sm:col-span-2">
                  <h3 className="text-[14.5px] font-medium text-[#0F0F0F]">
                    USB-C rechargeable + resting heart rate
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#0F0F0F]/70">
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
            <div className="grid gap-8 rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="min-w-0 lg:col-span-6">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#6784FE]">
                  On-screen display + hand grip
                </p>
                <h2 className="mt-2 text-[28px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
                  Seven core metrics right at your feet
                </h2>
                <p className="mt-3 text-[14.5px] leading-relaxed text-[#0F0F0F]/70">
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
                      className={`rounded-[12px] px-3 py-1.5 text-xs font-medium transition-colors ${
                        idx === screenMetricIdx
                          ? "bg-[#0F0F0F] text-[#FFFFFF]"
                          : "bg-[#F7F7F7] text-[#0F0F0F]/70 hover:text-[#0F0F0F]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-w-0 lg:col-span-6">
                <div className="rounded-[12px] bg-[#0F0F0F] p-6 text-[#FFFFFF]">
                  <div className="flex items-center justify-between text-xs text-[#9FB3DF]">
                    <span>On-scale readout preview</span>
                    <span>WiFi + Bluetooth</span>
                  </div>
                  <div className="mt-5">
                    <p className="text-xs text-[#FFFFFF]/65">
                      {ON_SCREEN_METRICS[screenMetricIdx].label}
                    </p>
                    <p className="mt-1 text-4xl font-normal tabular-nums">
                      {ON_SCREEN_METRICS[screenMetricIdx].sample}
                    </p>
                    <p className="mt-2 text-xs text-[#FFFFFF]/60">
                      {ON_SCREEN_METRICS[screenMetricIdx].note} (sample preview; readings are
                      estimates)
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <BodySegmentExplorer />
          </div>
        )}

        {product.story_template === "smart_food_scale" && (
          <div className="grid gap-8 rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-6">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#6784FE]">
                TFT display + Unique Health food log
              </p>
              <h2 className="mt-2 text-[28px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
                10 common metrics on the counter, 28 nutrients in the app
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#0F0F0F]/70">
                Switch between standard Weighing mode and Food Library mode across 7 units with
                one-tap tare. Track calories, protein, carbs, fat, vitamins, minerals, and daily
                goals inside Unique Health.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFoodMode("library")}
                  className={`rounded-[12px] px-3.5 py-2 text-xs font-medium ${
                    foodMode === "library"
                      ? "bg-[#0F0F0F] text-[#FFFFFF]"
                      : "bg-[#F7F7F7] text-[#0F0F0F]/70"
                  }`}
                >
                  Food library mode
                </button>
                <button
                  type="button"
                  onClick={() => setFoodMode("weighing")}
                  className={`rounded-[12px] px-3.5 py-2 text-xs font-medium ${
                    foodMode === "weighing"
                      ? "bg-[#0F0F0F] text-[#FFFFFF]"
                      : "bg-[#F7F7F7] text-[#0F0F0F]/70"
                  }`}
                >
                  Weighing mode
                </button>
                <button
                  type="button"
                  onClick={() => setIsTared((t) => !t)}
                  className="rounded-[12px] border border-[#C9C9C9] px-3.5 py-2 text-xs font-medium text-[#0F0F0F] hover:border-[#0F0F0F]"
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
                    className={`rounded-[6px] px-2.5 py-1 text-xs font-medium tabular-nums ${
                      foodUnit === u
                        ? "bg-[#EEF1FF] text-[#6784FE]"
                        : "bg-[#F7F7F7] text-[#0F0F0F]/60"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="rounded-[12px] bg-[#0F0F0F] p-6 text-[#FFFFFF]">
                <div className="flex items-center justify-between text-xs text-[#9FB3DF]">
                  <span>
                    TFT Display ·{" "}
                    {foodMode === "library" ? "Food Library Mode" : "Weighing Mode"}
                  </span>
                  <span>Unit: {foodUnit}</span>
                </div>
                <p className="mt-4 text-4xl font-normal tabular-nums">
                  {isTared ? `0 ${foodUnit}` : `150 ${foodUnit}`}
                </p>
                {foodMode === "library" ? (
                  <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                    <div className="rounded-[8px] bg-[#1A1A1A] p-2.5">
                      <p className="text-[#FFFFFF]/60">Calories</p>
                      <p className="mt-0.5 font-medium tabular-nums">
                        {isTared ? "0 kcal" : "248 kcal"}
                      </p>
                    </div>
                    <div className="rounded-[8px] bg-[#1A1A1A] p-2.5">
                      <p className="text-[#FFFFFF]/60">Protein</p>
                      <p className="mt-0.5 font-medium tabular-nums">
                        {isTared ? "0 g" : "46.5 g"}
                      </p>
                    </div>
                    <div className="rounded-[8px] bg-[#1A1A1A] p-2.5">
                      <p className="text-[#FFFFFF]/60">Carbs</p>
                      <p className="mt-0.5 font-medium tabular-nums">0 g</p>
                    </div>
                    <div className="rounded-[8px] bg-[#1A1A1A] p-2.5">
                      <p className="text-[#FFFFFF]/60">Fat</p>
                      <p className="mt-0.5 font-medium tabular-nums">
                        {isTared ? "0 g" : "5.4 g"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[#FFFFFF]/65">
                    Raw weight measurement across 7 units with bowl tare.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Tabbed Description & Specifications */}
      <section className="mx-auto mt-14 max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-10">
          <div
            role="tablist"
            aria-label="Product details"
            className="flex flex-wrap items-center gap-6 border-b border-[#E5E5E5]"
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
                  className={`border-b-2 pb-3.5 text-[14.5px] transition-colors ${
                    active
                      ? "border-[#0F0F0F] font-medium text-[#0F0F0F]"
                      : "border-transparent font-normal text-[#0F0F0F]/60 hover:text-[#0F0F0F]"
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
                <h2 className="text-[28px] font-normal tracking-[-0.02em] text-[#0F0F0F] sm:text-[34px]">
                  {product.title}
                </h2>
                <div
                  className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#0F0F0F]/75"
                  dangerouslySetInnerHTML={{ __html: product.description_html }}
                />
                <p className="mt-4 inline-block rounded-[6px] bg-[#F7F7F7] px-4 py-1.5 text-xs text-[#0F0F0F]/65">
                  Works with the Unique Health app (iOS and Android). Independent store — not
                  affiliated with Unique Health.
                </p>
              </div>

              {/* Bento Feature Grid */}
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="flex min-h-[320px] flex-col justify-between rounded-[12px] bg-[#0F0F0F] p-6 text-[#FFFFFF] lg:col-span-4">
                  <div>
                    <h3 className="text-[20px] font-normal leading-snug">
                      {product.category === "body"
                        ? "Segmental Fat & Muscle Mapping"
                        : "10 On-Scale Metrics, 28 in App"}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#FFFFFF]/70">
                      {product.category === "body"
                        ? "Measures upper, lower, and trunk segments across 57 metrics rather than estimating from feet alone."
                        : "Switch cleanly between Weighing mode and Food Library mode across 7 units with one-tap tare."}
                    </p>
                  </div>
                  <div className="mt-5 overflow-hidden rounded-[8px] bg-[#FFFFFF] p-2">
                    <img
                      src={mediaList[1]?.url || mediaList[0]?.url}
                      alt={product.title}
                      className="aspect-[16/10] w-full object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-[12px] bg-[#F2EEEA] p-6 lg:col-span-4">
                  <div>
                    <h3 className="text-[20px] font-normal text-[#0F0F0F]">
                      {product.category === "body"
                        ? "57 In-App Body Metrics"
                        : "28 Tracked Nutrients"}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#0F0F0F]/70">
                      {product.category === "body"
                        ? "Follow body fat, skeletal muscle, body water, bone mass, visceral fat, BMR, and metabolic age in one place."
                        : "Track calories, protein, carbs, fat, fiber, vitamins, and minerals against daily meal targets."}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2.5 rounded-[8px] border border-[#E5E5E5] bg-[#FFFFFF] p-4">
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
                        <div className="flex justify-between font-medium text-[#0F0F0F]">
                          <span>{bar.k}</span>
                          <span className="tabular-nums text-[#6784FE]">{bar.v}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F7F7F7]">
                          <div className={`h-full rounded-full bg-[#6784FE] ${bar.w}`} />
                        </div>
                      </div>
                    ))}
                    <p className="pt-1 text-[11px] text-[#0F0F0F]/50">
                      Sample readout · Readings are estimates.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-5 lg:col-span-4">
                  <div className="flex-1 rounded-[12px] bg-[#E1EDF5] p-6">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#0F0F0F]">
                      <Wifi className="h-4 w-4" />
                      <Bluetooth className="h-4 w-4" />
                      <span>Seamless Connectivity</span>
                    </div>
                    <h3 className="mt-3 text-[18px] font-medium text-[#0F0F0F]">
                      {product.category === "body"
                        ? "WiFi + Bluetooth Auto-Sync"
                        : "Direct Unique Health Pairing"}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#0F0F0F]/75">
                      {product.category === "body"
                        ? "Automatic user recognition logs each family member’s weigh-in over WiFi even without opening your phone."
                        : "Sync kitchen portions directly into your Unique Health daily food log without manual entry."}
                    </p>
                  </div>

                  <div className="flex-1 rounded-[12px] bg-[#0F0F0F] p-6 text-[#FFFFFF]">
                    <span className="text-xs font-medium text-[#9FB3DF]">
                      {product.slug === "pro-8-electrode"
                        ? "402 lb (~182 kg) · USB-C"
                        : product.slug === "handle-edition"
                          ? "7 On-Scale Metrics"
                          : "7 Units · Instant Tare"}
                    </span>
                    <h3 className="mt-2 text-[18px] font-medium">
                      {product.slug === "pro-8-electrode"
                        ? "8-Electrode Dual-Frequency Architecture"
                        : product.slug === "handle-edition"
                          ? "14-Day Trend Right on the Display"
                          : "Built for Fast Meal Prep"}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#FFFFFF]/70">
                      {product.slug === "pro-8-electrode"
                        ? "USB-C rechargeable power and high-capacity tempered glass built for everyday reliability."
                        : product.slug === "handle-edition"
                          ? "Check weight, heart rate, BMI, body fat, muscle, water, and 14-day progress before opening the app."
                          : "Zero out bowls instantly and switch between 7 precision weight units at the tap of a button."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Specifications Sheet */}
              <div className="overflow-hidden rounded-[8px] border border-[#E5E5E5] bg-[#FFFFFF]">
                <div className="border-b border-[#E5E5E5] bg-[#F7F7F7] px-5 py-3 text-[13px] font-medium text-[#0F0F0F]">
                  {product.title} Specifications
                </div>
                <dl className="divide-y divide-[#E5E5E5]">
                  {product.specifications.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-1 px-5 py-3.5 transition-colors hover:bg-[#FAFAFA] sm:grid-cols-12 sm:gap-6"
                    >
                      <dt className="text-sm font-medium text-[#0F0F0F]/70 sm:col-span-4">
                        {row.label}
                      </dt>
                      <dd className="text-sm tabular-nums text-[#0F0F0F] sm:col-span-8">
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
              <h2 className="text-center text-[28px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
                {product.title} — Full Specifications
              </h2>
              <div className="overflow-hidden rounded-[8px] border border-[#E5E5E5] bg-[#FFFFFF]">
                <div className="border-b border-[#E5E5E5] bg-[#F7F7F7] px-5 py-3 text-[13px] font-medium text-[#0F0F0F]">
                  Technical Specifications
                </div>
                <dl className="divide-y divide-[#E5E5E5]">
                  {product.specifications.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-1 px-5 py-3.5 transition-colors hover:bg-[#FAFAFA] sm:grid-cols-12 sm:gap-6"
                    >
                      <dt className="text-sm font-medium text-[#0F0F0F]/70 sm:col-span-4">
                        {row.label}
                      </dt>
                      <dd className="text-sm tabular-nums text-[#0F0F0F] sm:col-span-8">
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
              <h2 className="text-[22px] font-normal text-[#0F0F0F]">
                Tracked metrics in hardware &amp; Unique Health
              </h2>
              {product.metrics_tabs.length > 0 && (
                <div className="mt-4">
                  <div className="flex flex-wrap gap-2 border-b border-[#E5E5E5] pb-3">
                    {product.metrics_tabs.map((tab, idx) => (
                      <button
                        key={tab.tab}
                        type="button"
                        onClick={() => setActiveMetricsTab(idx)}
                        className={`rounded-[12px] px-4 py-1.5 text-xs font-medium transition-colors ${
                          idx === activeMetricsTab
                            ? "bg-[#0F0F0F] text-[#FFFFFF]"
                            : "bg-[#F7F7F7] text-[#0F0F0F]/70 hover:text-[#0F0F0F]"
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
                        className="rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] px-4 py-2.5 text-sm text-[#0F0F0F]"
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
                <div className="rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] p-5">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-[#6784FE]" strokeWidth={1.5} />
                    <h3 className="text-base font-medium text-[#0F0F0F]">What’s in the box</h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-[#0F0F0F]/75">
                    {product.box_contents.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[#6784FE]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[8px] border border-[#E5E5E5] bg-[#FFFFFF] p-5">
                  <h3 className="text-base font-medium text-[#0F0F0F]">Setup guide</h3>
                  <ol className="mt-3 space-y-3">
                    {product.setup_guide.map((step) => (
                      <li key={step.step} className="flex gap-3 text-sm">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF1FF] text-xs font-medium tabular-nums text-[#6784FE]">
                          {step.step}
                        </span>
                        <div>
                          <p className="font-medium text-[#0F0F0F]">{step.title}</p>
                          <p className="text-xs leading-relaxed text-[#0F0F0F]/70">
                            {step.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-[8px] border border-[#E5E5E5] bg-[#FFFFFF] p-5 text-sm leading-relaxed text-[#0F0F0F]/75">
                  <h3 className="text-base font-medium text-[#0F0F0F]">
                    Warranty, shipping &amp; returns
                  </h3>
                  <p className="mt-2">
                    <strong className="font-medium text-[#0F0F0F]">Shipping:</strong> Courier
                    delivery across Pakistan with Cash on Delivery and Bank Transfer options.
                  </p>
                  <p className="mt-2">
                    <strong className="font-medium text-[#0F0F0F]">Returns:</strong> See our{" "}
                    <Link href="/returns" className="text-[#6784FE] underline">
                      Returns &amp; Warranty page
                    </Link>{" "}
                    for eligibility and instructions.
                  </p>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <h3 className="mb-4 text-lg font-medium text-[#0F0F0F]">Product questions</h3>
                <FaqAccordion items={product.faqs} theme="light" />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mx-auto mt-14 max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <h2 className="text-[24px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
            Related scales
          </h2>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {related.map((item) => {
              const v = item.product_variants[0];
              const img =
                item.product_media[0]?.url ?? "/placeholders/pro-8-electrode-front.svg";
              return (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="flex items-center gap-5 rounded-[8px] border border-[#E5E5E5] bg-[#FFFFFF] p-4 transition-colors hover:border-[#0F0F0F]"
                >
                  <img
                    src={img}
                    alt={item.product_media[0]?.alt_text || item.title}
                    className="h-24 w-28 shrink-0 rounded-[6px] bg-[#F7F7F7] object-contain p-2"
                  />
                  <div>
                    <p className="text-xs font-medium text-[#6784FE]">
                      {item.category === "body" ? "Body scale" : "Nutrition scale"}
                    </p>
                    <h3 className="mt-0.5 text-[16px] font-medium text-[#0F0F0F]">
                      {item.title}
                    </h3>
                    {v && (
                      <p className="mt-1 text-sm font-medium tabular-nums text-[#0F0F0F]/70">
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
      <section className="mx-auto mt-14 max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-[12px] border border-[#E5E5E5] bg-[#F2EEEA] p-6 sm:p-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <h2 className="text-[24px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
              Customer reviews
            </h2>
            <p className="mt-1 text-sm text-[#0F0F0F]/65">
              Only verified, moderated customer submissions appear here.
            </p>

            {reviews.length === 0 ? (
              <div className="mt-6 rounded-[8px] border border-dashed border-[#C9C9C9] bg-[#FFFFFF] p-6 text-sm text-[#0F0F0F]/60">
                No published reviews yet for {product.title}. Be the first customer to share your
                experience after using it.
              </div>
            ) : (
              <ul className="mt-6 space-y-4">
                {reviews.map((rev) => (
                  <li
                    key={rev.id}
                    className="rounded-[8px] border border-[#E5E5E5] bg-[#FFFFFF] p-4"
                  >
                    <div className="flex items-center justify-between text-xs text-[#0F0F0F]/55">
                      <span className="font-medium text-[#0F0F0F]">{rev.author_name}</span>
                      <span className="tabular-nums">{rev.rating} / 5</span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-[#0F0F0F]">{rev.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-[#0F0F0F]/75">{rev.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="min-w-0 lg:col-span-6">
            <h3 className="text-[20px] font-normal text-[#0F0F0F]">Write a review</h3>
            <form onSubmit={submitReview} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rev-name" className="block text-xs font-medium text-[#0F0F0F]/70">
                    Your name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="rev-email" className="block text-xs font-medium text-[#0F0F0F]/70">
                    Email (not published)
                  </label>
                  <input
                    id="rev-email"
                    type="email"
                    required
                    value={reviewEmail}
                    onChange={(e) => setReviewEmail(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rev-rating"
                    className="block text-xs font-medium text-[#0F0F0F]/70"
                  >
                    Rating
                  </label>
                  <select
                    id="rev-rating"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className={inputCls}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rev-title" className="block text-xs font-medium text-[#0F0F0F]/70">
                    Headline
                  </label>
                  <input
                    id="rev-title"
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rev-body" className="block text-xs font-medium text-[#0F0F0F]/70">
                  Review
                </label>
                <textarea
                  id="rev-body"
                  rows={3}
                  required
                  minLength={10}
                  value={reviewBody}
                  onChange={(e) => setReviewBody(e.target.value)}
                  className={inputCls}
                />
              </div>

              <button
                type="submit"
                disabled={reviewStatus === "submitting"}
                className="rounded-[16px] bg-[#6784FE] px-6 py-2.5 text-[14px] font-medium text-[#FFFFFF] hover:bg-[#5570E0] disabled:opacity-60"
              >
                {reviewStatus === "submitting" ? "Submitting..." : "Submit review"}
              </button>

              {reviewFeedback && (
                <p
                  role="status"
                  className={`text-xs ${
                    reviewStatus === "error" ? "text-[#D93421]" : "text-[#6784FE]"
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
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[#E5E5E5] bg-[#FFFFFF]/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-lg backdrop-blur-md md:hidden">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#0F0F0F]/60">{product.title}</p>
            <p className="text-base font-medium tabular-nums text-[#0F0F0F]">
              {formatPrice(selectedVariant.price, currency)}
            </p>
          </div>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => handleAddToCart(false)}
            className="shrink-0 rounded-[16px] bg-[#6784FE] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] disabled:bg-[#EFEFEF] disabled:text-[#0F0F0F]/45"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F0F]/75 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-[12px] bg-[#FFFFFF] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute right-3 top-3 rounded-full bg-[#F7F7F7] p-2 text-[#0F0F0F]"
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
