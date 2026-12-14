"use client";

import React, { useState } from "react";

export type BodySegmentId = "whole_body" | "torso" | "arms" | "legs";

interface SegmentDefinition {
  id: BodySegmentId;
  label: string;
  summary: string;
  metrics: string[];
}

const SEGMENTS: SegmentDefinition[] = [
  {
    id: "whole_body",
    label: "Whole Body",
    summary: "Baseline composition estimates across all 8 electrodes.",
    metrics: [
      "Weight",
      "BMI",
      "Body Fat %",
      "Muscle Rate",
      "Body Water %",
      "Bone Mass",
      "Protein %",
      "BMR",
      "Metabolic Age",
      "Resting Heart Rate",
    ],
  },
  {
    id: "torso",
    label: "Torso & Core",
    summary: "Central body fat and skeletal muscle distribution.",
    metrics: [
      "Visceral Fat",
      "Subcutaneous Fat",
      "Trunk Muscle Mass",
      "Trunk Fat Mass",
      "Skeletal Muscle",
    ],
  },
  {
    id: "arms",
    label: "Left & Right Arms",
    summary: "Upper-body bilateral readings captured via the hand-grip electrodes.",
    metrics: [
      "Left Arm Muscle",
      "Right Arm Muscle",
      "Left Arm Fat",
      "Right Arm Fat",
    ],
  },
  {
    id: "legs",
    label: "Left & Right Legs",
    summary: "Lower-body bilateral readings captured via the 4 foot pads.",
    metrics: [
      "Left Leg Muscle",
      "Right Leg Muscle",
      "Left Leg Fat",
      "Right Leg Fat",
    ],
  },
];

export function BodySegmentExplorer() {
  const [activeSegment, setActiveSegment] = useState<BodySegmentId>("arms");
  const current = SEGMENTS.find((s) => s.id === activeSegment) ?? SEGMENTS[0];

  const zoneFill = (zone: BodySegmentId) => {
    if (activeSegment === "whole_body" || activeSegment === zone) {
      return "#DBE3FF";
    }
    return "#F7F7F7";
  };

  const zoneStroke = (zone: BodySegmentId) => {
    if (activeSegment === "whole_body" || activeSegment === zone) {
      return "#6784FE";
    }
    return "#8A8A8A";
  };

  return (
    <section
      aria-labelledby="segmental-explorer-heading"
      className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E5] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#6784FE]">
            Interactive segmental view
          </p>
          <h2
            id="segmental-explorer-heading"
            className="mt-1.5 text-[24px] font-normal tracking-[-0.02em] text-[#0F0F0F]"
          >
            Inspect segmental metrics by body area
          </h2>
          <p className="mt-1 text-[14px] text-[#0F0F0F]/70">
            Hover or tap a body zone on the diagram to highlight its tracked metrics in the Unique
            Health app.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Body regions">
          {SEGMENTS.map((seg) => {
            const active = seg.id === activeSegment;
            return (
              <button
                key={seg.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSegment(seg.id)}
                className={`rounded-[12px] px-3.5 py-2 text-[12.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6784FE] ${
                  active
                    ? "bg-[#0F0F0F] text-[#FFFFFF]"
                    : "bg-[#F7F7F7] text-[#0F0F0F]/70 hover:text-[#0F0F0F]"
                }`}
              >
                {seg.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-[8px] bg-[#F2EEEA] p-6 lg:col-span-5">
          <svg
            viewBox="0 0 240 320"
            className="h-72 w-full max-w-[240px]"
            role="img"
            aria-label="Interactive human body diagram with selectable zones for whole body, torso, arms, and legs"
          >
            {/* Head */}
            <circle
              cx="120"
              cy="38"
              r="20"
              fill={zoneFill("whole_body")}
              stroke={zoneStroke("whole_body")}
              strokeWidth="2"
              className="cursor-pointer transition-colors duration-150"
              onMouseEnter={() => setActiveSegment("whole_body")}
              onClick={() => setActiveSegment("whole_body")}
            />

            {/* Torso */}
            <rect
              x="88"
              y="68"
              width="64"
              height="96"
              rx="14"
              tabIndex={0}
              role="button"
              aria-label="Highlight torso and core metrics"
              aria-pressed={activeSegment === "torso"}
              fill={zoneFill("torso")}
              stroke={zoneStroke("torso")}
              strokeWidth="2"
              className="cursor-pointer transition-colors duration-150 focus:outline-none"
              onMouseEnter={() => setActiveSegment("torso")}
              onFocus={() => setActiveSegment("torso")}
              onClick={() => setActiveSegment("torso")}
            />

            {/* Left & Right Arms */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Highlight left and right arm metrics"
              aria-pressed={activeSegment === "arms"}
              className="cursor-pointer focus:outline-none"
              onMouseEnter={() => setActiveSegment("arms")}
              onFocus={() => setActiveSegment("arms")}
              onClick={() => setActiveSegment("arms")}
            >
              <rect
                x="44"
                y="72"
                width="32"
                height="94"
                rx="14"
                fill={zoneFill("arms")}
                stroke={zoneStroke("arms")}
                strokeWidth="2"
                className="transition-colors duration-150"
              />
              <rect
                x="164"
                y="72"
                width="32"
                height="94"
                rx="14"
                fill={zoneFill("arms")}
                stroke={zoneStroke("arms")}
                strokeWidth="2"
                className="transition-colors duration-150"
              />
            </g>

            {/* Left & Right Legs */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Highlight left and right leg metrics"
              aria-pressed={activeSegment === "legs"}
              className="cursor-pointer focus:outline-none"
              onMouseEnter={() => setActiveSegment("legs")}
              onFocus={() => setActiveSegment("legs")}
              onClick={() => setActiveSegment("legs")}
            >
              <rect
                x="88"
                y="174"
                width="27"
                height="116"
                rx="13"
                fill={zoneFill("legs")}
                stroke={zoneStroke("legs")}
                strokeWidth="2"
                className="transition-colors duration-150"
              />
              <rect
                x="125"
                y="174"
                width="27"
                height="116"
                rx="13"
                fill={zoneFill("legs")}
                stroke={zoneStroke("legs")}
                strokeWidth="2"
                className="transition-colors duration-150"
              />
            </g>

            {/* Scale platform baseline */}
            <rect x="64" y="298" width="112" height="10" rx="5" fill="#0F0F0F" fillOpacity="0.16" />
          </svg>
          <p className="mt-3 text-[12px] text-[#0F0F0F]/55">
            Not a medical device. Readings are estimates.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[8px] border border-[#6784FE]/30 bg-[#EEF1FF] p-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-[18px] font-medium text-[#0F0F0F]">{current.label}</h3>
              <span className="rounded-full bg-[#FFFFFF] px-3 py-1 text-[12px] font-medium tabular-nums text-[#6784FE]">
                {current.metrics.length} highlighted metrics
              </span>
            </div>
            <p className="mt-1 text-[14px] text-[#0F0F0F]/75">{current.summary}</p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {current.metrics.map((metric) => (
              <div
                key={metric}
                className="flex items-center justify-between rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-[14px] font-medium text-[#0F0F0F]"
              >
                <span>{metric}</span>
                <span className="h-2 w-2 rounded-full bg-[#6784FE]" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
