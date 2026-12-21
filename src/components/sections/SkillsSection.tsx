"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  Code2,
  Database,
  Layout,
  Server,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { groupSkills, type SkillCategory } from "@/lib/portfolio";
import type { ExperienceItem, Skills } from "@/types/portfolio";

interface SkillsSectionProps {
  skills: Skills;
  experience: ExperienceItem[];
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  languages: Code2,
  backend: Server,
  frontend: Layout,
  database: Database,
  tools: Wrench,
};

interface SkillCardProps {
  cat: SkillCategory;
  index: number;
  prefersReducedMotion: boolean | null;
}

function SkillCategoryCard({
  cat,
  index,
  prefersReducedMotion,
}: SkillCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const springCfg = { stiffness: 240, damping: 24, mass: 0.6 };
  const smoothX = useSpring(pointerX, springCfg);
  const smoothY = useSpring(pointerY, springCfg);

  const rotateX = useTransform(smoothY, [0, 1], [5, -5]);
  const rotateY = useTransform(smoothX, [0, 1], [-5, 5]);
  const glowX = useTransform(smoothX, [0, 1], [0, 100]);
  const glowY = useTransform(smoothY, [0, 1], [0, 100]);
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${glowX}% ${glowY}%, rgba(59, 130, 246, 0.2), transparent 65%)`;

  const Icon = CATEGORY_ICONS[cat.id] || Code2;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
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
    <div style={{ perspective: 1000 }}>
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 0.5,
          delay: index * 0.07,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={
          prefersReducedMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="group relative h-full overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)]/90 p-6 shadow-[var(--shadow)] backdrop-blur-sm transition-colors hover:border-[#3b82f6]/50"
      >
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}

        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ x: ["-100%", "200%"] }}
            transition={{
              duration: 4.5,
              delay: index * 0.8,
              repeat: Infinity,
              repeatDelay: 3,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute left-0 top-0 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#60a5fa]/70 to-transparent"
          />
        )}

        <div className="relative z-10">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3b82f6]/30 bg-[#3b82f6]/10 text-[#3b82f6] transition-transform duration-300 group-hover:scale-105">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-bold text-[var(--fg)]">{cat.label}</h3>
            </div>
            <span className="font-mono text-xs text-[var(--faint)]">
              {String(cat.items.length).padStart(2, "0")}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {cat.items.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--fg-soft)] transition-colors hover:!border-[#3b82f6]/60 hover:bg-[#3b82f6]/15 hover:text-[var(--fg)]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function SkillsSection({ skills, experience }: SkillsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const categories = groupSkills(skills, experience);

  return (
    <section
      id="skills"
      className="section-horizon relative py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
              Technical Stack
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-5xl">
              Skills &amp; Technologies
            </h2>
          </div>
          <p className="max-w-md text-sm text-[var(--muted)]">
            Core languages, frameworks, databases, and engineering tools across
            Python and JavaScript stacks.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => (
            <SkillCategoryCard
              key={cat.id}
              cat={cat}
              index={idx}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
