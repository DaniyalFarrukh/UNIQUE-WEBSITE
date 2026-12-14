"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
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
  variant = "white",
}: {
  products: StorefrontProduct[];
  currency: string;
  variant?: "white" | "beige";
}) {
  const [selectedGoal, setSelectedGoal] = useState(GOALS[0].id);
  const currentGoal = GOALS.find((g) => g.id === selectedGoal) ?? GOALS[0];
  const matched = products.find((p) => p.slug === currentGoal.slug) ?? products[0];
  const productVariant = matched?.product_variants[0];
  const image =
    matched?.product_media.find((m) => m.media_type === "image")?.url ??
    "/placeholders/pro-8-electrode-front.svg";

  if (!matched) return null;

  return (
    <div
      className={`grid gap-8 rounded-[12px] border border-[#C9C9C9]/70 p-6 sm:p-10 lg:grid-cols-12 lg:items-center ${
        variant === "beige" ? "bg-[#F2EEEA]" : "bg-[#FFFFFF]"
      }`}
    >
      <div className="min-w-0 lg:col-span-6">
        <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
          Scale Finder
        </p>
        <h2 className="mt-2 text-[28px] font-normal leading-[1.15] tracking-[-0.02em] text-[#0F0F0F] sm:text-[34px]">
          Let us help you find the scale that fits your life.
        </h2>
        <p className="mt-2.5 text-[14.5px] text-[#0F0F0F]/70">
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
                className={`w-full rounded-[12px] border px-4 py-3.5 text-left text-[14px] transition-colors ${
                  active
                    ? "border-[#0F0F0F] bg-[#0F0F0F] font-medium text-[#FFFFFF]"
                    : "border-[#C9C9C9] bg-[#FFFFFF] text-[#0F0F0F]/80 hover:border-[#0F0F0F]"
                }`}
              >
                {goal.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 border-t border-[#C9C9C9] pt-6 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-44 w-full shrink-0 items-center justify-center rounded-[6px] bg-[#F7F7F7] p-4 sm:w-48">
            <img
              src={image}
              alt={matched.product_media[0]?.alt_text || matched.title}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-[6px] bg-[#EEF1FF] px-2.5 py-1 text-[11.5px] font-medium text-[#6784FE]">
              Recommended match
            </span>
            <h3 className="mt-2.5 text-[22px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
              {matched.title}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#0F0F0F]/70">
              {currentGoal.reason}
            </p>
            {productVariant && (
              <p className="mt-3 text-[16px] font-medium tabular-nums text-[#0F0F0F]">
                {formatPrice(productVariant.price, currency)}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <QuickAddButton product={matched} label="Find my scale · Add" />
              <Link
                href={`/products/${matched.slug}`}
                className="rounded-[16px] border border-[#0F0F0F] bg-transparent px-5 py-2.5 text-[14px] font-medium text-[#0F0F0F] transition-colors hover:bg-[#0F0F0F] hover:text-[#FFFFFF]"
              >
                See details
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
  theme = "light",
}: {
  items: Array<{ q: string; a: string }>;
  theme?: "light" | "dark";
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const isDark = theme === "dark";

  return (
    <div
      className={`divide-y border-y ${
        isDark
          ? "divide-[#4E4E4E] border-[#4E4E4E]"
          : "divide-[#E5E5E5] border-[#E5E5E5]"
      }`}
    >
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className={`flex w-full items-center justify-between gap-4 py-5 text-left text-[16px] font-normal transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6784FE] ${
                isDark ? "text-[#FFFFFF]" : "text-[#0F0F0F]"
              }`}
            >
              <span>{item.q}</span>
              {isOpen ? (
                <Minus
                  className={`h-4 w-4 shrink-0 ${
                    isDark ? "text-[#FFFFFF]/70" : "text-[#0F0F0F]/70"
                  }`}
                  strokeWidth={1.5}
                />
              ) : (
                <Plus
                  className={`h-4 w-4 shrink-0 ${
                    isDark ? "text-[#FFFFFF]/70" : "text-[#0F0F0F]/70"
                  }`}
                  strokeWidth={1.5}
                />
              )}
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  style={{ willChange: "transform, opacity" }}
                  className={`pb-5 text-[14.5px] leading-relaxed ${
                    isDark ? "text-[#FFFFFF]/75" : "text-[#0F0F0F]/70"
                  }`}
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
