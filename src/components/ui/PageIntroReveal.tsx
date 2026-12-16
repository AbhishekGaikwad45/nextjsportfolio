"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const INTRO_NAME = "Abhishek Gaikwad";

export function PageIntroReveal() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dismissTimer = setTimeout(() => {
      setVisible(false);
    }, 1350);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setVisible(false);
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      clearTimeout(dismissTimer);
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("portfolio-intro-done"));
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
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
        >
          {/* Top Split Curtain */}
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 top-0 h-1/2 bg-[#09090b]"
          />

          {/* Bottom Split Curtain */}
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 bottom-0 h-1/2 bg-[#09090b]"
          />

          {/* Center Ambient Glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.5 }}
            className="pointer-events-none relative z-10 flex flex-col items-center px-6 text-center"
          >
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.28em] text-[#60a5fa]">
              Python Full Stack Developer
            </p>

            {/* Smooth Masked Letter-by-Letter Wave Rise */}
            <div className="flex flex-wrap justify-center overflow-hidden py-1 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {INTRO_NAME.split("").map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.48,
                    delay: 0.08 + idx * 0.025,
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

            {/* Razor Cobalt Horizon Line */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                duration: 0.75,
                delay: 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 h-[2px] w-56 origin-center rounded-full bg-gradient-to-r from-transparent via-[#3b82f6] to-transparent sm:w-72"
            />
          </motion.div>

          {/* Skip control */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute right-6 top-6 z-20 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-zinc-300 transition-colors hover:border-[#3b82f6]/60 hover:text-white"
          >
            Skip [Esc]
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

