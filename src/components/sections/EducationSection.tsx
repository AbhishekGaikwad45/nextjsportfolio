"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Calendar, GraduationCap, Landmark, Sparkles } from "lucide-react";
import type { EducationItem } from "@/types/portfolio";

interface EducationSectionProps {
  education: EducationItem[];
}

interface EducationCardProps {
  edu: EducationItem;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  prefersReducedMotion: boolean | null;
}

function EducationCard({
  edu,
  index,
  isSelected,
  onSelect,
  prefersReducedMotion,
}: EducationCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const springCfg = { stiffness: 240, damping: 24, mass: 0.6 };
  const smoothX = useSpring(pointerX, springCfg);
  const smoothY = useSpring(pointerY, springCfg);

  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);
  const glowX = useTransform(smoothX, [0, 1], [0, 100]);
  const glowY = useTransform(smoothY, [0, 1], [0, 100]);
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${glowX}% ${glowY}%, rgba(59, 130, 246, 0.2), transparent 65%)`;

  const isCurrent = edu.year?.toLowerCase().includes("present");

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    pointerX.set(Math.max(0, Math.min(1, x)));
    pointerY.set(Math.max(0, Math.min(1, y)));
  };

  const handlePointerLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return (
    <div style={{ perspective: 1100 }} className="relative">
      {/* Node marker aligned to top pathway on desktop */}
      <div
        aria-hidden="true"
        className="mb-5 hidden items-center gap-3 md:flex"
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-[#3b82f6]/50 bg-[var(--surface)] font-mono text-[11px] font-bold text-[#3b82f6]">
          {!prefersReducedMotion && isCurrent && (
            <motion.span
              animate={{ scale: [1, 1.85], opacity: [0.75, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-[#3b82f6]"
            />
          )}
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--muted)]">
          {isCurrent ? "Current Degree" : "Completed Milestone"}
        </span>
      </div>

      <motion.article
        ref={cardRef}
        onClick={onSelect}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        initial={
          prefersReducedMotion
            ? false
            : { opacity: 0, y: 30, rotateX: 16, scale: 0.96 }
        }
        whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{
          duration: 0.6,
          delay: index * 0.14,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={
          prefersReducedMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border bg-[var(--surface)] p-6 shadow-[var(--shadow)] transition-colors sm:p-8 ${
          isSelected
            ? "border-[#3b82f6]/60 ring-1 ring-[#3b82f6]/25"
            : "border-[var(--line)] hover:border-[#3b82f6]/45"
        }`}
      >
        {/* Pointer Spotlight */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}

        {/* Animated Top Progress Light Sweep */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ x: ["-100%", "200%"] }}
            transition={{
              duration: 4.5,
              delay: index * 1.4,
              repeat: Infinity,
              repeatDelay: 2.5,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute left-0 top-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-[#60a5fa] to-transparent"
          />
        )}

        {/* Large Background Step Number */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 right-5 font-mono text-7xl font-extrabold text-[var(--fg)]/[0.04] transition-colors group-hover:text-[#3b82f6]/[0.08]"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="relative z-10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <motion.span
              whileHover={
                prefersReducedMotion ? undefined : { rotate: -8, scale: 1.08 }
              }
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#3b82f6]/35 bg-[#3b82f6]/10 text-[#3b82f6]"
            >
              <GraduationCap className="h-6 w-6" />
            </motion.span>

            <div className="flex items-center gap-2">
              {isCurrent && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3b82f6]/40 bg-[#3b82f6]/15 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#3b82f6]">
                  <Sparkles className="h-3 w-3 text-[#3b82f6]" />
                  Pursuing
                </span>
              )}
              {edu.year && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 font-mono text-xs text-[var(--fg-soft)]">
                  <Calendar className="h-3.5 w-3.5 text-[#3b82f6]" />
                  {edu.year}
                </span>
              )}
            </div>
          </div>

          <h3 className="mt-5 text-xl font-bold text-[var(--fg)] sm:text-2xl">
            {edu.degree.trim()}
          </h3>

          <p className="mt-2 inline-flex items-start gap-2 text-sm font-medium text-[var(--fg-soft)] sm:text-base">
            <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-[#3b82f6]" />
            <span>{edu.institution.trim()}</span>
          </p>

          {edu.details?.trim() && (
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              {edu.details}
            </p>
          )}
        </div>
      </motion.article>
    </div>
  );
}

export function EducationSection({ education }: EducationSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(
    education[education.length - 1]?.id ?? null
  );

  if (!education || education.length === 0) return null;

  return (
    <section
      id="education"
      className="section-horizon relative overflow-hidden py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
              Academic Background
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-5xl">
              Education
            </h2>
          </div>
          <p className="font-mono text-xs text-[var(--muted)]">
            Academic progression · {education.length} milestones
          </p>
        </div>

        {/* Animated Progression Connector Bar (Desktop) */}
        {education.length > 1 && (
          <div
            aria-hidden="true"
            className="relative mb-3 hidden h-[2px] w-full overflow-hidden rounded-full bg-[var(--line)] md:block"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full origin-left bg-gradient-to-r from-[#3b82f6]/40 via-[#3b82f6] to-[#93c5fd]"
            />
            {!prefersReducedMotion && (
              <motion.div
                animate={{ x: ["-10%", "110%"] }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute top-0 h-full w-24 bg-gradient-to-r from-transparent via-white/80 to-transparent"
              />
            )}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {education.map((edu, idx) => (
            <EducationCard
              key={edu.id}
              edu={edu}
              index={idx}
              isSelected={selectedId === edu.id}
              onSelect={() => setSelectedId(edu.id)}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
