"use client";

import { ACHIEVEMENTS } from "@/lib/playground/board-state";
import { useEarnedAchievements } from "@/lib/playground/use-achievements";

/** Stamp progress strip for the playground page — earned across the whole site. */
export function PlaygroundStamps() {
  const earned = useEarnedAchievements();
  const total = ACHIEVEMENTS.length;
  const pct = total > 0 ? Math.round((earned.length / total) * 100) : 0;

  return (
    <div className="mt-8 border-y border-black/[0.08] py-3 dark:border-white/[0.09]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[9px] font-medium tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
          stamps{" "}
          <span className="text-orange-600 dark:text-orange-400">
            {earned.length}/{total}
          </span>{" "}
          earned across the site
        </p>
        <p className="font-mono text-[9px] tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
          {earned.length === 0
            ? "OPEN THE FIELD NOTEBOOK TO START"
            : pct === 100
              ? "EVERY STAMP EARNED"
              : `${total - earned.length} STILL PINNED UP SOMEWHERE`}
        </p>
      </div>
      <div className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.09]">
        <div
          className="h-full rounded-full bg-orange-500 transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
