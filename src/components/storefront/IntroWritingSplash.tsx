"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const WORD_1 = "Unique".split("");
const WORD_2 = "Scale".split("");
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function IntroWritingSplash() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 2100);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          initial={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            y: "-100%",
            transition: { duration: 0.55, ease: EASE_OUT },
          }}
          style={{ willChange: "transform, opacity" }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFFFF] px-4"
        >
          <div className="relative flex flex-col items-center">
            <svg
              viewBox="0 0 320 64"
              fill="none"
              aria-hidden="true"
              className="mb-3 h-10 w-56 sm:h-12 sm:w-64"
            >
              <motion.path
                d="M16 42 C 58 40, 92 14, 118 28 C 134 37, 116 54, 104 42 C 94 31, 134 16, 184 26 C 232 36, 266 24, 304 34"
                stroke="#1D4ED8"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.85, ease: EASE_OUT }}
              />
            </svg>

            {/* Pure GPU transform + opacity reveal for native high-FPS */}
            <div
              aria-label="Unique Scale"
              className="flex items-baseline gap-2.5 text-[34px] font-medium tracking-[-0.04em] sm:text-[48px]"
            >
              <span className="inline-flex text-[#0F1E38]">
                {WORD_1.map((char, idx) => (
                  <motion.span
                    key={`u-${idx}`}
                    initial={{ opacity: 0, y: 14, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 28,
                      delay: 0.4 + idx * 0.045,
                    }}
                    style={{ willChange: "transform, opacity" }}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>

              <span className="inline-flex text-[#1D4ED8]">
                {WORD_2.map((char, idx) => (
                  <motion.span
                    key={`s-${idx}`}
                    initial={{ opacity: 0, y: 14, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 28,
                      delay: 0.7 + idx * 0.045,
                    }}
                    style={{ willChange: "transform, opacity" }}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            </div>

            <svg
              viewBox="0 0 280 18"
              fill="none"
              aria-hidden="true"
              className="mt-2 h-3.5 w-48 sm:w-64"
            >
              <motion.path
                d="M12 10 Q 140 2 268 11"
                stroke="#60A5FA"
                strokeWidth="3.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 1.05, ease: EASE_OUT }}
              />
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
