"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Award,
  Building2,
  ExternalLink,
  Maximize2,
  RotateCw,
  X,
} from "lucide-react";
import { normalizeAssetPath } from "@/lib/portfolio";
import type { CertificationItem } from "@/types/portfolio";

interface CertificationsSectionProps {
  certifications: CertificationItem[];
}

export function CertificationsSection({
  certifications,
}: CertificationsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [toggledIds, setToggledIds] = useState<Record<string, boolean>>({});
  const [previewCert, setPreviewCert] = useState<CertificationItem | null>(
    null
  );

  useEffect(() => {
    if (!previewCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewCert(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewCert]);

  if (!certifications || certifications.length === 0) return null;

  const toggleFlip = (id: string) => {
    setToggledIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="certifications"
      className="section-horizon relative py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12"
        >
          <p className="font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
            Credentials
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-5xl">
            Certifications
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {certifications.map((cert, idx) => {
            const isFlipped =
              hoveredId === cert.id || Boolean(toggledIds[cert.id]);
            const certImage = normalizeAssetPath(cert.imageUrl);

            return (
              <motion.div
                key={cert.id}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 24 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") {
                    setHoveredId(cert.id);
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== "touch") {
                    setHoveredId((prev) => (prev === cert.id ? null : prev));
                  }
                }}
                style={{ perspective: 1400 }}
                className="h-[360px] sm:h-[390px]"
              >
                <motion.div
                  animate={{
                    rotateY: isFlipped ? 180 : 0,
                    scale: isFlipped && !prefersReducedMotion ? 1.02 : 1,
                  }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: 0.68, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{ transformStyle: "preserve-3d" }}
                  onClick={() => toggleFlip(cert.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      const target = e.target as HTMLElement;
                      if (target.tagName === "BUTTON" || target.tagName === "A")
                        return;
                      e.preventDefault();
                      toggleFlip(cert.id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isFlipped}
                  aria-label={`${cert.name} certificate card. Hover or press Enter to flip.`}
                  className="relative h-full w-full cursor-pointer rounded-3xl focus:outline-none"
                >
                  {/* FRONT FACE */}
                  <div
                    style={{ backfaceVisibility: "hidden" }}
                    className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow)] transition-colors sm:p-8"
                  >
                    {/* Subtle cobalt top shimmer on front */}
                    {!prefersReducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        animate={{ x: ["-100%", "200%"] }}
                        transition={{
                          duration: 4.8,
                          delay: idx * 1.2,
                          repeat: Infinity,
                          repeatDelay: 2.2,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute left-0 top-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-[#3b82f6]/80 to-transparent"
                      />
                    )}

                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#3b82f6]/35 bg-[#3b82f6]/10 text-[#3b82f6]">
                        <Award className="h-6 w-6" />
                      </span>
                      {cert.year && (
                        <span className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 font-mono text-xs text-[var(--fg-soft)]">
                          {cert.year}
                        </span>
                      )}
                    </div>

                    <div>
                      <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#3b82f6]">
                        <Building2 className="h-3.5 w-3.5" />
                        {cert.issuer}
                      </p>
                      <h3 className="mt-2 text-2xl font-bold text-[var(--fg)] sm:text-3xl">
                        {cert.name}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)]">
                        <RotateCw className="h-3.5 w-3.5 text-[#3b82f6]" />
                        Hover or tap to flip
                      </span>

                      <div className="flex items-center gap-2">
                        {certImage && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewCert({ ...cert, imageUrl: certImage });
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#3b82f6]/15 px-3 py-1.5 text-xs font-semibold text-[#3b82f6] transition-colors hover:bg-[#3b82f6] hover:text-white"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                            Full Preview
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* BACK FACE (Full Certificate Image Preview on Hover) */}
                  <div
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                    className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-[#3b82f6]/55 bg-[var(--surface)] p-4 shadow-2xl shadow-[#3b82f6]/10"
                  >
                    <div
                      onClick={(e) => {
                        if (certImage) {
                          e.stopPropagation();
                          setPreviewCert({ ...cert, imageUrl: certImage });
                        }
                      }}
                      className="group/img relative flex-1 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)]"
                    >
                      {certImage ? (
                        <Image
                          src={certImage}
                          alt={cert.name}
                          fill
                          sizes="(max-width: 768px) 92vw, 560px"
                          className="object-contain p-1.5 transition-transform duration-500 group-hover/img:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center text-zinc-500">
                          <Award className="mb-2 h-10 w-10 text-[#3b82f6]" />
                          <span className="text-xs">Certificate Document</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--fg)]">
                          {cert.name}
                        </p>
                        <p className="truncate font-mono text-[11px] text-[var(--muted)]">
                          {cert.issuer} {cert.year ? `· ${cert.year}` : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {certImage && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewCert({ ...cert, imageUrl: certImage });
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#3b82f6] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2563eb]"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                            Full Preview
                          </button>
                        )}
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Verify
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Certificate Full Preview Modal */}
      <AnimatePresence>
        {previewCert && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-6"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.95, y: 14 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 10 }
              }
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/12 bg-[#111115] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-6">
                <div>
                  <h3
                    id="cert-modal-title"
                    className="text-lg font-bold text-white sm:text-xl"
                  >
                    {previewCert.name}
                  </h3>
                  <p className="font-mono text-xs text-zinc-400">
                    {previewCert.issuer}
                    {previewCert.year ? ` · ${previewCert.year}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close certificate preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative h-[65vh] w-full bg-zinc-950">
                {previewCert.imageUrl && (
                  <Image
                    src={previewCert.imageUrl}
                    alt={previewCert.name}
                    fill
                    sizes="(max-width: 1024px) 92vw, 860px"
                    className="object-contain p-3"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
