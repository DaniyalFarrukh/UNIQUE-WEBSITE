"use client";

import Image from "next/image";

function DetailedAppBodyPhone() {
  return (
    <div className="mx-auto max-w-[310px] rounded-[28px] border border-[#4E4E4E] bg-[#141414] p-3.5 shadow-[0_24px_50px_rgba(0,0,0,0.45)]">
      <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-[#2A2A2A]" />
      <div className="flex items-center justify-between border-b border-[#FFFFFF]/10 pb-2.5 text-[11px]">
        <div>
          <p className="font-medium text-[#FFFFFF]">Unique Health</p>
          <p className="text-[10px] text-[#9FB3DF]">Segmental Scan</p>
        </div>
        <span className="rounded-full bg-[#6784FE] px-2.5 py-0.5 text-[10px] font-medium text-[#FFFFFF]">
          57 Metrics
        </span>
      </div>

      {/* Top 3 Quick Stats */}
      <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-[8px] bg-[#1F1F1F] px-2 py-1.5">
          <p className="text-[9px] text-[#FFFFFF]/60">Body Score</p>
          <p className="text-[13px] font-medium tabular-nums text-[#62E795]">82</p>
        </div>
        <div className="rounded-[8px] bg-[#1F1F1F] px-2 py-1.5">
          <p className="text-[9px] text-[#FFFFFF]/60">Water</p>
          <p className="text-[13px] font-medium tabular-nums text-[#FFFFFF]">56.4%</p>
        </div>
        <div className="rounded-[8px] bg-[#1F1F1F] px-2 py-1.5">
          <p className="text-[9px] text-[#FFFFFF]/60">Visceral</p>
          <p className="text-[13px] font-medium tabular-nums text-[#FFFFFF]">6</p>
        </div>
      </div>

      {/* Heat-mapped Anatomical Body + Callout Boxes */}
      <div className="relative mt-3 flex items-center justify-center rounded-[12px] bg-[#0F0F0F] px-2 py-4">
        <div className="absolute left-2 top-8 z-10 rounded-[8px] border border-[#6784FE]/40 bg-[#141414]/95 px-2 py-1.5 text-left">
          <p className="text-[9px] font-medium text-[#9FB3DF]">Left Arm</p>
          <p className="text-[11px] font-medium tabular-nums text-[#FFFFFF]">2.4 kg</p>
        </div>

        <div className="absolute right-2 top-8 z-10 rounded-[8px] border border-[#6784FE]/40 bg-[#141414]/95 px-2 py-1.5 text-right">
          <p className="text-[9px] font-medium text-[#9FB3DF]">Right Arm</p>
          <p className="text-[11px] font-medium tabular-nums text-[#FFFFFF]">2.5 kg</p>
        </div>

        <div className="absolute left-2 top-28 z-10 rounded-[8px] border border-[#D671A2]/45 bg-[#141414]/95 px-2 py-1.5 text-left">
          <p className="text-[9px] font-medium text-[#E9B4C8]">Torso</p>
          <p className="text-[11px] font-medium tabular-nums text-[#FFFFFF]">24.6 kg</p>
        </div>

        <div className="absolute bottom-4 left-2 z-10 rounded-[8px] border border-[#62E795]/40 bg-[#141414]/95 px-2 py-1.5 text-left">
          <p className="text-[9px] font-medium text-[#62E795]">Left Leg</p>
          <p className="text-[11px] font-medium tabular-nums text-[#FFFFFF]">8.9 kg</p>
        </div>

        <div className="absolute bottom-4 right-2 z-10 rounded-[8px] border border-[#62E795]/40 bg-[#141414]/95 px-2 py-1.5 text-right">
          <p className="text-[9px] font-medium text-[#62E795]">Right Leg</p>
          <p className="text-[11px] font-medium tabular-nums text-[#FFFFFF]">9.0 kg</p>
        </div>

        <svg
          viewBox="0 0 150 245"
          className="h-56 w-auto"
          role="img"
          aria-label="Detailed anatomical segmental body map with labeled arms, torso, and legs"
        >
          <defs>
            <radialGradient id="torsoGlow" cx="50%" cy="42%" r="45%">
              <stop offset="0%" stopColor="#D671A2" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#8372C2" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#6784FE" stopOpacity="0.72" />
            </radialGradient>
            <linearGradient id="limbHeat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6784FE" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#8372C2" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#62E795" stopOpacity="0.88" />
            </linearGradient>
          </defs>

          <g stroke="#9FB3DF" strokeOpacity="0.55" strokeWidth="1">
            <line x1="18" y1="54" x2="43" y2="75" />
            <line x1="132" y1="54" x2="107" y2="75" />
            <line x1="20" y1="128" x2="65" y2="108" />
            <line x1="20" y1="206" x2="57" y2="184" />
            <line x1="130" y1="206" x2="93" y2="184" />
          </g>

          <path
            d="M75 10 C83 10 87 16 86 25 C85 31 81 35 79 36 L80 43 L70 43 L71 36 C69 35 65 31 64 25 C63 16 67 10 75 10 Z"
            fill="#3A3A3A"
            stroke="#7A7A7A"
            strokeWidth="1"
          />

          <path
            d="M66 43 C53 45 45 52 40 65 L32 108 C31 113 37 115 40 109 L48 72 L52 128 L55 178 L53 224 C53 229 63 229 64 224 L68 178 L72 140 L78 140 L82 178 L86 224 C87 229 97 229 97 224 L95 178 L98 128 L102 72 L110 109 C113 115 119 113 118 108 L110 65 C105 52 97 45 84 43 Z"
            fill="url(#limbHeat)"
            stroke="#FFFFFF"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />

          <path
            d="M52 48 C62 44 88 44 98 48 L96 126 C92 134 58 134 54 126 Z"
            fill="url(#torsoGlow)"
          />

          <g
            fill="none"
            stroke="#0F0F0F"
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

          <circle cx="43" cy="75" r="2.6" fill="#FFFFFF" />
          <circle cx="107" cy="75" r="2.6" fill="#FFFFFF" />
          <circle cx="65" cy="108" r="2.6" fill="#FFFFFF" />
          <circle cx="57" cy="184" r="2.6" fill="#FFFFFF" />
          <circle cx="93" cy="184" r="2.6" fill="#FFFFFF" />
        </svg>
      </div>

      <p className="mt-2.5 text-center text-[10px] text-[#FFFFFF]/55">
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
    <div className="mt-10 overflow-hidden rounded-[12px] bg-[#0F0F0F] p-6 text-[#FFFFFF] sm:p-10">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#4E4E4E]/70 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#FFFFFF]/60">
            8-Electrode Architecture
          </p>
          <h2 className="mt-2 text-[28px] font-normal leading-[1.15] tracking-[-0.02em] text-[#FFFFFF] sm:text-[36px]">
            Foot-and-hand sensing beyond basic weight.
          </h2>
        </div>
        <p className="max-w-md text-[14px] leading-relaxed text-[#FFFFFF]/70">
          Eight contact electrodes route dual-frequency signals through your arms, core, and legs across 57 metrics.
        </p>
      </div>

      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="overflow-hidden rounded-[8px] border border-[#4E4E4E]/70 bg-[#141414]">
            <div className="grid grid-cols-2 gap-4 border-b border-[#4E4E4E]/60 px-4 py-3 text-center">
              <div>
                <p className="text-[13px] font-medium text-[#9FB3DF]">
                  Unique Scale · 8-Electrode
                </p>
                <p className="text-[11.5px] text-[#FFFFFF]/65">
                  Arms, torso &amp; legs measured
                </p>
              </div>
              <div>
                <p className="text-[13px] font-medium text-[#E9B4C8]">
                  Standard Smart Scale · 4-Electrode
                </p>
                <p className="text-[11.5px] text-[#FFFFFF]/55">Lower body path only</p>
              </div>
            </div>

            <div className="relative aspect-[16/9] w-full bg-[#0F0F0F]">
              <Image
                src="/smarter-scale-anatomy.jpg"
                alt="3D anatomical comparison between Unique Scale 8-electrode full-body sensing and a standard 4-electrode foot-only scale"
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-center"
              />
            </div>
          </div>

          <div className="rounded-[8px] border border-[#4E4E4E]/70 bg-[#141414] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
              <p className="font-medium text-[#FFFFFF]">Segmental &amp; Metric Coverage</p>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-[#9FB3DF]">
                  <span className="h-2 w-4 rounded-full bg-[#6784FE]" />
                  Unique 8-Electrode
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#E9B4C8]">
                  <span className="h-2 w-4 rounded-full bg-[#D671A2]" />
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
                stroke="#6784FE"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="32,20 105,24 178,22 251,18 324,25 397,20 470,18 543,22 610,16"
              />
              <polyline
                fill="none"
                stroke="#D671A2"
                strokeWidth="2"
                strokeDasharray="4 3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="32,22 105,36 178,56 251,58 324,62 397,55 470,52 543,60 610,66"
              />
            </svg>

            <div className="mt-1 grid grid-cols-3 gap-1 text-center text-[10px] font-medium text-[#FFFFFF]/60 sm:grid-cols-9">
              {coverageMetrics.map((m) => (
                <span key={m} className="truncate">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <DetailedAppBodyPhone />
        </div>
      </div>
    </div>
  );
}
