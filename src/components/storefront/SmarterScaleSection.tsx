"use client";

import Image from "next/image";

function DetailedAppBodyPhone() {
  return (
    <div className="mx-auto max-w-[310px] rounded-[34px] border-[3px] border-[#334155] bg-[#071028] p-3.5 shadow-[0_24px_50px_rgba(0,0,0,0.45)]">
      {/* Top phone speaker notch + user header */}
      <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-[#1E293B]" />
      <div className="flex items-center justify-between border-b border-[#FFFFFF]/10 pb-2.5 text-[11px]">
        <div>
          <p className="font-semibold text-[#FFFFFF]">Unique Health</p>
          <p className="text-[10px] text-[#93C5FD]">Segmental Scan</p>
        </div>
        <span className="rounded-full bg-[#1D4ED8] px-2.5 py-0.5 text-[10px] font-semibold text-[#FFFFFF]">
          57 Metrics
        </span>
      </div>

      {/* Top 3 Quick Stats */}
      <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-lg bg-[#0F1F47] px-2 py-1.5">
          <p className="text-[9px] text-[#93C5FD]">Body Score</p>
          <p className="text-[13px] font-semibold tabular-nums text-[#34D399]">
            82
          </p>
        </div>
        <div className="rounded-lg bg-[#0F1F47] px-2 py-1.5">
          <p className="text-[9px] text-[#93C5FD]">Water</p>
          <p className="text-[13px] font-semibold tabular-nums text-[#FFFFFF]">
            56.4%
          </p>
        </div>
        <div className="rounded-lg bg-[#0F1F47] px-2 py-1.5">
          <p className="text-[9px] text-[#93C5FD]">Visceral</p>
          <p className="text-[13px] font-semibold tabular-nums text-[#FFFFFF]">
            6
          </p>
        </div>
      </div>

      {/* Heat-mapped Anatomical Body + Callout Boxes */}
      <div className="relative mt-3 flex items-center justify-center rounded-2xl bg-[#0B1738] px-2 py-4">
        {/* Callout Left Arm */}
        <div className="absolute left-2 top-8 z-10 rounded-lg border border-[#38BDF8]/35 bg-[#0A1433]/95 px-2 py-1.5 text-left">
          <p className="text-[9px] font-medium text-[#93C5FD]">Left Arm</p>
          <p className="text-[11px] font-semibold tabular-nums text-[#FFFFFF]">
            2.4 kg
          </p>
        </div>

        {/* Callout Right Arm */}
        <div className="absolute right-2 top-8 z-10 rounded-lg border border-[#38BDF8]/35 bg-[#0A1433]/95 px-2 py-1.5 text-right">
          <p className="text-[9px] font-medium text-[#93C5FD]">Right Arm</p>
          <p className="text-[11px] font-semibold tabular-nums text-[#FFFFFF]">
            2.5 kg
          </p>
        </div>

        {/* Callout Torso */}
        <div className="absolute left-2 top-28 z-10 rounded-lg border border-[#F59E0B]/40 bg-[#0A1433]/95 px-2 py-1.5 text-left">
          <p className="text-[9px] font-medium text-[#FCD34D]">Torso</p>
          <p className="text-[11px] font-semibold tabular-nums text-[#FFFFFF]">
            24.6 kg
          </p>
        </div>

        {/* Callout Left Leg */}
        <div className="absolute bottom-4 left-2 z-10 rounded-lg border border-[#34D399]/35 bg-[#0A1433]/95 px-2 py-1.5 text-left">
          <p className="text-[9px] font-medium text-[#6EE7B7]">Left Leg</p>
          <p className="text-[11px] font-semibold tabular-nums text-[#FFFFFF]">
            8.9 kg
          </p>
        </div>

        {/* Callout Right Leg */}
        <div className="absolute bottom-4 right-2 z-10 rounded-lg border border-[#34D399]/35 bg-[#0A1433]/95 px-2 py-1.5 text-right">
          <p className="text-[9px] font-medium text-[#6EE7B7]">Right Leg</p>
          <p className="text-[11px] font-semibold tabular-nums text-[#FFFFFF]">
            9.0 kg
          </p>
        </div>

        {/* Detailed Anatomical Heat-Map Body SVG */}
        <svg
          viewBox="0 0 150 245"
          className="h-56 w-auto"
          role="img"
          aria-label="Detailed anatomical segmental body map with labeled arms, torso, and legs"
        >
          <defs>
            <radialGradient id="torsoGlow" cx="50%" cy="42%" r="45%">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.72" />
            </radialGradient>
            <linearGradient id="limbHeat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#06B6D4" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          {/* Leader lines from body to callout labels */}
          <g stroke="#60A5FA" strokeOpacity="0.6" strokeWidth="1">
            <line x1="18" y1="54" x2="43" y2="75" />
            <line x1="132" y1="54" x2="107" y2="75" />
            <line x1="20" y1="128" x2="65" y2="108" />
            <line x1="20" y1="206" x2="57" y2="184" />
            <line x1="130" y1="206" x2="93" y2="184" />
          </g>

          {/* Head & Neck */}
          <path
            d="M75 10 C83 10 87 16 86 25 C85 31 81 35 79 36 L80 43 L70 43 L71 36 C69 35 65 31 64 25 C63 16 67 10 75 10 Z"
            fill="#475569"
            stroke="#94A3B8"
            strokeWidth="1"
          />

          {/* Arms + Legs base */}
          <path
            d="M66 43 C53 45 45 52 40 65 L32 108 C31 113 37 115 40 109 L48 72 L52 128 L55 178 L53 224 C53 229 63 229 64 224 L68 178 L72 140 L78 140 L82 178 L86 224 C87 229 97 229 97 224 L95 178 L98 128 L102 72 L110 109 C113 115 119 113 118 108 L110 65 C105 52 97 45 84 43 Z"
            fill="url(#limbHeat)"
            stroke="#E2E8F0"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* Torso thermal overlay */}
          <path
            d="M52 48 C62 44 88 44 98 48 L96 126 C92 134 58 134 54 126 Z"
            fill="url(#torsoGlow)"
          />

          {/* Anatomical muscle contour lines (clavicle, pecs, abs, quads) */}
          <g
            fill="none"
            stroke="#071028"
            strokeOpacity="0.45"
            strokeWidth="1.1"
            strokeLinecap="round"
          >
            <path d="M56 53 Q75 59 94 53" />
            <path d="M57 68 Q66 74 74 68" />
            <path d="M76 68 Q84 74 93 68" />
            <line x1="75" y1="68" x2="75" y2="118" />
            <path d="M64 84 Q75 87 86 84" />
            <path d="M65 98 Q75 101 85 98" />
            <path d="M58 146 Q62 170 60 190" />
            <path d="M92 146 Q88 170 90 190" />
          </g>

          {/* Sensor target dots */}
          <circle cx="43" cy="75" r="2.6" fill="#FFFFFF" />
          <circle cx="107" cy="75" r="2.6" fill="#FFFFFF" />
          <circle cx="65" cy="108" r="2.6" fill="#FFFFFF" />
          <circle cx="57" cy="184" r="2.6" fill="#FFFFFF" />
          <circle cx="93" cy="184" r="2.6" fill="#FFFFFF" />
        </svg>
      </div>

      <p className="mt-2.5 text-center text-[10px] text-[#94A3B8]">
        Sample app view · Not a medical device. Readings are estimates.
      </p>
    </div>
  );
}

const coverageMetrics = [
  "Weight",
  "BMI",
  "Visceral Fat",
  "Muscle Mass",
  "Bone Mass",
  "BMR",
  "Body Fat %",
  "Protein %",
  "Segmental",
];

export function SmarterScaleSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
      {/* Clean Centered Header */}
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#102A63] sm:text-[42px]">
          The Smarter Scale
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-[16px]">
          8-electrode foot and hand sensing maps your arms, core, and legs across 57 metrics.
        </p>
      </div>

      {/* Dark Navy Visual Comparison Panel */}
      <div className="mt-8 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#061233] via-[#0B1E4E] to-[#040B24] p-6 text-[#FFFFFF] shadow-[0_24px_60px_rgba(6,18,51,0.24)] sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left: 3D Anatomical Comparison + Metric Coverage Chart */}
          <div className="space-y-6 lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-[#FFFFFF]/12 bg-[#061233]">
              {/* Top labels aligned over the two 3D figures */}
              <div className="grid grid-cols-2 gap-4 border-b border-[#FFFFFF]/10 px-4 py-3 text-center">
                <div>
                  <p className="text-[13px] font-semibold text-[#7DD3FC]">
                    Unique Scale · 8-Electrode
                  </p>
                  <p className="text-[11.5px] text-[#CBD5E1]">
                    Arms, torso &amp; legs measured
                  </p>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-[#FCD34D]">
                    Standard Smart Scale · 4-Electrode
                  </p>
                  <p className="text-[11.5px] text-[#94A3B8]">
                    Lower body path only
                  </p>
                </div>
              </div>

              {/* Real 3D Studio Anatomical Render */}
              <div className="relative aspect-[16/9] w-full bg-[#061233]">
                <Image
                  src="/smarter-scale-anatomy.jpg"
                  alt="3D anatomical comparison between Unique Scale 8-electrode full-body sensing and a standard 4-electrode foot-only scale"
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover object-center"
                />
              </div>
            </div>

            {/* Signal & Metric Coverage Line Comparison */}
            <div className="rounded-2xl border border-[#FFFFFF]/12 bg-[#081538]/80 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
                <p className="font-semibold text-[#E2E8F0]">
                  Segmental &amp; Metric Coverage
                </p>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 text-[#7DD3FC]">
                    <span className="h-2 w-4 rounded-full bg-[#38BDF8]" />
                    Unique 8-Electrode
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#FCD34D]">
                    <span className="h-2 w-4 rounded-full bg-[#F59E0B]" />
                    Foot-Only Scale
                  </span>
                </div>
              </div>

              <svg
                viewBox="0 0 640 90"
                className="mt-3 h-20 w-full"
                role="img"
                aria-label="Metric coverage comparison across 9 key body metrics"
              >
                <line
                  x1="20"
                  y1="78"
                  x2="620"
                  y2="78"
                  stroke="#FFFFFF"
                  strokeOpacity="0.14"
                  strokeWidth="1"
                />
                <polyline
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points="32,20 105,24 178,22 251,18 324,25 397,20 470,18 543,22 610,16"
                />
                <polyline
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points="32,22 105,36 178,56 251,58 324,62 397,55 470,52 543,60 610,66"
                />
              </svg>

              <div className="mt-1 grid grid-cols-3 gap-1 text-center text-[10px] font-medium text-[#94A3B8] sm:grid-cols-9">
                {coverageMetrics.map((m) => (
                  <span key={m} className="truncate">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Detailed Anatomical Heat-Map Phone Preview */}
          <div className="lg:col-span-4">
            <DetailedAppBodyPhone />
          </div>
        </div>
      </div>
    </section>
  );
}
