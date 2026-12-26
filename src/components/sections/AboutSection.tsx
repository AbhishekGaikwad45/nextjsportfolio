"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Code2, Mail, MapPin, Server } from "lucide-react";
import type { About, Profile } from "@/types/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  about: About;
  profile: Profile;
}

export function AboutSection({ about, profile }: AboutSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const textBlockRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Subtle 3D tilt for the workspace card
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);
  const glowX = useTransform(smoothX, [0, 1], [0, 100]);
  const glowY = useTransform(smoothY, [0, 1], [0, 100]);
  const spotlight = useMotionTemplate`radial-gradient(300px circle at ${glowX}% ${glowY}%, rgba(59, 130, 246, 0.2), transparent 65%)`;

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const revealItems = gsap.utils.toArray<HTMLElement>(".about-reveal-item");
      gsap.from(revealItems, {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });

      const words = gsap.utils.toArray<HTMLElement>(".about-scrub-word");
      if (words.length > 0 && textBlockRef.current) {
        gsap.fromTo(
          words,
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.04,
            ease: "none",
            scrollTrigger: {
              trigger: textBlockRef.current,
              start: "top 84%",
              end: "bottom 58%",
              scrub: 0.6,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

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

  const bioParagraphs = [
    "Hi, I'm Abhishek Gaikwad, a Full-Stack Developer at JSW Infrastructure. I build web applications, develop REST APIs, and automate business processes.",
    "I work with Python, Flask, Django, Java, Spring Boot, and PostgreSQL for backend development, alongside React, Next.js, Node.js, Express.js, and MongoDB for full-stack applications.",
    "I focus on writing clean, maintainable code and building reliable, user-friendly solutions. I'm always learning new technologies and improving my development skills.",
  ];

  const rawCity = about.personalDetails?.city?.trim() || "Pune & Navi Mumbai";
  const city =
    rawCity.toLowerCase() === "pune" ? "Pune & Navi Mumbai" : rawCity;
  const email =
    profile.socialLinks?.email ||
    about.personalDetails?.email ||
    "abhishekgaikwad2766@gmail.com";

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section-horizon relative overflow-hidden py-16 sm:py-24"
    >
      {/* Ambient subtle blue glow (pure radial gradient, no CSS blur filter) */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle at center, rgba(59, 130, 246, 0.12) 0%, transparent 70%)",
        }}
        className="pointer-events-none absolute -left-32 top-1/2 h-[420px] w-[420px] -translate-y-1/2"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Animated Workspace Card with 3D Tilt & Floating Pulse */}
          <div className="lg:col-span-5" style={{ perspective: 1100 }}>
            <motion.div
              ref={cardRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              initial={prefersReducedMotion ? false : { opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
              transition={{
                opacity: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                x: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
              }}
              style={
                prefersReducedMotion
                  ? undefined
                  : { rotateX, rotateY, transformStyle: "preserve-3d" }
              }
              className="group relative overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-3 shadow-[var(--shadow)] transition-colors hover:border-[#3b82f6]/45"
            >
              {/* Specular spotlight */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: spotlight }}
                  className="pointer-events-none absolute inset-0 z-10 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              )}

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-zinc-900">
                <Image
                  src={about.imageUrl || "/static/images/Devoloper.jpg"}
                  alt="Abhishek Gaikwad workspace"
                  fill
                  sizes="(max-width: 1024px) 92vw, 440px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Animated subtle cobalt scan line */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    animate={{ y: ["-120%", "240%"] }}
                    transition={{
                      duration: 4.8,
                      repeat: Infinity,
                      repeatDelay: 2,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-[#3b82f6]/20 to-transparent"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#09090b]/90 via-[#09090b]/20 to-transparent"
                />

                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                  <motion.span
                    whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-xs text-zinc-200 backdrop-blur-md"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#3b82f6]" />
                    {city}
                  </motion.span>
                  <motion.span
                    whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#3b82f6]/40 bg-[#3b82f6]/20 px-3 py-1 font-mono text-xs text-[#93c5fd] backdrop-blur-md"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full bg-[#60a5fa] ${prefersReducedMotion ? "" : "animate-pulse"
                        }`}
                    />
                    Python · Java · JavaScript
                  </motion.span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  className="flex items-start gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/70 p-3.5 transition-colors hover:border-[#3b82f6]/40"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3b82f6]/15 text-[#3b82f6]">
                    <Server className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                      Python Stack
                    </p>
                    <p className="text-xs font-medium text-[var(--fg)]">
                      Flask, Django, PostgreSQL
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  className="flex items-start gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/70 p-3.5 transition-colors hover:border-[#3b82f6]/40"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3b82f6]/15 text-[#3b82f6]">
                    <Code2 className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                      JavaScript Stack
                    </p>
                    <p className="text-xs font-medium text-[var(--fg)]">
                      React, Node.js, Express, MongoDB
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  className="flex items-start gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/70 p-3.5 transition-colors hover:border-[#3b82f6]/40 sm:col-span-2"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3b82f6]/15 text-[#3b82f6]">
                    <Server className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                      Java Stack
                    </p>
                    <p className="text-xs font-medium text-[var(--fg)]">
                      Core Java, Spring Boot, Spring Data JPA, MySQL
                    </p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Right Scroll-Scrubbed Text Column */}
          <div className="lg:col-span-7">
            <p className="about-reveal-item font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
              About Me
            </p>
            <h2 className="about-reveal-item mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-5xl">
              Full-Stack Developer{" "}
              <span className="text-[var(--faint)]">|</span>{" "}
              <span className="relative inline-block text-[#3b82f6]">
                Python
                <motion.span
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="absolute -bottom-1 left-0 h-[3px] w-full origin-left rounded-full bg-[#3b82f6]/60"
                />
              </span>
              ,{" "}
              <span className="relative inline-block text-[#3b82f6]">
                Java
                <motion.span
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.6, delay: 0.28 }}
                  className="absolute -bottom-1 left-0 h-[3px] w-full origin-left rounded-full bg-[#3b82f6]/60"
                />
              </span>{" "}
              &amp;{" "}
              <span className="relative inline-block text-[#3b82f6]">
                JavaScript
                <motion.span
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.6, delay: 0.35 }}
                  className="absolute -bottom-1 left-0 h-[3px] w-full origin-left rounded-full bg-[#3b82f6]/60"
                />
              </span>
            </h2>

            <div
              ref={textBlockRef}
              className="mt-7 space-y-4 text-base leading-relaxed text-[var(--fg-soft)] sm:text-lg"
            >
              {bioParagraphs.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className={
                    pIdx === bioParagraphs.length - 1
                      ? "text-[var(--muted)]"
                      : "text-[var(--fg-soft)]"
                  }
                >
                  {paragraph.split(/(\s+)/).map((token, tIdx) =>
                    /^\s+$/.test(token) ? (
                      token
                    ) : (
                      <span
                        key={`${pIdx}-${tIdx}`}
                        className="about-scrub-word inline-block"
                      >
                        {token}
                      </span>
                    )
                  )}
                </p>
              ))}
            </div>

            <div className="about-reveal-item mt-8 flex flex-wrap items-center gap-4 border-t border-[var(--line)] pt-6 text-sm text-[var(--fg-soft)]">
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 shadow-sm transition-colors hover:border-[#3b82f6]/40"
              >
                <span className="relative flex h-4 w-4 items-center justify-center">
                  {!prefersReducedMotion && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3b82f6]/50 opacity-75" />
                  )}
                  <MapPin className="relative h-4 w-4 text-[#3b82f6]" />
                </span>
                <span>{city}, India</span>
              </motion.div>

              <motion.a
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 shadow-sm transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
              >
                <Mail className="h-4 w-4 text-[#3b82f6]" />
                <span>{email}</span>
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
