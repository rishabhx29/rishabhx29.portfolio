"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const EXPAND_EASE = [0.19, 1, 0.22, 1] as const;
const COLLAPSE_EASE = [0.32, 0, 0.24, 1] as const;

/**
 * One experience row. The toggle is named by its visible content (company,
 * role, dates), so the accessible name always matches what is on screen.
 */
export function ExperienceAccordion({
  summary,
  children,
}: Readonly<{
  summary: ReactNode;
  children: ReactNode;
}>) {
  const [open, setOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative" data-open={open ? "true" : "false"}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="group relative z-20 -mx-3 flex w-[calc(100%+24px)] cursor-pointer flex-col items-start gap-2.5 rounded-xl px-3 py-4 text-left transition-colors duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[var(--surface-bg)]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 aria-expanded:bg-[var(--surface-bg)]/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4 dark:hover:bg-white/[0.03] dark:aria-expanded:bg-white/[0.02]"
      >
        {summary}
      </button>

      <motion.div
        aria-hidden={!open}
        inert={!open}
        initial={false}
        animate={{ height: open ? "auto" : 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                height: {
                  duration: open ? 0.48 : 0.36,
                  ease: open ? EXPAND_EASE : COLLAPSE_EASE,
                },
              }
        }
        className="overflow-hidden"
        style={{ willChange: "height" }}
      >
        <motion.div
          initial={false}
          animate={{
            opacity: open ? 1 : 0,
            y: open ? 0 : -6,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: {
                    duration: open ? 0.34 : 0.18,
                    delay: open ? 0.06 : 0,
                    ease: open ? EXPAND_EASE : "easeOut",
                  },
                  y: {
                    duration: open ? 0.46 : 0.24,
                    ease: open ? EXPAND_EASE : COLLAPSE_EASE,
                  },
                }
          }
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
