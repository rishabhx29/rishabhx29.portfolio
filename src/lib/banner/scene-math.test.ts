import { describe, expect, it } from "vitest";
import {
  buildSceneLayout,
  computeHorizonLayout,
  computeTrainState,
  easeNightFactor,
  interpolatePalette,
  mixColor,
  mulberry32,
  viaductYAt,
} from "./scene-math";

describe("banner scene math", () => {
  it("produces identical sequences from the same PRNG seed", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("interpolates RGB colors and theme palettes within byte bounds", () => {
    expect(mixColor([0, 100, 200], [100, 200, 250], 0.5)).toEqual([50, 150, 225]);
    const mid = interpolatePalette(0.5);
    expect(mid.bottomFade.every((v) => v >= 0 && v <= 255)).toBe(true);
    expect(interpolatePalette(0).bottomFade).toEqual([247, 245, 240]);
    expect(interpolatePalette(1).bottomFade).toEqual([15, 15, 16]);
  });

  it("eases night factor smoothly toward target and snaps when close", () => {
    const next = easeNightFactor(0, 1, 0.016);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(1);
    expect(easeNightFactor(0.9995, 1, 0.016)).toBe(1);
  });

  it("keeps horizon, viaduct, and central vista well-framed across breakpoints", () => {
    for (const [w, h] of [
      [390, 190],
      [768, 300],
      [1440, 300],
      [1920, 300],
    ] as const) {
      const layout = buildSceneLayout(w, h);
      expect(layout.horizon.viaductLeftY).toBeGreaterThan(h * 0.6);
      expect(layout.horizon.viaductRightY).toBeLessThan(h * 0.8);
      expect(viaductYAt(layout.horizon, w / 2)).toBeGreaterThan(h * 0.6);
      expect(layout.midBuildings.length).toBeGreaterThan(4);
      expect(layout.clouds.length).toBeGreaterThan(4);
      expect(layout.stars.length).toBeGreaterThan(30);

      // Ensure no mid hero tower blocks the open central valley framing the sun/moon.
      for (const b of layout.midBuildings) {
        const cx = (b.x + b.width * 0.5) / w;
        const blocksCenter = cx > 0.42 && cx < 0.60 && b.height > h * 0.4;
        expect(blocksCenter).toBe(false);
      }
    }
  });

  it("builds deterministic layouts for repeated calls", () => {
    const first = buildSceneLayout(1440, 300, 1337);
    const second = buildSceneLayout(1440, 300, 1337);
    expect(first.midBuildings.map((b) => [b.x, b.height])).toEqual(
      second.midBuildings.map((b) => [b.x, b.height]),
    );
  });

  it("advances commuter train continuously and pauses cleanly between trips", () => {
    const horizon = computeHorizonLayout(1440, 300);
    const t0 = computeTrainState(0, 1440, horizon.sceneScale, {
      cycleSeconds: 26,
      direction: 1,
      timeOffset: 0,
    });
    const t1 = computeTrainState(6, 1440, horizon.sceneScale, {
      cycleSeconds: 26,
      direction: 1,
      timeOffset: 0,
    });
    const rest = computeTrainState(23, 1440, horizon.sceneScale, {
      cycleSeconds: 26,
      direction: 1,
      timeOffset: 0,
    });
    expect(t0.active).toBe(true);
    expect(t1.active).toBe(true);
    expect(t1.headX).toBeGreaterThan(t0.headX);
    expect(rest.active).toBe(false);
  });
});
