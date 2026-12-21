"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Lightweight GPU-composited atmospheric backdrop using pure radial gradients
 * (no expensive blur filters or full-screen SVG noise repaints).
 */
export function CinematicBackdrop() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const topOrbY = useTransform(scrollYProgress, [0, 1], ["-6%", "28%"]);
  const sideOrbY = useTransform(scrollYProgress, [0, 1], ["12%", "-20%"]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Parallax cobalt radial glow (no CSS blur filter for locked 60fps) */}
      <motion.div
        style={{
          y: prefersReducedMotion ? 0 : topOrbY,
          background:
            "radial-gradient(circle at center, rgba(59, 130, 246, 0.14) 0%, rgba(59, 130, 246, 0.04) 40%, transparent 70%)",
        }}
        className="absolute -top-44 left-[8%] h-[680px] w-[680px] will-change-transform"
      />

      {/* Counter-moving deep indigo studio rim aura */}
      <motion.div
        style={{
          y: prefersReducedMotion ? 0 : sideOrbY,
          background:
            "radial-gradient(circle at center, rgba(29, 78, 216, 0.12) 0%, rgba(29, 78, 216, 0.03) 42%, transparent 70%)",
        }}
        className="absolute -bottom-44 right-[4%] h-[620px] w-[620px] will-change-transform"
      />

      {/* Subtle cinema lens vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 52%, rgba(0, 0, 0, 0.45) 100%)",
        }}
      />
    </div>
  );
}
