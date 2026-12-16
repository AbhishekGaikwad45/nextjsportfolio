"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowDownRight,
  Briefcase,
  FileText,
  Mail,
  MapPin,
} from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { RoleTypewriter, ScrambleText } from "@/components/ui/KineticText";
import type { Profile } from "@/types/portfolio";

const ROTATING_ROLES = [
  "Python",
  "Flask",
  "Django",
  "React",
  "Next.js",
  "Java",
  "Spring",
  "Spring Boot",
];
const WORK_LOCATIONS = ["JSW Dharmatar", "JSW JNPT"];

interface HeroSectionProps {
  profile: Profile;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [introTrigger, setIntroTrigger] = useState(0);

  // Subtle 3D tilt motion values for profile photo
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [8, -8]);
  const rotateY = useTransform(smoothX, [0, 1], [-8, 8]);
  const glowX = useTransform(smoothX, [0, 1], [0, 100]);
  const glowY = useTransform(smoothY, [0, 1], [0, 100]);
  const spotlight = useMotionTemplate`radial-gradient(340px circle at ${glowX}% ${glowY}%, rgba(59, 130, 246, 0.22), transparent 65%)`;

  useEffect(() => {
    const onIntroDone = () => {
      setIntroTrigger((prev) => prev + 1);
    };
    window.addEventListener("portfolio-intro-done", onIntroDone);
    return () => window.removeEventListener("portfolio-intro-done", onIntroDone);
  }, []);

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

  const fullName = profile.name || "Abhishek Gaikwad";
  const nameParts = fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || "Abhishek";
  const lastName = nameParts.slice(1).join(" ") || "Gaikwad";

  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100vh-1rem)] items-center overflow-hidden border-b border-white/[0.08] bg-dev-grid"
    >
      {/* Ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#3b82f6]/12 blur-[120px]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Identity, Name Reveal, Rotating Roles, CTAs */}
          <div className="lg:col-span-7">
            {/* Current Role Pill */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mb-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-[#111115]/90 px-3.5 py-1.5 text-xs font-medium text-zinc-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3b82f6] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3b82f6]" />
              </span>
              <Briefcase className="h-3.5 w-3.5 text-[#3b82f6]" />
              <span>Python Full Stack Developer at JSW Infrastructure</span>
              <span className="font-mono text-[11px] text-zinc-500">
                2026–Present
              </span>
            </motion.div>

            {/* Name Text Reveal */}
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-[5.25rem] xl:leading-[1.03]">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  key={`first-${introTrigger}`}
                  className="block"
                  initial={
                    prefersReducedMotion ? false : { y: "105%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ScrambleText
                    text={firstName}
                    triggerKey={introTrigger}
                    delayMs={100}
                  />
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span
                  key={`last-${introTrigger}`}
                  className="block text-[#3b82f6]"
                  initial={
                    prefersReducedMotion ? false : { y: "105%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <ScrambleText
                    text={lastName}
                    triggerKey={introTrigger}
                    delayMs={220}
                  />
                </motion.span>
              </span>
            </h1>

            {/* Rotating Roles */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xl font-semibold text-zinc-200 sm:text-2xl lg:text-3xl"
            >
              <span className="text-zinc-400">Building with</span>
              <span
                className="relative inline-flex h-[1.45em] min-w-[9.5rem] items-center overflow-hidden rounded-lg border border-[#3b82f6]/30 bg-[#3b82f6]/10 px-3 font-mono text-[#60a5fa] sm:min-w-[12.5rem]"
                aria-live="polite"
              >
                <RoleTypewriter
                  roles={ROTATING_ROLES}
                  activeIndex={roleIndex}
                  onIndexChange={setRoleIndex}
                />
              </span>
              <span className="text-zinc-400">Full Stack</span>
            </motion.div>

            {/* Real Intro Bio Lines */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-6 max-w-2xl space-y-1.5 text-base leading-relaxed text-zinc-400 sm:text-lg"
            >
              {profile.introLines?.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </motion.div>

            {/* Primary Actions: Resume & Contact */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.36,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#3b82f6] px-6 text-sm font-semibold text-white shadow-[0_0_30px_-6px_rgba(59,130,246,0.65)] transition-all hover:-translate-y-0.5 hover:bg-[#2563eb]"
              >
                <FileText className="h-4 w-4" />
                <span>View Resume</span>
              </a>

              <a
                href="#contact"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/12 bg-[#111115] px-6 text-sm font-semibold text-zinc-100 transition-all hover:-translate-y-0.5 hover:border-[#3b82f6]/50 hover:bg-[#18181f]"
              >
                <span>Contact Me</span>
                <ArrowDownRight className="h-4 w-4 text-[#3b82f6]" />
              </a>
            </motion.div>

            {/* Role Pills + Social Quick Row */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.44 }}
              className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-6"
            >
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-400">
                {ROTATING_ROLES.map((role, idx) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleIndex(idx)}
                    className={`rounded-md px-2.5 py-1 transition-colors ${roleIndex === idx
                      ? "bg-[#3b82f6]/15 text-[#60a5fa] ring-1 ring-[#3b82f6]/40"
                      : "bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-200"
                      }`}
                  >
                    {role}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 sm:ml-auto">
                {profile.socialLinks?.github && (
                  <a
                    href={profile.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#111115] text-zinc-400 transition-colors hover:border-[#3b82f6]/40 hover:text-white"
                  >
                    <GitHubIcon className="h-4 w-4" />
                  </a>
                )}
                {profile.socialLinks?.linkedin && (
                  <a
                    href={profile.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#111115] text-zinc-400 transition-colors hover:border-[#3b82f6]/40 hover:text-white"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                  </a>
                )}
                {profile.socialLinks?.email && (
                  <a
                    href={`mailto:${profile.socialLinks.email}`}
                    aria-label="Email"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#111115] text-zinc-400 transition-colors hover:border-[#3b82f6]/40 hover:text-white"
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right Column: AI Studio Portrait with 3D Tilt & Orbital Glow Animations */}
          <div className="lg:col-span-5">
            <motion.div
              initial={
                prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 18 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ perspective: 1100 }}
              className="relative mx-auto max-w-sm lg:max-w-md"
            >
              {/* Animated pulsing cobalt halo behind card */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  animate={{
                    scale: [1, 1.05, 1],
                    opacity: [0.4, 0.72, 0.4],
                  }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.25rem] bg-gradient-to-tr from-[#3b82f6]/30 via-[#60a5fa]/10 to-[#3b82f6]/25 blur-2xl"
                />
              )}

              <motion.div
                ref={cardRef}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -7, 0] }
                }
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
                }
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                      rotateX,
                      rotateY,
                      transformStyle: "preserve-3d",
                    }
                }
                className="group relative overflow-hidden rounded-3xl border border-[#3b82f6]/30 bg-[#111115] p-[3px] shadow-2xl shadow-black/70"
              >
                {/* Animated rotating cobalt rim light around card border */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 8,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="pointer-events-none absolute -inset-[45%] -z-10 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_260deg,rgba(59,130,246,0.8)_320deg,rgba(147,197,253,0.95)_345deg,transparent_360deg)]"
                  />
                )}

                <div className="relative overflow-hidden rounded-[calc(1.5rem-3px)] bg-[#09090b] p-2.5">
                  {/* Specular pointer spotlight */}
                  {!prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      style={{ background: spotlight }}
                      className="pointer-events-none absolute inset-0 z-10 rounded-[calc(1.5rem-3px)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  )}

                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#09090b]">
                    <Image
                      src={profile.photoUrl}
                      alt={fullName}
                      fill
                      priority
                      sizes="(max-width: 768px) 90vw, 420px"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                    />

                    {/* Subtle animated vertical studio light sweep */}
                    {!prefersReducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        animate={{ y: ["-120%", "220%"] }}
                        transition={{
                          duration: 5.5,
                          repeat: Infinity,
                          repeatDelay: 2.5,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-[#60a5fa]/12 to-transparent"
                      />
                    )}

                    {/* High-contrast bottom scrim for crisp overlay text */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#09090b] via-[#09090b]/80 to-transparent"
                    />

                    <motion.div
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.35,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3"
                    >
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#60a5fa]">
                          JSW Infrastructure
                        </p>
                        <p className="text-sm font-bold text-white">
                          Python Full Stack Developer
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {WORK_LOCATIONS.map((loc, idx) => (
                            <motion.span
                              key={loc}
                              initial={
                                prefersReducedMotion
                                  ? false
                                  : { opacity: 0, scale: 0.9 }
                              }
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{
                                duration: 0.35,
                                delay: 0.45 + idx * 0.1,
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[#3b82f6]/40 bg-[#09090b]/85 px-2.5 py-0.5 font-mono text-[10px] text-[#93c5fd] backdrop-blur-md"
                            >
                              <MapPin className="h-2.5 w-2.5 text-[#3b82f6]" />
                              {loc}
                            </motion.span>
                          ))}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-white/15 bg-[#09090b]/85 px-2.5 py-1 font-mono text-[11px] text-zinc-200 backdrop-blur-md">
                        2026–Present
                      </span>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
