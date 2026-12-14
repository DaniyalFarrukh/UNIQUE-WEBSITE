"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { StorefrontProduct } from "@/lib/storefront/queries";
import { QuickAddButton } from "./QuickAddButton";

const GOALS = [
  {
    id: "full-body",
    label: "57 body metrics, USB-C charging & automatic user recognition",
    slug: "pro-8-electrode",
    reason:
      "8-electrode dual-frequency body analysis up to 402 lb (about 182 kg) with WiFi + Bluetooth and USB-C rechargeable power.",
  },
  {
    id: "on-screen",
    label: "7 key metrics & 14-day weight trend right on the scale screen",
    slug: "handle-edition",
    reason:
      "8-electrode hand-grip scale displaying weight, heart rate, BMI, body fat, muscle mass, body water, and 14-day weight trend on screen.",
  },
  {
    id: "nutrition",
    label: "Weigh meals on a TFT screen and log 28 food nutrients",
    slug: "smart-food-scale",
    reason:
      "TFT nutrition scale with 10 on-scale metrics, 28 nutrients in the Unique Health app food log, 7 units, and tare.",
  },
];

export function ScaleSelectorHelper({
  products,
  currency,
}: {
  products: StorefrontProduct[];
  currency: string;
}) {
  const [selectedGoal, setSelectedGoal] = useState(GOALS[0].id);
  const currentGoal = GOALS.find((g) => g.id === selectedGoal) ?? GOALS[0];
  const matched = products.find((p) => p.slug === currentGoal.slug) ?? products[0];
  const variant = matched?.product_variants[0];
  const image =
    matched?.product_media.find((m) => m.media_type === "image")?.url ??
    "/placeholders/pro-8-electrode-front.svg";

  if (!matched) return null;

  return (
    <div className="grid gap-8 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
      <div className="min-w-0 lg:col-span-6">
        <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--text-primary)] sm:text-[28px]">
          Which scale fits your routine
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Pick what you want to measure first. All three work with the Unique Health app.
        </p>

        <div className="mt-6 space-y-2.5" role="radiogroup" aria-label="Choose your goal">
          {GOALS.map((goal) => {
            const active = goal.id === selectedGoal;
            return (
              <button
                key={goal.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedGoal(goal.id)}
                className={`w-full rounded-2xl border px-4 py-3.5 text-left text-sm transition-colors ${
                  active
                    ? "border-[var(--color-brand)] bg-[var(--bg-subtle)] font-medium text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {goal.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 border-t border-[var(--border-subtle)] pt-6 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            src={image}
            alt={matched.product_media[0]?.alt_text || matched.title}
            className="h-40 w-full shrink-0 rounded-[20px] bg-[var(--bg-subtle)] object-contain p-3 sm:w-44"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[var(--text-muted)]">Recommended match</p>
            <h3 className="mt-1 text-xl font-normal tracking-[-0.02em] text-[var(--text-primary)]">{matched.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{currentGoal.reason}</p>
            {variant && (
              <p className="mt-3 inline-block rounded-full bg-[var(--bg-pill)] px-3.5 py-1 text-sm tabular-nums text-[var(--text-primary)]">
                {formatPrice(variant.price, currency)}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <QuickAddButton product={matched} />
              <Link
                href={`/products/${matched.slug}`}
                className="rounded-full bg-[var(--bg-pill)] px-5 py-2.5 text-sm font-normal text-[var(--text-primary)] transition-colors hover:bg-[#E2E2E2]"
              >
                Explore details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqAccordion({
  items,
}: {
  items: Array<{ q: string; a: string }>;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 py-5 text-left text-[15px] font-normal text-[var(--text-primary)] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)]"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 ${
                  isOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  style={{ willChange: "transform, opacity" }}
                  className="pb-5 text-[14px] leading-relaxed text-[var(--text-secondary)]"
                >
                  {item.a}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
