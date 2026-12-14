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
    <section className="w-full bg-[#FFFFFF] py-16 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Interactive Selector Cards */}
          <div className="min-w-0 lg:col-span-5">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
              Hardware &amp; Software
            </p>
            <h2 className="mt-2 text-[32px] font-normal leading-[1.15] tracking-[-0.02em] text-[#0F0F0F] sm:text-[38px]">
              Know what goes into every reading.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#0F0F0F]/70">
              Select a capability to see how our hardware and the Unique Health app work together.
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
                    whileHover={reducedMotion ? undefined : { x: 3 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className={`relative flex w-full items-center gap-4 rounded-[12px] border p-4 text-left transition-colors ${
                      isActive
                        ? "border-[#0F0F0F] bg-[#F7F7F7]"
                        : "border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#C9C9C9]"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                        isActive
                          ? "bg-[#6784FE] text-[#FFFFFF]"
                          : "bg-[#EEF1FF] text-[#6784FE]"
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15.5px] font-medium text-[#0F0F0F]">
                        {topic.title}
                      </p>
                      <p className="mt-0.5 text-[13.5px] text-[#0F0F0F]/65">
                        {topic.short}
                      </p>
                    </div>
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
                        isActive ? "bg-[#6784FE]" : "bg-[#C9C9C9]"
                      }`}
                    />
                  </motion.button>
                );
              })}
            </div>

            <Link
              href="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-[16px] bg-[#6784FE] px-6 py-3.5 text-[15px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#5570E0]"
            >
              <span>Explore all scales</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Right: Editorial Panel */}
          <div className="min-w-0 lg:col-span-7">
            <div className="rounded-[12px] bg-[#F2EEEA] p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTopic.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-[8px] bg-[#0F0F0F] p-6 text-[#FFFFFF]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-[6px] bg-[#EEF1FF]/15 px-2.5 py-1 text-[11.5px] font-medium text-[#9FB3DF]">
                      {activeTopic.badge}
                    </span>
                    <span className="text-[12px] text-[#FFFFFF]/70">
                      {activeTopic.statLabel}:{" "}
                      <strong className="font-medium text-[#FFFFFF]">
                        {activeTopic.statValue}
                      </strong>
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-[20px] font-normal tracking-[-0.02em] sm:text-[22px]">
                    {activeTopic.highlight}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#FFFFFF]/75">
                    {activeTopic.takeaway}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {sideBoxes.map((box, idx) => {
                  const BoxIcon = box.icon;
                  return (
                    <motion.div
                      key={box.title}
                      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                      className="rounded-[8px] border border-[#C9C9C9]/60 bg-[#FFFFFF] p-5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-medium text-[#0F0F0F]">
                          {box.title}
                        </p>
                        <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F7F7F7] text-[#0F0F0F]">
                          <BoxIcon className="h-4 w-4" strokeWidth={1.5} />
                        </span>
                      </div>

                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-[30px] font-normal tabular-nums tracking-[-0.02em] text-[#0F0F0F]">
                          {box.value}
                        </span>
                        <span className="text-[13px] text-[#0F0F0F]/55">
                          {box.unit}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {box.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-[6px] bg-[#F7F7F7] px-2.5 py-0.5 text-[11.5px] text-[#0F0F0F]/70"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <p className="mt-5 text-center text-[12px] text-[#0F0F0F]/55">
                Works with the Unique Health app · Independent store · Not a medical device. Readings are estimates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
