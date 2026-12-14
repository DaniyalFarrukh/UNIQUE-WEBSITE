"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useInView } from "motion/react";
import { formatPrice } from "@/lib/format";
import type { StorefrontProduct } from "@/lib/storefront/queries";
import { TextRotate, type TextRotateRef } from "@/components/ui/text-rotate";
import { QuickAddButton } from "./QuickAddButton";

function ScrollScaleItem({
  index,
  product,
  containerRef,
  onInView,
}: {
  index: number;
  product: StorefrontProduct;
  containerRef: React.RefObject<HTMLDivElement | null>;
  onInView: (index: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, {
    root: containerRef,
    amount: 0.6,
  });

  useEffect(() => {
    if (isInView) {
      onInView(index);
    }
  }, [isInView, index, onInView]);

  const img =
    product.product_media.find((m) => m.media_type === "image")?.url ??
    "/placeholders/pro-8-electrode-front.svg";
  const alt = product.product_media[0]?.alt_text || product.title;

  return (
    <section
      ref={ref}
      id={`scroll-scale-${index}`}
      className="flex h-full w-full shrink-0 snap-center items-start justify-center pt-5 md:w-1/2 md:items-center md:pt-0"
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative z-20 flex h-44 w-44 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[#FFFFFF] p-3 shadow-xs transition-transform hover:scale-[1.02] sm:h-64 sm:w-64 md:h-80 md:w-80 md:p-5"
      >
        <img src={img} alt={alt} className="h-full w-full object-contain" />
      </Link>
    </section>
  );
}

export function ProductScrollShowcase({
  products,
  currency,
}: {
  products: StorefrontProduct[];
  currency: string;
}) {
  const textRotateRef = useRef<TextRotateRef>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(products.length - 1, nextIdx));
    setActiveIndex((prev) => {
      if (prev !== clamped) {
        textRotateRef.current?.jumpTo(clamped);
      }
      return clamped;
    });
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || el.clientHeight <= 0) return;
    syncIndex(Math.round(el.scrollTop / el.clientHeight));
  };

  const jumpToProduct = (idx: number) => {
    syncIndex(idx);
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ top: idx * el.clientHeight, behavior: "smooth" });
    }
  };

  if (products.length === 0) return null;
  const activeProduct = products[activeIndex] ?? products[0];
  const activeVariant =
    activeProduct.product_variants.find((v) => v.is_default) ??
    activeProduct.product_variants[0];

  return (
    <div className="mb-12">
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="text-[13px] font-medium text-[var(--color-brand)]">
          Interactive showcase · Scroll inside to explore each scale
        </p>
        <div className="flex items-center gap-1.5">
          {products.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => jumpToProduct(idx)}
              aria-label={`Show ${p.title}`}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex
                  ? "w-6 bg-[var(--color-brand)]"
                  : "w-2 bg-[var(--border-strong)] hover:bg-[var(--color-brand)]/50"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="relative h-[470px] w-full overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-gradient-to-br from-[#F2F6FC] via-[#FFFFFF] to-[#EAF1FB] shadow-[0_6px_28px_rgba(15,30,56,0.05)] sm:h-[520px] md:h-[460px]">
        {/* Snapped scroll track (photos on left / top) */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          aria-label="Scroll through smart scale photos"
          className="absolute inset-0 z-10 snap-y snap-mandatory overflow-y-auto"
        >
          {products.map((product, index) => (
            <ScrollScaleItem
              key={product.id}
              index={index}
              product={product}
              containerRef={scrollRef}
              onInView={syncIndex}
            />
          ))}
        </div>

        {/* Sticky animated TextRotate panel (right on desktop, bottom bar on mobile) */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end p-4 md:flex-row md:items-center md:justify-end md:p-10">
          <div className="pointer-events-auto w-full rounded-2xl border border-[var(--border-subtle)] bg-[#FFFFFF]/95 p-4 shadow-sm backdrop-blur-md md:w-1/2 md:border-0 md:bg-transparent md:p-0 md:pl-8 md:shadow-none md:backdrop-blur-none">
            <span className="text-xs font-medium text-[var(--color-brand)]">
              {activeProduct.category === "body" ? "Body composition" : "Nutrition scale"} · 0
              {activeIndex + 1} / 0{products.length}
            </span>

            <TextRotate
              ref={textRotateRef}
              texts={products.map((p) => p.title)}
              mainClassName="mt-1 flex w-full text-2xl font-medium tracking-[-0.03em] text-[var(--text-primary)] sm:text-3xl md:text-4xl"
              splitLevelClassName="overflow-hidden pb-1"
              staggerFrom="first"
              animatePresenceMode="wait"
              loop={false}
              auto={false}
              staggerDuration={0.005}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ type: "spring", duration: 0.6, bounce: 0 }}
            />

            <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-secondary)]">
              {activeProduct.subtitle}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
              {activeVariant && (
                <span className="rounded-full bg-[var(--bg-pill)] px-4 py-1.5 text-sm font-medium tabular-nums text-[var(--text-primary)]">
                  {formatPrice(activeVariant.price, currency)}
                </span>
              )}
              <QuickAddButton product={activeProduct} label="Quick add" />
              <Link
                href={`/products/${activeProduct.slug}`}
                className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--color-brand)]"
              >
                View details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
