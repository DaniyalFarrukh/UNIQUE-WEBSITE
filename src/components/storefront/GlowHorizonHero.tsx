"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";

export function GlowHorizonHero({
  eyebrow = "YOUR DAILY WELLNESS COMPANION",
  headline = "Measured daily, understood for life.",
  subheadline = "Two 8-electrode body composition scales and a TFT smart food scale engineered for calm, daily tracking. Works with the Unique Health app.",
  disclaimer = "Not a medical device. Readings are estimates.",
}: {
  eyebrow?: string;
  headline?: string;
  subheadline?: string;
  disclaimer?: string;
}) {
  const prefersReduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (nav.connection?.saveData) return;

    let cancelled = false;
    const raf = window.requestAnimationFrame(() => {
      const timer = window.setTimeout(() => {
        if (!cancelled) setShouldLoadVideo(true);
      }, 40);
      return () => window.clearTimeout(timer);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [prefersReduced]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldLoadVideo) return;
    el.muted = true;
    el.defaultMuted = true;
    el.volume = 0;
    el.setAttribute("muted", "");
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "");
    el.play().catch(() => {
      // Ignore autoplay restrictions (e.g., iOS Low Power Mode)
    });
  }, [shouldLoadVideo]);

  return (
    <section className="relative flex min-h-[76svh] w-full flex-col justify-center overflow-hidden bg-[#0F0F0F] pt-16 text-[#FFFFFF] sm:min-h-[540px] md:aspect-video md:min-h-[480px] md:max-h-[100svh]">
      {/* Deferred Silent 16:9 Hero Video Only (zero blocking on initial load) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center bg-[#0F0F0F]"
      >
        <div className="relative h-full w-full overflow-hidden md:aspect-video md:h-full md:w-auto md:max-w-full">
          {shouldLoadVideo && !prefersReduced && (
            <video
              ref={videoRef}
              src="/hero-video.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              onCanPlay={() => setVideoReady(true)}
              className={`absolute inset-[-2px] h-[calc(100%+4px)] w-[calc(100%+4px)] max-w-none object-cover transition-opacity duration-300 md:object-contain ${
                videoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Soft side vignettes so 16:9 frame blends smoothly into #0F0F0F on ultrawide monitors */}
          <div className="hidden md:block absolute inset-y-0 -left-1 w-28 bg-gradient-to-r from-[#0F0F0F] via-[#0F0F0F]/75 to-transparent" />
          <div className="hidden md:block absolute inset-y-0 -right-1 w-28 bg-gradient-to-l from-[#0F0F0F] via-[#0F0F0F]/75 to-transparent" />
        </div>

        {/* Readability scrim for left-aligned copy */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F0F]/85 via-[#0F0F0F]/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F]/60 via-transparent to-[#0F0F0F]/25" />
      </div>

      {/* Instant First-Paint Editorial Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[12px] font-medium uppercase tracking-[0.13em] text-[#FFFFFF]/80">
            {eyebrow}
          </p>

          <h1 className="mt-4 text-[42px] font-normal leading-[1.08] tracking-[-0.02em] text-[#FFFFFF] sm:text-[56px] lg:text-[68px]">
            {headline}
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-[1.45] text-[#FFFFFF]/80 sm:text-[17px]">
            {subheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center rounded-[16px] bg-[#6784FE] px-6 py-3.5 text-[15px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#5570E0]"
            >
              Start measuring today
            </Link>

            <Link
              href="/compare"
              className="inline-flex items-center justify-center rounded-[16px] border border-[#FFFFFF]/70 bg-transparent px-6 py-3.5 text-[15px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#0F0F0F]"
            >
              Compare scales
            </Link>
          </div>

          <p className="mt-5 text-[12px] text-[#FFFFFF]/65">{disclaimer}</p>
        </div>
      </div>
    </section>
  );
}
