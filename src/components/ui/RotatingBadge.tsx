"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useVelocity,
} from "motion/react";
import { ArrowDown } from "lucide-react";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";

const BADGE_TEXT = "Python Full Stack • JSW Infra • Explore • ";

/**
 * Circular text badge that spins continuously, accelerating and reversing with scroll velocity.
 */
export function RotatingBadge() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollToTarget } = useSmoothScroll();
  const rot = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useVelocity(scrollY);

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion) return;
    const v = vel.get();
    const boost = Math.min(10, Math.abs(v) / 150);
    rot.set(
      rot.get() + (delta / 1000) * 16 * (1 + boost) * (v < -5 ? -1 : 1)
    );
  });

  return (
    <motion.button
      type="button"
      onClick={() => scrollToTarget("#projects")}
      aria-label="Jump to featured projects"
      initial={prefersReducedMotion ? false : { scale: 0, rotate: -90 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.9 }}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
      className="group relative grid h-[92px] w-[92px] place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)]/85 shadow-xl shadow-black/40 backdrop-blur-md md:h-[112px] md:w-[112px]"
    >
      <motion.svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full"
        style={{ rotate: rot }}
        aria-hidden="true"
      >
        <defs>
          <path
            id="hero-badge-circle"
            d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"
          />
        </defs>
        <text
          fontFamily="var(--font-mono)"
          fontSize="8.6"
          letterSpacing="2.2"
          fill="var(--fg)"
          style={{ textTransform: "uppercase" }}
        >
          <textPath href="#hero-badge-circle">{BADGE_TEXT}</textPath>
        </text>
      </motion.svg>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#3b82f6] text-white transition-transform duration-500 group-hover:-rotate-45 md:h-10 md:w-10">
        <ArrowDown className="h-4 w-4" />
      </span>
    </motion.button>
  );
}
