"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/theme";

/**
 * Lightweight interactive canvas dot matrix behind the Hero.
 * Batches background dots into a single draw path and only computes
 * per-dot displacement inside the active cursor radius for locked 60fps.
 */
export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const GAP = 42;
    const RADIUS = 155;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let dirty = true;
    const mouse = { x: -9999, y: -9999, active: false };
    let color = "96,165,250";

    const readColor = () => {
      const isLight = document.documentElement.dataset.theme === "light";
      color = isLight ? "37,99,235" : "96,165,250";
      dirty = true;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Batch all ambient dots into one path call
      ctx.fillStyle = `rgba(${color},0.11)`;
      ctx.beginPath();
      const nearDots: Array<{ x: number; y: number; alpha: number; size: number }> = [];

      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          if (mouse.active && !reduced) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < RADIUS * RADIUS) {
              const d = Math.sqrt(d2);
              const f = 1 - d / RADIUS;
              const push = f * f * 14;
              const px = x + (d ? (dx / d) * push : 0);
              const py = y + (d ? (dy / d) * push : 0);
              nearDots.push({
                x: px,
                y: py,
                alpha: 0.14 + f * 0.48,
                size: 1.0 + f * 1.9,
              });
              continue;
            }
          }
          ctx.moveTo(x + 1, y);
          ctx.arc(x, y, 1, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      for (let i = 0; i < nearDots.length; i++) {
        const pt = nearDots[i];
        ctx.fillStyle = `rgba(${color},${pt.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const loop = () => {
      raf = 0;
      if (!visible || !dirty) return;
      dirty = false;
      draw();
    };

    const scheduleDraw = () => {
      dirty = true;
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = mouse.y > -50 && mouse.y < h + 50;
      scheduleDraw();
    };

    const onLeave = () => {
      if (!mouse.active) return;
      mouse.active = false;
      scheduleDraw();
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && dirty) scheduleDraw();
    });
    io.observe(canvas);

    const mo = new MutationObserver(() => {
      readColor();
      scheduleDraw();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    readColor();
    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-85"
    />
  );
}
