"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import { computeContributionStats, fetchContributionCalendar } from "@/lib/github";

interface ContributionDay {
  contributionCount: number;
  date: string;
}

interface ContributionWeek {
  contributionDays: ContributionDay[];
}

interface ContributionMonth {
  name: string;
}

interface ContributionLevel {
  cell: string;
}

interface TooltipState {
  count: number;
  date: string;
  x: number;
  y: number;
}

export function GithubGraph() {
  const [weeks, setWeeks] = useState<ContributionWeek[]>([]);
  const [months, setMonths] = useState<ContributionMonth[]>([]);
  const [totalContributions, setTotalContributions] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const emptyWeeks = useMemo<ContributionWeek[]>(() => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - 370);

    return Array.from({ length: 53 }, (_, weekIndex) => ({
      contributionDays: Array.from({ length: 7 }, (_, dayIndex) => {
        const date = new Date(start);
        date.setDate(start.getDate() + weekIndex * 7 + dayIndex);

        return {
          contributionCount: 0,
          date: date.toISOString().slice(0, 10),
        };
      }),
    }));
  }, []);

  useEffect(() => {
    const fetchContributions = async () => {
      const cacheKey = "github_contributions";
      const cachedData = typeof window !== "undefined" ? localStorage.getItem(cacheKey) : null;

      if (cachedData) {
        try {
          const parsed = JSON.parse(cachedData);
          setWeeks(parsed.weeks);
          setMonths(parsed.months || []);
          setTotalContributions(parsed.totalContributions);
          setLoading(false);
        } catch {
          setLoading(true);
        }
      }

      const calendar = await fetchContributionCalendar();

      if (calendar) {
        setWeeks(calendar.weeks);
        setMonths(calendar.months);
        setTotalContributions(calendar.totalContributions);
        if (typeof window !== "undefined") {
          localStorage.setItem(cacheKey, JSON.stringify({
            weeks: calendar.weeks,
            months: calendar.months,
            totalContributions: calendar.totalContributions
          }));
        }
      }

      setLoading(false);
    };

    fetchContributions();
  }, []);

  const contributionLevels = useMemo<ContributionLevel[]>(
    () => [
      { cell: "bg-[#ebe5da] dark:bg-[#1c1a18]" },
      { cell: "bg-[#e5cbb8] dark:bg-[#3b261d]" },
      { cell: "bg-[#d29b7a] dark:bg-[#6e3b26]" },
      { cell: "bg-[#b36a46] dark:bg-[#a55b3b]" },
      { cell: "bg-[#8f4426] dark:bg-[#d08962]" },
    ],
    []
  );

  const getLevel = (count: number) => {
    if (count === 0) return 0;
    if (count <= 3) return 1;
    if (count <= 6) return 2;
    if (count <= 9) return 3;
    return 4;
  };

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));
  };

  const showTooltip = (
    day: ContributionDay,
    event:
      | React.MouseEvent<HTMLDivElement>
      | React.FocusEvent<HTMLDivElement>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltip({
      count: day.contributionCount,
      date: formatDate(day.date),
      x: rect.left + rect.width / 2,
      y: rect.top,
    });
  };

  const stats = useMemo(() => computeContributionStats(weeks), [weeks]);
  const isInitialLoading = loading && weeks.length === 0;
  const busiestDateLabel = useMemo(() => {
    if (!stats.busiestDay) return null;
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
    }).format(new Date(`${stats.busiestDay.date}T00:00:00`));
  }, [stats.busiestDay]);

  const defaultMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const graphWeeks = weeks.length > 0 ? weeks : emptyWeeks;
  const displayMonths = months.length > 0 ? months.map(m => m.name.substring(0, 3)) : defaultMonths;
  const contributionLabel = loading && totalContributions === 0
    ? "Loading GitHub contribution activity"
    : `${totalContributions.toLocaleString("en-US")} contributions in the last year`;

  useEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth;
  }, [graphWeeks]);

  return (
    <section
      className="relative z-10 mt-6 scroll-mt-24"
      aria-labelledby="github-activity-title"
      aria-describedby="github-activity-summary"
    >
      <div className="rounded-2xl border border-black/[0.09] bg-[var(--surface-bg)]/80 p-4 dark:border-white/[0.09] dark:bg-[#151517] sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <h2
            id="github-activity-title"
            className="font-mono text-[11px] font-medium tracking-[0.12em] text-zinc-500 dark:text-zinc-400"
          >
            contributions
            <span className="mx-1.5 text-zinc-300 dark:text-zinc-600">/</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
              {loading && totalContributions === 0 ? "…" : totalContributions.toLocaleString("en-US")}
            </span>
            <span className="ml-1.5">in the last year</span>
          </h2>
          <a
            href="https://github.com/rishabhx29"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            @rishabhx29
            <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        <p id="github-activity-summary" className="sr-only">
          Calendar heatmap showing daily GitHub contribution counts for rishabhx29 over the last year. Scroll horizontally to inspect all weeks.
        </p>

        <div className="mt-5 flex gap-2">
          <div className="flex shrink-0 flex-col justify-around pb-1 pt-[19px] text-[9px] leading-none text-zinc-400 dark:text-zinc-500" aria-hidden="true">
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex w-full justify-between text-[9px] leading-none text-zinc-400 dark:text-zinc-500">
              {displayMonths.map((month, index) => (
                <span key={`${month}-${index}`}>{month}</span>
              ))}
            </div>

            <div ref={scrollRef} className="overflow-x-auto pb-1 md:overflow-visible">
              <div className="min-w-[680px] md:min-w-0">
                <div className="grid grid-cols-[repeat(53,minmax(0,1fr))] gap-x-[2px]" role="img" aria-label={contributionLabel}>
                  {loading && weeks.length === 0
                    ? Array.from({ length: 53 }).map((_, colIndex) => (
                        <div key={`skeleton-${colIndex}`} className="flex flex-col gap-[2px]">
                          {Array.from({ length: 7 }).map((__, rowIndex) => (
                            <div
                              key={rowIndex}
                              className="aspect-square w-full animate-pulse rounded-[2px] bg-[#f0e9df] dark:bg-[#1c1a18]"
                            />
                          ))}
                        </div>
                      ))
                    : graphWeeks.map((week, colIndex) => (
                        <div key={week.contributionDays[0]?.date ?? `week-${colIndex}`} className="flex flex-col gap-[2px]">
                          {colIndex === 0 &&
                            Array.from({ length: 7 - week.contributionDays.length }).map((_, i) => (
                              <div key={`empty-top-${i}`} className="aspect-square w-full rounded-[2px] bg-transparent" />
                            ))}

                          {week.contributionDays.map((day) => {
                            const level = getLevel(day.contributionCount);
                            const color = contributionLevels[level];

                            return (
                              <div
                                key={day.date}
                                aria-hidden="true"
                                className={`aspect-square w-full rounded-[2px] opacity-90 outline-none transition-[opacity,transform] duration-150 hover:scale-125 hover:opacity-100 dark:opacity-85 dark:hover:opacity-100 ${color.cell}`}
                                onMouseEnter={(event) => showTooltip(day, event)}
                                onMouseLeave={() => setTooltip(null)}
                              />
                            );
                          })}

                          {colIndex !== 0 &&
                            week.contributionDays.length < 7 &&
                            Array.from({ length: 7 - week.contributionDays.length }).map((_, i) => (
                              <div key={`empty-bottom-${i}`} className="aspect-square w-full rounded-[2px] bg-transparent" />
                            ))}
                        </div>
                      ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-black/[0.06] pt-3 dark:border-white/[0.07] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.04em] text-zinc-500 dark:text-zinc-400 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              {stats.currentStreak > 0 && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#8f4426] dark:bg-[#d08962]"
                />
              )}
              <span>streak</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {isInitialLoading ? "…" : `${stats.currentStreak}d`}
              </span>
            </span>

            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
              ·
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span>best</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {isInitialLoading ? "…" : `${stats.longestStreak}d`}
              </span>
            </span>

            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
              ·
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span>peak</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {isInitialLoading
                  ? "…"
                  : stats.busiestDay
                    ? stats.busiestDay.count
                    : 0}
              </span>
              {!isInitialLoading && busiestDateLabel && (
                <span className="text-zinc-400 dark:text-zinc-500">
                  ({busiestDateLabel})
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2.5 sm:justify-end">
            <span className="font-mono text-[9px] tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
              LESS
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              {contributionLevels.map((level) => (
                <div
                  key={level.cell}
                  aria-hidden="true"
                  className={`size-2 rounded-[2px] opacity-90 dark:opacity-85 ${level.cell}`}
                />
              ))}
            </div>
            <span className="font-mono text-[9px] tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
              MORE
            </span>
          </div>
        </div>
      </div>

      {tooltip &&
        createPortal(
          <div
            className="pointer-events-none fixed z-[100] rounded-lg border border-black/[0.1] bg-[var(--surface-bg)] px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 shadow-[0_10px_28px_rgba(40,30,20,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#171717] dark:text-zinc-200 dark:shadow-black/60"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              transform: "translate(-50%, calc(-100% - 8px))",
            }}
          >
            {tooltip.count} contributions on {tooltip.date}
          </div>,
          document.body
        )}
    </section>
  );
}
