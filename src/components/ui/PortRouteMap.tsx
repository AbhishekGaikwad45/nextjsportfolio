"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Compass, Radio } from "lucide-react";

interface PortRouteMapProps {
  locations: string[];
}

const JNPT_PT = { x: 195, y: 78 };
const DHARMATAR_PT = { x: 525, y: 186 };

// Natural S-curve sea channel through the harbour
const CHANNEL_OUTBOUND = `M ${JNPT_PT.x} ${JNPT_PT.y} C 305 64, 345 142, 405 162 C 452 178, 488 184, ${DHARMATAR_PT.x} ${DHARMATAR_PT.y}`;
const CHANNEL_RETURN = `M ${DHARMATAR_PT.x} ${DHARMATAR_PT.y} C 488 184, 452 178, 405 162 C 345 142, 305 64, ${JNPT_PT.x} ${JNPT_PT.y}`;

const BUOYS = [
  { x: 295, y: 86 },
  { x: 378, y: 148 },
  { x: 455, y: 175 },
];

const LEG_DURATION_MS = 3200;

export function PortRouteMap({ locations }: PortRouteMapProps) {
  const prefersReducedMotion = useReducedMotion();
  const [leg, setLeg] = useState<"outbound" | "return">("outbound");
  const [activePin, setActivePin] = useState<"jnpt" | "dharmatar" | null>(null);

  const dharmatarLabel =
    locations.find((l) => l.toLowerCase().includes("dharmatar")) ||
    locations[0] ||
    "JSW Dharmatar";
  const jnptLabel =
    locations.find((l) => l.toLowerCase().includes("jnpt")) ||
    locations[1] ||
    "JSW JNPT";

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setInterval(() => {
      setLeg((prev) => (prev === "outbound" ? "return" : "outbound"));
    }, LEG_DURATION_MS);
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  const isOutbound = leg === "outbound";
  const activeRoute = isOutbound ? CHANNEL_OUTBOUND : CHANNEL_RETURN;
  const fromLabel = isOutbound ? jnptLabel : dharmatarLabel;
  const toLabel = isOutbound ? dharmatarLabel : jnptLabel;

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#09090b]">
      {/* Live Transit Telemetry Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#111115]/90 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-300">
          <Compass className="h-3.5 w-3.5 text-[#3b82f6]" />
          <span className="uppercase tracking-wider text-zinc-400">
            Harbour Radar
          </span>
          <span className="text-zinc-600">·</span>
          <span className="font-semibold text-white">{fromLabel}</span>
          <span aria-hidden="true" className="text-[#60a5fa]">
            →
          </span>
          <span className="font-semibold text-[#60a5fa]">{toLabel}</span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#3b82f6]/30 bg-[#3b82f6]/10 px-2.5 py-1 font-mono text-[10px] text-[#93c5fd]">
          <Radio
            className={`h-3 w-3 text-[#3b82f6] ${
              prefersReducedMotion ? "" : "animate-pulse"
            }`}
          />
          <span>{isOutbound ? "JNPT → Dharmatar" : "Dharmatar → JNPT"}</span>
        </span>
      </div>

      {/* Radar & Vessel Harbour Map */}
      <div className="relative w-full overflow-hidden bg-[#060a12]">
        {/* Rotating Radar Sweep Beam (GPU CSS transform) */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(59, 130, 246, 0.14) 350deg, rgba(96, 165, 250, 0.25) 360deg)",
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          />
        )}

        <svg
          viewBox="0 0 720 260"
          role="img"
          aria-label={`Animated harbour radar route map alternating between ${jnptLabel} and ${dharmatarLabel}`}
          className="relative z-10 block h-auto w-full select-none"
        >
          <defs>
            <pattern
              id="radar-grid"
              width="36"
              height="36"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 36 0 L 0 0 0 36"
                fill="none"
                stroke="rgba(59, 130, 246, 0.08)"
                strokeWidth="1"
              />
            </pattern>

            <radialGradient id="sonar-center-glow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="rgba(59, 130, 246, 0.14)" />
              <stop offset="100%" stopColor="rgba(6, 10, 18, 0)" />
            </radialGradient>

            <linearGradient
              id="channel-grad"
              x1={isOutbound ? "0%" : "100%"}
              y1={isOutbound ? "0%" : "100%"}
              x2={isOutbound ? "100%" : "0%"}
              y2={isOutbound ? "100%" : "0%"}
            >
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#dbeafe" stopOpacity="1" />
            </linearGradient>

            <filter id="shuttle-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Sea Grid & Sonar Backdrop */}
          <rect width="720" height="260" fill="url(#radar-grid)" />
          <rect width="720" height="260" fill="url(#sonar-center-glow)" />

          {/* Concentric Radar Range Rings */}
          {[70, 135, 205].map((radius) => (
            <circle
              key={radius}
              cx="360"
              cy="130"
              r={radius}
              fill="none"
              stroke="rgba(59, 130, 246, 0.09)"
              strokeDasharray="4 6"
            />
          ))}

          {/* Stylized Coastline Silhouettes */}
          <path
            d="M 0 0 L 145 0 C 132 45, 115 88, 92 128 C 72 165, 58 210, 48 260 L 0 260 Z"
            fill="#0e1420"
            fillOpacity="0.85"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />
          <path
            d="M 215 0 L 720 0 L 720 260 L 420 260 C 445 225, 485 212, 540 198 C 585 186, 595 164, 550 152 C 470 132, 375 110, 290 95 C 240 86, 220 54, 215 0 Z"
            fill="#0e1420"
            fillOpacity="0.85"
            stroke="rgba(59,130,246,0.14)"
            strokeWidth="1.2"
          />
          <path
            d="M 155 118 C 175 106, 204 112, 208 130 C 210 144, 188 152, 168 144 C 154 138, 146 126, 155 118 Z"
            fill="#121927"
            fillOpacity="0.9"
            stroke="rgba(59,130,246,0.15)"
            strokeWidth="1"
          />

          {/* Base Sea Channel Track */}
          <path
            d={CHANNEL_OUTBOUND}
            fill="none"
            stroke="rgba(59, 130, 246, 0.16)"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Active Animated Signal Trace along Active Direction */}
          <motion.path
            key={leg}
            d={activeRoute}
            fill="none"
            stroke="url(#channel-grad)"
            strokeWidth="2.6"
            strokeLinecap="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: LEG_DURATION_MS / 1000 - 0.35,
              ease: [0.25, 0.9, 0.35, 1],
            }}
          />

          {/* Channel Waypoint Buoys with Staggered Pulse */}
          {BUOYS.map((pt, idx) => (
            <g key={`${pt.x}-${pt.y}`} transform={`translate(${pt.x}, ${pt.y})`}>
              {!prefersReducedMotion && (
                <motion.circle
                  cx="0"
                  cy="0"
                  r="4"
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="1"
                  animate={{ scale: [1, 2.5], opacity: [0.7, 0] }}
                  transition={{
                    duration: 2.1,
                    delay: idx * 0.55,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              )}
              <circle r="2.5" fill="#60a5fa" fillOpacity="0.85" />
            </g>
          ))}

          {/* Moving Vessel / Telemetry Beacon */}
          {!prefersReducedMotion && (
            <g key={`vessel-${leg}`} filter="url(#shuttle-glow)">
              <circle r="7" fill="rgba(59, 130, 246, 0.3)" />
              <polygon
                points="-6,-4.5 9,0 -6,4.5 -3,0"
                fill="#ffffff"
                stroke="#3b82f6"
                strokeWidth="1.4"
              />
              <animateMotion
                path={activeRoute}
                dur={`${(LEG_DURATION_MS - 250) / 1000}s`}
                fill="freeze"
                rotate="auto"
              />
            </g>
          )}

          {/* PIN 1: JSW JNPT */}
          <g
            transform={`translate(${JNPT_PT.x}, ${JNPT_PT.y})`}
            onMouseEnter={() => setActivePin("jnpt")}
            onMouseLeave={() => setActivePin(null)}
            className="cursor-pointer"
          >
            {!prefersReducedMotion && (
              <motion.circle
                cx="0"
                cy="0"
                r="11"
                fill="none"
                stroke={!isOutbound ? "#93c5fd" : "#3b82f6"}
                strokeWidth="1.8"
                animate={{
                  scale: !isOutbound ? [1, 2.8] : [1, 2.1],
                  opacity: !isOutbound ? [0.9, 0] : [0.55, 0],
                }}
                transition={{
                  duration: !isOutbound ? 1.5 : 2.4,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
            <circle
              r={activePin === "jnpt" || !isOutbound ? 10 : 8.5}
              fill="#09090b"
              stroke={!isOutbound ? "#93c5fd" : "#3b82f6"}
              strokeWidth="2.5"
            />
            <circle r="3.5" fill="#ffffff" />

            <g transform="translate(-162, -20)">
              <rect
                x="0"
                y="0"
                width="146"
                height="40"
                rx="10"
                fill="#111115"
                fillOpacity="0.95"
                stroke={
                  !isOutbound || activePin === "jnpt"
                    ? "#60a5fa"
                    : "rgba(59,130,246,0.35)"
                }
                strokeWidth="1.2"
              />
              <text
                x="12"
                y="17"
                fill="#fafafa"
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-sans)"
              >
                {jnptLabel}
              </text>
              <text
                x="12"
                y="31"
                fill="#93c5fd"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                PORT OPERATIONS
              </text>
            </g>
          </g>

          {/* PIN 2: JSW Dharmatar */}
          <g
            transform={`translate(${DHARMATAR_PT.x}, ${DHARMATAR_PT.y})`}
            onMouseEnter={() => setActivePin("dharmatar")}
            onMouseLeave={() => setActivePin(null)}
            className="cursor-pointer"
          >
            {!prefersReducedMotion && (
              <motion.circle
                cx="0"
                cy="0"
                r="11"
                fill="none"
                stroke={isOutbound ? "#93c5fd" : "#3b82f6"}
                strokeWidth="1.8"
                animate={{
                  scale: isOutbound ? [1, 2.8] : [1, 2.1],
                  opacity: isOutbound ? [0.9, 0] : [0.55, 0],
                }}
                transition={{
                  duration: isOutbound ? 1.5 : 2.4,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
            <circle
              r={activePin === "dharmatar" || isOutbound ? 10 : 8.5}
              fill="#09090b"
              stroke={isOutbound ? "#93c5fd" : "#3b82f6"}
              strokeWidth="2.5"
            />
            <circle r="3.5" fill="#60a5fa" />

            <g transform="translate(16, -20)">
              <rect
                x="0"
                y="0"
                width="148"
                height="40"
                rx="10"
                fill="#111115"
                fillOpacity="0.95"
                stroke={
                  isOutbound || activePin === "dharmatar"
                    ? "#60a5fa"
                    : "rgba(59,130,246,0.35)"
                }
                strokeWidth="1.2"
              />
              <text
                x="12"
                y="17"
                fill="#fafafa"
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-sans)"
              >
                {dharmatarLabel}
              </text>
              <text
                x="12"
                y="31"
                fill="#93c5fd"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                PORT OPERATIONS
              </text>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
