"use client";

import { useEffect, useState } from "react";

const ROLES = [
  "Open Source Contributor",
  "Full Stack Engineer",
  "Frontend Developer",
] as const;

/**
 * Sam-style role rotator: each character pops in with a tiny stagger, holds,
 * then blurs out before the next role arrives. Reduced-motion users get one
 * stable role and no timer.
 */
export function RoleRotator() {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [hasCycled, setHasCycled] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const leaveTimer = window.setTimeout(() => setLeaving(true), 2400);
    const nextTimer = window.setTimeout(() => {
      setHasCycled(true);
      setIndex((current) => (current + 1) % ROLES.length);
      setLeaving(false);
    }, 2850);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(nextTimer);
    };
  }, [index]);

  const role = ROLES[index];

  return (
    <span className="relative inline-flex min-w-[200px] flex-col sm:min-w-[240px]">
      <span className="sr-only">Full-Stack Software Engineer</span>
      <span
        aria-hidden="true"
        className={`inline-flex overflow-hidden text-[12px] font-medium text-zinc-500 sm:text-[14px] dark:text-zinc-400 ${leaving ? "role-leaving" : ""}`}
      >
        {hasCycled ? (
          Array.from(role).map((character, characterIndex) => (
            <span
              key={`${role}-${characterIndex}`}
              className="role-char inline-block whitespace-pre"
              style={{ animationDelay: `${characterIndex * 18}ms` }}
            >
              {character}
            </span>
          ))
        ) : (
          <span>{role}</span>
        )}
      </span>
    </span>
  );
}
