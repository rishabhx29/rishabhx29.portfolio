export type SlingshotMode = "calm" | "breeze" | "trick";

export interface Vec2 {
  x: number;
  y: number;
}

export interface TargetRing {
  id: number;
  x: number;
  y: number;
  baseY: number;
  r: number;
  hit: boolean;
  hitTimer: number;
  moveAmp: number;
  moveSpeed: number;
  phase: number;
}

export interface BarrierBlock {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ShotResult {
  points: number;
  bullseye: boolean;
  targetId: number;
  hitX: number;
  hitY: number;
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
  radius: number;
  trail: Vec2[];
}

export const WORLD_W = 760;
export const WORLD_H = 380;
export const GROUND_Y = 338;
export const SLING_ANCHOR: Vec2 = { x: 132, y: 266 };
export const MAX_PULL = 86;
export const LAUNCH_SCALE = 10.6;
export const GRAVITY = 820;

export function clampPullVector(dx: number, dy: number, maxPull = MAX_PULL): Vec2 {
  const dist = Math.hypot(dx, dy);
  if (dist <= maxPull || dist === 0) return { x: dx, y: dy };
  const s = maxPull / dist;
  return { x: dx * s, y: dy * s };
}

export function launchVelocityFromPull(pull: Vec2, scale = LAUNCH_SCALE): Vec2 {
  return {
    x: -pull.x * scale,
    y: -pull.y * scale,
  };
}

/** Deterministic PRNG (mulberry32) so layouts and unit tests stay reproducible. */
function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRoundLayout(
  mode: SlingshotMode,
  round: number,
  seed = round * 7919 + mode.length * 131,
): { targets: TargetRing[]; barriers: BarrierBlock[]; wind: number } {
  const rng = makeRng(seed);
  const targets: TargetRing[] = [];
  const barriers: BarrierBlock[] = [];

  const targetCount = 3;
  const xSlots = [440, 560, 672];

  for (let i = 0; i < targetCount; i++) {
    const jitterX = (rng() - 0.5) * 34;
    const x = Math.min(WORLD_W - 44, Math.max(360, xSlots[i] + jitterX));
    const r = i === 2 ? 22 : i === 1 ? 25 : 27;
    const minY = 92;
    const maxY = GROUND_Y - r - 28;
    const baseY = minY + rng() * (maxY - minY);
    const shouldMove = mode !== "calm" && (i === 1 || (mode === "trick" && i === 2));
    targets.push({
      id: i + 1 + round * 10,
      x,
      y: baseY,
      baseY,
      r,
      hit: false,
      hitTimer: 0,
      moveAmp: shouldMove ? 26 + rng() * 24 : 0,
      moveSpeed: shouldMove ? 1.2 + Math.min(1.1, round * 0.12) + rng() * 0.55 : 0,
      phase: rng() * Math.PI * 2,
    });
  }

  if (mode === "trick") {
    const bx = 370 + Math.round((rng() - 0.5) * 40);
    const bh = 96 + Math.round(rng() * 52);
    barriers.push({
      x: bx,
      y: GROUND_Y - bh,
      w: 16,
      h: bh,
    });
    if (round >= 2) {
      const topH = 66 + Math.round(rng() * 34);
      barriers.push({
        x: 505 + Math.round((rng() - 0.5) * 30),
        y: 54 + Math.round(rng() * 26),
        w: 15,
        h: topH,
      });
    }
  }

  const wind =
    mode === "calm"
      ? 0
      : Math.round(((rng() * 2 - 1) * (mode === "breeze" ? 85 : 130)) / 5) * 5;

  return { targets, barriers, wind };
}

/** Predicts the ballistic arc from a pull vector (used for the dotted aim guide). */
export function predictTrajectory(
  pull: Vec2,
  wind: number,
  steps = 26,
  dt = 0.042,
): Vec2[] {
  const vel = launchVelocityFromPull(pull);
  let x = SLING_ANCHOR.x + pull.x;
  let y = SLING_ANCHOR.y + pull.y;
  let vx = vel.x;
  let vy = vel.y;
  const pts: Vec2[] = [];

  for (let i = 0; i < steps; i++) {
    vx += wind * dt;
    vy += GRAVITY * dt;
    x += vx * dt;
    y += vy * dt;
    if (y > GROUND_Y || x > WORLD_W || x < 0) break;
    pts.push({ x, y });
  }
  return pts;
}

/** Computes points awarded based on distance from target center. */
export function scoreRingHit(dist: number, radius: number): { points: number; bullseye: boolean } {
  const ratio = dist / Math.max(1, radius);
  if (ratio <= 0.36) return { points: 3, bullseye: true };
  if (ratio <= 0.72) return { points: 2, bullseye: false };
  return { points: 1, bullseye: false };
}

export function stepTargets(targets: TargetRing[], elapsedSec: number, dt: number): void {
  for (const t of targets) {
    if (t.hit) {
      t.hitTimer += dt;
      continue;
    }
    if (t.moveAmp > 0) {
      t.y = t.baseY + Math.sin(elapsedSec * t.moveSpeed + t.phase) * t.moveAmp;
    }
  }
}

/** Advances the launched projectile, checking barriers, targets, and ground/walls. */
export function stepBall(
  ball: BallState,
  targets: TargetRing[],
  barriers: readonly BarrierBlock[],
  wind: number,
  dt: number,
): { hit: ShotResult | null; bounced: boolean; settled: boolean } {
  if (!ball.active) return { hit: null, bounced: false, settled: false };

  let hit: ShotResult | null = null;
  let bounced = false;

  const substeps = 3;
  const sdt = dt / substeps;

  for (let s = 0; s < substeps; s++) {
    const prevX = ball.x;
    const prevY = ball.y;
    ball.vx += wind * sdt;
    ball.vy += GRAVITY * sdt;
    ball.x += ball.vx * sdt;
    ball.y += ball.vy * sdt;

    // Barrier collisions (AABB vs circle)
    for (const bar of barriers) {
      const cx = Math.max(bar.x, Math.min(ball.x, bar.x + bar.w));
      const cy = Math.max(bar.y, Math.min(ball.y, bar.y + bar.h));
      const dx = ball.x - cx;
      const dy = ball.y - cy;
      const d = Math.hypot(dx, dy);
      if (d < ball.radius) {
        if (Math.abs(dx) > Math.abs(dy)) {
          ball.x = dx >= 0 ? bar.x + bar.w + ball.radius : bar.x - ball.radius;
          ball.vx = -ball.vx * 0.52;
        } else {
          ball.y = dy >= 0 ? bar.y + bar.h + ball.radius : bar.y - ball.radius;
          ball.vy = -ball.vy * 0.52;
        }
        bounced = true;
      }
    }

    // Target hit check using closest point along the ball's path so dead-center shots score bullseyes.
    if (!hit) {
      const segDx = ball.x - prevX;
      const segDy = ball.y - prevY;
      const segLenSq = segDx * segDx + segDy * segDy;
      for (const t of targets) {
        if (t.hit) continue;
        // Project target center onto this substep's segment (capped at 1.0 + slight lookahead if passing straight through).
        const proj = segLenSq > 0.0001
          ? Math.max(0, Math.min(1, ((t.x - prevX) * segDx + (t.y - prevY) * segDy) / segLenSq))
          : 1;
        const closestX = prevX + segDx * proj;
        const closestY = prevY + segDy * proj;
        const d = Math.hypot(closestX - t.x, closestY - t.y);
        if (d <= t.r + ball.radius) {
          // If the ball is still heading inward toward the center, compute its perpendicular miss distance
          // so fast straight-through shots aimed at the bullseye actually earn +3.
          const rayProj = segLenSq > 0.0001
            ? ((t.x - prevX) * segDx + (t.y - prevY) * segDy) / segLenSq
            : 0;
          const missDist =
            rayProj > proj && segLenSq > 0.0001
              ? Math.hypot(prevX + segDx * rayProj - t.x, prevY + segDy * rayProj - t.y)
              : d;
          t.hit = true;
          t.hitTimer = 0;
          const scored = scoreRingHit(missDist, t.r);
          hit = {
            points: scored.points,
            bullseye: scored.bullseye,
            targetId: t.id,
            hitX: t.x,
            hitY: t.y,
          };
          ball.vx *= 0.68;
          ball.vy *= 0.68;
          break;
        }
      }
    }

    // Ground bounce
    if (ball.y + ball.radius > GROUND_Y) {
      ball.y = GROUND_Y - ball.radius;
      if (Math.abs(ball.vy) > 95) {
        ball.vy = -ball.vy * 0.44;
        ball.vx *= 0.78;
        bounced = true;
      } else {
        ball.vy = 0;
        ball.vx *= 0.86;
      }
    }
  }

  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 42) ball.trail.shift();

  const outOfBounds = ball.x > WORLD_W + 48 || ball.x < -48;
  const stoppedOnGround =
    ball.y + ball.radius >= GROUND_Y - 1 && Math.hypot(ball.vx, ball.vy) < 28;
  const settled = outOfBounds || stoppedOnGround;
  if (settled) {
    ball.active = false;
  }

  return { hit, bounced, settled };
}
