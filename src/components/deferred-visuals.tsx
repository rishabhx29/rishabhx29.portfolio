"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const GithubGraph = dynamic(
  () => import("@/components/GithubGraph").then((module) => module.GithubGraph),
  { ssr: false }
);

function useViewportLoad(rootMargin = "240px") {
  const ref = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, shouldLoad };
}

export function DeferredGithubGraph() {
  const { ref, shouldLoad } = useViewportLoad();

  return (
    <div ref={ref} className="min-h-[260px]">
      {shouldLoad ? <GithubGraph /> : <GithubGraphFallback />}
    </div>
  );
}

function GithubGraphFallback() {
  return (
    <section className="relative z-10 mt-6 min-h-[236px] rounded-2xl border border-black/[0.09] bg-[var(--surface-bg)]/80 p-4 dark:border-white/[0.09] dark:bg-[#151517] sm:p-5" aria-label="GitHub activity loading area">
      <div className="h-4 w-44 rounded bg-[#e8e1d4] dark:bg-zinc-800/70" />
      <div className="mt-7 grid grid-cols-[repeat(26,minmax(0,1fr))] gap-1" aria-hidden="true">
        {Array.from({ length: 130 }, (_, index) => (
          <span key={index} className="aspect-square rounded-[2px] bg-[#ebe5da] dark:bg-[#1c1a18]" />
        ))}
      </div>
    </section>
  );
}
