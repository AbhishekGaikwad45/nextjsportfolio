"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

interface ScrambleTextProps {
  text: string;
  triggerKey?: number;
  delayMs?: number;
  className?: string;
}

/**
 * Smooth 3D per-character masked wave reveal on initial load / refresh.
 */
export function ScrambleText({
  text,
  triggerKey = 0,
  delayMs = 0,
  className = "",
}: ScrambleTextProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  const baseDelay = delayMs / 1000;

  return (
    <span
      key={triggerKey}
      className={`inline-flex flex-wrap ${className}`}
      style={{ perspective: 600 }}
    >
      {text.split("").map((char, idx) => (
        <motion.span
          key={`${triggerKey}-${idx}`}
          initial={{ y: "105%", rotateX: 42, opacity: 0 }}
          animate={{ y: "0%", rotateX: 0, opacity: 1 }}
          transition={{
            duration: 0.52,
            delay: baseDelay + idx * 0.028,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block origin-bottom"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

interface RoleTypewriterProps {
  roles: string[];
  activeIndex: number;
  onIndexChange: (index: number) => void;
}

/**
 * Smooth character-by-character typewriter with blinking cursor.
 */
export function RoleTypewriter({
  roles,
  activeIndex,
  onIndexChange,
}: RoleTypewriterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [typedState, setTypedState] = useState<{
    roleIdx: number;
    text: string;
    isDeleting: boolean;
  }>({
    roleIdx: 0,
    text: roles[0] || "Python",
    isDeleting: false,
  });

  const currentRole = roles[activeIndex] || "Python";
  const isSynced = typedState.roleIdx === activeIndex;
  const typed = isSynced ? typedState.text : "";
  const isDeleting = isSynced ? typedState.isDeleting : false;

  useEffect(() => {
    if (prefersReducedMotion || roles.length === 0) return;

    let timer: ReturnType<typeof setTimeout>;

    if (!isDeleting) {
      if (typed.length < currentRole.length) {
        timer = setTimeout(() => {
          setTypedState({
            roleIdx: activeIndex,
            text: currentRole.slice(0, typed.length + 1),
            isDeleting: false,
          });
        }, 72);
      } else {
        timer = setTimeout(() => {
          setTypedState({
            roleIdx: activeIndex,
            text: currentRole,
            isDeleting: true,
          });
        }, 1650);
      }
    } else {
      if (typed.length > 0) {
        timer = setTimeout(() => {
          setTypedState({
            roleIdx: activeIndex,
            text: currentRole.slice(0, typed.length - 1),
            isDeleting: true,
          });
        }, 40);
      } else {
        timer = setTimeout(() => {
          const nextIdx = (activeIndex + 1) % roles.length;
          setTypedState({
            roleIdx: nextIdx,
            text: "",
            isDeleting: false,
          });
          onIndexChange(nextIdx);
        }, 120);
      }
    }

    return () => clearTimeout(timer);
  }, [
    activeIndex,
    currentRole,
    isDeleting,
    onIndexChange,
    prefersReducedMotion,
    roles.length,
    typed,
  ]);

  if (prefersReducedMotion) {
    return <span>{roles.join(" · ")}</span>;
  }

  return (
    <span className="inline-flex items-center">
      <span>{typed}</span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[1.05em] w-[2px] animate-pulse bg-[#60a5fa]"
      />
    </span>
  );
}

