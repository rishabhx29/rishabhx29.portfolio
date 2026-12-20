"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import type { WorkbenchObject } from "@/data/playgroundAssets";

interface MinimapProps {
  objects: readonly WorkbenchObject[];
  camera: { x: number; y: number; zoom: number };
  viewportWidth: number;
  viewportHeight: number;
  onJump: (worldX: number, worldY: number) => void;
}

const MAP_W = 148;
const MAP_H = 90;
const PAD = 10;

export function WhiteboardMinimap({
  objects,
  camera,
  viewportWidth,
  viewportHeight,
  onJump,
}: Readonly<MinimapProps>) {
  if (objects.length === 0 || viewportWidth === 0 || viewportHeight === 0) return null;

  const minX = Math.min(...objects.map((o) => o.x)) - 120;
  const minY = Math.min(...objects.map((o) => o.y)) - 120;
  const maxX = Math.max(...objects.map((o) => o.x + o.width)) + 120;
  const maxY = Math.max(...objects.map((o) => o.y + o.height)) + 120;
  const worldW = Math.max(400, maxX - minX);
  const worldH = Math.max(300, maxY - minY);
  const scale = Math.min((MAP_W - PAD * 2) / worldW, (MAP_H - PAD * 2) / worldH);
  const ox = (MAP_W - worldW * scale) * 0.5;
  const oy = (MAP_H - worldH * scale) * 0.5;

  const toMapX = (wx: number) => ox + (wx - minX) * scale;
  const toMapY = (wy: number) => oy + (wy - minY) * scale;

  const vpWorldX = -camera.x / camera.zoom;
  const vpWorldY = -camera.y / camera.zoom;
  const vpWorldW = viewportWidth / camera.zoom;
  const vpWorldH = viewportHeight / camera.zoom;

  const jumpFromPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const wx = minX + (mx - ox) / scale;
    const wy = minY + (my - oy) / scale;
    onJump(wx, wy);
  };

  return (
    <div
      role="region"
      aria-label="Board minimap — click or drag to jump"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        jumpFromPointer(e);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) jumpFromPointer(e);
      }}
      className="hidden cursor-crosshair overflow-hidden rounded-xl border border-black/[0.09] bg-[var(--surface-bg)]/88 shadow-[0_8px_22px_rgba(24,20,16,0.1)] backdrop-blur-md dark:border-white/[0.11] dark:shadow-[0_10px_26px_rgba(0,0,0,0.45)] lg:block"
      style={{ width: MAP_W, height: MAP_H }}
    >
      <svg width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="block">
        {objects.map((o) => {
          if (o.type === "label") return null;
          return (
            <rect
              key={o.id}
              x={toMapX(o.x)}
              y={toMapY(o.y)}
              width={Math.max(4, o.width * scale)}
              height={Math.max(3, o.height * scale)}
              rx={1.5}
              className={
                o.variant === "dark"
                  ? "fill-zinc-800/80 dark:fill-zinc-300/60"
                  : "fill-zinc-400/55 dark:fill-zinc-500/65"
              }
            />
          );
        })}
        <rect
          x={toMapX(vpWorldX)}
          y={toMapY(vpWorldY)}
          width={Math.max(8, vpWorldW * scale)}
          height={Math.max(6, vpWorldH * scale)}
          rx={2}
          fill="rgba(143, 68, 38, 0.08)"
          stroke="currentColor"
          strokeWidth={1.2}
          className="text-[#8f4426] dark:text-[#d08962]"
        />
      </svg>
    </div>
  );
}
