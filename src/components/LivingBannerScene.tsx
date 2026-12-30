"use client";

import { useEffect, useRef } from "react";
import {
  buildSceneLayout,
  clamp,
  easeNightFactor,
  type SceneLayout,
  type ShootingStar,
} from "@/lib/banner/scene-math";
import { LivingBannerRenderer } from "@/lib/banner/scene-renderer";

const MAX_DPR = 1.25;
const TARGET_FPS = 30;
const FRAME_MS = 1000 / TARGET_FPS;

function isDarkMode(): boolean {
  return document.documentElement.classList.contains("dark");
}

function createShootingStar(x: number, y: number, width: number, height: number): ShootingStar {
  const dir = x > width * 0.55 ? -1 : 1;
  const speed = 260 + Math.random() * 140;
  const angle = Math.PI * (0.14 + Math.random() * 0.08);
  return {
    x,
    y: clamp(y, height * 0.06, height * 0.34),
    vx: Math.cos(angle) * speed * dir,
    vy: Math.sin(angle) * speed,
    life: 0,
    maxLife: 0.75 + Math.random() * 0.45,
    length: 55 + Math.random() * 45,
  };
}

/**
 * Interactive high-DPI Canvas 2D living diorama rendered directly above the
 * painted watercolor sky backdrops.
 *
 * - Keeps the scene razor-sharp across desktop, ultrawide, and mobile DPR.
 * - Cross-fades dusk <-> night smoothly when the root `.dark` class toggles.
 * - Pauses automatically when hidden or scrolled off-screen.
 * - Draws one serene static frame for `prefers-reduced-motion` users.
 * - Click anywhere in the sky for a shooting star (night) or bird flutter (dusk).
 */
export function LivingBannerScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderer = new LivingBannerRenderer(ctx);
    const parent = canvas.parentElement;
    if (!parent) return;

    let cancelled = false;
    const duskSkyline = new window.Image();
    const nightSkyline = new window.Image();
    duskSkyline.decoding = "async";
    nightSkyline.decoding = "async";
    let duskStarted = false;
    let nightStarted = false;

    const syncAssets = () => {
      if (cancelled) return;
      renderer.setSkylineAssets({
        dusk: duskSkyline.complete && duskSkyline.naturalWidth > 0 ? duskSkyline : null,
        night: nightSkyline.complete && nightSkyline.naturalWidth > 0 ? nightSkyline : null,
      });
      drawFrame();
    };
    const ensureDuskSkyline = () => {
      if (duskStarted || cancelled) return;
      duskStarted = true;
      duskSkyline.onload = syncAssets;
      duskSkyline.src = "/banner-living/skyline-dusk.webp";
    };
    const ensureNightSkyline = () => {
      if (nightStarted || cancelled) return;
      nightStarted = true;
      nightSkyline.onload = syncAssets;
      nightSkyline.src = "/banner-living/skyline-night.webp";
    };

    // Load only the active theme's skyline; the theme observer below loads
    // the opposite skyline if the user toggles dark/light mode.
    const startsDark = isDarkMode();
    if (startsDark) ensureNightSkyline();
    else ensureDuskSkyline();

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let layout: SceneLayout | null = null;
    let rafId: number | null = null;
    let lastTimestamp = 0;
    let lastDraw = 0;
    let cloudsReady = false;
    let oppositeCloudsReady = false;
    let simTime = 0;
    let nightFactor = isDarkMode() ? 1 : 0;
    let nightTarget = nightFactor;
    let isVisible = true;
    let isDocVisible = !document.hidden;
    let loopArmed = false;

    // Ambient delight state.
    let breezeGust = 0;
    let birdBurstTime = -10;
    let nextAmbientStar = 6 + Math.random() * 8;
    let shootingStars: ShootingStar[] = [];

    const drawFrame = () => {
      if (!layout || width <= 0 || height <= 0) return;
      renderer.render(layout, {
        time: simTime,
        nightFactor,
        parallaxX: 0,
        parallaxY: 0,
        breezeGust,
        pointerX: 0,
        pointerY: 0,
        shootingStars,
        birdBurstTime,
      });
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const nextW = Math.max(240, Math.round(rect.width));
      const nextH = Math.max(120, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      if (nextW === width && nextH === height && canvas.width === Math.round(nextW * dpr)) {
        return;
      }

      width = nextW;
      height = nextH;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout = buildSceneLayout(width, height);
      cloudsReady = false;
      oppositeCloudsReady = false;
      drawFrame();
    };

    const shouldRun = () => loopArmed && !reducedMotion && isVisible && isDocVisible;

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = 0;
    };

    const tick = (timestamp: number) => {
      if (!shouldRun()) {
        stopLoop();
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
        lastDraw = timestamp;
      }

      // Pause canvas redraws while the GPU view transition animates.
      if (document.documentElement.dataset.themeVt === "active") {
        lastTimestamp = timestamp;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = clamp((timestamp - lastTimestamp) / 1000, 0, 0.05);
      lastTimestamp = timestamp;
      simTime += dt;

      // Smooth dusk <-> night transition synced with ThemeToggle.
      nightFactor = easeNightFactor(nightFactor, nightTarget, dt);
      breezeGust = Math.max(0, breezeGust - dt * 0.45);

      if (layout && !cloudsReady) {
        cloudsReady = renderer.warmCloudSprites(layout, nightFactor, 1);
      } else if (layout && !oppositeCloudsReady) {
        oppositeCloudsReady = renderer.warmCloudSprites(layout, 1 - nightTarget, 1);
      }

      // Rare ambient shooting star at night.
      if (nightFactor > 0.65) {
        nextAmbientStar -= dt;
        if (nextAmbientStar <= 0) {
          shootingStars.push(
            createShootingStar(width * (0.18 + Math.random() * 0.64), height * (0.08 + Math.random() * 0.2), width, height),
          );
          nextAmbientStar = 9 + Math.random() * 14;
        }
      }

      // Advance shooting stars.
      if (shootingStars.length > 0) {
        shootingStars = shootingStars.filter((st) => {
          st.life += dt;
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          return st.life < st.maxLife;
        });
      }

      if (timestamp - lastDraw >= FRAME_MS || !cloudsReady) {
        lastDraw = timestamp;
        drawFrame();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null || !shouldRun()) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const onBannerClick = (event: MouseEvent) => {
      if (reducedMotion) return;
      const rect = parent.getBoundingClientRect();
      if (event.clientY < rect.top || event.clientY > rect.bottom) return;
      // Ignore clicks on status bar controls/buttons/links sitting above the banner.
      const target = event.target;
      if (target instanceof Element && target.closest("a, button, input, [role='button']")) return;

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (nightTarget > 0.5) {
        shootingStars.push(createShootingStar(x, y, width, height));
      } else {
        birdBurstTime = simTime;
        breezeGust = 1;
      }
    };

    const syncThemeSnap = (nextIsDark: boolean) => {
      nightTarget = nextIsDark ? 1 : 0;
      if (nightTarget > 0.5) ensureNightSkyline();
      else ensureDuskSkyline();
      nightFactor = nightTarget;
      oppositeCloudsReady = false;
      if (layout) {
        cloudsReady = renderer.warmCloudSprites(layout, nightFactor, 2);
      }
      drawFrame();
    };

    const onThemeSnap = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      syncThemeSnap(customEvent.detail === "dark");
    };
    window.addEventListener("portfolio:theme-snap", onThemeSnap);

    const themeObserver = new MutationObserver(() => {
      const nextDark = isDarkMode();
      nightTarget = nextDark ? 1 : 0;
      if (nightTarget > 0.5) ensureNightSkyline();
      else ensureDuskSkyline();
      if (reducedMotion || document.documentElement.dataset.themeVt === "active") {
        nightFactor = nightTarget;
        drawFrame();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(parent);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (shouldRun()) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    visibilityObserver.observe(parent);

    const onDocVisibility = () => {
      isDocVisible = !document.hidden;
      if (shouldRun()) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onDocVisibility);

    const onReducedMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        breezeGust = 0;
        shootingStars = [];
        nightFactor = nightTarget;
        drawFrame();
      } else {
        startLoop();
      }
    };
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);

    window.addEventListener("click", onBannerClick, { passive: true });

    // One cheap skyline frame immediately; start the loop after idle so the
    // first long task does not land in Lighthouse's TBT window.
    resize();
    if (layout) {
      cloudsReady = renderer.warmCloudSprites(layout, nightFactor, 1);
    }
    drawFrame();

    let loopIdle: number | null = null;
    let loopTimeout: number | null = null;
    if (!reducedMotion) {
      const kickLoop = () => {
        loopArmed = true;
        // Silently preload the opposite skyline after idle so the first
        // theme toggle never stalls on image decode.
        if (nightTarget > 0.5) ensureDuskSkyline();
        else ensureNightSkyline();
        startLoop();
      };
      if (typeof window.requestIdleCallback === "function") {
        loopIdle = window.requestIdleCallback(kickLoop, { timeout: 1200 });
      } else {
        loopTimeout = window.setTimeout(kickLoop, 200);
      }
    }

    return () => {
      cancelled = true;
      if (loopIdle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(loopIdle);
      }
      if (loopTimeout !== null) {
        window.clearTimeout(loopTimeout);
      }
      duskSkyline.onload = null;
      nightSkyline.onload = null;
      stopLoop();
      window.removeEventListener("portfolio:theme-snap", onThemeSnap);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", onDocVisibility);
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
      window.removeEventListener("click", onBannerClick);
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block h-full w-full"
    />
  );
}
