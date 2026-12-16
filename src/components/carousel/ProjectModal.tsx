"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  UserCheck,
  X,
} from "lucide-react";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import type { ProjectItem } from "@/types/portfolio";

interface ProjectModalProps {
  project: ProjectItem | null;
  initialShotIndex?: number;
  onClose: () => void;
}

export function ProjectModal({
  project,
  initialShotIndex = 0,
  onClose,
}: ProjectModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [shotState, setShotState] = useState<{
    projectId: string | null;
    initialIndex: number;
    index: number;
  }>({ projectId: null, initialIndex: 0, index: 0 });

  const shotIndex =
    project &&
    shotState.projectId === project.id &&
    shotState.initialIndex === initialShotIndex
      ? shotState.index
      : initialShotIndex;

  const setShotIndex = useCallback(
    (updater: number | ((prev: number) => number)) => {
      if (!project) return;
      setShotState((prev) => {
        const current =
          prev.projectId === project.id && prev.initialIndex === initialShotIndex
            ? prev.index
            : initialShotIndex;
        const next = typeof updater === "function" ? updater(current) : updater;
        return {
          projectId: project.id,
          initialIndex: initialShotIndex,
          index: next,
        };
      });
    },
    [project, initialShotIndex]
  );

  useEffect(() => {
    if (!project) return;

    const shots = project.resolvedScreenshots || [];
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight" && shots.length > 1) {
        setShotIndex((prev) => (prev + 1) % shots.length);
      } else if (e.key === "ArrowLeft" && shots.length > 1) {
        setShotIndex((prev) => (prev - 1 + shots.length) % shots.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose, setShotIndex]);

  const shots = project?.resolvedScreenshots || [];
  const activeShot = shots[shotIndex] || shots[0];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, scale: 0.95, y: 16 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/12 bg-[#111115] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {project.role && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3b82f6]/30 bg-[#3b82f6]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#60a5fa]">
                      <UserCheck className="h-3 w-3" />
                      {project.role}
                    </span>
                  )}
                  <span className="font-mono text-xs text-zinc-500">
                    {shots.length} screenshot{shots.length === 1 ? "" : "s"}
                  </span>
                </div>
                <h3
                  id="project-modal-title"
                  className="mt-1.5 text-xl font-bold text-white sm:text-2xl"
                >
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto p-5 sm:p-7">
              {/* Main Screenshot Viewer (Full View) */}
              {activeShot && (
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
                  <div className="relative h-[52vh] min-h-[260px] w-full sm:h-[62vh]">
                    <Image
                      src={activeShot}
                      alt={`${project.title} screenshot ${shotIndex + 1}`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 92vw, 860px"
                      className="object-contain p-2"
                    />
                  </div>

                  {shots.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setShotIndex(
                            (prev) => (prev - 1 + shots.length) % shots.length
                          )
                        }
                        aria-label="Previous screenshot"
                        className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-[#3b82f6] hover:bg-[#3b82f6]"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setShotIndex((prev) => (prev + 1) % shots.length)
                        }
                        aria-label="Next screenshot"
                        className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-[#3b82f6] hover:bg-[#3b82f6]"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>

                      <div className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono text-xs text-zinc-200 backdrop-blur-md">
                        {shotIndex + 1} / {shots.length}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* All Screenshots Thumbnail Strip */}
              {shots.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {shots.map((shot, idx) => (
                    <button
                      key={`${shot}-${idx}`}
                      type="button"
                      onClick={() => setShotIndex(idx)}
                      aria-label={`View screenshot ${idx + 1}`}
                      className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border transition-all ${
                        idx === shotIndex
                          ? "border-[#3b82f6] ring-2 ring-[#3b82f6]/40"
                          : "border-white/10 opacity-65 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={shot}
                        alt={`${project.title} thumbnail ${idx + 1}`}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Description */}
              <p className="mt-6 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {project.description}
              </p>

              {/* Tech Stack (only when available in project data) */}
              {project.techStack && project.techStack.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-zinc-400">
                    <Layers className="h-3.5 w-3.5 text-[#3b82f6]" />
                    Tech Stack
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Links */}
              {(project.liveLink || project.githubLink) && (
                <div className="mt-6 flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
                  {project.liveLink && (
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#3b82f6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2563eb]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Open Live Site</span>
                    </a>
                  )}
                  {project.githubLink && (
                    <a
                      href={project.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 text-sm font-semibold text-zinc-100 transition-colors hover:border-[#3b82f6]/50 hover:bg-white/[0.08]"
                    >
                      <GitHubIcon className="h-4 w-4" />
                      <span>View on GitHub</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
