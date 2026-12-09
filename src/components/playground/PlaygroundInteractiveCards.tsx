"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CornerDownLeft, GitBranch, Lock, Star } from "lucide-react";
import { ACHIEVEMENTS } from "@/lib/playground/board-state";
import { useEarnedAchievements } from "@/lib/playground/use-achievements";

export function BranchOutCard() {
  const [value, setValue] = useState("playground");
  const word = value.trim() || "playground";

  const commits = useMemo(() => {
    const letters = word.slice(0, 14).split("");
    return letters.map((letter, index) => {
      const branch = index % 4 === 1 ? "up" : index % 4 === 3 ? "down" : "main";
      const x = letters.length === 1 ? 50 : 6 + (index / (letters.length - 1)) * 88;
      const y = branch === "up" ? 34 : branch === "down" ? 66 : 50;
      return { letter: letter.toUpperCase(), x, y, branch };
    });
  }, [word]);

  const points = commits.map((commit) => `${commit.x},${commit.y}`).join(" ");

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] font-medium tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
            branch out / 001
          </p>
          <p className="mt-1.5 text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Type a word and it grows a git history.
          </p>
        </div>
        <label className="flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/60 px-3 py-1.5 text-[11px] text-zinc-600 shadow-sm transition-colors focus-within:border-black/20 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-300 dark:focus-within:border-white/20">
          <GitBranch className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label="Word to turn into a git history"
            className="w-28 bg-transparent text-[11px] outline-none placeholder:text-zinc-400 sm:w-36"
            placeholder="type a word"
          />
          <CornerDownLeft className="h-3 w-3 text-zinc-400" aria-hidden="true" />
        </label>
      </div>

      <div className="relative mt-5 h-[128px] overflow-hidden rounded-xl border border-black/[0.06] bg-[#f4eee5] dark:border-white/[0.07] dark:bg-[#151311]">
        <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(circle,rgba(120,100,80,.22)_1px,transparent_1px)] [background-size:14px_14px] dark:opacity-30 dark:[background-image:radial-gradient(circle,rgba(214,190,160,.25)_1px,transparent_1px)]" />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full text-[#b98d5f]/55 dark:text-[#d6bea0]/45"
          aria-hidden="true"
        >
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute right-3 top-3 rounded-full border border-black/[0.08] bg-white/70 px-2 py-0.5 font-mono text-[8px] tracking-[0.14em] text-zinc-500 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-zinc-400">
          HEAD
        </span>
        {commits.map((commit, index) => (
          <span
            key={`${commit.letter}-${index}`}
            className="absolute grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#b98d5f]/50 bg-[var(--page-bg)] text-[8px] font-semibold text-[#7b522c] shadow-sm dark:border-[#d6bea0]/40 dark:bg-[#201c18] dark:text-[#e3d1b8]"
            style={{ left: `${commit.x}%`, top: `${commit.y}%` }}
            aria-hidden="true"
          >
            {commit.letter}
          </span>
        ))}
        <span className="absolute bottom-3 left-3 font-mono text-[8px] tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
          {commits.length} COMMITS · {value.trim() ? "LOCAL BRANCH" : "MAIN"}
        </span>
      </div>
    </div>
  );
}

export function StampBento() {
  const earned = useEarnedAchievements();
  const earnedSet = new Set(earned);
  const progress = Math.round((earned.length / ACHIEVEMENTS.length) * 100);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] font-medium tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
            stamps / {earned.length} of {ACHIEVEMENTS.length}
          </p>
          <p className="mt-1.5 text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Small things I noticed.
          </p>
        </div>
        <span className="grid h-8 w-8 place-items-center rounded-full border border-[#d6bea0]/60 bg-[#d6bea0]/20 text-[#8c5a2f] dark:text-[#e3d1b8]">
          <Star className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-1.5">
        {ACHIEVEMENTS.map((achievement) => {
          const isEarned = earnedSet.has(achievement.id);
          const title = isEarned
            ? `${achievement.title} — earned`
            : `${achievement.title} — ${achievement.hint}`;
          return (
            <span
              key={achievement.id}
              title={title}
              className={`grid aspect-square place-items-center rounded-lg border text-[9px] font-semibold ${
                isEarned
                  ? "border-[#b98d5f]/40 bg-[#d6bea0]/25 text-[#7b522c] dark:border-[#d6bea0]/30 dark:bg-[#d6bea0]/10 dark:text-[#e3d1b8]"
                  : "border-dashed border-black/10 bg-black/[0.015] text-zinc-300 dark:border-white/10 dark:bg-white/[0.02] dark:text-zinc-600"
              }`}
            >
              {isEarned ? <Star className="h-3.5 w-3.5" aria-hidden="true" /> : <Lock className="h-3 w-3" aria-hidden="true" />}
            </span>
          );
        })}
      </div>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
        <div className="h-full rounded-full bg-[#b98d5f] transition-all duration-500 dark:bg-[#d6bea0]" style={{ width: `${progress}%` }} />
      </div>

      <Link
        href="/playground/canvas"
        className="mt-auto inline-flex items-center gap-1 pt-4 text-[11px] font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        Open the field notebook
        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
      </Link>
    </div>
  );
}
