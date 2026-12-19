"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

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
        lenis.scrollTo(el as HTMLElement, { offset: -72 });
      }
    };

    document.addEventListener("click", handleAnchorClick);

    // Auto-showcase scroll from top to bottom on refresh (unless a hash target is requested)
    let autoScrollTimer: ReturnType<typeof setTimeout> | null = null;
    let isAutoScrolling = false;
    let autoScrollCancelled = Boolean(window.location.hash);

    const removeInteractionListeners = () => {
      window.removeEventListener("wheel", cancelAutoScroll);
      window.removeEventListener("touchstart", cancelAutoScroll);
      window.removeEventListener("pointerdown", cancelAutoScroll);
      window.removeEventListener("keydown", cancelAutoScroll);
    };

    function cancelAutoScroll() {
      if (autoScrollCancelled) return;
      autoScrollCancelled = true;
      if (autoScrollTimer) {
        clearTimeout(autoScrollTimer);
        autoScrollTimer = null;
      }
      if (isAutoScrolling) {
        isAutoScrolling = false;
        lenis.scrollTo(lenis.scroll, { immediate: true });
      }
      removeInteractionListeners();
    }

    if (!autoScrollCancelled) {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });

      window.addEventListener("wheel", cancelAutoScroll, { passive: true });
      window.addEventListener("touchstart", cancelAutoScroll, { passive: true });
      window.addEventListener("pointerdown", cancelAutoScroll, { passive: true });
      window.addEventListener("keydown", cancelAutoScroll, { passive: true });

      autoScrollTimer = setTimeout(() => {
        if (autoScrollCancelled) return;
        lenis.resize();
        const targetBottom = lenis.limit;
        if (targetBottom <= 0) {
          removeInteractionListeners();
          return;
        }

        isAutoScrolling = true;
        lenis.scrollTo(targetBottom, {
          duration: 22,
          // Gentle ease-in-out curve for readable top-to-bottom showcase scrolling
          easing: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
          lock: false,
          onComplete: () => {
            isAutoScrolling = false;
            removeInteractionListeners();
          },
        });
      }, 900);
    }

    return () => {
      if (autoScrollTimer) clearTimeout(autoScrollTimer);
      removeInteractionListeners();
      document.removeEventListener("click", handleAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
