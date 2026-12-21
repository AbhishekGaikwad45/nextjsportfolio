"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const INTRO_NAME = "Abhishek Gaikwad";

/**
 * Opening sequence: updates counter & progress hairline directly via DOM refs
 * (zero React re-renders during the animation) and lifts using GPU transform.
 */
export function PageIntroReveal() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      window.dispatchEvent(new Event("portfolio-intro-done"));
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let raf = 0;
    let dismissTimer: ReturnType<typeof setTimeout> | null = null;
    const start = performance.now();
    const DURATION = 950;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.round(eased * 100);

      if (counterRef.current) {
        counterRef.current.textContent = String(pct).padStart(3, "0");
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${eased})`;
      }

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        dismissTimer = setTimeout(() => {
          setVisible(false);
        }, 120);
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
      }, 360);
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
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[var(--bg)] p-6 text-[var(--fg)] will-change-transform md:p-10"
        >
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
            <span>Portfolio</span>
            <div className="flex items-center gap-4">
              <span>©{new Date().getFullYear()}</span>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 font-mono text-[10px] text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/60 hover:text-[var(--fg)]"
              >
                Skip [Esc]
              </button>
            </div>
          </div>

          <div className="pointer-events-none relative flex flex-col items-center px-4 text-center">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.28em] text-[#3b82f6]">
              Full Stack Developer
            </p>

            <div className="flex flex-wrap justify-center overflow-hidden py-1 text-4xl font-extrabold tracking-tight sm:text-6xl">
              {INTRO_NAME.split("").map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.04 + idx * 0.018,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={
                    idx >= 9 ? "inline-block text-[#3b82f6]" : "inline-block"
                  }
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </div>

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                duration: 0.6,
                delay: 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 h-[2px] w-56 origin-center rounded-full bg-gradient-to-r from-transparent via-[#3b82f6] to-transparent sm:w-72"
            />
          </div>

          <div className="flex items-end justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
              Turning the lights on
            </span>
            <span
              ref={counterRef}
              className="font-mono text-5xl tabular-nums text-[var(--fg)] md:text-7xl"
            >
              000
            </span>
          </div>

          <div
            ref={barRef}
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#3b82f6] will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
