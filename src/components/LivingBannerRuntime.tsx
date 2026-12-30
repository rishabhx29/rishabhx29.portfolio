"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";

const LivingBannerScene = dynamic(
  () =>
    import("@/components/LivingBannerScene").then(
      (module) => module.LivingBannerScene,
    ),
  { ssr: false },
);

/**
 * Night sky + canvas diorama, both kept off the critical path.
 *
 * The dusk still in `LivingBanner` is the LCP image. This runtime waits for
 * idle time before hydrating the living scene, and only fetches the night
 * sky once `.dark` is actually on <html> — so a light-mode first visit never
 * downloads twilight assets.
 */
export function LivingBannerRuntime() {
  const [sceneReady, setSceneReady] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const startScene = () => setSceneReady(true);
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    const triggerNow = () => startScene();
    window.addEventListener("pointerdown", triggerNow, { once: true, passive: true });
    window.addEventListener("scroll", triggerNow, { once: true, passive: true });

    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(startScene, { timeout: 4500 });
    } else {
      timeoutHandle = window.setTimeout(startScene, 3000);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener("pointerdown", triggerNow);
      window.removeEventListener("scroll", triggerNow);
      if (
        idleHandle !== null &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        window.clearTimeout(timeoutHandle);
      }
    };
  }, []);

  return (
    <>
      {isDark || sceneReady ? (
        <Image
          src="/banner-living/sky-night.webp"
          alt=""
          aria-hidden="true"
          fill
          priority={isDark}
          loading="eager"
          decoding="async"
          unoptimized
          sizes="100vw"
          className="pointer-events-none object-cover object-[50%_60%] opacity-0 transition-opacity duration-300 ease-out motion-reduce:transition-none dark:opacity-100"
        />
      ) : null}
      {sceneReady ? <LivingBannerScene /> : null}
    </>
  );
}
