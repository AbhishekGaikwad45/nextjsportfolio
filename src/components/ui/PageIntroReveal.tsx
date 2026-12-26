"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/**
 * Cinematic opening reveal: orbital AG monogram crest, clamped smooth
 * progress bar, and a center-out split-curtain exit into the Hero stage.
 */
export function PageIntroReveal() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      window.dispatchEvent(new Event("portfolio-intro-done"));
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let raf = 0;
    let start: number | null = null;
    let dismissTimer: ReturnType<typeof setTimeout> | null = null;
    const DURATION = 1050;

    const tick = (now: number) => {
      if (start === null) start = now;
      const t = Math.max(0, Math.min(1, (now - start) / DURATION));
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.round(eased * 100);

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${eased})`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${pct}%`;
      }

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        dismissTimer = setTimeout(() => {
          setVisible(false);
        }, 160);
      }
    };

    raf = requestAnimationFrame(tick);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setVisible(false);
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      cancelAnimationFrame(raf);
      if (dismissTimer) clearTimeout(dismissTimer);
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = "";
      const doneTimer = setTimeout(() => {
        window.dispatchEvent(new Event("portfolio-intro-done"));
      }, 420);
      return () => clearTimeout(doneTimer);
    }
  }, [visible]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio intro animation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1 }}
          transition={{ duration: 0.72 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
        >
          {/* Top Split Curtain */}
          <motion.div
            aria-hidden="true"
            initial={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.72, ease: [0.77, 0, 0.175, 1] }}
            className="absolute inset-x-0 top-0 h-1/2 bg-[var(--bg)] will-change-transform"
          />

          {/* Bottom Split Curtain */}
          <motion.div
            aria-hidden="true"
            initial={{ y: "0%" }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.72, ease: [0.77, 0, 0.175, 1] }}
            className="absolute inset-x-0 bottom-0 h-1/2 bg-[var(--bg)] will-change-transform"
          />

          {/* Subtle Center Horizon Glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.35 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background:
                "radial-gradient(circle at center, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0.05) 42%, transparent 72%)",
            }}
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full"
          />

          {/* Top Skip Control */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--muted)] md:px-10"
          >
            <span>Portfolio · {new Date().getFullYear()}</span>
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="rounded-full border border-[var(--line)] bg-[var(--surface)]/80 px-3.5 py-1 font-mono text-[10px] text-[var(--fg-soft)] backdrop-blur-md transition-colors hover:border-[#3b82f6]/60 hover:text-[var(--fg)]"
            >
              Skip [Esc]
            </button>
          </motion.div>

          {/* Center Orbital Crest & Name Reveal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06, filter: "blur(6px)" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center px-6 text-center"
          >
            {/* Animated Orbital Monogram Ring */}
            <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
              <motion.svg
                viewBox="0 0 100 100"
                className="absolute inset-0 h-full w-full -rotate-90"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  className="text-[var(--line)]"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                />
              </motion.svg>

              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-2.5 rounded-full border border-dashed border-[#3b82f6]/35"
              />

              <span className="font-mono text-xl font-bold tracking-widest text-[var(--fg)]">
                AG
              </span>
            </div>

            {/* Role Eyebrow */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-[#3b82f6]"
            >
              Full Stack Developer
            </motion.p>

            {/* Name */}
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.18,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-3xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl"
            >
              Abhishek{" "}
              <span className="bg-gradient-to-r from-[#3b82f6] to-[#60a5fa] bg-clip-text text-transparent">
                Gaikwad
              </span>
            </motion.h1>

            {/* Smooth Progress Capsule */}
            <div className="mt-7 flex w-56 flex-col items-center gap-2 sm:w-64">
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--line)]">
                <div
                  ref={barRef}
                  style={{ transform: "scaleX(0)" }}
                  className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#3b82f6] via-[#60a5fa] to-[#93c5fd] will-change-transform"
                />
              </div>
              <span
                ref={pctRef}
                className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-[var(--muted)]"
              >
                0%
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
