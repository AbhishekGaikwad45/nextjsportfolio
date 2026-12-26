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
  Briefcase,
  Code2,
  Mail,
  MapPin,
  RotateCw,
  ShieldCheck,
} from "lucide-react";
import { useTheme } from "@/lib/theme";
import type { Profile } from "@/types/portfolio";

interface DeveloperIdCardProps {
  profile: Profile;
  locations: string[];
}

const CARD_STACK = [
  "Python",
  "Flask",
  "Django",
  "Java",
  "Spring Boot",
  "React",
  "Next.js",
  "PostgreSQL",
] as const;

/**
 * Interactive 3D Developer I-Card with hanging lanyard, brushed-metal clasp,
 * spring-damped pointer tilt, click-to-flip back details, and theme-switch spin.
 */
export function DeveloperIdCard({
  profile,
  locations,
}: DeveloperIdCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const theme = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  // Scroll-driven up-to-down full lanyard unroll (starting from About) + single 360° flip
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start 115%", "start 15%"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 22,
    mass: 0.55,
  });
  const dropY = useTransform(smoothScroll, [0, 0.55], [-160, 0]);
  const cardOpacity = useTransform(smoothScroll, [0, 0.2], [0, 1]);
  const lanyardScaleY = useTransform(smoothScroll, [0, 0.55], [0, 1]);
  const scrollFlipY = useTransform(smoothScroll, [0.45, 0.98], [0, 360]);

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const springConfig = { stiffness: 190, damping: 22, mass: 0.55 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  const tiltX = useTransform(smoothY, [0, 1], [8, -8]);
  const tiltY = useTransform(smoothX, [0, 1], [-9, 9]);
  const lanyardRotate = useTransform(smoothX, [0, 1], [2.5, -2.5]);

  // 360-degree turn whenever the PullCord switches Dark <-> Light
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
  const publicEmail = profile.socialLinks?.email || "abhishekgaikwad2766@gmail.com";

  return (
    <div
      ref={wrapperRef}
      className="relative mx-auto flex w-full max-w-[310px] flex-col items-center sm:max-w-[350px]"
    >
      {/* Soft radial studio aura (pure CSS gradient, no blur filter) */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle at center, rgba(59, 130, 246, 0.24) 0%, rgba(245, 158, 11, 0.08) 46%, transparent 72%)",
        }}
        className="pointer-events-none absolute -inset-8 top-10 -z-10"
      />

      {/* Full Woven Lanyard Strap + Metal Clasp */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: dropY,
                opacity: cardOpacity,
                rotateZ: lanyardRotate,
                transformOrigin: "top center",
              }
        }
        className="relative z-20 mt-2 flex select-none flex-col items-center lg:-mt-[300px]"
      >
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { scaleY: lanyardScaleY, transformOrigin: "top center" }
          }
          className="relative flex h-28 w-10 flex-col items-center justify-between overflow-hidden rounded-t-sm border-x border-white/15 bg-gradient-to-b from-transparent via-[#0f172a] to-[#172554] py-3 shadow-lg sm:h-36 lg:h-[360px] lg:py-4"
        >
          {/* Subtle woven stitching lines */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1 w-px border-l border-dashed border-[#60a5fa]/20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-1 w-px border-r border-dashed border-[#60a5fa]/20"
          />
          <span className="mt-10 font-mono text-[7px] font-bold tracking-[0.22em] text-[#93c5fd]/35">
            DEV·ID
          </span>
          <span className="font-mono text-[7px] font-bold tracking-[0.22em] text-[#93c5fd]/55">
            AG·2026
          </span>
          <span className="mb-0.5 font-mono text-[7px] font-bold tracking-[0.22em] text-[#93c5fd]/85">
            DEV·ID
          </span>
        </motion.div>
        <div className="h-3.5 w-12 rounded-sm border border-zinc-400/50 bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow-md" />
        <div className="-mt-0.5 h-3 w-4 rounded-b-full border border-zinc-400/60 bg-gradient-to-b from-zinc-300 to-zinc-500 shadow" />
      </motion.div>

      {/* 3D Interactive Card Stage */}
      <motion.div
        style={
          prefersReducedMotion
            ? { perspective: 1200 }
            : { perspective: 1200, y: dropY, opacity: cardOpacity }
        }
        className="-mt-2 w-full will-change-transform"
      >
        <motion.div
          style={
            prefersReducedMotion
              ? { transformStyle: "preserve-3d" }
              : { rotateY: scrollFlipY, transformStyle: "preserve-3d" }
          }
        >
          <motion.div
            animate={spinControls}
            style={{ transformStyle: "preserve-3d" }}
          >
          <motion.div
            ref={cardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onClick={() => setIsFlipped((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            aria-label={`${fullName} Developer ID Card. Click or press Enter to flip.`}
            style={
              prefersReducedMotion
                ? undefined
                : {
                    rotateX: tiltX,
                    rotateY: tiltY,
                    transformStyle: "preserve-3d",
                  }
            }
            className="relative w-full cursor-pointer select-none focus:outline-none"
          >
            {/* Flip Wrapper */}
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
              }
              style={{ transformStyle: "preserve-3d" }}
              className="relative h-[425px] w-full sm:h-[470px]"
            >
              {/* FRONT FACE */}
              <div
                style={{ backfaceVisibility: "hidden" }}
                className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-[#3b82f6]/45 bg-[var(--surface)] p-4 shadow-[var(--shadow)]"
              >
                <div className="mx-auto mb-2 flex h-3 w-16 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface-2)] shadow-inner">
                  <span className="h-1 w-10 rounded-full bg-[var(--line)]" />
                </div>

                <div className="flex items-center justify-between border-b border-[var(--line)] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#3b82f6]/15 font-mono text-[10px] font-bold text-[#3b82f6] ring-1 ring-[#3b82f6]/40">
                      AG
                    </span>
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg)]">
                        Developer I-Card
                      </p>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-[var(--muted)]">
                        JSW Infrastructure
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-emerald-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>

                <div className="relative my-3 flex-1 overflow-hidden rounded-2xl border border-[var(--line)] bg-[#09090b]">
                  <Image
                    src={profile.photoUrl}
                    alt={fullName}
                    fill
                    priority
                    sizes="(max-width: 768px) 86vw, 350px"
                    className="object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/30 to-transparent"
                  />
                  <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-100">
                    <ShieldCheck className="h-2.5 w-2.5 text-[#60a5fa]" />
                    Verified
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold tracking-tight text-[var(--fg)]">
                    {fullName}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-semibold text-[#3b82f6]">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>{profile.title || "Full Stack Developer"}</span>
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {locations.map((loc) => (
                      <span
                        key={loc}
                        className="inline-flex items-center gap-1 rounded-full border border-[#3b82f6]/35 bg-[#3b82f6]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#3b82f6]"
                      >
                        <MapPin className="h-2.5 w-2.5 text-[#3b82f6]" />
                        {loc}
                      </span>
                    ))}
                    <span className="ml-auto font-mono text-[10px] text-[var(--muted)]">
                      2026–Present
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[var(--line)] pt-2.5">
                  <div
                    aria-hidden="true"
                    className="flex h-4 items-center gap-[2px] opacity-60"
                  >
                    {[2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 2, 3, 1].map((w, i) => (
                      <span
                        key={i}
                        style={{ width: w }}
                        className="h-full rounded-[0.5px] bg-[var(--muted)]"
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--muted)]">
                    <RotateCw className="h-3 w-3 text-[#3b82f6]" />
                    Tap to flip
                  </span>
                </div>
              </div>

              {/* BACK FACE */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
                className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-[#3b82f6]/55 bg-[var(--surface)] p-5 shadow-[var(--shadow)]"
              >
                <div className="mx-auto mb-2 flex h-3 w-16 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface-2)] shadow-inner">
                  <span className="h-1 w-10 rounded-full bg-[var(--line)]" />
                </div>

                <div>
                  <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-[#3b82f6]">
                        Credentials &amp; Stack
                      </p>
                      <h4 className="mt-0.5 text-lg font-bold text-[var(--fg)]">
                        {fullName}
                      </h4>
                    </div>
                    <Code2 className="h-5 w-5 text-[#3b82f6]" />
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] p-3">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                        Role &amp; Organization
                      </p>
                      <p className="mt-1 font-semibold text-[var(--fg)]">
                        Software Developer · JSW Infrastructure
                      </p>
                      <p className="mt-0.5 text-[var(--fg-soft)]">
                        PortBird, PPE Management System &amp; Enterprise APIs
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                        Core Technologies
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {CARD_STACK.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-[var(--line)] bg-[var(--chip-bg)] px-2 py-1 font-mono text-[10px] text-[var(--fg-soft)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] p-3">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                        Contact
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[var(--fg)]">
                        <Mail className="h-3.5 w-3.5 text-[#3b82f6]" />
                        {publicEmail}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[var(--fg-soft)]">
                        <MapPin className="h-3.5 w-3.5 text-[#3b82f6]" />
                        Pune &amp; Navi Mumbai, India
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--line)] pt-3">
                  <span className="font-mono text-[10px] text-[var(--muted)]">
                    PASS · 2026
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#3b82f6]">
                    <RotateCw className="h-3 w-3" />
                    Tap for front
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

