"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  Code2,
  Database,
  Layout,
  Server,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { groupSkills } from "@/lib/portfolio";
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

export function SkillsSection({ skills, experience }: SkillsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const categories = groupSkills(skills, experience);

  return (
    <section
      id="skills"
      className="relative border-b border-white/[0.08] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
              Technical Stack
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Skills &amp; Technologies
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Core languages, frameworks, databases, and engineering tools across
            Python and JavaScript stacks.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => {
            const Icon = CATEGORY_ICONS[cat.id] || Code2;
            return (
              <motion.div
                key={cat.id}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 20 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group rounded-3xl border border-white/10 bg-[#111115] p-6 transition-colors hover:border-[#3b82f6]/45"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3b82f6]/30 bg-[#3b82f6]/10 text-[#3b82f6]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-lg font-bold text-white">
                      {cat.label}
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-zinc-500">
                    {String(cat.items.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {cat.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-xs font-medium text-zinc-200 transition-colors group-hover:border-white/15 hover:!border-[#3b82f6]/60 hover:bg-[#3b82f6]/15 hover:text-white"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
