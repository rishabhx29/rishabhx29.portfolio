import type { WorkbenchObject } from "@/data/playgroundAssets";
import type { BoardCamera, BoardStroke } from "./board-state";
import { computeConnectorPath, type BoardConnector } from "./canvas-connectors";

export interface CanvasPoint {
  x: number;
  y: number;
}

export interface CanvasBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface FitInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Returns true when an event originates from an editable control so canvas
 * shortcuts (0, Delete, Escape, Undo/Redo) never interrupt typing.
 */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

/**
 * Builds a smooth quadratic Bezier SVG path through drawn points so freehand
 * ink reads like a felt-tip pen instead of jagged polyline segments.
 */
export function buildSmoothStrokePath(points: readonly CanvasPoint[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.1).toFixed(1)} ${p.y.toFixed(1)}`;
  }
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) * 0.5;
    const midY = (points[i].y + points[i + 1].y) * 0.5;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/**
 * Computes a fitted camera centered within the unobstructed viewport area
 * (accounting for top header, bottom dock, and desktop right-hand panel).
 */
export function computeFitCamera(
  bounds: CanvasBounds,
  viewportWidth: number,
  viewportHeight: number,
  insets: FitInsets,
  maxZoom = 0.86,
  minZoom = 0.25,
): BoardCamera {
  const width = Math.max(1, bounds.right - bounds.left);
  const height = Math.max(1, bounds.bottom - bounds.top);
  const availW = Math.max(120, viewportWidth - insets.left - insets.right);
  const availH = Math.max(120, viewportHeight - insets.top - insets.bottom);
  const zoom = Math.max(minZoom, Math.min(availW / width, availH / height, maxZoom));
  return {
    x: insets.left + (availW - width * zoom) * 0.5 - bounds.left * zoom,
    y: insets.top + (availH - height * zoom) * 0.5 - bounds.top * zoom,
    zoom,
  };
}

/**
 * Normalizes ink stroke colors between light and dark paper so drawn lines
 * always remain legible when toggling theme.
 */
export function resolveStrokeColor(rawColor: string | undefined, isDark: boolean): string {
  const color = rawColor ?? "#c2410c";
  if (isDark) {
    if (color === "#1f1d1a" || color === "#18181b") return "#faf8f3";
    return color;
  }
  if (color === "#faf8f3" || color === "#f4f4f5") return "#9c9184";
  return color;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    if (!para.trim()) {
      lines.push("");
      continue;
    }
    const words = para.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  contain = false,
): void {
  const iw = img.naturalWidth || 1;
  const ih = img.naturalHeight || 1;
  const scale = contain ? Math.min(dw / iw, dh / ih) : Math.max(dw / iw, dh / ih);
  const sw = iw * scale;
  const sh = ih * scale;
  const ox = dx + (dw - sw) * 0.5;
  const oy = dy + (dh - sh) * 0.5;
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  ctx.drawImage(img, ox, oy, sw, sh);
  ctx.restore();
}

export interface ExportBoardOptions {
  objects: readonly WorkbenchObject[];
  strokes: readonly BoardStroke[];
  connectors?: readonly BoardConnector[];
  bounds: CanvasBounds;
  isDark: boolean;
  gridStyle?: "lines" | "dots";
}

/**
 * Native Canvas 2D PNG exporter. Avoids html2canvas crashes with Tailwind v4
 * `oklch()` / `color-mix()` tokens and 1×1 transformed world containers.
 */
export async function exportBoardToPng(options: ExportBoardOptions): Promise<Blob> {
  const { objects, strokes, connectors = [], bounds, isDark, gridStyle = "lines" } = options;

  const worldW = Math.max(200, bounds.right - bounds.left);
  const worldH = Math.max(200, bounds.bottom - bounds.top);
  const maxEdge = 2800;
  const scale = Math.min(1.8, maxEdge / Math.max(worldW, worldH));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(worldW * scale);
  canvas.height = Math.round(worldH * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.scale(scale, scale);
  ctx.translate(-bounds.left, -bounds.top);

  // Warm paper / obsidian background + subtle drafting grid.
  ctx.fillStyle = isDark ? "#0f0f10" : "#f7f5f0";
  ctx.fillRect(bounds.left, bounds.top, worldW, worldH);

  const grid = 40;
  const startX = Math.floor(bounds.left / grid) * grid;
  const startY = Math.floor(bounds.top / grid) * grid;
  if (gridStyle === "dots") {
    ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(92, 78, 62, 0.18)";
    for (let x = startX; x <= bounds.right; x += grid) {
      for (let y = startY; y <= bounds.bottom; y += grid) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
  } else {
    ctx.strokeStyle = isDark ? "rgba(214, 190, 160, 0.055)" : "rgba(120, 100, 76, 0.095)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x <= bounds.right; x += grid) {
      ctx.moveTo(x, bounds.top);
      ctx.lineTo(x, bounds.bottom);
    }
    for (let y = startY; y <= bounds.bottom; y += grid) {
      ctx.moveTo(bounds.left, y);
      ctx.lineTo(bounds.right, y);
    }
    ctx.stroke();
  }

  // Preload object images in parallel.
  const loadedImages = new Map<string, HTMLImageElement>();
  await Promise.all(
    objects
      .filter((o) => Boolean(o.src))
      .map(async (o) => {
        const img = await loadImage(o.src!);
        if (img) loadedImages.set(o.id, img);
      }),
  );

  // Connectors behind cards.
  const byId = new Map(objects.map((o) => [o.id, o]));
  for (const conn of connectors) {
    const from = byId.get(conn.fromId);
    const to = byId.get(conn.toId);
    if (!from || !to) continue;
    const geom = computeConnectorPath(from, to);
    ctx.save();
    ctx.strokeStyle = conn.color ?? (isDark ? "rgba(208,137,98,0.65)" : "rgba(143,68,38,0.55)");
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    ctx.stroke(new Path2D(geom.d));
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(geom.startX, geom.startY, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(geom.endX, geom.endY);
    ctx.rotate(geom.angle);
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(-5, -4);
    ctx.lineTo(-5, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Cards.
  for (const obj of objects) {
    const isDarkCard = obj.variant === "dark";
    const isPolaroid = obj.variant === "polaroid";
    ctx.save();
    ctx.translate(obj.x + obj.width * 0.5, obj.y + obj.height * 0.5);
    ctx.rotate(((obj.rotation ?? 0) * Math.PI) / 180);
    ctx.translate(-obj.width * 0.5, -obj.height * 0.5);

    if (obj.type === "label") {
      ctx.fillStyle = isDark ? "#a1a1aa" : "#7c7369";
      ctx.font = "600 10px ui-monospace, SFMono-Regular, monospace";
      ctx.fillText(obj.title, 2, 16);
      if (obj.subtitle) {
        ctx.fillStyle = isDark ? "#e4e4e7" : "#2e2a25";
        ctx.font = "500 14px system-ui, -apple-system, sans-serif";
        ctx.fillText(obj.subtitle, 2, 34);
      }
      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.12)" : "rgba(31,29,26,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, obj.height - 4);
      ctx.lineTo(Math.min(obj.width, 280), obj.height - 4);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    ctx.shadowColor = isDark ? "rgba(0,0,0,0.45)" : "rgba(32,26,21,0.14)";
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    const toneFill: Record<string, string> = {
      cream: "#fcfaf6",
      sand: "#f3e8d2",
      sage: "#e3ece4",
      slate: "#e4e9f0",
    };
    ctx.fillStyle = isPolaroid
      ? "#fdfbf7"
      : isDarkCard
        ? "#141416"
        : obj.tone && !isDark
          ? toneFill[obj.tone] ?? "#fcfaf6"
          : isDark
            ? "#18181b"
            : "#fcfaf6";
    ctx.fillRect(0, 0, obj.width, obj.height);
    ctx.shadowColor = "transparent";

    ctx.strokeStyle = isDarkCard ? "#27272a" : isDark ? "rgba(255,255,255,0.12)" : "rgba(31,29,26,0.1)";
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, obj.width, obj.height);

    const img = loadedImages.get(obj.id);
    if ((obj.type === "photo" || obj.type === "project") && img) {
      drawCoverImage(ctx, img, 8, 8, obj.width - 16, obj.height - 56);
      ctx.fillStyle = isDarkCard ? "#fafafa" : isPolaroid || !isDark ? "#1f1d1a" : "#fafafa";
      ctx.font = "600 12px system-ui, -apple-system, sans-serif";
      ctx.fillText(obj.title, 10, obj.height - 28);
      if (obj.subtitle) {
        ctx.fillStyle = isDarkCard ? "#a1a1aa" : "#7c7369";
        ctx.font = "400 10px system-ui, -apple-system, sans-serif";
        ctx.fillText(obj.subtitle, 10, obj.height - 12);
      }
    } else if (obj.type === "achievement" && img) {
      const isRoundedCard = obj.id.startsWith("ssoc");
      drawCoverImage(ctx, img, (obj.width - 108) * 0.5, 22, 108, 108, !isRoundedCard);
      ctx.textAlign = "center";
      ctx.fillStyle = isDark ? "#fafafa" : "#1f1d1a";
      ctx.font = "600 12px system-ui, -apple-system, sans-serif";
      ctx.fillText(obj.title, obj.width * 0.5, obj.height - 40);
      if (obj.subtitle) {
        ctx.fillStyle = isDark ? "#a1a1aa" : "#7c7369";
        ctx.font = "400 10px system-ui, -apple-system, sans-serif";
        ctx.fillText(obj.subtitle, obj.width * 0.5, obj.height - 22);
      }
      ctx.textAlign = "left";
    } else if (obj.type === "note") {
      ctx.fillStyle = isDarkCard || isDark ? "rgba(250,250,250,0.58)" : "rgba(143,68,38,0.85)";
      ctx.font = "600 9px ui-monospace, SFMono-Regular, monospace";
      ctx.fillText(obj.title.toUpperCase(), 16, 26);
      ctx.fillStyle = isDarkCard || isDark ? "#e4e4e7" : "#464039";
      ctx.font = "400 12.5px system-ui, -apple-system, sans-serif";
      const lines = wrapText(ctx, obj.content ?? "", obj.width - 32);
      lines.slice(0, 9).forEach((line, idx) => {
        ctx.fillText(line, 16, 52 + idx * 18);
      });
    } else {
      ctx.fillStyle = isDarkCard || isDark ? "#fafafa" : "#1f1d1a";
      ctx.font = "600 13px system-ui, -apple-system, sans-serif";
      ctx.fillText(obj.title, 14, obj.height * 0.5 - 2);
      if (obj.subtitle) {
        ctx.fillStyle = isDark ? "#a1a1aa" : "#7c7369";
        ctx.font = "400 10px system-ui, -apple-system, sans-serif";
        ctx.fillText(obj.subtitle, 14, obj.height * 0.5 + 16);
      }
    }

    ctx.restore();
  }

  // Ink strokes above cards (matches live board so annotations always stay legible).
  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue;
    ctx.save();
    ctx.strokeStyle = resolveStrokeColor(stroke.color, isDark);
    ctx.lineWidth = stroke.width ?? 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.88;
    const p2d = new Path2D(buildSmoothStrokePath(stroke.points));
    ctx.stroke(p2d);
    ctx.restore();
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not encode PNG"));
    }, "image/png");
  });
}
