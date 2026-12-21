"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { ArrowUp, Pause, Play } from "lucide-react";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";

const CHAPTERS = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export function CinematicHud() {
  const prefersReducedMotion = useReducedMotion();
  const { isAutoTour, toggleAutoTour, scrollToTarget } = useSmoothScroll();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const [activeId, setActiveId] = useState<string>("hero");
  const [showTopBtn, setShowTopBtn] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setShowTopBtn(latest > 0.08);
  });

  useEffect(() => {
    const elements = CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-38% 0px -46% 0px",
        threshold: [0, 0.2, 0.5, 0.8],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeIdx = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.id === activeId)
  );
  const activeChapter = CHAPTERS[activeIdx] || CHAPTERS[0];

  return (
    <>
      {/* Top hairline scroll-progress bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] origin-left bg-gradient-to-r from-[#3b82f6] via-[#60a5fa] to-[#93c5fd] shadow-[0_0_12px_rgba(59,130,246,0.8)]"
      />

      {/* Floating glass chapter bar (clears the hanging PullCord on the right) */}
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-30 flex justify-start pl-3 pr-[96px] md:justify-center md:px-[128px]">
        <nav
          aria-label="Portfolio chapters"
          className="pointer-events-auto flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)]/92 px-2 py-1.5 shadow-[var(--shadow)] backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            aria-label="Scroll to top"
            className="flex items-center gap-1.5 rounded-full bg-[#3b82f6]/15 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#3b82f6] transition-colors hover:bg-[#3b82f6]/25"
          >
            <span>AG</span>
            <span className="text-[var(--faint)]">/</span>
            <span className="text-[var(--fg-soft)]">
              {String(activeIdx + 1).padStart(2, "0")}
            </span>
          </button>

          {/* Desktop chapter pills with vertical dual-line rollover */}
          <div className="hidden items-center gap-0.5 md:flex">
            {CHAPTERS.map((chapter) => {
              const isActive = chapter.id === activeId;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => scrollToTarget(`#${chapter.id}`)}
                  aria-current={isActive ? "true" : undefined}
                  className={`group/link relative rounded-full px-3 py-1 text-xs font-medium transition-colors ${isActive
                    ? "text-white"
                    : "text-[var(--muted)] hover:text-[var(--fg)]"
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hud-active-chapter"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { type: "spring", stiffness: 360, damping: 30 }
                      }
                      className="absolute inset-0 -z-10 rounded-full bg-[#3b82f6] shadow-sm shadow-[#3b82f6]/40"
                    />
                  )}
                  <span className="relative block overflow-hidden">
                    <span className="block transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover/link:-translate-y-full">
                      {chapter.label}
                      <span
                        className="absolute left-0 top-full"
                        aria-hidden="true"
                      >
                        {chapter.label}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile active chapter readout + Contact shortcut */}
          <div className="flex items-center gap-1.5 md:hidden">
            <span className="px-2 font-mono text-[11px] text-[var(--fg-soft)]">
              {activeChapter.label}
            </span>
            <button
              type="button"
              onClick={() => scrollToTarget("#contact")}
              className="rounded-full bg-[#3b82f6] px-3 py-1 text-[11px] font-semibold text-white"
            >
              Contact
            </button>
          </div>
        </nav>
      </header>

      {/* Bottom-right Auto-Tour & Back-to-Top pill */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-30 flex items-center gap-2">
        {!prefersReducedMotion && (
          <button
            type="button"
            data-autotour-control="true"
            onClick={toggleAutoTour}
            aria-pressed={isAutoTour}
            aria-label={
              isAutoTour ? "Pause auto-tour scroll" : "Play auto-tour scroll"
            }
            className="pointer-events-auto inline-flex h-9 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)]/85 px-3.5 font-mono text-[11px] font-medium text-[var(--fg-soft)] shadow-[var(--shadow)] backdrop-blur-xl transition-colors hover:border-[#3b82f6]/55 hover:text-[var(--fg)]"
          >
            {isAutoTour ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3b82f6] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3b82f6]" />
                </span>
                <Pause className="h-3 w-3 text-[#3b82f6]" />
                <span>Touring</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 text-[#3b82f6]" />
                <span>Auto-Tour</span>
              </>
            )}
          </button>
        )}

        <AnimatePresence>
          {showTopBtn && (
            <motion.button
              type="button"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.85 }
              }
              transition={{ duration: 0.2 }}
              onClick={() => scrollToTarget(0)}
              aria-label="Back to top"
              className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]/85 text-[var(--fg-soft)] shadow-[var(--shadow)] backdrop-blur-xl transition-colors hover:border-[#3b82f6]/60 hover:bg-[#3b82f6] hover:text-white"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
