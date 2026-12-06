"use client";

import { useEffect, useState } from "react";

/**
 * Decorative animated banner layer.
 *
 * The loop is ~430 KB for a strip that displays at roughly 800x200, and it used
 * to load eagerly next to the static still. That made it a competing — and
 * sometimes winning — Largest Contentful Paint candidate, which pushed LCP to
 * ~4.9s on mobile. It carries no information (the still shows the same scene),
 * so it is now mounted only once the browser is idle, and never for users who
 * asked for reduced motion.
 */
export function BannerLoop({
  src,
  className = "",
}: Readonly<{ src: string; className?: string }>) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;

    const mount = () => setMounted(true);

    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(mount, { timeout: 2500 });
    } else {
      timeoutHandle = window.setTimeout(mount, 1500);
    }

    return () => {
      if (idleHandle !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle);
    };
  }, []);

  if (!mounted) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- animated WebP cannot go through next/image
    <img
      src={src}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`banner-animated pointer-events-none absolute inset-0 size-full object-cover object-center ${className}`}
    />
  );
}
