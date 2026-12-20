import { describe, expect, it } from "vitest";
import {
  buildSmoothStrokePath,
  computeFitCamera,
  isTypingTarget,
  resolveStrokeColor,
} from "./canvas-helpers";

describe("playground canvas helpers", () => {
  it("builds smooth quadratic paths for multi-point strokes", () => {
    expect(buildSmoothStrokePath([])).toBe("");
    expect(buildSmoothStrokePath([{ x: 1, y: 2 }])).toContain("M 1.0 2.0");
    expect(buildSmoothStrokePath([{ x: 0, y: 0 }, { x: 10, y: 10 }])).toBe("M 0.0 0.0 L 10.0 10.0");
    const curved = buildSmoothStrokePath([
      { x: 0, y: 0 },
      { x: 10, y: 20 },
      { x: 30, y: 10 },
    ]);
    expect(curved).toContain("Q 10.0 20.0 20.0 15.0");
    expect(curved).toContain("L 30.0 10.0");
  });

  it("fits bounds inside unobstructed viewport insets", () => {
    const cam = computeFitCamera(
      { left: 0, top: 0, right: 1000, bottom: 500 },
      1440,
      900,
      { top: 80, right: 260, bottom: 100, left: 40 },
    );
    expect(cam.zoom).toBeCloseTo(0.86, 2);
    expect(cam.x).toBeGreaterThanOrEqual(40);
    expect(cam.x + 1000 * cam.zoom).toBeLessThanOrEqual(1440 - 260 + 0.1);
    expect(cam.y).toBeGreaterThanOrEqual(80);
    expect(cam.y + 500 * cam.zoom).toBeLessThanOrEqual(900 - 100 + 0.1);
  });

  it("detects editable typing targets safely", () => {
    const input = document.createElement("input");
    const textarea = document.createElement("textarea");
    const button = document.createElement("button");
    expect(isTypingTarget(input)).toBe(true);
    expect(isTypingTarget(textarea)).toBe(true);
    expect(isTypingTarget(button)).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });

  it("keeps ink strokes legible in light and dark themes", () => {
    expect(resolveStrokeColor("#1f1d1a", true)).toBe("#faf8f3");
    expect(resolveStrokeColor("#faf8f3", false)).toBe("#9c9184");
    expect(resolveStrokeColor("#c2410c", false)).toBe("#c2410c");
  });
});
