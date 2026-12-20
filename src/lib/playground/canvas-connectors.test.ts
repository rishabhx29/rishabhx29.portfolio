import { describe, expect, it } from "vitest";
import { computeConnectorPath, snapToGrid } from "./canvas-connectors";

describe("whiteboard connectors & snap helpers", () => {
  it("routes horizontal Bezier curves between facing side edges", () => {
    const path = computeConnectorPath(
      { x: 0, y: 0, width: 200, height: 100 },
      { x: 300, y: 20, width: 200, height: 100 },
    );
    expect(path.startX).toBeGreaterThan(200);
    expect(path.endX).toBeLessThan(300);
    expect(path.d).toContain("C ");
    expect(Math.abs(path.angle)).toBeLessThan(0.2);
  });

  it("routes vertical Bezier curves when cards sit above/below one another", () => {
    const path = computeConnectorPath(
      { x: 100, y: 0, width: 200, height: 100 },
      { x: 110, y: 260, width: 200, height: 100 },
    );
    expect(path.startY).toBeGreaterThan(100);
    expect(path.endY).toBeLessThan(260);
    expect(path.angle).toBeCloseTo(Math.PI / 2, 1);
  });

  it("snaps values cleanly to the grid step", () => {
    expect(snapToGrid(23, 16)).toBe(16);
    expect(snapToGrid(25, 16)).toBe(32);
    expect(snapToGrid(-9, 16)).toBe(-16);
  });
});
