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
    <section className="relative z-10 mt-6 min-h-[236px] border-y border-black/20 py-4 dark:border-white/[.12]" aria-label="GitHub activity loading area">
      <div className="h-5 w-32 bg-zinc-200/70 dark:bg-zinc-800/70" />
      <div className="mt-7 grid grid-cols-[repeat(26,minmax(0,1fr))] gap-1" aria-hidden="true">
        {Array.from({ length: 130 }, (_, index) => (
          <span key={index} className="aspect-square bg-zinc-100 dark:bg-zinc-900" />
        ))}
      </div>
    </section>
  );
}
