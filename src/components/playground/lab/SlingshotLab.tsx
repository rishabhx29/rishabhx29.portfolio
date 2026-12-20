"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { RotateCcw, Shuffle } from "lucide-react";
import { playSound } from "@/lib/audio";
import {
  GROUND_Y,
  MAX_PULL,
  SLING_ANCHOR,
  WORLD_H,
  WORLD_W,
  clampPullVector,
  createRoundLayout,
  launchVelocityFromPull,
  predictTrajectory,
  stepBall,
  stepTargets,
  type BallState,
  type BarrierBlock,
  type SlingshotMode,
  type TargetRing,
  type Vec2,
} from "@/lib/playground/slingshot-engine";

const BEST_STORAGE_KEY = "playground:slingshot-best:v1";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  accent: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
  accent: boolean;
}

interface Palette {
  bg: string;
  grid: string;
  ground: string;
  ink: string;
  mutedInk: string;
  accent: string;
  surface: string;
  band: string;
  wood: string;
  barrierFill: string;
  barrierLine: string;
}

function getPalette(isDark: boolean): Palette {
  if (isDark) {
    return {
      bg: "#141414",
      grid: "rgba(255, 255, 255, 0.04)",
      ground: "rgba(255, 255, 255, 0.16)",
      ink: "#f4f4f5",
      mutedInk: "rgba(244, 244, 245, 0.4)",
      accent: "#d08962",
      surface: "#232325",
      band: "#a1a1aa",
      wood: "#7c6b5a",
      barrierFill: "rgba(255, 255, 255, 0.08)",
      barrierLine: "rgba(255, 255, 255, 0.22)",
    };
  }
  return {
    bg: "#fcfaf6",
    grid: "rgba(120, 100, 76, 0.08)",
    ground: "rgba(31, 29, 26, 0.22)",
    ink: "#1f1d1a",
    mutedInk: "rgba(31, 29, 26, 0.42)",
    accent: "#8f4426",
    surface: "#f3efe6",
    band: "#575047",
    wood: "#6b5540",
    barrierFill: "rgba(62, 56, 48, 0.08)",
    barrierLine: "rgba(62, 56, 48, 0.28)",
  };
}

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(value: number): void {
  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, String(value));
  } catch {
    // Ignore storage errors.
  }
}

function createArmedBall(): BallState {
  return {
    x: SLING_ANCHOR.x,
    y: SLING_ANCHOR.y,
    vx: 0,
    vy: 0,
    active: false,
    radius: 8.5,
    trail: [],
  };
}

function drawBackground(ctx: CanvasRenderingContext2D, p: Palette): void {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Subtle architectural grid
  ctx.strokeStyle = p.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 28; x < WORLD_W; x += 28) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, GROUND_Y);
  }
  for (let y = 28; y < GROUND_Y; y += 28) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(WORLD_W, y + 0.5);
  }
  ctx.stroke();

  // Baseline drafting rule with ruler ticks
  ctx.strokeStyle = p.ground;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(16, GROUND_Y + 0.5);
  ctx.lineTo(WORLD_W - 16, GROUND_Y + 0.5);
  for (let x = 28; x < WORLD_W - 16; x += 28) {
    const h = x % 112 === 0 ? 7 : 4;
    ctx.moveTo(x + 0.5, GROUND_Y);
    ctx.lineTo(x + 0.5, GROUND_Y + h);
  }
  ctx.stroke();
}

function drawBarriers(ctx: CanvasRenderingContext2D, barriers: readonly BarrierBlock[], p: Palette): void {
  for (const b of barriers) {
    ctx.fillStyle = p.barrierFill;
    ctx.fillRect(b.x, b.y, b.w, b.h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    ctx.strokeStyle = p.barrierLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = b.y - b.w; y < b.y + b.h + b.w; y += 8) {
      ctx.moveTo(b.x - 2, y);
      ctx.lineTo(b.x + b.w + 2, y - b.w);
    }
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = p.barrierLine;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
  }
}

function drawTargets(ctx: CanvasRenderingContext2D, targets: readonly TargetRing[], p: Palette): void {
  for (const t of targets) {
    if (t.hit && t.hitTimer > 0.35) continue;

    // Guide rail for moving targets, or vertical drafting stand for static targets
    ctx.save();
    if (t.moveAmp > 0) {
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = p.mutedInk;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(t.x, Math.max(44, t.baseY - t.moveAmp - 12));
      ctx.lineTo(t.x, Math.min(GROUND_Y, t.baseY + t.moveAmp + 12));
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = p.mutedInk;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(t.x, t.y + t.r);
      ctx.lineTo(t.x, GROUND_Y);
      ctx.stroke();
    }

    const scale = t.hit ? 1 + t.hitTimer * 0.55 : 1;
    const alpha = t.hit ? Math.max(0, 1 - t.hitTimer / 0.35) : 1;
    ctx.globalAlpha = alpha;
    ctx.translate(t.x, t.y);
    ctx.scale(scale, scale);

    // Outer target disc
    ctx.beginPath();
    ctx.arc(0, 0, t.r, 0, Math.PI * 2);
    ctx.fillStyle = p.surface;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = p.ink;
    ctx.stroke();

    // Middle ring
    ctx.beginPath();
    ctx.arc(0, 0, t.r * 0.68, 0, Math.PI * 2);
    ctx.fillStyle = p.bg;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = p.accent;
    ctx.stroke();

    // Bullseye center
    ctx.beginPath();
    ctx.arc(0, 0, t.r * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = p.accent;
    ctx.fill();

    ctx.restore();
  }
}

function drawSlingshotBack(ctx: CanvasRenderingContext2D, p: Palette, pouch: Vec2): void {
  const bx = SLING_ANCHOR.x;
  const by = SLING_ANCHOR.y;

  // Back prong
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = p.wood;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(bx - 1, GROUND_Y);
  ctx.lineTo(bx - 1, by + 30);
  ctx.lineTo(bx + 12, by - 2);
  ctx.stroke();

  // Back elastic band
  ctx.strokeStyle = p.band;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(bx + 12, by);
  ctx.lineTo(pouch.x, pouch.y);
  ctx.stroke();
}

function drawSlingshotFront(ctx: CanvasRenderingContext2D, p: Palette, pouch: Vec2, pulling: boolean): void {
  const bx = SLING_ANCHOR.x;
  const by = SLING_ANCHOR.y;

  // Front elastic band
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(bx - 12, by + 2);
  ctx.lineTo(pouch.x, pouch.y);
  ctx.stroke();

  // Front leather pouch grip
  if (pulling) {
    ctx.beginPath();
    ctx.arc(pouch.x, pouch.y, 12, 0, Math.PI * 2);
    ctx.strokeStyle = p.mutedInk;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Main stem & front fork prong
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = p.wood;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(bx, GROUND_Y);
  ctx.lineTo(bx, by + 30);
  ctx.lineTo(bx - 12, by);
  ctx.stroke();

  // Small brass binding wrap at the fork junction
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(bx - 5, by + 28);
  ctx.lineTo(bx + 5, by + 28);
  ctx.stroke();

  // Ground anchor base
  ctx.fillStyle = p.ink;
  ctx.beginPath();
  ctx.ellipse(bx, GROUND_Y, 12, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBall(ctx: CanvasRenderingContext2D, ball: BallState, p: Palette): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = p.ink;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = p.bg;
  ctx.stroke();

  // Specular highlight dot
  ctx.beginPath();
  ctx.arc(ball.x - 2.6, ball.y - 2.8, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = p.bg;
  ctx.globalAlpha = 0.65;
  ctx.fill();
  ctx.restore();
}

export function SlingshotLab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isVisibleRef = useRef(true);
  const isDarkRef = useRef(false);

  const modeRef = useRef<SlingshotMode>("calm");
  const roundRef = useRef(1);
  const scoreRef = useRef(0);
  const bestRef = useRef(0);
  const streakRef = useRef(0);

  const targetsRef = useRef<TargetRing[]>([]);
  const barriersRef = useRef<BarrierBlock[]>([]);
  const windRef = useRef(0);
  const ballRef = useRef<BallState>(createArmedBall());
  const pullRef = useRef<Vec2>({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const ghostTrailRef = useRef<Vec2[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatersRef = useRef<FloatingText[]>([]);
  const shakeRef = useRef(0);
  const roundResetTimerRef = useRef<number | null>(null);
  const rearmTimerRef = useRef<number | null>(null);
  const shotHitRef = useRef(false);

  const [mode, setMode] = useState<SlingshotMode>("calm");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [round, setRound] = useState(1);
  const [streak, setStreak] = useState(0);
  const [wind, setWind] = useState(0);

  const loadRound = useCallback((nextMode: SlingshotMode, nextRound: number, customSeed?: number) => {
    const layout = createRoundLayout(nextMode, nextRound, customSeed);
    targetsRef.current = layout.targets;
    barriersRef.current = layout.barriers;
    windRef.current = layout.wind;
    ballRef.current = createArmedBall();
    pullRef.current = { x: 0, y: 0 };
    draggingRef.current = false;
    roundRef.current = nextRound;
    setRound(nextRound);
    setWind(layout.wind);
  }, []);

  const spawnBurst = (x: number, y: number, bullseye: boolean) => {
    const count = bullseye ? 18 : 10;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (bullseye ? 115 : 70) + Math.random() * 145;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        size: bullseye ? 2.6 + Math.random() * 2.2 : 2 + Math.random() * 1.6,
        accent: bullseye || i % 2 === 0,
      });
    }
  };

  useEffect(() => {
    const saved = readBestScore();
    bestRef.current = saved;
    const initial = createRoundLayout("calm", 1);
    targetsRef.current = initial.targets;
    barriersRef.current = initial.barriers;
    windRef.current = initial.wind;
    ballRef.current = createArmedBall();
    roundRef.current = 1;
    const initTimer = window.setTimeout(() => {
      setBest(saved);
      setRound(1);
      setWind(initial.wind);
    }, 0);

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) {
      return () => window.clearTimeout(initTimer);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => window.clearTimeout(initTimer);
    }

    const setupDpr = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = WORLD_W * dpr;
      canvas.height = WORLD_H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setupDpr();

    const syncTheme = () => {
      isDarkRef.current = document.documentElement.classList.contains("dark");
    };
    syncTheme();

    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const intersection = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.08 },
    );
    intersection.observe(container);

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (document.hidden || !isVisibleRef.current) {
        last = now;
        return;
      }

      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      elapsed += dt;

      stepTargets(targetsRef.current, elapsed, dt);

      const ball = ballRef.current;
      if (ball.active) {
        const res = stepBall(ball, targetsRef.current, barriersRef.current, windRef.current, dt);
        if (res.hit) {
          shotHitRef.current = true;
          streakRef.current += 1;
          scoreRef.current += res.hit.points;
          setScore(scoreRef.current);
          setStreak(streakRef.current);
          if (scoreRef.current > bestRef.current) {
            bestRef.current = scoreRef.current;
            setBest(bestRef.current);
            saveBestScore(bestRef.current);
          }
          spawnBurst(res.hit.hitX, res.hit.hitY, res.hit.bullseye);
          floatersRef.current.push({
            x: res.hit.hitX,
            y: res.hit.hitY - 12,
            text: res.hit.bullseye ? "+3 bullseye" : `+${res.hit.points}`,
            life: 0,
            accent: res.hit.bullseye,
          });
          if (res.hit.bullseye) shakeRef.current = 4.2;
          void playSound("/sounds/pop.mp3", {
            volume: res.hit.bullseye ? 0.34 : 0.22,
            playbackRate: res.hit.bullseye ? 1.25 : 0.96,
          }).catch(() => {});

          if (targetsRef.current.every((t) => t.hit) && roundResetTimerRef.current === null) {
            roundResetTimerRef.current = window.setTimeout(() => {
              roundResetTimerRef.current = null;
              loadRound(modeRef.current, roundRef.current + 1);
            }, 680);
          }
        } else if (res.bounced) {
          void playSound("/sounds/click-003.mp3", { volume: 0.14, playbackRate: 0.85 }).catch(() => {});
        }

        if (res.settled) {
          if (!shotHitRef.current && streakRef.current > 0) {
            streakRef.current = 0;
            setStreak(0);
          }
          ghostTrailRef.current = [...ball.trail];
          if (targetsRef.current.some((t) => !t.hit) && rearmTimerRef.current === null) {
            rearmTimerRef.current = window.setTimeout(() => {
              rearmTimerRef.current = null;
              ballRef.current = createArmedBall();
            }, 260);
          }
        }
      }

      // Update particles & floating labels
      particlesRef.current = particlesRef.current.filter((pt) => {
        pt.life += dt;
        pt.vy += 420 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        return pt.life < pt.maxLife;
      });
      floatersRef.current = floatersRef.current.filter((fl) => {
        fl.life += dt;
        fl.y -= 34 * dt;
        return fl.life < 0.95;
      });
      shakeRef.current *= 0.82;
      if (shakeRef.current < 0.15) shakeRef.current = 0;

      // Render
      const p = getPalette(isDarkRef.current);
      ctx.save();
      if (shakeRef.current > 0) {
        ctx.translate(
          (Math.random() - 0.5) * shakeRef.current * 2,
          (Math.random() - 0.5) * shakeRef.current * 2,
        );
      }

      drawBackground(ctx, p);

      // Ghost arc from previous shot
      if (ghostTrailRef.current.length > 2) {
        ctx.save();
        ctx.setLineDash([3, 6]);
        ctx.strokeStyle = p.mutedInk;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ghostTrailRef.current.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.restore();
      }

      drawBarriers(ctx, barriersRef.current, p);
      drawTargets(ctx, targetsRef.current, p);

      // Trajectory preview while pulling
      const pull = pullRef.current;
      const isPulling = draggingRef.current && Math.hypot(pull.x, pull.y) > 8;
      if (isPulling) {
        const preview = predictTrajectory(pull, windRef.current);
        preview.forEach((pt, idx) => {
          const t = 1 - idx / preview.length;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5 + t * 1.4, 0, Math.PI * 2);
          ctx.fillStyle = idx % 3 === 0 ? p.accent : p.ink;
          ctx.globalAlpha = Math.max(0.12, t * 0.72);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // Live ball trail
      if (ball.active && ball.trail.length > 1) {
        ctx.beginPath();
        ball.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = p.accent;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      const pouch: Vec2 = ball.active
        ? SLING_ANCHOR
        : { x: SLING_ANCHOR.x + pull.x, y: SLING_ANCHOR.y + pull.y };

      drawSlingshotBack(ctx, p, pouch);
      if (!ball.active) {
        drawBall(ctx, { ...ball, x: pouch.x, y: pouch.y }, p);
      }
      drawSlingshotFront(ctx, p, pouch, isPulling);
      if (ball.active) {
        drawBall(ctx, ball, p);
      }

      // Hit particles
      for (const pt of particlesRef.current) {
        const a = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.accent ? p.accent : p.ink;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating score text
      ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      for (const fl of floatersRef.current) {
        ctx.globalAlpha = Math.max(0, 1 - fl.life / 0.95);
        ctx.fillStyle = fl.accent ? p.accent : p.ink;
        ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.clearTimeout(initTimer);
      if (roundResetTimerRef.current !== null) window.clearTimeout(roundResetTimerRef.current);
      if (rearmTimerRef.current !== null) window.clearTimeout(rearmTimerRef.current);
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      intersection.disconnect();
    };
  }, [loadRound]);

  const toWorldPoint = (e: ReactPointerEvent<HTMLCanvasElement>): Vec2 => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * WORLD_W,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * WORLD_H,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (ballRef.current.active) return;
    const p = toWorldPoint(e);
    // Allow grabbing anywhere around the slingshot fork so aiming feels effortless.
    if (Math.hypot(p.x - SLING_ANCHOR.x, p.y - SLING_ANCHOR.y) > MAX_PULL + 28) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    pullRef.current = clampPullVector(p.x - SLING_ANCHOR.x, p.y - SLING_ANCHOR.y);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    const p = toWorldPoint(e);
    pullRef.current = clampPullVector(p.x - SLING_ANCHOR.x, p.y - SLING_ANCHOR.y);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const pull = pullRef.current;
    if (Math.hypot(pull.x, pull.y) < 12) {
      pullRef.current = { x: 0, y: 0 };
      return;
    }

    const vel = launchVelocityFromPull(pull);
    shotHitRef.current = false;
    ballRef.current = {
      x: SLING_ANCHOR.x + pull.x,
      y: SLING_ANCHOR.y + pull.y,
      vx: vel.x,
      vy: vel.y,
      active: true,
      radius: 8.5,
      trail: [],
    };
    pullRef.current = { x: 0, y: 0 };
    void playSound("/sounds/click-003.mp3", { volume: 0.25, playbackRate: 1.15 }).catch(() => {});
  };

  const handleModeChange = (nextMode: SlingshotMode) => {
    modeRef.current = nextMode;
    setMode(nextMode);
    if (roundResetTimerRef.current !== null) {
      window.clearTimeout(roundResetTimerRef.current);
      roundResetTimerRef.current = null;
    }
    if (rearmTimerRef.current !== null) {
      window.clearTimeout(rearmTimerRef.current);
      rearmTimerRef.current = null;
    }
    ghostTrailRef.current = [];
    loadRound(nextMode, 1);
  };

  const handleNewLayout = () => {
    if (roundResetTimerRef.current !== null) {
      window.clearTimeout(roundResetTimerRef.current);
      roundResetTimerRef.current = null;
    }
    if (rearmTimerRef.current !== null) {
      window.clearTimeout(rearmTimerRef.current);
      rearmTimerRef.current = null;
    }
    ghostTrailRef.current = [];
    loadRound(modeRef.current, roundRef.current, Math.floor(Math.random() * 100000));
  };

  const handleResetScore = () => {
    scoreRef.current = 0;
    streakRef.current = 0;
    setScore(0);
    setStreak(0);
    ghostTrailRef.current = [];
    loadRound(modeRef.current, 1);
  };

  const windDir = wind > 0 ? "→" : wind < 0 ? "←" : "·";

  return (
    <div ref={containerRef} className="space-y-4">
      <div className="relative overflow-hidden rounded-[12px] border border-black/[0.09] bg-[var(--surface-bg)] dark:border-white/[0.1]">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Slingshot target game. Drag the slingshot pouch backward and release to launch at the target rings."
          className="block aspect-[2/1] w-full cursor-grab touch-none select-none active:cursor-grabbing"
        />
        <div className="pointer-events-none absolute left-3 top-2.5 flex items-center gap-1.5 font-mono text-[9px] tracking-[0.06em] text-zinc-500/90 dark:text-zinc-400/90">
          <span className="rounded bg-[var(--surface-bg)]/85 px-1.5 py-0.5 backdrop-blur-sm">
            <span className="hidden sm:inline">pull back &amp; release · </span>round {round}
          </span>
          {wind !== 0 && (
            <span className="rounded bg-[var(--surface-bg)]/85 px-1.5 py-0.5 tabular-nums backdrop-blur-sm">
              wind {windDir} {Math.abs(wind)}
            </span>
          )}
        </div>
        <div className="pointer-events-none absolute right-3 top-2.5 flex items-center gap-2 font-mono text-[9px] tabular-nums tracking-[0.08em] text-zinc-500/90 dark:text-zinc-400/90">
          <span className="rounded bg-[var(--surface-bg)]/85 px-1.5 py-0.5 backdrop-blur-sm">
            score {score}
            {streak >= 2 ? ` · ${streak}×` : ""}
          </span>
          <span className="hidden rounded bg-[var(--surface-bg)]/85 px-1.5 py-0.5 backdrop-blur-sm sm:inline">
            best {best}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="group" aria-label="Difficulty mode">
          {(
            [
              { id: "calm", label: "Calm" },
              { id: "breeze", label: "Breeze" },
              { id: "trick", label: "Trick" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() => handleModeChange(item.id)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] transition-colors ${
                mode === item.id
                  ? "border-zinc-900 bg-zinc-900 font-medium text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                  : "border-black/[0.1] text-zinc-600 hover:border-black/25 dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/25"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNewLayout}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.11] px-3 py-1 font-mono text-[10px] tracking-[0.05em] text-zinc-700 transition-colors hover:border-black/30 hover:text-zinc-950 dark:border-white/[0.11] dark:text-zinc-300 dark:hover:border-white/30"
          >
            <Shuffle className="h-3 w-3" aria-hidden="true" />
            New layout
          </button>
          <button
            type="button"
            onClick={handleResetScore}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.11] px-3 py-1 font-mono text-[10px] tracking-[0.05em] text-zinc-600 transition-colors hover:border-black/30 dark:border-white/[0.11] dark:text-zinc-400 dark:hover:border-white/30"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
