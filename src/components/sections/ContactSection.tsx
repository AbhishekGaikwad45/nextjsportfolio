"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { motion, useReducedMotion, useScroll } from "motion/react";
import {
  AlertCircle,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { Magnetic } from "@/components/ui/Magnetic";
import type { Profile } from "@/types/portfolio";

interface ContactSectionProps {
  profile: Profile;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitStatus = "idle" | "loading" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function CopyEmailPill({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--muted)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-500" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-[#3b82f6]" />
      )}
      <span>{copied ? "Copied to clipboard" : "Copy email"}</span>
    </button>
  );
}

function CircularBackToTop() {
  const { scrollYProgress } = useScroll();
  const { scrollToTarget } = useSmoothScroll();

  return (
    <Magnetic strength={0.45}>
      <button
        type="button"
        onClick={() => scrollToTarget(0)}
        aria-label="Back to top"
        className="group relative grid h-14 w-14 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] transition-colors hover:border-[#3b82f6] hover:bg-[#3b82f6] hover:text-white"
      >
        <svg
          className="absolute inset-0 -rotate-90"
          viewBox="0 0 56 56"
          aria-hidden="true"
        >
          <motion.circle
            cx="28"
            cy="28"
            r="26"
            fill="none"
            stroke="#3b82f6"
            strokeWidth="1.5"
            style={{ pathLength: scrollYProgress }}
          />
        </svg>
        <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
      </button>
    </Magnetic>
  );
}

export function ContactSection({ profile }: ContactSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [serverMessage, setServerMessage] = useState("");

  const publicEmail =
    profile.socialLinks?.email || "abhishekgaikwad2766@gmail.com";

  const validate = (): boolean => {
    const nextErrors: FieldErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 10) {
      nextErrors.message = "Please enter a message (at least 10 characters).";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const getEmailJsErrorText = (reason: unknown): string => {
    if (reason && typeof reason === "object" && "text" in reason) {
      const text = (reason as { text?: unknown }).text;
      if (typeof text === "string" && text.trim()) return text.trim();
    }
    if (reason instanceof Error && reason.message) return reason.message;
    return "";
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerMessage("");

    if (!validate()) return;

    setStatus("loading");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    const serviceId =
      process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID?.trim() || "";
    const templateId =
      process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID?.trim() || "";
    const publicKey =
      process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY?.trim() || "";

    const hasValidFormat =
      Boolean(serviceId && templateId && publicKey) &&
      ![serviceId, templateId, publicKey].some((val) => /\s/.test(val));

    try {
      const sendToFlask = async () => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: trimmedName,
              email: trimmedEmail,
              message: trimmedMessage,
            }),
            signal: controller.signal,
          });
          const json = (await res.json()) as {
            success?: boolean;
            message?: string;
          };
          if (!res.ok || !json.success) {
            throw new Error(json.message || "Failed to save contact message.");
          }
          return json;
        } finally {
          clearTimeout(timer);
        }
      };

      if (hasValidFormat) {
        try {
          await emailjs.send(
            serviceId,
            templateId,
            {
              name: trimmedName,
              from_name: trimmedName,
              email: trimmedEmail,
              from_email: trimmedEmail,
              reply_to: trimmedEmail,
              message: trimmedMessage,
              title: `Portfolio Contact from ${trimmedName}`,
              time: new Date().toLocaleString(),
              to_email: publicEmail,
            },
            { publicKey }
          );

          setStatus("success");
          setServerMessage(
            "Thank you! Your message has been sent straight to my inbox."
          );
          setName("");
          setEmail("");
          setMessage("");
          setErrors({});
          return;
        } catch (emailErr) {
          const errDetail = getEmailJsErrorText(emailErr);
          setStatus("error");
          setServerMessage(
            `EmailJS delivery failed${errDetail ? ` (${errDetail})` : ""}. Please verify your EmailJS keys or email ${publicEmail} directly.`
          );
          return;
        }
      }

      // Fallback when EmailJS is not yet configured
      try {
        await sendToFlask();
        setStatus("success");
        setServerMessage("Thank you! Your message has been received.");
        setName("");
        setEmail("");
        setMessage("");
        setErrors({});
      } catch {
        setStatus("error");
        setServerMessage(
          `EmailJS is not configured yet (check .env.local). Please email me directly at ${publicEmail}.`
        );
      }
    } catch {
      setStatus("error");
      setServerMessage(
        "An unexpected error occurred while sending your message. Please try again."
      );
    }
  };

  return (
    <section id="contact" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Info Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
              Get In Touch
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-5xl">
              Let&apos;s build something together
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
              Send me a message directly or reach out via email, GitHub, or
              LinkedIn.
            </p>

            <div className="mt-8 space-y-3">
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(publicEmail)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 text-sm text-[var(--fg-soft)] shadow-sm transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3b82f6]/15 text-[#3b82f6]">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--faint)]">
                    Email
                  </p>
                  <p className="font-medium">{publicEmail}</p>
                </div>
              </a>

              <div className="flex flex-wrap items-center gap-2.5">
                <CopyEmailPill email={publicEmail} />
              </div>

              <div className="flex gap-3">
                {profile.socialLinks?.github && (
                  <Magnetic className="flex-1" strength={0.2}>
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-3.5 text-sm font-medium text-[var(--fg-soft)] shadow-sm transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
                    >
                      <GitHubIcon className="h-4 w-4 text-[#3b82f6]" />
                      <span>GitHub</span>
                    </a>
                  </Magnetic>
                )}
                {profile.socialLinks?.linkedin && (
                  <Magnetic className="flex-1" strength={0.2}>
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-3.5 text-sm font-medium text-[var(--fg-soft)] shadow-sm transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
                    >
                      <LinkedInIcon className="h-4 w-4 text-[#3b82f6]" />
                      <span>LinkedIn</span>
                    </a>
                  </Magnetic>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right Form Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.55,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow)] sm:p-8"
            >
              {/* Status Alert */}
              {status === "success" && (
                <div
                  role="status"
                  className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{serverMessage}</span>
                </div>
              )}

              {status === "error" && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                  <span>{serverMessage}</span>
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-mono text-xs uppercase tracking-wider text-[var(--fg-soft)]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Your full name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--faint)] focus:border-[#3b82f6] focus:outline-none"
                    required
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      className="mt-1.5 text-xs text-red-400"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block font-mono text-xs uppercase tracking-wider text-[var(--fg-soft)]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--faint)] focus:border-[#3b82f6] focus:outline-none"
                    required
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      className="mt-1.5 text-xs text-red-400"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block font-mono text-xs uppercase tracking-wider text-[var(--fg-soft)]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message)
                        setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Tell me about your project or opportunity..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "contact-message-error" : undefined
                    }
                    className="w-full resize-y rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--faint)] focus:border-[#3b82f6] focus:outline-none"
                    required
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 text-xs text-red-400"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#3b82f6] px-6 text-sm font-semibold text-white shadow-[0_0_28px_-6px_rgba(59,130,246,0.65)] transition-all hover:-translate-y-0.5 hover:bg-[#2563eb] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>

        <footer className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-[var(--line)] pt-8 text-xs text-[var(--muted)] sm:flex-row">
          <div>
            <p>
              © {new Date().getFullYear()} {profile.name}. All rights reserved.
            </p>
            <p className="mt-1 font-mono text-[11px] text-[var(--faint)]">
              Python Full Stack Developer · JSW Infrastructure
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--faint)]">
              Back to top
            </span>
            <CircularBackToTop />
          </div>
        </footer>
      </div>
    </section>
  );
}
