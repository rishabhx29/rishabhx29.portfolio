import { describe, expect, it } from "vitest";
import { createBoids, stepSwarm } from "./boids-engine";

describe("boids swarm engine", () => {
  it("creates deterministic boids inside stage bounds", () => {
    const a = createBoids(40, 600, 300, 101);
    const b = createBoids(40, 600, 300, 101);
    expect(a).toEqual(b);
    expect(a.every((p) => p.x >= 0 && p.x <= 600 && p.y >= 0 && p.y <= 300)).toBe(true);
  });

  it("advances agents while respecting speed limits and bounds", () => {
    const boids = createBoids(30, 500, 260, 7);
    const startX = boids[0].x;
    stepSwarm(
      boids,
      [{ x: 250, y: 130, r: 28 }],
      500,
      260,
      { cohesion: 1, alignment: 1, separation: 1, maxSpeed: 3.4, toolMode: "attract" },
      { x: 300, y: 130, active: true },
    );
    expect(boids[0].x).not.toBe(startX);
    for (const boid of boids) {
      expect(Math.hypot(boid.vx, boid.vy)).toBeLessThanOrEqual(3.41);
      expect(boid.x).toBeGreaterThanOrEqual(0);
      expect(boid.x).toBeLessThanOrEqual(500);
    }
  });
});
