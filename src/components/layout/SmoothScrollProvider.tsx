"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextValue {
  isAutoTour: boolean;
  toggleAutoTour: () => void;
  scrollToTarget: (target: number | string) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  isAutoTour: false,
  toggleAutoTour: () => {},
  scrollToTarget: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

const TOTAL_TOUR_SECONDS = 24;

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const autoTourActiveRef = useRef(false);
  const [isAutoTour, setIsAutoTour] = useState(false);

  const stopAutoTour = useCallback(() => {
    if (!autoTourActiveRef.current) return;
    autoTourActiveRef.current = false;
    setIsAutoTour(false);
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(lenis.scroll, { immediate: true });
    }
  }, []);

  const startAutoTourFromCurrent = useCallback(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    lenis.resize();
    const limit = lenis.limit;
    if (limit <= 0) return;

    // Restart from top if already near bottom
    if (lenis.scroll >= limit - 16) {
      lenis.scrollTo(0, { immediate: true });
    }

    const remainingRatio = Math.max(0.1, 1 - lenis.scroll / limit);
    const duration = Math.max(4, TOTAL_TOUR_SECONDS * remainingRatio);

    autoTourActiveRef.current = true;
    setIsAutoTour(true);

    lenis.scrollTo(limit, {
      duration,
      easing: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
      lock: false,
      onComplete: () => {
        autoTourActiveRef.current = false;
        setIsAutoTour(false);
      },
    });
  }, []);

  const toggleAutoTour = useCallback(() => {
    if (autoTourActiveRef.current) {
      stopAutoTour();
    } else {
      startAutoTourFromCurrent();
    }
  }, [startAutoTourFromCurrent, stopAutoTour]);

  const scrollToTarget = useCallback(
    (target: number | string) => {
      stopAutoTour();
      const lenis = lenisRef.current;

      if (typeof target === "number") {
        if (lenis) {
          lenis.scrollTo(target, { duration: 1.1 });
        } else {
          window.scrollTo({ top: target, behavior: "smooth" });
        }
        return;
      }

      const el = document.querySelector(target);
      if (!el) return;
      if (lenis) {
        lenis.scrollTo(el as HTMLElement, { offset: -76, duration: 1.1 });
      } else {
        el.scrollIntoView({ behavior: "smooth" });
      }
    },
    [stopAutoTour]
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Handle in-page anchor links smoothly via Lenis
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;

      const el = document.querySelector(hash);
      if (el) {
        event.preventDefault();
        stopAutoTour();
        lenis.scrollTo(el as HTMLElement, { offset: -76 });
      }
    };

    document.addEventListener("click", handleAnchorClick);

    let startDelayTimer: ReturnType<typeof setTimeout> | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelledOnLoad = Boolean(window.location.hash);
    let tourStarted = false;

    const removeBootListeners = () => {
      window.removeEventListener("wheel", cancelOnInteraction);
      window.removeEventListener("touchstart", cancelOnInteraction);
      window.removeEventListener("pointerdown", cancelOnInteraction);
      window.removeEventListener("keydown", cancelOnInteraction);
      window.removeEventListener("portfolio-intro-done", handleIntroDone);
    };

    function cancelOnInteraction(event: Event) {
      // Allow clicking the Auto-Tour HUD button without cancelling itself
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-autotour-control="true"]')) return;

      cancelledOnLoad = true;
      if (startDelayTimer) {
        clearTimeout(startDelayTimer);
        startDelayTimer = null;
      }
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      stopAutoTour();
    }

    function beginShowcaseTour() {
      if (cancelledOnLoad || tourStarted) return;
      tourStarted = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      startDelayTimer = setTimeout(() => {
        if (!cancelledOnLoad) {
          startAutoTourFromCurrent();
        }
      }, 450);
    }

    function handleIntroDone() {
      beginShowcaseTour();
    }

    if (!cancelledOnLoad) {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });

      window.addEventListener("wheel", cancelOnInteraction, { passive: true });
      window.addEventListener("touchstart", cancelOnInteraction, {
        passive: true,
      });
      window.addEventListener("pointerdown", cancelOnInteraction, {
        passive: true,
      });
      window.addEventListener("keydown", cancelOnInteraction, { passive: true });
      window.addEventListener("portfolio-intro-done", handleIntroDone, {
        once: true,
      });

      // Fallback in case PageIntroReveal is not mounted or skipped earlier
      fallbackTimer = setTimeout(beginShowcaseTour, 2100);
    }

    return () => {
      if (startDelayTimer) clearTimeout(startDelayTimer);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      removeBootListeners();
      document.removeEventListener("click", handleAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [startAutoTourFromCurrent, stopAutoTour]);

  return (
    <SmoothScrollContext.Provider
      value={{ isAutoTour, toggleAutoTour, scrollToTarget }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
}
