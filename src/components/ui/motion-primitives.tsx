"use client";

import React from "react";
import { MotionConfig, motion, type HTMLMotionProps } from "motion/react";

const HIGH_FPS_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function StorefrontMotionConfig({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ScrollReveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.5, delay, ease: HIGH_FPS_EASE }}
      style={{ willChange: "transform, opacity" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionCard({
  children,
  className = "",
  delay = 0,
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
} & Omit<HTMLMotionProps<"div">, "children" | "className">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      whileHover={{
        y: -6,
        scale: 1.018,
        transition: { type: "spring", stiffness: 460, damping: 24, mass: 0.55 },
      }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.45, delay, ease: HIGH_FPS_EASE }}
      style={{ willChange: "transform, opacity" }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
