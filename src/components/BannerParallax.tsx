"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Adds a gentle scroll-linked vertical drift to the hero banner sky/scene.
 * Respects prefers-reduced-motion and stays idle past the banner height.
 */
export function BannerParallax({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const y = window.scrollY;
      if (y > 460) return;
      el.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0 will-change-transform">
      {children}
    </div>
  );
}
