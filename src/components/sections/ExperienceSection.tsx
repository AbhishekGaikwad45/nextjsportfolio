"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import { Briefcase, Calendar } from "lucide-react";
import { PortRouteMap } from "@/components/ui/PortRouteMap";
import type { ExperienceItem } from "@/types/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface ExperienceSectionProps {
  experience: ExperienceItem[];
}

const KNOWN_EXP_TAGS = [
  "Python",
  "Flask",
  "Django",
  "PostgreSQL",
  "REST APIs",
  "SQL",
];

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 75%",
              end: "bottom 75%",
              scrub: 0.6,
            },
          }
        );
      }

      const cards = gsap.utils.toArray<HTMLElement>(".exp-timeline-card");
      cards.forEach((card) => {
        gsap.from(card, {
          y: 32,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  if (!experience || experience.length === 0) return null;

  return (
    <section
      id="experience"
      ref={containerRef}
      className="relative border-b border-white/[0.08] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
            Career Timeline
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Work Experience
          </h2>
        </div>

        <div className="relative pl-7 sm:pl-12">
          {/* Background track line */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-px bg-white/10 sm:left-4"
          />
          {/* Animated ScrollTrigger accent line */}
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-px origin-top bg-gradient-to-b from-[#3b82f6] via-[#60a5fa] to-[#3b82f6]/20 sm:left-4"
          />

          <div className="space-y-8">
            {experience.map((exp) => {
              const matchedTags = KNOWN_EXP_TAGS.filter((tag) =>
                exp.description?.toLowerCase().includes(tag.toLowerCase())
              );
              const locations =
                exp.locations && exp.locations.length > 0
                  ? exp.locations
                  : exp.company.toLowerCase().includes("jsw")
                    ? ["JSW Dharmatar", "JSW JNPT"]
                    : [];

              return (
                <article
                  key={exp.id}
                  className="exp-timeline-card relative rounded-3xl border border-white/10 bg-[#111115] p-6 shadow-xl shadow-black/40 transition-colors hover:border-[#3b82f6]/40 sm:p-8"
                >
                  {/* Timeline node dot */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] top-8 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#3b82f6] bg-[#09090b] shadow-[0_0_14px_rgba(59,130,246,0.7)] sm:-left-[41px]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
                  </span>

                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#60a5fa]">
                        <Briefcase className="h-3.5 w-3.5" />
                        <span>{exp.company}</span>
                      </div>
                      <h3 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
                        {exp.role.trim()}
                      </h3>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3b82f6]/35 bg-[#3b82f6]/10 px-3.5 py-1.5 font-mono text-xs font-medium text-[#60a5fa]">
                      <Calendar className="h-3.5 w-3.5" />
                      {exp.duration}
                    </span>
                  </div>

                  {/* Animated Port Route Map */}
                  {locations.length > 0 && (
                    <PortRouteMap locations={locations} />
                  )}

                  <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {exp.description}
                  </p>

                  {matchedTags.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
                      {matchedTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1 font-mono text-xs text-zinc-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
