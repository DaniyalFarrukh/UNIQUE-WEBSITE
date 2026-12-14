"use client";

import React from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function GlowHorizonHero({
  subheadline: _subheadline,
  disclaimer: _disclaimer,
}: {
  subheadline?: string;
  disclaimer?: string;
}) {
  const prefersReduced = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { stiffness: 180, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const bgX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[540px] w-full flex-col justify-between overflow-hidden bg-[#071021] text-[#FFFFFF] sm:min-h-[600px] lg:min-h-[650px]"
    >
      {/* Full-Bleed Studio Hero Image with Subtle GPU Spring Parallax */}
      <motion.div
        aria-hidden="true"
        initial={prefersReduced ? false : { opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1.02 }}
        transition={{ duration: 0.75, ease: EASE_OUT }}
        style={{
          x: prefersReduced ? 0 : bgX,
          y: prefersReduced ? 0 : bgY,
          willChange: "transform, opacity",
        }}
        className="pointer-events-none absolute inset-[-14px] z-0"
      >
        <img
          src="/hero-scale-studio.jpg"
          alt="Unique Scale 8-electrode smart scale and body composition display"
          className="h-full w-full object-cover object-right sm:object-center"
        />
        {/* Left-to-right gradient so white copy stays crisp while scale & app shine on the right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#071021]/92 via-[#071021]/60 to-transparent lg:via-[#071021]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071021]/80 via-transparent to-transparent sm:hidden" />
      </motion.div>

      {/* Left-Aligned Headline, Subtitle & Royal Blue SHOP NOW Button */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.7 }}
          style={{ willChange: "transform, opacity" }}
          className="max-w-xl"
        >
          <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#FFFFFF] sm:text-[48px] lg:text-[54px]">
            Reach Your Goals Faster with{" "}
            <span className="text-[#60A5FA]">Unique Scale</span>
          </h1>

          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#CBD5E1] sm:text-[17px]">
            Smart 8-electrode body composition and TFT nutrition insights to build muscle, track fat, and follow your progress over time.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <motion.div
              whileHover={prefersReduced ? undefined : { y: -2, scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              transition={{ type: "spring", stiffness: 500, damping: 24 }}
            >
              <Link
                href="/shop"
                className="inline-block rounded-full bg-[var(--color-brand)] px-8 py-3.5 text-[14px] font-semibold tracking-wide text-[#FFFFFF] shadow-[0_10px_28px_rgba(29,78,216,0.45)] transition-colors hover:bg-[var(--color-brand-hover)]"
              >
                SHOP NOW
              </Link>
            </motion.div>

            <span className="text-[12.5px] text-[#94A3B8]">
              Works with the Unique Health app · Not a medical device. Readings are estimates.
            </span>
          </div>
        </motion.div>
      </div>

      {/* Bottom Spec Bar (clean hardware capabilities) */}
      <div className="relative z-10 border-t border-[#FFFFFF]/10 bg-[#050B18]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-3.5 text-[12.5px] font-medium tracking-wide text-[#CBD5E1] sm:px-6 lg:px-8">
          <span>8-Electrode Dual-Frequency</span>
          <span>57 Body Metrics</span>
          <span>28 Food Nutrients</span>
          <span>WiFi + Bluetooth Auto-Sync</span>
          <span>Cash on Delivery &amp; Bank Transfer</span>
        </div>
      </div>
    </section>
  );
}
