"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { RotateCcw } from "lucide-react";
import {
  createBoids,
  stepSwarm,
  type Boid,
  type SwarmObstacle,
  type SwarmParams,
  type SwarmPointer,
} from "@/lib/playground/boids-engine";

const AGENT_COUNT = 135;

const PRESETS = {
  flock: { label: "Flock", cohesion: 1.0, alignment: 1.15, separation: 1.05, maxSpeed: 3.1 },
  school: { label: "School", cohesion: 1.75, alignment: 1.65, separation: 0.9, maxSpeed: 2.85 },
  chaos: { label: "Chaos", cohesion: 0.25, alignment: 0.3, separation: 1.9, maxSpeed: 4.1 },
} as const;

type PresetKey = keyof typeof PRESETS;
type ToolMode = SwarmParams["toolMode"];

export function SwarmLab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sizeRef = useRef({ width: 720, height: 340 });
  const boidsRef = useRef<Boid[]>([]);
  const obstaclesRef = useRef<SwarmObstacle[]>([{ x: 360, y: 170, r: 22 }]);
  const pointerRef = useRef<SwarmPointer>({ x: 0, y: 0, active: false });
  const isVisibleRef = useRef(true);
  const isDarkRef = useRef(false);

  const [toolMode, setToolMode] = useState<ToolMode>("attract");
  const [cohesion, setCohesion] = useState<number>(PRESETS.flock.cohesion);
  const [alignment, setAlignment] = useState<number>(PRESETS.flock.alignment);
  const [separation, setSeparation] = useState<number>(PRESETS.flock.separation);
  const [activePreset, setActivePreset] = useState<PresetKey | null>("flock");
  const [obstacleCount, setObstacleCount] = useState(1);

  const paramsRef = useRef<SwarmParams>({
    cohesion,
    alignment,
    separation,
    maxSpeed: PRESETS.flock.maxSpeed,
    toolMode,
  });

  useEffect(() => {
    paramsRef.current = {
      cohesion,
      alignment,
      separation,
      maxSpeed: activePreset ? PRESETS[activePreset].maxSpeed : 3.2,
      toolMode,
    };
  }, [cohesion, alignment, separation, activePreset, toolMode]);

  const drawScene = useCallback((ctx: CanvasRenderingContext2D, clearHard: boolean) => {
    const { width, height } = sizeRef.current;
    const isDark = isDarkRef.current;

    if (clearHard) {
      ctx.fillStyle = isDark ? "#141414" : "#fcfaf6";
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = isDark ? "rgba(20, 20, 20, 0.22)" : "rgba(252, 250, 246, 0.24)";
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle blueprint dot grid
    ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(92, 78, 62, 0.11)";
    const spacing = 28;
    for (let y = spacing / 2; y < height; y += spacing) {
      for (let x = spacing / 2; x < width; x += spacing) {
        ctx.fillRect(x, y, 1.25, 1.25);
      }
    }

    // Obstacles (drafting pillars)
    for (const obs of obstaclesRef.current) {
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.r, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "rgba(38, 36, 34, 0.85)" : "rgba(232, 227, 219, 0.9)";
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = isDark ? "rgba(212, 212, 216, 0.45)" : "rgba(62, 56, 48, 0.42)";
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Pointer influence ring
    const ptr = pointerRef.current;
    if (ptr.active && paramsRef.current.toolMode !== "obstacle") {
      ctx.beginPath();
      ctx.arc(ptr.x, ptr.y, 44, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle =
        paramsRef.current.toolMode === "attract"
          ? isDark
            ? "rgba(208, 137, 98, 0.42)"
            : "rgba(143, 68, 38, 0.36)"
          : isDark
            ? "rgba(250, 250, 250, 0.25)"
            : "rgba(31, 29, 26, 0.25)";
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Agents (oriented chevrons / darts)
    const boids = boidsRef.current;
    for (let i = 0; i < boids.length; i++) {
      const b = boids[i];
      const angle = Math.atan2(b.vy, b.vx);
      const len = b.leader ? 9.5 : 7;
      const wing = b.leader ? 4.4 : 3.1;

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(len, 0);
      ctx.lineTo(-len * 0.65, wing);
      ctx.lineTo(-len * 0.35, 0);
      ctx.lineTo(-len * 0.65, -wing);
      ctx.closePath();

      if (b.leader) {
        ctx.fillStyle = isDark ? "#d08962" : "#8f4426";
      } else {
        ctx.fillStyle = isDark ? "rgba(232, 228, 220, 0.78)" : "rgba(46, 42, 37, 0.76)";
      }
      ctx.fill();
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, Math.round(rect.width));
      const height = Math.max(240, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const prev = sizeRef.current;
      sizeRef.current = { width, height };
      if (boidsRef.current.length === 0) {
        boidsRef.current = createBoids(AGENT_COUNT, width, height);
        obstaclesRef.current = [{ x: width * 0.5, y: height * 0.5, r: 22 }];
      } else {
        // Rescale existing agents & obstacles gently so nothing clips on resize.
        const sx = width / Math.max(1, prev.width);
        const sy = height / Math.max(1, prev.height);
        for (const b of boidsRef.current) {
          b.x = Math.min(width - 8, Math.max(8, b.x * sx));
          b.y = Math.min(height - 8, Math.max(8, b.y * sy));
        }
        obstaclesRef.current = obstaclesRef.current.map((o) => ({
          ...o,
          x: Math.min(width - o.r - 8, Math.max(o.r + 8, o.x * sx)),
          y: Math.min(height - o.r - 8, Math.max(o.r + 8, o.y * sy)),
        }));
      }
      drawScene(ctx, true);
    };

    const syncTheme = () => {
      isDarkRef.current = document.documentElement.classList.contains("dark");
      drawScene(ctx, true);
    };
    syncTheme();
    resize();

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.08 },
    );
    intersection.observe(container);

    let rafId = 0;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || !isVisibleRef.current) return;
      stepSwarm(
        boidsRef.current,
        obstaclesRef.current,
        sizeRef.current.width,
        sizeRef.current.height,
        paramsRef.current,
        pointerRef.current,
      );
      drawScene(ctx, false);
    };

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      intersection.disconnect();
    };
  }, [drawScene]);

  const getLocalPoint = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const p = getLocalPoint(e);
    if (toolMode === "obstacle") {
      // Remove an obstacle if clicking right inside it; otherwise add one (capped at 8).
      const existing = obstaclesRef.current.findIndex((o) => Math.hypot(o.x - p.x, o.y - p.y) < o.r + 6);
      if (existing >= 0) {
        obstaclesRef.current.splice(existing, 1);
      } else {
        obstaclesRef.current.push({ x: p.x, y: p.y, r: 18 + (obstaclesRef.current.length % 3) * 5 });
        if (obstaclesRef.current.length > 8) obstaclesRef.current.shift();
      }
      setObstacleCount(obstaclesRef.current.length);
      return;
    }
    pointerRef.current = { ...p, active: true };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const p = getLocalPoint(e);
    if (toolMode === "obstacle") {
      pointerRef.current.active = false;
      return;
    }
    pointerRef.current = { ...p, active: true };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const applyPreset = (key: PresetKey) => {
    const preset = PRESETS[key];
    setCohesion(preset.cohesion);
    setAlignment(preset.alignment);
    setSeparation(preset.separation);
    setActivePreset(key);
  };

  const handleClearObstacles = () => {
    obstaclesRef.current = [];
    setObstacleCount(0);
  };

  const handleRespawn = () => {
    const { width, height } = sizeRef.current;
    boidsRef.current = createBoids(AGENT_COUNT, width, height, Math.floor(Math.random() * 10000));
    obstaclesRef.current = [{ x: width * 0.5, y: height * 0.5, r: 22 }];
    setObstacleCount(1);
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) drawScene(ctx, true);
  };

  return (
    <div ref={containerRef} className="space-y-4">
      <div className="relative overflow-hidden rounded-[12px] border border-black/[0.09] bg-[var(--surface-bg)] dark:border-white/[0.1]">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerLeave}
          onPointerLeave={handlePointerLeave}
          aria-label="Autonomous robotics swarm simulation. Move pointer to steer or click in obstacle mode to drop pillars."
          className={`block h-[290px] w-full select-none sm:h-[340px] ${
            toolMode === "obstacle" ? "cursor-copy touch-none" : "cursor-crosshair"
          }`}
        />
        <div className="pointer-events-none absolute left-3 top-2.5 font-mono text-[9px] tracking-[0.08em] text-zinc-700 dark:text-zinc-200">
          <span className="rounded bg-[var(--surface-bg)]/95 px-1.5 py-0.5 backdrop-blur-sm dark:bg-[#141414]/90">
            {AGENT_COUNT} boids · {toolMode === "obstacle" ? "click to drop or remove pillars" : `move pointer to ${toolMode}`}
          </span>
        </div>
        <div className="pointer-events-none absolute right-3 top-2.5 font-mono text-[9px] tabular-nums tracking-[0.08em] text-zinc-700 dark:text-zinc-200">
          <span className="rounded bg-[var(--surface-bg)]/95 px-1.5 py-0.5 backdrop-blur-sm dark:bg-[#141414]/90">
            {obstacleCount} {obstacleCount === 1 ? "pillar" : "pillars"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Pointer mode">
          {(
            [
              { id: "attract", label: "Attract" },
              { id: "repel", label: "Repel" },
              { id: "obstacle", label: "Obstacle" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              aria-pressed={toolMode === mode.id}
              onClick={() => setToolMode(mode.id)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] transition-colors ${
                toolMode === mode.id
                  ? "border-zinc-900 bg-zinc-900 font-medium text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                  : "border-black/[0.1] text-zinc-600 hover:border-black/25 dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/25"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={activePreset === key}
              onClick={() => applyPreset(key)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] transition-colors ${
                activePreset === key
                  ? "border-black/25 bg-black/[0.06] font-medium text-zinc-900 dark:border-white/25 dark:bg-white/[0.1] dark:text-zinc-50"
                  : "border-black/[0.1] text-zinc-600 hover:border-black/25 dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/25"
              }`}
            >
              {PRESETS[key].label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClearObstacles}
            className="rounded-full border border-black/[0.1] px-2.5 py-1 font-mono text-[10px] tracking-[0.05em] text-zinc-500 transition-colors hover:border-black/25 hover:text-zinc-900 dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/25"
          >
            Clear pillars
          </button>
          <button
            type="button"
            onClick={handleRespawn}
            aria-label="Reset — respawn swarm"
            className="inline-flex items-center gap-1 rounded-full border border-black/[0.1] px-2.5 py-1 font-mono text-[10px] tracking-[0.05em] text-zinc-600 transition-colors hover:border-black/25 dark:border-white/[0.1] dark:text-zinc-400"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Inline steering rule sliders */}
      <div className="grid gap-3 pt-1 sm:grid-cols-3">
        {[
          {
            label: "Cohesion",
            value: cohesion,
            onChange: (v: number) => {
              setCohesion(v);
              setActivePreset(null);
            },
          },
          {
            label: "Alignment",
            value: alignment,
            onChange: (v: number) => {
              setAlignment(v);
              setActivePreset(null);
            },
          },
          {
            label: "Separation",
            value: separation,
            onChange: (v: number) => {
              setSeparation(v);
              setActivePreset(null);
            },
          },
        ].map((ctrl) => (
          <label
            key={ctrl.label}
            className="flex items-center justify-between gap-3 font-mono text-[10px] tabular-nums tracking-[0.05em] text-zinc-500 dark:text-zinc-400"
          >
            <span className="min-w-[68px]">{ctrl.label}</span>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={ctrl.value}
              onChange={(e) => ctrl.onChange(Number(e.target.value))}
              className="h-1 flex-1 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
            />
            <span className="w-7 text-right text-zinc-700 dark:text-zinc-300">{ctrl.value.toFixed(1)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
