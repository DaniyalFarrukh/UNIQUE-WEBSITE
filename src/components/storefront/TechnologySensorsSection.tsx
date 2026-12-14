"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Activity,
  ArrowRight,
  Cpu,
  LineChart,
  Scale,
  Utensils,
  Wifi,
} from "lucide-react";

const topics = [
  {
    id: "electrodes",
    title: "8-Electrode Sensing",
    short: "Hands + feet scan all 5 body zones.",
    badge: "Dual-Frequency",
    highlight: "Arms, torso, and legs measured separately",
    takeaway:
      "Foot-only scales guess your upper body. Holding the grip routes signals through both hands and feet for complete segmental tracking.",
    statLabel: "Contact Points",
    statValue: "8 Electrodes",
    icon: Cpu,
  },
  {
    id: "ecosystem",
    title: "Body + Meal Sync",
    short: "Scale & kitchen logs in one app.",
    badge: "Unified Profile",
    highlight: "57 body metrics + 28 food nutrients",
    takeaway:
      "Weigh meals on the TFT food scale and step on your body scale—everything lands together in the Unique Health app.",
    statLabel: "Combined Tracking",
    statValue: "85 Data Points",
    icon: Scale,
  },
  {
    id: "trends",
    title: "Clear Daily Trends",
    short: "See real progress beyond water weight.",
    badge: "Long-Term View",
    highlight: "Smooth weekly charts, zero guesswork",
    takeaway:
      "Daily weight fluctuates naturally. Follow multi-week muscle, fat, and hydration curves to see what is actually working.",
    statLabel: "App History",
    statValue: "14-Day + Trends",
    icon: LineChart,
  },
];

const sideBoxes = [
  {
    title: "Body Composition",
    value: "57",
    unit: "Metrics",
    tags: ["Body Fat", "Muscle", "Water"],
    icon: Activity,
  },
  {
    title: "Smart Food Log",
    value: "28",
    unit: "Nutrients",
    tags: ["Calories", "Macros", "7 Units"],
    icon: Utensils,
  },
  {
    title: "Full-Body Scan",
    value: "8-Pt",
    unit: "Electrodes",
    tags: ["Arms", "Core", "Legs"],
    icon: Cpu,
  },
  {
    title: "Auto-Sync",
    value: "WiFi",
    unit: "+ Bluetooth",
    tags: ["Multi-User", "Instant"],
    icon: Wifi,
  },
];

export function TechnologySensorsSection() {
  const [activeId, setActiveId] = useState(topics[0].id);
  const reducedMotion = useReducedMotion();
  const activeTopic = topics.find((t) => t.id === activeId) ?? topics[0];

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        {/* Left: Interactive Selector Cards */}
        <div className="min-w-0 lg:col-span-5">
          <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[36px]">
            Know what goes into every reading.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
            Tap a topic to see how hardware and the app work together.
          </p>

          <div className="mt-6 space-y-3">
            {topics.map((topic) => {
              const Icon = topic.icon;
              const isActive = topic.id === activeId;
              return (
                <motion.button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveId(topic.id)}
                  whileHover={reducedMotion ? undefined : { x: 4 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className={`relative flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${
                    isActive
                      ? "border-[var(--color-brand)] bg-[#FFFFFF] shadow-[0_10px_28px_rgba(29,78,216,0.12)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? "bg-[var(--color-brand)] text-[#FFFFFF]"
                        : "bg-[var(--bg-pill)] text-[var(--color-brand)]"
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                      {topic.title}
                    </p>
                    <p className="mt-0.5 text-[13.5px] text-[var(--text-secondary)]">
                      {topic.short}
                    </p>
                  </div>
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
                      isActive
                        ? "bg-[var(--color-brand)]"
                        : "bg-[var(--border-strong)]"
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>

          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--color-brand)] px-6 py-3 text-[14px] font-semibold text-[#FFFFFF] shadow-[0_6px_18px_rgba(29,78,216,0.22)] transition-colors hover:bg-[var(--color-brand-hover)]"
          >
            <span>Browse Products</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>

        {/* Right: Animated Visual Side Boxes */}
        <div className="min-w-0 lg:col-span-7">
          <div className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-6 shadow-[0_10px_32px_rgba(15,30,56,0.05)] sm:p-8">
            {/* Animated Active Spotlight Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTopic.id}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl bg-[#0F1E38] p-5 text-[#FFFFFF] sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-[#7DD3FC]">
                    {activeTopic.badge}
                  </span>
                  <span className="text-[12px] font-semibold text-[#93C5FD]">
                    {activeTopic.statLabel}:{" "}
                    <strong className="text-[#FFFFFF]">
                      {activeTopic.statValue}
                    </strong>
                  </span>
                </div>
                <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em] sm:text-[21px]">
                  {activeTopic.highlight}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#CBD5E1]">
                  {activeTopic.takeaway}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* 2x2 Visual Side Boxes */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {sideBoxes.map((box, idx) => {
                const BoxIcon = box.icon;
                return (
                  <motion.div
                    key={box.title}
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={
                      reducedMotion
                        ? undefined
                        : {
                            y: -4,
                            transition: {
                              type: "spring",
                              stiffness: 340,
                              damping: 24,
                            },
                          }
                    }
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[#FFFFFF] p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[12.5px] font-semibold text-[var(--color-brand)]">
                        {box.title}
                      </p>
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-pill)] text-[var(--color-brand)]">
                        <BoxIcon className="h-4 w-4" strokeWidth={2} />
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-3xl font-semibold tabular-nums tracking-[-0.03em] text-[var(--text-primary)]">
                        {box.value}
                      </span>
                      <span className="text-[13px] font-medium text-[var(--text-muted)]">
                        {box.unit}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {box.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--text-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <p className="mt-5 text-center text-[12px] text-[var(--text-muted)]">
              Works with the Unique Health app · Independent store · Not a
              medical device. Readings are estimates.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
