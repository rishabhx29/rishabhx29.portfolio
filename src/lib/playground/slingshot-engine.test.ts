import { describe, expect, it } from "vitest";
import {
  MAX_PULL,
  SLING_ANCHOR,
  clampPullVector,
  createRoundLayout,
  launchVelocityFromPull,
  predictTrajectory,
  scoreRingHit,
  stepBall,
  type BallState,
  type TargetRing,
} from "./slingshot-engine";

describe("slingshot physics engine", () => {
  it("clamps pull vectors to MAX_PULL while preserving direction", () => {
    const clamped = clampPullVector(-200, 0);
    expect(Math.round(clamped.x)).toBe(-MAX_PULL);
    expect(Math.round(clamped.y)).toBe(0);

    const short = clampPullVector(-20, 15);
    expect(short).toEqual({ x: -20, y: 15 });
  });

  it("scores bullseye, middle, and outer rings accurately", () => {
    expect(scoreRingHit(2, 25)).toEqual({ points: 3, bullseye: true });
    expect(scoreRingHit(14, 25)).toEqual({ points: 2, bullseye: false });
    expect(scoreRingHit(24, 25)).toEqual({ points: 1, bullseye: false });
  });

  it("launches opposite the pull vector and predicts a forward arc", () => {
    const vel = launchVelocityFromPull({ x: -60, y: 20 });
    expect(vel.x).toBeGreaterThan(0);
    expect(vel.y).toBeLessThan(0);

    const arc = predictTrajectory({ x: -60, y: 20 }, 0);
    expect(arc.length).toBeGreaterThan(5);
    expect(arc[arc.length - 1].x).toBeGreaterThan(SLING_ANCHOR.x);
  });

  it("detects a hit when the ball passes through a target ring", () => {
    const target: TargetRing = {
      id: 1,
      x: 200,
      y: 266,
      baseY: 266,
      r: 24,
      hit: false,
      hitTimer: 0,
      moveAmp: 0,
      moveSpeed: 0,
      phase: 0,
    };
    const ball: BallState = {
      x: 180,
      y: 266,
      vx: 700,
      vy: 0,
      active: true,
      radius: 9,
      trail: [],
    };
    const result = stepBall(ball, [target], [], 0, 0.03);
    expect(result.hit).not.toBeNull();
    expect(result.hit?.bullseye).toBe(true);
    expect(target.hit).toBe(true);
  });

  it("generates barriers in trick mode and calm wind in calm mode", () => {
    const calm = createRoundLayout("calm", 1);
    expect(calm.wind).toBe(0);
    expect(calm.barriers).toHaveLength(0);

    const trick = createRoundLayout("trick", 2);
    expect(trick.barriers.length).toBeGreaterThanOrEqual(2);
    expect(trick.targets).toHaveLength(3);
  });
});
