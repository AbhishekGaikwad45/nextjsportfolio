"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Images,
  Maximize2,
  Pause,
  Play,
  UserCheck,
} from "lucide-react";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { ProjectModal } from "@/components/carousel/ProjectModal";
import type { ProjectItem } from "@/types/portfolio";

interface ProjectCarouselProps {
  projects: ProjectItem[];
}

function getCircularOffset(
  index: number,
  activeIndex: number,
  total: number
): number {
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [modalState, setModalState] = useState<{
    project: ProjectItem;
    shotIndex: number;
  } | null>(null);

  const dragX = useMotionValue(0);
  const dragRotateZ = useTransform(dragX, [-260, 0, 260], [-8, 0, 8]);
  const dragRotateY = useTransform(dragX, [-260, 0, 260], [14, 0, -14]);

  const dragDistanceRef = useRef(0);
  const total = projects.length;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const rotateCarousel = useCallback(
    (mode: "next" | "prev") => {
      if (total <= 1) return;
      setActiveIndex((prev) =>
        mode === "next" ? (prev + 1) % total : (prev - 1 + total) % total
      );
      animate(dragX, 0, {
        type: "spring",
        stiffness: 300,
        damping: 28,
      });
    },
    [dragX, total]
  );

  // Auto-rotate rounding cards every 2 seconds when active
  useEffect(() => {
    if (
      prefersReducedMotion ||
      !isAutoPlaying ||
      isHovered ||
      isDragging ||
      modalState ||
      total <= 1
    ) {
      return;
    }

    const timer = setTimeout(() => {
      rotateCarousel("next");
    }, 2000);

    return () => clearTimeout(timer);
  }, [
    activeIndex,
    isAutoPlaying,
    isDragging,
    isHovered,
    modalState,
    prefersReducedMotion,
    rotateCarousel,
    total,
  ]);

  const jumpToProject = (idx: number) => {
    if (idx === activeIndex) return;
    setActiveIndex(idx);
    animate(dragX, 0, {
      type: "spring",
      stiffness: 300,
      damping: 28,
    });
  };

  const handleDragStart = () => {
    dragDistanceRef.current = 0;
    setIsDragging(true);
  };

  const handleDrag = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    dragDistanceRef.current = Math.max(
      dragDistanceRef.current,
      Math.abs(info.offset.x)
    );
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsDragging(false);
    const passedThreshold =
      Math.abs(info.offset.x) > 75 || Math.abs(info.velocity.x) > 360;

    if (passedThreshold && total > 1) {
      rotateCarousel(info.offset.x < 0 ? "next" : "prev");
    } else {
      animate(dragX, 0, {
        type: "spring",
        stiffness: 420,
        damping: 28,
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (modalState) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      rotateCarousel("next");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      rotateCarousel("prev");
    } else if (e.key === "Enter" || e.key === " ") {
      const target = e.target as HTMLElement;
      if (target.tagName === "BUTTON" || target.tagName === "A") return;
      e.preventDefault();
      setModalState({ project: projects[activeIndex], shotIndex: 0 });
    }
  };

  if (total === 0) return null;

  const activeProject = projects[activeIndex];
  const activeShots = activeProject.resolvedScreenshots || [];

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-roledescription="carousel"
      aria-label="Featured projects rounding cards"
      className="focus:outline-none"
    >
      {/* TOP: 3D Rounding Cards Stage */}
      <div
        style={{ perspective: 1500 }}
        className="relative mx-auto flex h-[300px] w-full max-w-6xl items-center justify-center overflow-hidden px-2 select-none sm:h-[360px]"
      >
        {projects.map((proj, idx) => {
          const rel = getCircularOffset(idx, activeIndex, total);
          const absRel = Math.abs(rel);
          if (absRel > 2) return null;

          const isFront = rel === 0;
          const shots = proj.resolvedScreenshots || [];
          const coverShot = shots[0];

          // Curved orbital arc geometry (side cards curve cleanly back & down)
          const step1 = isCompact ? 115 : 270;
          const step2 = isCompact ? 195 : 460;
          const targetX =
            absRel === 0 ? 0 : Math.sign(rel) * (absRel === 1 ? step1 : step2);
          const targetY = absRel === 0 ? 0 : absRel === 1 ? 16 : 38;
          const targetScale = absRel === 0 ? 1 : absRel === 1 ? 0.78 : 0.6;
          const targetRotateY = absRel === 0 ? 0 : rel * -22;
          const targetRotateZ = absRel === 0 ? 0 : rel * 3;
          const targetOpacity = absRel === 0 ? 1 : absRel === 1 ? 0.72 : 0.34;
          const zIndex = 40 - absRel * 10;

          const loopShots =
            isFront && shots.length > 1 && !prefersReducedMotion
              ? [...shots, ...shots]
              : shots;
          const loopDuration = `${Math.max(shots.length * 4.5, 10)}s`;

          return (
            <motion.article
              key={proj.id}
              style={{
                zIndex,
                transformStyle: "preserve-3d",
              }}
              animate={{
                x: targetX,
                y: targetY,
                scale: targetScale,
                rotateY: targetRotateY,
                rotateZ: targetRotateZ,
                opacity: targetOpacity,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { type: "spring", stiffness: 220, damping: 26 }
              }
              className="absolute flex h-[255px] w-[88%] max-w-[540px] sm:h-[315px] sm:w-[520px]"
            >
              <motion.div
                style={{
                  x: isFront ? dragX : 0,
                  rotateZ: isFront ? dragRotateZ : 0,
                  rotateY: isFront ? dragRotateY : 0,
                  touchAction: isFront ? "pan-y" : "auto",
                }}
                drag={isFront && total > 1 ? "x" : false}
                dragElastic={0.5}
                dragMomentum={false}
                onDragStart={isFront ? handleDragStart : undefined}
                onDrag={isFront ? handleDrag : undefined}
                onDragEnd={isFront ? handleDragEnd : undefined}
                whileDrag={{ cursor: "grabbing" }}
                onClick={() => {
                  if (!isFront) {
                    jumpToProject(idx);
                  } else if (dragDistanceRef.current < 8) {
                    setModalState({ project: proj, shotIndex: 0 });
                  }
                }}
                className={`relative flex h-full w-full flex-col overflow-hidden rounded-3xl border bg-[#111115] shadow-2xl shadow-black/80 ${
                  isFront
                    ? "cursor-grab border-[#3b82f6]/55 ring-1 ring-[#3b82f6]/25"
                    : "cursor-pointer border-white/12 hover:border-[#3b82f6]/50"
                }`}
              >
                {/* Visual Screenshots Area */}
                <div className="relative h-full w-full overflow-hidden bg-zinc-950">
                  {isFront && shots.length > 1 && !prefersReducedMotion ? (
                    <div
                      className="animate-screenshot-round h-full items-center gap-3 px-3 pb-12 pt-3"
                      style={{
                        animationDuration: loopDuration,
                        animationPlayState:
                          isAutoPlaying && !modalState ? "running" : "paused",
                      }}
                    >
                      {loopShots.map((shot, sIdx) => {
                        const realIdx = sIdx % shots.length;
                        return (
                          <button
                            key={`${proj.id}-shot-${sIdx}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (dragDistanceRef.current < 8) {
                                setModalState({
                                  project: proj,
                                  shotIndex: realIdx,
                                });
                              }
                            }}
                            aria-label={`Open ${proj.title} screenshot ${realIdx + 1} in full view`}
                            className="group/shot relative h-full w-[280px] shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-zinc-900 transition-colors hover:border-[#3b82f6] sm:w-[375px]"
                          >
                            <Image
                              src={shot}
                              alt={`${proj.title} screenshot ${realIdx + 1}`}
                              fill
                              priority={realIdx < 2}
                              draggable={false}
                              sizes="(max-width: 640px) 280px, 375px"
                              className="pointer-events-none object-cover object-top transition-transform duration-300 group-hover/shot:scale-[1.03]"
                            />
                            <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/75 px-2.5 py-0.5 font-mono text-[10px] text-zinc-200 opacity-0 backdrop-blur-md transition-opacity group-hover/shot:opacity-100">
                              <Maximize2 className="h-2.5 w-2.5 text-[#3b82f6]" />
                              Full View
                            </span>
                            <span className="pointer-events-none absolute bottom-2 left-2 rounded-full border border-white/10 bg-black/70 px-2 py-0.5 font-mono text-[10px] text-zinc-300 backdrop-blur-md">
                              {realIdx + 1}/{shots.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : coverShot ? (
                    <Image
                      src={coverShot}
                      alt={`${proj.title} preview`}
                      fill
                      priority={isFront}
                      draggable={false}
                      sizes="(max-width: 768px) 88vw, 520px"
                      className="pointer-events-none object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-zinc-600">
                      No Preview
                    </div>
                  )}

                  {/* Clean bottom caption gradient — zero messy overlapping body text on side cards */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09090b] via-[#09090b]/80 to-transparent"
                  />

                  <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-white sm:text-base">
                      {proj.title}
                    </p>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-2.5 py-0.5 font-mono text-[11px] text-zinc-200 backdrop-blur-md">
                      <Images className="h-3 w-3 text-[#3b82f6]" />
                      {shots.length}
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.article>
          );
        })}
      </div>

      {/* BELOW: Active Project Info & Controls Panel */}
      <div className="mx-auto mt-6 max-w-4xl rounded-3xl border border-white/10 bg-[#111115] p-6 shadow-2xl shadow-black/50 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProject.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#60a5fa]">
                <span>Project Deck</span>
                <span className="text-zinc-600">/</span>
                <span className="text-zinc-400">
                  {String(activeIndex + 1).padStart(2, "0")} of{" "}
                  {String(total).padStart(2, "0")}
                </span>
              </div>

              {activeProject.role && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3b82f6]/35 bg-[#3b82f6]/10 px-3 py-1 font-mono text-xs text-[#60a5fa]">
                  <UserCheck className="h-3.5 w-3.5" />
                  {activeProject.role}
                </span>
              )}
            </div>

            <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {activeProject.title}
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-zinc-300 sm:text-base">
              {activeProject.description}
            </p>

            {/* Tech Stack & Action Links */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {activeProject.techStack?.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/[0.08] bg-[#09090b] px-2.5 py-1 font-mono text-xs text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {activeProject.liveLink && (
                  <a
                    href={activeProject.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#3b82f6]/15 px-4 text-xs font-semibold text-[#60a5fa] transition-colors hover:bg-[#3b82f6] hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open Live Site</span>
                  </a>
                )}
                {activeProject.githubLink && (
                  <a
                    href={activeProject.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/12 bg-[#09090b] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#3b82f6]/50 hover:text-white"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>View GitHub</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Controls Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => rotateCarousel("prev")}
              disabled={total <= 1}
              aria-label="Previous project"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#09090b] text-zinc-200 transition-colors hover:border-[#3b82f6]/60 hover:text-white disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => rotateCarousel("next")}
              disabled={total <= 1}
              aria-label="Next project"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#09090b] text-zinc-200 transition-colors hover:border-[#3b82f6]/60 hover:text-white disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              aria-label={
                isAutoPlaying ? "Pause image stream" : "Play image stream"
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/12 bg-[#09090b] px-3.5 text-xs font-medium text-zinc-300 transition-colors hover:border-[#3b82f6]/50 hover:text-white"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#3b82f6]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#3b82f6]" />
                  <span>Play</span>
                </>
              )}
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="flex flex-wrap items-center gap-2">
            {projects.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => jumpToProject(idx)}
                aria-label={`Show project ${idx + 1}: ${proj.title}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-8 bg-[#3b82f6]"
                    : "w-2 bg-zinc-700 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setModalState({ project: activeProject, shotIndex: 0 })
            }
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#3b82f6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2563eb]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Inspect ({activeShots.length})</span>
          </button>
        </div>
      </div>

      {/* Modal showing clicked screenshot in full + gallery */}
      <ProjectModal
        project={modalState?.project ?? null}
        initialShotIndex={modalState?.shotIndex ?? 0}
        onClose={() => setModalState(null)}
      />
    </div>
  );
}
