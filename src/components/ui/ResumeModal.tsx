"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Award,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Printer,
  Server,
  X,
} from "lucide-react";

type ResumeTrackId = "java" | "python" | "mern";

interface ResumeTrack {
  id: ResumeTrackId;
  title: string;
  badge: string;
  headline: string;
  pdfUrl: string;
  summary: string;
  skills: string[];
  experience: {
    role: string;
    company: string;
    duration: string;
    points: string[];
  }[];
  projects: {
    name: string;
    stack: string;
    detail: string;
  }[];
  certification: string;
}

const RESUME_TRACKS: ResumeTrack[] = [
  {
    id: "java",
    title: "Full Stack Java",
    badge: "Java · Spring Boot",
    headline: "Full Stack Java Developer",
    pdfUrl: "/static/java_Full_stack_developer.pdf",
    summary:
      "Full Stack Developer experienced in building structured Java backend services with Spring Boot and Spring Data JPA alongside responsive React frontends and relational SQL databases.",
    skills: [
      "Java",
      "Core Java",
      "Spring",
      "Spring Boot",
      "Spring Data JPA",
      "REST APIs",
      "React",
      "MySQL",
      "SQL",
      "HTML5",
      "CSS3",
      "JavaScript",
      "Git & GitHub",
    ],
    experience: [
      {
        role: "Software Developer",
        company: "JSW Infrastructure",
        duration: "2026 – Present",
        points: [
          "Developing and maintaining enterprise full-stack web applications, REST APIs, and database-driven operational workflows.",
          "Writing optimized SQL queries, debugging production workflows, and delivering reliable operational reporting.",
        ],
      },
    ],
    projects: [
      {
        name: "Institute Management System (Spark)",
        stack: "React, Spring Boot, Spring Data JPA, REST APIs, SQL",
        detail:
          "End-to-end multi-role academic management system with dedicated dashboards for faculty, students, and counselors.",
      },
    ],
    certification: "Full Stack Java Development (2025)",
  },
  {
    id: "python",
    title: "Full Stack Python",
    badge: "Python · Flask · Django",
    headline: "Full Stack Python Developer",
    pdfUrl: "/static/Python_Full_Stack_Developer.pdf",
    summary:
      "Software Developer at JSW Infrastructure building scalable enterprise operations, reporting, and safety management platforms using Python, Flask, Django, PostgreSQL, and modern web frontends.",
    skills: [
      "Python",
      "Flask",
      "Django",
      "PostgreSQL",
      "REST APIs",
      "SQL",
      "React",
      "Next.js",
      "HTML5",
      "CSS3",
      "JavaScript",
      "Git & GitHub",
    ],
    experience: [
      {
        role: "Software Developer",
        company: "JSW Infrastructure (JSW Dharmatar & JSW JNPT)",
        duration: "2026 – Present",
        points: [
          "Developing and maintaining full-stack enterprise applications—including PortBird and PPE Management System—using Python, Flask, Django, and PostgreSQL.",
          "Building REST APIs, dynamic port operational reporting modules, SQL data pipelines, and SAP/API integrations.",
        ],
      },
    ],
    projects: [
      {
        name: "PortBird – Port Operations Management System",
        stack: "Python, Flask, PostgreSQL",
        detail:
          "Streamlines port operations, vessel movements, berth activities, navigation maps, and live terminal reporting.",
      },
      {
        name: "PPE Management System",
        stack: "Python, Flask, PostgreSQL, HTML, CSS, JavaScript",
        detail:
          "Manages PPE inventory, employee issuance, expiry tracking, and department-wise stock compliance.",
      },
    ],
    certification: "Production Enterprise Development · JSW Infrastructure",
  },
  {
    id: "mern",
    title: "MERN Stack",
    badge: "MongoDB · Express · React · Node",
    headline: "MERN Stack Full Stack Developer",
    pdfUrl: "/static/MERN_Stack_Developer.pdf",
    summary:
      "Full Stack Web Developer specializing in MongoDB, Express.js, React.js, and Node.js applications with JWT authentication, RESTful APIs, and responsive user-friendly interfaces.",
    skills: [
      "MongoDB",
      "Express.js",
      "React.js",
      "Node.js",
      "JavaScript",
      "TypeScript",
      "Next.js",
      "JWT Auth",
      "HTML5",
      "CSS3",
      "Bootstrap",
      "jQuery",
      "Git & GitHub",
    ],
    experience: [
      {
        role: "Software Developer",
        company: "JSW Infrastructure",
        duration: "2026 – Present",
        points: [
          "Building modern web interfaces, REST API integrations, and reliable full-stack application workflows.",
        ],
      },
    ],
    projects: [
      {
        name: "Attendance Management System",
        stack: "MongoDB, Express.js, React.js, Node.js, JWT",
        detail:
          "Role-based attendance portal with teacher registration, login, class-wise attendance marking, and student tracking.",
      },
      {
        name: "Music App",
        stack: "React, Node.js, Express.js, MongoDB, JWT",
        detail:
          "Responsive music streaming platform with track discovery, favorites, playlists, and authentication.",
      },
    ],
    certification: "Full Stack Web Development — MERN Stack Certification (2025)",
  },
];

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeUrl: string;
}

export function ResumeModal({ isOpen, onClose, resumeUrl }: ResumeModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<ResumeTrackId>("python");
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isMounted) return null;

  const activeTrack =
    RESUME_TRACKS.find((t) => t.id === selectedId) || RESUME_TRACKS[0];

  const handlePrintTrack = () => {
    const win = window.open("", "_blank", "width=900,height=780");
    if (!win) return;
    win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Abhishek Gaikwad - ${activeTrack.title} Resume</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, sans-serif; color: #111827; max-width: 820px; margin: 32px auto; padding: 0 24px; line-height: 1.5; }
    h1 { margin: 0; font-size: 26px; }
    .sub { color: #2563eb; font-weight: 600; margin-top: 4px; }
    .meta { font-size: 13px; color: #4b5563; margin-top: 6px; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.08em; color: #2563eb; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; margin-top: 22px; }
    .item { margin-top: 10px; }
    .row { display: flex; justify-content: space-between; font-weight: 600; }
    ul { margin: 6px 0 0 18px; padding: 0; }
    .skills { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .pill { border: 1px solid #d1d5db; border-radius: 6px; padding: 2px 8px; font-size: 12px; }
    @media print { body { margin: 16px auto; } }
  </style>
</head>
<body>
  <h1>Abhishek Gaikwad</h1>
  <div class="sub">${activeTrack.headline}</div>
  <div class="meta">Pune &amp; Navi Mumbai, India · abhishekgaikwad2766@gmail.com · github.com/AbhishekGaikwad45</div>
  <h2>Summary</h2>
  <p>${activeTrack.summary}</p>
  <h2>Experience</h2>
  ${activeTrack.experience
    .map(
      (exp) => `<div class="item">
        <div class="row"><span>${exp.role} — ${exp.company}</span><span>${exp.duration}</span></div>
        <ul>${exp.points.map((pt) => `<li>${pt}</li>`).join("")}</ul>
      </div>`
    )
    .join("")}
  <h2>Key Projects</h2>
  ${activeTrack.projects
    .map(
      (proj) => `<div class="item">
        <div class="row"><span>${proj.name}</span><span style="font-weight:400;color:#4b5563;font-size:12px;">${proj.stack}</span></div>
        <p style="margin:4px 0 0;">${proj.detail}</p>
      </div>`
    )
    .join("")}
  <h2>Technical Skills</h2>
  <div class="skills">${activeTrack.skills.map((s) => `<span class="pill">${s}</span>`).join("")}</div>
  <h2>Education &amp; Certification</h2>
  <div class="item"><strong>Certification:</strong> ${activeTrack.certification}</div>
  <div class="item"><strong>Graduation:</strong> Dr. Babasaheb Ambedkar Technological University (2026 – Present)</div>
  <div class="item"><strong>Pre Graduation:</strong> Savitribai Phule Pune University (2020 – 2024)</div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  const trackIcon = (id: ResumeTrackId) => {
    if (id === "java") return <Code2 className="h-4 w-4" />;
    if (id === "python") return <Server className="h-4 w-4" />;
    return <Layers className="h-4 w-4" />;
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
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
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4 sm:px-7">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#3b82f6]">
                  <FileText className="h-3.5 w-3.5" />
                  3 Specialized Resumes
                </p>
                <h3
                  id="resume-modal-title"
                  className="mt-1 text-xl font-bold text-[var(--fg)] sm:text-2xl"
                >
                  Select Resume Track
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close resume modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--muted)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3 Resume Track Selector Cards */}
            <div className="grid gap-3 border-b border-[var(--line)] bg-[var(--bg)]/60 px-5 py-4 sm:grid-cols-3 sm:px-7">
              {RESUME_TRACKS.map((track) => {
                const isSelected = track.id === selectedId;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedId(track.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? "border-[#3b82f6] bg-[#3b82f6]/12 ring-1 ring-[#3b82f6]/35"
                        : "border-[var(--line)] bg-[var(--surface)] hover:border-[#3b82f6]/45"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                          isSelected
                            ? "bg-[#3b82f6] text-white"
                            : "bg-[#3b82f6]/12 text-[#3b82f6]"
                        }`}
                      >
                        {trackIcon(track.id)}
                      </span>
                      {isSelected && (
                        <span className="rounded-full bg-[#3b82f6]/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#3b82f6]">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-[var(--fg)]">
                      {track.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
                      {track.badge}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Resume Preview */}
            <div className="overflow-y-auto p-5 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTrack.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-6"
                >
                  {/* Candidate Header Banner */}
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h4 className="text-xl font-extrabold text-[var(--fg)] sm:text-2xl">
                          Abhishek Gaikwad
                        </h4>
                        <p className="mt-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#3b82f6]">
                          {activeTrack.headline}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-[var(--muted)]">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#3b82f6]" />
                          Pune &amp; Navi Mumbai
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-[#3b82f6]" />
                          abhishekgaikwad2766@gmail.com
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--fg-soft)]">
                      {activeTrack.summary}
                    </p>
                  </div>

                  {/* Experience & Projects Grid */}
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5">
                      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#3b82f6]">
                        <Briefcase className="h-3.5 w-3.5" />
                        Experience
                      </p>
                      <div className="mt-3 space-y-3">
                        {activeTrack.experience.map((exp) => (
                          <div key={exp.company}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="text-sm font-bold text-[var(--fg)]">
                                {exp.role} · {exp.company}
                              </p>
                              <span className="font-mono text-[11px] text-[var(--muted)]">
                                {exp.duration}
                              </span>
                            </div>
                            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--muted)]">
                              {exp.points.map((pt, i) => (
                                <li key={i} className="flex gap-2">
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3b82f6]" />
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 border-t border-[var(--line)] pt-4">
                        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#3b82f6]">
                          <Award className="h-3.5 w-3.5" />
                          Certification &amp; Education
                        </p>
                        <p className="mt-2 text-xs font-medium text-[var(--fg-soft)]">
                          {activeTrack.certification}
                        </p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--muted)]">
                          <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#3b82f6]" />
                          B.Tech Graduation (DBATU, 2026–Present) · Pre
                          Graduation (SPPU, 2020–2024)
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5">
                      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#3b82f6]">
                        <Layers className="h-3.5 w-3.5" />
                        Highlighted Projects
                      </p>
                      <div className="mt-3 space-y-3">
                        {activeTrack.projects.map((proj) => (
                          <div
                            key={proj.name}
                            className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5"
                          >
                            <p className="text-sm font-bold text-[var(--fg)]">
                              {proj.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-[#3b82f6]">
                              {proj.stack}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                              {proj.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Skills */}
                  <div>
                    <p className="mb-2.5 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
                      Core Skills ({activeTrack.title})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeTrack.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 font-mono text-xs text-[var(--fg-soft)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--bg)]/60 px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={handlePrintTrack}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#3b82f6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2563eb]"
              >
                <Printer className="h-4 w-4" />
                <span>Print / Save {activeTrack.title} PDF</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={activeTrack.pdfUrl || resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#3b82f6]" />
                  <span>Open {activeTrack.title} PDF</span>
                </a>
                <a
                  href={activeTrack.pdfUrl || resumeUrl}
                  download
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--fg-soft)] transition-colors hover:border-[#3b82f6]/50 hover:text-[var(--fg)]"
                >
                  <Download className="h-3.5 w-3.5 text-[#3b82f6]" />
                  <span>Download</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
