"use client";

import { useEffect, useState } from "react";
import { GitCommitHorizontal } from "lucide-react";
import { fetchLatestPush, type GithubLatestPush } from "@/lib/github";

const CACHE_KEY = "github_latest_push_v1";
const CACHE_TTL_MS = 10 * 60 * 1000;

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return "recently";
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function readCachedPush(): GithubLatestPush | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { fetchedAt?: number; push?: GithubLatestPush };
    if (!parsed?.push || typeof parsed.fetchedAt !== "number") return null;
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return parsed.push;
  } catch {
    return null;
  }
}

export function LatestPushChip() {
  const [push, setPush] = useState<GithubLatestPush | null>(null);

  useEffect(() => {
    let active = true;
    const cached = readCachedPush();

    const load = () => {
      void fetchLatestPush().then((fresh) => {
        if (!active || !fresh) return;
        setPush(fresh);
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), push: fresh }));
        } catch {
          // Ignore storage errors.
        }
      });
    };

    if (cached) {
      const raf = window.requestAnimationFrame(() => {
        if (active) setPush(cached);
      });
      return () => {
        active = false;
        window.cancelAnimationFrame(raf);
      };
    }

    const timeout = window.setTimeout(load, 900);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, []);

  if (!push) return null;

  return (
    <>
      <span aria-hidden="true" className="hidden opacity-45 sm:inline">·</span>
      <a
        href={push.url}
        target="_blank"
        rel="noopener noreferrer"
        title={`Latest public push: ${push.repo}`}
        className="hidden items-center gap-1 truncate font-mono text-[10.5px] text-zinc-600 transition-colors hover:text-[#8f4426] dark:text-zinc-300 dark:hover:text-[#d08962] sm:inline-flex"
      >
        <GitCommitHorizontal aria-hidden="true" className="h-3 w-3 shrink-0 opacity-75" />
        <span className="max-w-[110px] truncate">{push.repo}</span>
        <span className="tabular-nums text-zinc-600 dark:text-zinc-300">{formatRelativeTime(push.pushedAt)}</span>
      </a>
    </>
  );
}
