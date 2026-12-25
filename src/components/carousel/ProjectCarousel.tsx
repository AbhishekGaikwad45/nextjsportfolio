"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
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

type BreakpointMode = "xs" | "mobile" | "tablet" | "desktop";

function normalizeAngle(deg: number): number {
  return ((((deg % 360) + 540) % 360) - 180);
}

interface RingCardProps {
  project: ProjectItem;
  index: number;
  total: number;
  radius: number;
  ringRotation: MotionValue<number>;
  cardWidth: number;
  cardHeight: number;
  isFront: boolean;
  isPaused: boolean;
  prefersReducedMotion: boolean | null;
  onHoverChange: (hovered: boolean) => void;
  onSelect: (project: ProjectItem, shotIndex: number) => void;
}

function RingCard({
  project,
  index,
  total,
  radius,
  ringRotation,
  cardWidth,
  cardHeight,
  isFront,
  isPaused,
  prefersReducedMotion,
  onHoverChange,
  onSelect,
}: RingCardProps) {
  const baseAngle = (360 / Math.max(total, 1)) * index;
  const shots = project.resolvedScreenshots || [];
  const [shotIdx, setShotIdx] = useState(0);

  // Cycle through project screenshots every 3 seconds when active/playing
  useEffect(() => {
    if (prefersReducedMotion || isPaused || shots.length <= 1) return;
    const interval = setInterval(() => {
      setShotIdx((prev) => (prev + 1) % shots.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isPaused, prefersReducedMotion, shots.length]);

  const frontFactor = useTransform(ringRotation, (rot) => {
    const eff = normalizeAngle(baseAngle + rot);
    return Math.max(0, Math.cos((eff * Math.PI) / 180));
  });

  const scale = useTransform(frontFactor, [0, 1], [0.85, 1.12]);
  const opacity = useTransform(frontFactor, [0, 1], [0.38, 1]);

  const currentShot = shots[shotIdx % Math.max(shots.length, 1)];

  return (
    <div
      style={{
        width: cardWidth,
        height: cardHeight,
        marginLeft: -cardWidth / 2,
        marginTop: -cardHeight / 2,
        transform: `rotateY(${baseAngle}deg) translateZ(${radius}px)`,
        transformStyle: "preserve-3d",
      }}
      className="absolute left-1/2 top-1/2"
    >
      <motion.article
        style={{
          scale: prefersReducedMotion ? (isFront ? 1.08 : 0.88) : scale,
          opacity: prefersReducedMotion ? (isFront ? 1 : 0.45) : opacity,
          transformStyle: "preserve-3d",
        }}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        onClick={() => onSelect(project, shotIdx)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(project, shotIdx);
          }
        }}
        aria-label={`Inspect ${project.title}`}
        className={`group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-[#111115] transition-colors duration-300 focus:outline-none ${
          isFront
            ? "border-[#3b82f6]/70 shadow-[0_24px_60px_-12px_rgba(59,130,246,0.45)] ring-1 ring-[#3b82f6]/35"
            : "border-white/15 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] hover:border-[#3b82f6]/55"
        }`}
      >
        <div className="relative h-full w-full overflow-hidden bg-zinc-950">
          {currentShot ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${project.id}-${shotIdx}`}
                initial={prefersReducedMotion ? false : { opacity: 0.4 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0.4 }}
                transition={{ duration: 0.35 }}
                className="relative h-full w-full"
              >
                <Image
                  src={currentShot}
                  alt={`${project.title} preview ${shotIdx + 1}`}
                  fill
                  priority={index < 3}
                  draggable={false}
                  sizes="(max-width: 640px) 185px, (max-width: 1024px) 230px, 280px"
                  className="pointer-events-none object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-xs text-zinc-600">
              No Preview
            </div>
          )}

          {/* Top subtle badge on hover / front */}
          <div
            className={`pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/75 px-2 py-0.5 font-mono text-[10px] text-zinc-200 backdrop-blur-md transition-opacity ${
              isFront ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            <Maximize2 className="h-2.5 w-2.5 text-[#3b82f6]" />
            <span>Details</span>
          </div>

          {/* Bottom gradient & project title */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09090b] via-[#09090b]/85 to-transparent"
          />

          <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
            <p className="truncate text-xs font-bold text-white sm:text-sm">
              {project.title}
            </p>
            {shots.length > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-black/75 px-2 py-0.5 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
                <Images className="h-2.5 w-2.5 text-[#3b82f6]" />
                {shots.length}
              </span>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [breakpoint, setBreakpoint] = useState<BreakpointMode>("desktop");
  const [modalState, setModalState] = useState<{
    project: ProjectItem;
    shotIndex: number;
  } | null>(null);

  const ringRotation = useMotionValue(0);
  const galleryRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(galleryRef, { once: true, amount: 0.25 });
  const isIntroSpinningRef = useRef(false);
  const hasRunIntroRef = useRef(false);
  const activeIndexRef = useRef(0);
  const dragStartRotRef = useRef(0);
  const dragMovedRef = useRef(false);
  const total = projects.length;

  // Perform 6 fast 360-degree rounds when first scrolled into view, then settle into showcase
  useEffect(() => {
    if (
      !isInView ||
      hasRunIntroRef.current ||
      prefersReducedMotion ||
      total <= 1
    ) {
      return;
    }
    hasRunIntroRef.current = true;
    isIntroSpinningRef.current = true;

    const controls = animate(ringRotation, -360 * 6, {
      duration: 2.8,
      ease: [0.16, 1, 0.3, 1],
      onComplete: () => {
        isIntroSpinningRef.current = false;
      },
    });

    return () => {
      controls.stop();
      isIntroSpinningRef.current = false;
    };
  }, [isInView, prefersReducedMotion, ringRotation, total]);

  useEffect(() => {
    const updateBreakpoint = () => {
      const w = window.innerWidth;
      if (w < 420) setBreakpoint("xs");
      else if (w < 640) setBreakpoint("mobile");
      else if (w < 1024) setBreakpoint("tablet");
      else setBreakpoint("desktop");
    };
    updateBreakpoint();
    window.addEventListener("resize", updateBreakpoint);
    return () => window.removeEventListener("resize", updateBreakpoint);
  }, []);

  // Track whichever project is currently closest to the front (0 deg)
  useMotionValueEvent(ringRotation, "change", (latest) => {
    if (total <= 1) return;
    let closestIdx = 0;
    let smallestAbs = Infinity;
    const step = 360 / total;
    for (let i = 0; i < total; i++) {
      const eff = Math.abs(normalizeAngle(i * step + latest));
      if (eff < smallestAbs) {
        smallestAbs = eff;
        closestIdx = i;
      }
    }
    if (closestIdx !== activeIndexRef.current) {
      activeIndexRef.current = closestIdx;
      setActiveIndex(closestIdx);
    }
  });

  // Continuous smooth 360-degree 3D rotation
  const isPaused =
    Boolean(prefersReducedMotion) ||
    !isAutoPlaying ||
    isHovered ||
    isDragging ||
    Boolean(modalState) ||
    total <= 1;

  useAnimationFrame((_, delta) => {
    if (isPaused || isIntroSpinningRef.current) return;
    // ~14 deg/sec -> smooth continuous 3D circular rotation
    const degreesPerMs = 14 / 1000;
    ringRotation.set(ringRotation.get() - delta * degreesPerMs);
  });

  const rotateToIndex = useCallback(
    (targetIdx: number) => {
      if (total <= 1) return;
      const step = 360 / total;
      const current = ringRotation.get();
      const desiredMod = -targetIdx * step;
      const diff = normalizeAngle(desiredMod - current);
      animate(ringRotation, current + diff, {
        type: "spring",
        stiffness: 160,
        damping: 24,
      });
      activeIndexRef.current = targetIdx;
      setActiveIndex(targetIdx);
    },
    [ringRotation, total]
  );

  const rotateCarousel = useCallback(
    (mode: "next" | "prev") => {
      if (total <= 1) return;
      const nextIdx =
        mode === "next"
          ? (activeIndexRef.current + 1) % total
          : (activeIndexRef.current - 1 + total) % total;
      rotateToIndex(nextIdx);
    },
    [rotateToIndex, total]
  );

  const handlePanStart = () => {
    dragMovedRef.current = false;
    dragStartRotRef.current = ringRotation.get();
    setIsDragging(true);
  };

  const handlePan = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (Math.abs(info.offset.x) > 6) {
      dragMovedRef.current = true;
    }
    ringRotation.set(dragStartRotRef.current + info.offset.x * 0.32);
  };

  const handlePanEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsDragging(false);
    if (Math.abs(info.velocity.x) > 120) {
      const projected = ringRotation.get() + info.velocity.x * 0.08;
      animate(ringRotation, projected, {
        type: "spring",
        stiffness: 120,
        damping: 22,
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

  // Responsive 3D ring geometry across xs, mobile, tablet, and desktop
  const cardWidth =
    breakpoint === "xs"
      ? 152
      : breakpoint === "mobile"
        ? 180
        : breakpoint === "tablet"
          ? 230
          : 280;
  const cardHeight =
    breakpoint === "xs"
      ? 114
      : breakpoint === "mobile"
        ? 135
        : breakpoint === "tablet"
          ? 165
          : 195;
  const radius =
    total <= 1
      ? 0
      : breakpoint === "xs"
        ? Math.max(118, Math.min(168, total * 26))
        : breakpoint === "mobile"
          ? Math.max(140, Math.min(205, total * 32))
          : breakpoint === "tablet"
            ? Math.max(200, Math.min(310, total * 44))
            : Math.max(265, Math.min(430, total * 56));
  const stagePerspective =
    breakpoint === "xs" ? 780 : breakpoint === "mobile" ? 950 : breakpoint === "tablet" ? 1200 : 1400;

  return (
    <div
      ref={galleryRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="3D rotating circular project gallery"
      className="focus:outline-none"
    >
      {/* TOP: 3D Circular Rotating Ring Stage */}
      <motion.div
        onPanStart={total > 1 ? handlePanStart : undefined}
        onPan={total > 1 ? handlePan : undefined}
        onPanEnd={total > 1 ? handlePanEnd : undefined}
        style={{
          perspective: stagePerspective,
          touchAction: "pan-y",
        }}
        className="relative mx-auto flex h-[240px] w-full max-w-6xl cursor-grab items-center justify-center overflow-hidden select-none active:cursor-grabbing min-[420px]:h-[275px] sm:h-[330px] lg:h-[390px]"
      >
        {/* Subtle cinematic radial glow beneath the 3D ring */}
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(59, 130, 246, 0.18) 0%, rgba(59, 130, 246, 0.05) 45%, transparent 72%)",
          }}
          className="pointer-events-none absolute inset-x-10 bottom-2 top-8 -z-10"
        />

        {/* Subtle circular orbital floor track */}
        <div
          aria-hidden="true"
          style={{
            width: radius * 2,
            height: radius * 2,
            transform: "rotateX(82deg) translateZ(-95px)",
          }}
          className="pointer-events-none absolute rounded-full border border-[#3b82f6]/15 shadow-[0_0_40px_rgba(59,130,246,0.12)]"
        />

        {/* 3D Ring Wrapper */}
        <motion.div
          style={{
            rotateX: -5,
            rotateY: ringRotation,
            transformStyle: "preserve-3d",
          }}
          className="relative h-full w-full"
        >
          {projects.map((proj, idx) => (
            <RingCard
              key={proj.id}
              project={proj}
              index={idx}
              total={total}
              radius={radius}
              ringRotation={ringRotation}
              cardWidth={cardWidth}
              cardHeight={cardHeight}
              isFront={idx === activeIndex}
              isPaused={isPaused}
              prefersReducedMotion={prefersReducedMotion}
              onHoverChange={setIsHovered}
              onSelect={(selectedProj, shotIndex) => {
                if (dragMovedRef.current) return;
                const selectedIdx = projects.findIndex(
                  (p) => p.id === selectedProj.id
                );
                if (selectedIdx >= 0 && selectedIdx !== activeIndexRef.current) {
                  rotateToIndex(selectedIdx);
                }
                setModalState({ project: selectedProj, shotIndex });
              }}
            />
          ))}
        </motion.div>
      </motion.div>

      {/* BELOW: Active Project Info & Controls Panel */}
      <div className="mx-auto mt-5 max-w-4xl rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] sm:mt-6 sm:p-6 lg:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProject.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }
            }
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
                <span>3D Ring Showcase</span>
                <span className="text-[var(--faint)]">/</span>
                <span className="text-[var(--muted)]">
                  {String(activeIndex + 1).padStart(2, "0")} of{" "}
                  {String(total).padStart(2, "0")}
                </span>
              </div>

              {activeProject.role && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3b82f6]/35 bg-[#3b82f6]/10 px-3 py-1 font-mono text-xs text-[#3b82f6]">
                  <UserCheck className="h-3.5 w-3.5" />
                  {activeProject.role}
                </span>
              )}
            </div>

            <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl">
              {activeProject.title}
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-soft)] sm:text-base">
              {activeProject.description}
            </p>

            {/* Tech Stack & Action Links */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {activeProject.techStack?.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--line)] bg-[var(--chip-bg)] px-2.5 py-1 font-mono text-xs text-[var(--fg-soft)]"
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
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#3b82f6]/15 px-4 text-xs font-semibold text-[#3b82f6] transition-colors hover:bg-[#3b82f6] hover:text-white"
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
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] px-4 text-xs font-semibold text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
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
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => rotateCarousel("prev")}
              disabled={total <= 1}
              aria-label="Previous project"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/60 hover:text-[var(--fg)] disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => rotateCarousel("next")}
              disabled={total <= 1}
              aria-label="Next project"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/60 hover:text-[var(--fg)] disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              aria-label={
                isAutoPlaying ? "Pause 3D ring rotation" : "Play 3D ring rotation"
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] px-3.5 text-xs font-medium text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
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
                onClick={() => rotateToIndex(idx)}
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
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#3b82f6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2563eb] sm:w-auto"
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
