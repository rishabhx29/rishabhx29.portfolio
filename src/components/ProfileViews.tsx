"use client";

import { Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type CountState = { ok: true; count: number } | { ok: false; count: null };
type ProfileViewsProps = { variant?: "inline" | "chip"; className?: string };

function ViewCount({
  views,
  loaded,
  compact = false,
}: {
  views: number | null;
  loaded: boolean;
  compact?: boolean;
}) {
  const unavailable = loaded && views === null;
  const display = views === null ? (unavailable ? "—" : "…") : views.toLocaleString("en-US");

  return (
    <span
      aria-live="polite"
      title={unavailable ? "Vercel Web Analytics count is unavailable" : undefined}
      className={
        compact
          ? "font-mono text-[12px] tabular-nums text-current opacity-90"
          : "font-mono font-semibold tabular-nums text-zinc-800 dark:text-zinc-200"
      }
    >
      {display}
      {views === null ? (
        <span className="sr-only">
          {unavailable ? "View count unavailable" : "Loading view count"}
        </span>
      ) : null}
    </span>
  );
}

export function ProfileViews({ variant = "inline", className }: ProfileViewsProps) {
  const [views, setViews] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    // The browser only reads the aggregate. Vercel's Analytics script records
    // visits independently; this request never increments a custom counter.
    fetch("/api/profile-views")
      .then((response) => response.ok ? response.json() as Promise<CountState> : null)
      .then((data) => {
        if (active && data?.ok && Number.isSafeInteger(data.count)) setViews(data.count);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Minimal hero treatment: just the eye and the number, no chip chrome.
  if (variant === "chip") {
    return (
      <section
        aria-label="Profile views"
        className={cn("flex max-w-full items-center gap-2 text-zinc-500 dark:text-zinc-500", className)}
      >
        <Eye className="size-4 shrink-0" aria-hidden="true" />
        <ViewCount views={views} loaded={loaded} compact />
      </section>
    );
  }

  return (
    <section aria-label="Profile views" className="mt-6 flex items-center gap-2 text-[12px] text-zinc-600 dark:text-zinc-400">
      <Eye className="size-4" aria-hidden="true" />
      <span>Profile views</span>
      <ViewCount views={views} loaded={loaded} />
    </section>
  );
}
