import type { WorkbenchObject } from "@/data/playgroundAssets";

export interface BoardConnector {
  id: string;
  fromId: string;
  toId: string;
  color?: string;
}

export interface ConnectorPath {
  d: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  angle: number;
}

const CONNECTORS_STORAGE_KEY = "playground.connectors.v1";

export const DEFAULT_CONNECTORS: readonly BoardConnector[] = [
  { id: "conn-build", fromId: "field-view", toId: "traceon" },
  { id: "conn-operate", fromId: "note-systems", toId: "rishabh-avatar" },
  { id: "conn-after", fromId: "note-stack", toId: "shinchan" },
];

export function loadConnectors(): BoardConnector[] {
  try {
    const raw = window.localStorage.getItem(CONNECTORS_STORAGE_KEY);
    if (!raw) return [...DEFAULT_CONNECTORS];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_CONNECTORS];
    return parsed.filter(
      (item): item is BoardConnector =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as BoardConnector).id === "string" &&
        typeof (item as BoardConnector).fromId === "string" &&
        typeof (item as BoardConnector).toId === "string",
    );
  } catch {
    return [...DEFAULT_CONNECTORS];
  }
}

export function saveConnectors(connectors: readonly BoardConnector[]): void {
  try {
    window.localStorage.setItem(CONNECTORS_STORAGE_KEY, JSON.stringify(connectors));
  } catch {
    // Ignore storage quota errors.
  }
}

export function clearConnectors(): void {
  try {
    window.localStorage.removeItem(CONNECTORS_STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

/** Picks the nearest facing edge centers between two cards and returns a smooth cubic Bezier arc. */
export function computeConnectorPath(
  from: Pick<WorkbenchObject, "x" | "y" | "width" | "height">,
  to: Pick<WorkbenchObject, "x" | "y" | "width" | "height">,
): ConnectorPath {
  const fcx = from.x + from.width * 0.5;
  const fcy = from.y + from.height * 0.5;
  const tcx = to.x + to.width * 0.5;
  const tcy = to.y + to.height * 0.5;
  const dx = tcx - fcx;
  const dy = tcy - fcy;

  let startX = fcx;
  let startY = fcy;
  let endX = tcx;
  let endY = tcy;
  let c1x = fcx;
  let c1y = fcy;
  let c2x = tcx;
  let c2y = tcy;

  if (Math.abs(dx) >= Math.abs(dy)) {
    const dir = dx >= 0 ? 1 : -1;
    startX = fcx + dir * (from.width * 0.5 + 4);
    endX = tcx - dir * (to.width * 0.5 + 6);
    const tension = Math.max(36, Math.min(110, Math.abs(endX - startX) * 0.48));
    c1x = startX + dir * tension;
    c2x = endX - dir * tension;
    c1y = startY;
    c2y = endY;
  } else {
    const dir = dy >= 0 ? 1 : -1;
    startY = fcy + dir * (from.height * 0.5 + 4);
    endY = tcy - dir * (to.height * 0.5 + 6);
    const tension = Math.max(36, Math.min(110, Math.abs(endY - startY) * 0.48));
    c1x = startX;
    c2x = endX;
    c1y = startY + dir * tension;
    c2y = endY - dir * tension;
  }

  const d = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  const angle = Math.atan2(endY - c2y, endX - c2x);
  return { d, startX, startY, endX, endY, angle };
}

/** Downscales dropped/uploaded images so they persist cleanly inside localStorage. */
export function compressImageFile(file: File, maxEdge = 680): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function snapToGrid(value: number, step = 16): number {
  return Math.round(value / step) * step;
}
