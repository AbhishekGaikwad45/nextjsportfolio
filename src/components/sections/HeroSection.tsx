"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowDownRight,
  Briefcase,
  FileText,
  Mail,
  MapPin,
  User,
} from "lucide-react";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { DotField } from "@/components/ui/DotField";
import { ScrambleText } from "@/components/ui/KineticText";
import { Magnetic } from "@/components/ui/Magnetic";
import { ResumeModal } from "@/components/ui/ResumeModal";
import { RotatingBadge } from "@/components/ui/RotatingBadge";
import { HERO_VIDEO_CONFIG } from "@/lib/heroVideo";
import { useTheme } from "@/lib/theme";
import type { Profile } from "@/types/portfolio";

const HERO_TECH_STACK = [
  "Python",
  "Flask",
  "Java",
  "Spring Boot",
  "React",
  "Next.js",
  "PostgreSQL",
] as const;

const SCENE_CHAPTERS = [
  "01 · Wide Workspace",
  "02 · Approach Desk",
  "03 · Open Laptop",
  "04 · Live Code",
] as const;

const WORK_LOCATIONS = ["JSW Dharmatar", "JSW JNPT"];

interface HeroSectionProps {
  profile: Profile;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const theme = useTheme();
  const { scrollToTarget } = useSmoothScroll();

  const [activeTechIdx, setActiveTechIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [introTrigger, setIntroTrigger] = useState(0);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  // Video-ready background state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoAvailable, setVideoAvailable] = useState(true);

  // Scroll parallax (pure GPU transform)
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const textParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -50]
  );
  const portraitParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : 75]
  );
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.18]);

  // GPU-composited mouse-following spotlight (translates pre-rendered radial div)
  const spotX = useMotionValue(-340);
  const spotY = useMotionValue(-340);
  const smoothSpotX = useSpring(spotX, { stiffness: 120, damping: 24, mass: 0.4 });
  const smoothSpotY = useSpring(spotY, { stiffness: 120, damping: 24, mass: 0.4 });

  // 3D tilt motion values for portrait card
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const springConfig = { stiffness: 200, damping: 24, mass: 0.6 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);
  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);

  // 360-degree portrait spin when PullCord flips Dark <-> Light
  const spinControls = useAnimationControls();
  const firstThemeMount = useRef(true);
  useEffect(() => {
    if (firstThemeMount.current) {
      firstThemeMount.current = false;
      return;
    }
    if (prefersReducedMotion) return;
    spinControls.set({ rotateY: 0 });
    void spinControls.start({
      rotateY: 360,
      transition: { duration: 1.15, ease: [0.22, 1, 0.36, 1] },
    });
  }, [theme, prefersReducedMotion, spinControls]);

  // Sequence chapter indicator & animated tech highlight
  useEffect(() => {
    if (prefersReducedMotion) return;
    const techTimer = window.setInterval(() => {
      setActiveTechIdx((prev) => (prev + 1) % HERO_TECH_STACK.length);
    }, 1800);
    const sceneTimer = window.setInterval(() => {
      setSceneIdx((prev) =>
        prev < SCENE_CHAPTERS.length - 1 ? prev + 1 : prev
      );
    }, 2400);

    return () => {
      window.clearInterval(techTimer);
      window.clearInterval(sceneTimer);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const onIntroDone = () => {
      setIntroTrigger((prev) => prev + 1);
      setSceneIdx(0);
      if (videoRef.current && videoAvailable && !prefersReducedMotion) {
        videoRef.current.currentTime = 0;
        void videoRef.current.play().catch(() => {});
      }
    };
    window.addEventListener("portfolio-intro-done", onIntroDone);
    return () => window.removeEventListener("portfolio-intro-done", onIntroDone);
  }, [prefersReducedMotion, videoAvailable]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    spotX.set(e.clientX - rect.left - 300);
    spotY.set(e.clientY - rect.top - 300);
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    pointerX.set(Math.max(0, Math.min(1, x)));
    pointerY.set(Math.max(0, Math.min(1, y)));
  };

  const handleCardPointerLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  const rawName = (profile.name || "Abhishek Gaikwad").trim();
  const nameParts = rawName.split(/\s+/);
  const firstName = nameParts[0] || "Abhishek";
  const lastName = nameParts.slice(1).join(" ") || "Gaikwad";
  const isLight = theme === "light";

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerMove={handleHeroPointerMove}
      className="section-horizon relative flex min-h-screen items-center overflow-hidden bg-[var(--bg)]"
    >
      {/* 1. Full-Screen Cinematic Workspace Video / Smooth GPU Push-In Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { scale: 1 }}
          animate={prefersReducedMotion ? undefined : { scale: 1.07 }}
          transition={
            prefersReducedMotion
              ? undefined
              : {
                  duration: 18,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                }
          }
          className="relative h-full w-full will-change-transform"
        >
          <Image
            src={HERO_VIDEO_CONFIG.poster}
            alt=""
            fill
            priority
            sizes="100vw"
            className={`object-cover object-center ${
              isLight
                ? "opacity-10 brightness-110 contrast-95 saturate-50"
                : "opacity-25 brightness-75 contrast-125 saturate-50"
            }`}
          />

          {videoAvailable && (
            <video
              ref={videoRef}
              src={HERO_VIDEO_CONFIG.src}
              poster={HERO_VIDEO_CONFIG.poster}
              autoPlay={!prefersReducedMotion}
              muted
              loop={HERO_VIDEO_CONFIG.loop}
              playsInline
              preload="metadata"
              onLoadedData={() => setVideoAvailable(true)}
              onError={() => setVideoAvailable(false)}
              className={`absolute inset-0 h-full w-full object-cover ${
                isLight ? "opacity-15" : "opacity-55"
              }`}
            />
          )}
        </motion.div>

        {/* Warm desk key light + cool ambient rim lighting */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_42%,rgba(245,158,11,0.14),transparent_52%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_24%_22%,rgba(59,130,246,0.15),transparent_58%)]" />

        {/* Cinema scrims (Light / Dark) */}
        <div
          className={`absolute inset-0 bg-gradient-to-r ${
            isLight
              ? "from-[#f8f7f4]/95 via-[#f8f7f4]/80 to-[#f8f7f4]/50"
              : "from-[#08080a]/95 via-[#08080a]/78 to-[#08080a]/45"
          }`}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t ${
            isLight
              ? "from-[#f8f7f4] via-transparent to-[#f8f7f4]/75"
              : "from-[#08080a] via-transparent to-[#08080a]/70"
          }`}
        />
      </div>

      {/* Interactive particle field & GPU-composited mouse spotlight */}
      <DotField />
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            x: smoothSpotX,
            y: smoothSpotY,
            background:
              "radial-gradient(circle at center, rgba(245, 158, 11, 0.12) 0%, rgba(59, 130, 246, 0.11) 38%, transparent 70%)",
          }}
          className="pointer-events-none absolute left-0 top-0 z-0 h-[600px] w-[600px] will-change-transform"
        />
      )}

      {/* 2. Main Cinematic Content Stage */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-20 pt-24 sm:px-6 sm:pb-24 sm:pt-28 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: textParallaxY, opacity: heroOpacity }
            }
            className="will-change-transform lg:col-span-7"
          >
            {/* Status & Scene Chapter Bar */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 flex flex-wrap items-center gap-2.5"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)]/90 px-3.5 py-1.5 text-xs font-medium text-[var(--fg-soft)] shadow-sm backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                <Briefcase className="h-3.5 w-3.5 text-[#3b82f6]" />
                <span>Software Developer · JSW Infrastructure</span>
              </span>

              {/* <span className="hidden items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--muted)] sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
                {SCENE_CHAPTERS[sceneIdx]}
              </span> */}
            </motion.div>

            {/* Role Eyebrow */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-[#3b82f6] sm:text-xs"
            >
              {profile.title || "Full Stack Developer"} · Pune &amp; Navi Mumbai
            </motion.p>

            {/* Executive Editorial Display Title */}
            <h1 className="text-4xl font-bold tracking-[-0.03em] text-[var(--fg)] sm:text-5xl lg:text-6xl xl:text-[4.25rem] xl:leading-[1.06]">
              <span className="block overflow-hidden pb-0.5">
                <motion.span
                  key={`first-${introTrigger}`}
                  className="block"
                  initial={
                    prefersReducedMotion ? false : { y: "105%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <ScrambleText
                    text={firstName}
                    triggerKey={introTrigger}
                    delayMs={120}
                  />
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1.5">
                <motion.span
                  key={`last-${introTrigger}`}
                  className={`block bg-gradient-to-r bg-clip-text text-transparent ${
                    isLight
                      ? "from-[#2563eb] via-[#3b82f6] to-[#0284c7]"
                      : "from-[#93c5fd] via-[#3b82f6] to-[#60a5fa]"
                  }`}
                  initial={
                    prefersReducedMotion ? false : { y: "105%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <ScrambleText
                    text={lastName}
                    triggerKey={introTrigger}
                    delayMs={200}
                  />
                </motion.span>
              </span>
            </h1>

            {/* Executive Tagline & Value Proposition */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-4 max-w-xl space-y-2"
            >
              <p className="text-lg font-semibold tracking-tight text-[var(--fg)] sm:text-xl">
                Building digital experiences through clean, scalable code.
              </p>
              <p className="text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                Engineering enterprise web applications, RESTful APIs, and
                modern user interfaces across Python, Java, and the MERN stack.
              </p>
            </motion.div>

            {/* Clean Tech Pill Strip */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.38 }}
              className="mt-5 flex max-w-xl flex-wrap items-center gap-1.5"
              aria-label="Core technologies"
            >
              {HERO_TECH_STACK.map((tech, idx) => {
                const isActive = idx === activeTechIdx;
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => setActiveTechIdx(idx)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-all ${
                      isActive
                        ? "border-[#3b82f6]/50 bg-[#3b82f6]/15 font-semibold text-[#3b82f6] shadow-sm"
                        : "border-[var(--line)] bg-[var(--surface)]/75 text-[var(--muted)] hover:border-[#3b82f6]/35 hover:text-[var(--fg)]"
                    }`}
                  >
                    {tech}
                  </button>
                );
              })}
            </motion.div>
            {/* Primary Interactive CTAs */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.46,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <Magnetic>
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget("#projects");
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#3b82f6] px-5 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(59,130,246,0.65)] transition-colors hover:bg-[#2563eb] active:scale-[0.98]"
                >
                  <span>View My Work</span>
                  <ArrowDownRight className="h-4 w-4" />
                </a>
              </Magnetic>

              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={() => setIsResumeOpen(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#3b82f6]/40 bg-[#3b82f6]/10 px-5 text-sm font-semibold text-[#3b82f6] transition-colors hover:bg-[#3b82f6] hover:text-white active:scale-[0.98]"
                >
                  <FileText className="h-4 w-4" />
                  <span>View Resume</span>
                </button>
              </Magnetic>

              <Magnetic>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget("#about");
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)]/85 px-5 text-sm font-medium text-[var(--fg-soft)] shadow-sm transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)] active:scale-[0.98]"
                >
                  <User className="h-4 w-4 text-[#3b82f6]" />
                  <span>About Me</span>
                </a>
              </Magnetic>
            </motion.div>

            {/* Quick Socials & Video Scene Controls */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.54 }}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <div className="flex items-center gap-2">
                {profile.socialLinks?.github && (
                  <Magnetic strength={0.3}>
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)]/90 text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
                    >
                      <GitHubIcon className="h-4 w-4" />
                    </a>
                  </Magnetic>
                )}
                {profile.socialLinks?.linkedin && (
                  <Magnetic strength={0.3}>
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)]/90 text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
                    >
                      <LinkedInIcon className="h-4 w-4" />
                    </a>
                  </Magnetic>
                )}
                {profile.socialLinks?.email && (
                  <Magnetic strength={0.3}>
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.socialLinks.email)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Send email to ${profile.socialLinks.email}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)]/90 text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
                    >
                      <Mail className="h-4 w-4" />
                    </a>
                  </Magnetic>
                )}
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Personal Studio Portrait with lightweight GPU 3D Tilt & Theme Spin */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: portraitParallaxY, opacity: heroOpacity }
            }
            className="will-change-transform lg:col-span-5"
          >
            <motion.div
              initial={
                prefersReducedMotion ? false : { opacity: 0, scale: 0.95, y: 16 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ perspective: 1100 }}
              className="relative mx-auto max-w-[330px] sm:max-w-[365px] lg:max-w-[395px]"
            >
              {/* Static soft studio glow (no animated blur filter) */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    "radial-gradient(circle at center, rgba(59, 130, 246, 0.24) 0%, rgba(245, 158, 11, 0.08) 45%, transparent 72%)",
                }}
                className="pointer-events-none absolute -inset-6 -z-10"
              />

              <motion.div
                animate={spinControls}
                style={{ transformStyle: "preserve-3d" }}
              >
                <motion.div
                  ref={cardRef}
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={handleCardPointerLeave}
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          rotateX,
                          rotateY,
                          transformStyle: "preserve-3d",
                        }
                  }
                  className="group relative overflow-hidden rounded-3xl border border-[#3b82f6]/40 bg-[var(--surface)] p-2.5 shadow-[var(--shadow)] transition-colors hover:border-[#3b82f6]/70"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#09090b]">
                    <Image
                      src={profile.photoUrl}
                      alt={profile.name || "Abhishek Gaikwad"}
                      fill
                      priority
                      sizes="(max-width: 768px) 90vw, 400px"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                    />

                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#09090b] via-[#09090b]/85 to-transparent"
                    />

                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#60a5fa]">
                          JSW Infrastructure
                        </p>
                        <p className="text-sm font-bold text-white">
                          Full Stack Developer
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {WORK_LOCATIONS.map((loc) => (
                            <span
                              key={loc}
                              className="inline-flex items-center gap-1 rounded-full border border-[#3b82f6]/40 bg-[#09090b]/90 px-2.5 py-0.5 font-mono text-[10px] text-[#93c5fd]"
                            >
                              <MapPin className="h-2.5 w-2.5 text-[#3b82f6]" />
                              {loc}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-white/15 bg-[#09090b]/90 px-2.5 py-1 font-mono text-[11px] text-zinc-200">
                        2026–Present
                      </span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              <div className="absolute -left-5 -top-5 z-20 hidden sm:block">
                <RotatingBadge />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        resumeUrl={profile.resumeUrl}
      />
    </section>
  );
}
