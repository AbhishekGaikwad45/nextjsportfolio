"use client";

import { motion, useReducedMotion } from "motion/react";
import { ProjectCarousel } from "@/components/carousel/ProjectCarousel";
import type { ProjectItem } from "@/types/portfolio";

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="projects"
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
              Selected Work
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-5xl">
              Featured Projects
            </h2>
          </div>
          <p className="font-mono text-xs text-[var(--muted)]">
            Interactive 3D showcase · {projects.length} projects
          </p>
        </motion.div>

        <ProjectCarousel projects={projects} />
      </div>
    </section>
  );
}
