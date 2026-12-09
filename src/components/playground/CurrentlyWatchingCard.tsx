"use client";

import { useState } from "react";

type Status = "Watching" | "Completed" | "Planned";

type Title = {
  name: string;
  kind: "Anime" | "Movie";
  status: Status;
  detail: string;
  progress?: number;
  tint: string;
  mark: string;
};

const TITLES: Title[] = [
  {
    name: "Solo Leveling S2",
    kind: "Anime",
    status: "Watching",
    detail: "Ep 6 / 12",
    progress: 50,
    tint: "from-[#3b6ea5]/75 to-[#8fb7d9]/45",
    mark: "SL",
  },
  {
    name: "Frieren: Beyond Journey's End",
    kind: "Anime",
    status: "Completed",
    detail: "28 episodes",
    progress: 100,
    tint: "from-[#9a7fb8]/75 to-[#d7c3e8]/45",
    mark: "FR",
  },
  {
    name: "Dune: Part Two",
    kind: "Movie",
    status: "Completed",
    detail: "2h 46m",
    tint: "from-[#b98d5f]/75 to-[#e4c9a4]/45",
    mark: "D2",
  },
  {
    name: "Perfect Blue",
    kind: "Movie",
    status: "Planned",
    detail: "On the list",
    tint: "from-[#8d4f5c]/75 to-[#d7a5ad]/45",
    mark: "PB",
  },
];

const FILTERS: Array<"All" | Status> = ["All", "Watching", "Completed", "Planned"];

export function CurrentlyWatchingCard() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const visible =
    filter === "All" ? TITLES : TITLES.filter((title) => title.status === filter);

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] font-medium tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
            on screen / {TITLES.length} titles
          </p>
          <p className="mt-1.5 text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Currently on screen.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-2 py-0.5 font-mono text-[9px] tracking-[0.08em] transition-colors ${
                filter === item
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "border border-black/[0.08] text-zinc-500 hover:border-black/20 hover:text-zinc-900 dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-zinc-100"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-2">
        {visible.map((title) => (
          <div
            key={title.name}
            className="flex items-center gap-3 rounded-xl border border-black/[0.05] bg-black/[0.015] px-2.5 py-2 dark:border-white/[0.07] dark:bg-white/[0.02]"
          >
            <span
              className={`grid h-9 w-7 shrink-0 place-items-center rounded-[6px] bg-gradient-to-br ${title.tint} font-mono text-[9px] font-semibold text-white/90`}
              aria-hidden="true"
            >
              {title.mark}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-zinc-900 dark:text-zinc-100">
                {title.name}
              </p>
              <p className="mt-0.5 font-mono text-[9px] tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
                {title.kind} · {title.detail}
              </p>
              {title.progress !== undefined && title.status === "Watching" ? (
                <div className="mt-1.5 h-0.5 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.1]">
                  <div
                    className="h-full rounded-full bg-[#b98d5f] dark:bg-[#d6bea0]"
                    style={{ width: `${title.progress}%` }}
                  />
                </div>
              ) : null}
            </div>
            <span
              className={`shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[8px] tracking-[0.1em] ${
                title.status === "Watching"
                  ? "border-[#b98d5f]/40 bg-[#d6bea0]/15 text-[#7b522c] dark:border-[#d6bea0]/35 dark:text-[#e3d1b8]"
                  : title.status === "Completed"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-black/[0.08] text-zinc-500 dark:border-white/[0.1] dark:text-zinc-400"
              }`}
            >
              {title.status.toUpperCase()}
            </span>
          </div>
        ))}
        {visible.length === 0 ? (
          <p className="grid flex-1 place-items-center text-[11px] text-zinc-400">
            Nothing in this shelf yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}
