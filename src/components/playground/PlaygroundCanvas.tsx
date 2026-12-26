"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent as ReactDragEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlignHorizontalJustifyCenter,
  ArrowLeft,
  ArrowUpRight,
  ArrowUpToLine,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  Eraser,
  Expand,
  FileJson,
  Grid3x3,
  Hand,
  HelpCircle,
  ImagePlus,
  Layers3,
  Link2,
  Minus,
  MousePointerClick,
  PenLine,
  Plus,
  Radio,
  Redo2,
  RotateCcw,
  RotateCw,
  Share2,
  Spline,
  StickyNote,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import {
  DEFAULT_WORKBENCH_OBJECTS,
  PLAYGROUND_ASSET_CATALOG,
  WIDGET_PRESETS,
  WORKBENCH_LAYOUTS,
  type WorkbenchObject,
} from "@/data/playgroundAssets";
import { ThemeToggle } from "@/components/theme-toggle";
import { playSound } from "@/lib/audio";
import { WidgetBody } from "@/components/playground/WidgetBodies";
import { WhiteboardMinimap } from "@/components/playground/WhiteboardMinimap";
import {
  clearBoardState,
  decodeShareState,
  encodeShareState,
  loadBoardState,
  mergeSharedObjects,
  saveBoardState,
  type BoardStroke,
} from "@/lib/playground/board-state";
import {
  DEFAULT_CONNECTORS,
  clearConnectors,
  compressImageFile,
  computeConnectorPath,
  loadConnectors,
  saveConnectors,
  snapToGrid,
  type BoardConnector,
} from "@/lib/playground/canvas-connectors";
import {
  buildSmoothStrokePath,
  computeFitCamera,
  exportBoardToPng,
  isTypingTarget,
  resolveStrokeColor,
} from "@/lib/playground/canvas-helpers";

type Tool = "hand" | "draw" | "erase" | "connect";
type GridStyle = "lines" | "dots";
type Camera = { x: number; y: number; zoom: number };
type Point = { x: number; y: number };
type Stroke = BoardStroke;
type HistorySnapshot = {
  objects: WorkbenchObject[];
  strokes: Stroke[];
  connectors: BoardConnector[];
};
type LayoutName = keyof typeof WORKBENCH_LAYOUTS;
type OpenMenu = "layouts" | "export" | "library" | "widgets" | "shortcuts" | null;
type NoteTone = NonNullable<WorkbenchObject["tone"]>;

const CAMERA_LIMITS = { min: 0.25, max: 3.5 };
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

const PEN_COLORS = ["#8f4426", "#1f1d1a", "#3f6b5c", "#334155", "#faf8f3"] as const;
const PEN_WIDTHS = [2, 3.5, 6] as const;

const NOTE_TONES: readonly { id: NoteTone | "dark"; label: string; swatch: string }[] = [
  { id: "cream", label: "Cream", swatch: "#fcfaf6" },
  { id: "sand", label: "Sand", swatch: "#f3e8d2" },
  { id: "sage", label: "Sage", swatch: "#e3ece4" },
  { id: "slate", label: "Slate", swatch: "#e4e9f0" },
  { id: "dark", label: "Dark", swatch: "#141416" },
];

const NOTE_TONE_CLASSES: Record<NoteTone, string> = {
  cream:
    "border-black/[0.09] bg-[#fcfaf6] text-zinc-900 dark:border-white/[0.12] dark:bg-[#19191b] dark:text-zinc-100",
  sand:
    "border-[#d9c8a4]/80 bg-[#f3e8d2] text-[#2e2618] dark:border-[#6e5d3e]/60 dark:bg-[#2a2419] dark:text-[#f2e8d4]",
  sage:
    "border-[#b8ccb9]/80 bg-[#e3ece4] text-[#1e2d22] dark:border-[#49614d]/60 dark:bg-[#1b241d] dark:text-[#ddebe0]",
  slate:
    "border-[#c3cddb]/80 bg-[#e4e9f0] text-[#1f2937] dark:border-[#4a586b]/60 dark:bg-[#1a2029] dark:text-[#dfe6f0]",
};

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(query.matches);
    const prime = window.setTimeout(update, 0);
    query.addEventListener("change", update);
    return () => {
      window.clearTimeout(prime);
      query.removeEventListener("change", update);
    };
  }, []);
  return isMobile;
}

function distToSegment(point: Point, start: Point, end: Point): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);
  let t = ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy));
}

export function PlaygroundCanvas() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const dragRef = useRef<{ id: string; start: Point; origin: Point } | null>(null);
  const resizeRef = useRef<{
    id: string;
    start: Point;
    originW: number;
    originH: number;
  } | null>(null);
  const panRef = useRef<{ start: Point; origin: Point } | null>(null);
  const spaceDownRef = useRef(false);
  const erasingRef = useRef(false);
  const eraseSnapshotTakenRef = useRef(false);
  const autoFittedRef = useRef(false);
  const historyRef = useRef<HistorySnapshot[]>([]);
  const redoRef = useRef<HistorySnapshot[]>([]);

  const [objects, setObjects] = useState<WorkbenchObject[]>(() => clone(DEFAULT_WORKBENCH_OBJECTS));
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [connectors, setConnectors] = useState<BoardConnector[]>(() => [...DEFAULT_CONNECTORS]);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [connectCursor, setConnectCursor] = useState<Point | null>(null);
  const [activeStroke, setActiveStroke] = useState<Point[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zOrder, setZOrder] = useState<string[]>([]);
  const [tool, setTool] = useState<Tool>("hand");
  const [gridStyle, setGridStyle] = useState<GridStyle>("dots");
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0]);
  const [penWidth, setPenWidth] = useState<number>(PEN_WIDTHS[1]);
  const [camera, setCamera] = useState<Camera>({ x: 80, y: 80, zoom: 0.8 });
  const [viewportSize, setViewportSize] = useState({ w: 0, h: 0 });
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [hydrated, setHydrated] = useState(false);
  const [dropActive, setDropActive] = useState(false);
  const [toast, setToast] = useState("");
  const [activeLayout, setActiveLayout] = useState<LayoutName>("fieldNotes");

  const isMobile = useIsMobile();
  const selected = objects.find((entry) => entry.id === selectedId) ?? null;

  // Track viewport size for live minimap rectangle
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const sync = () => setViewportSize({ w: el.clientWidth, h: el.clientHeight });
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile]);

  // Hydration: share link > localStorage > authored defaults
  useEffect(() => {
    const shareEncoded = new URLSearchParams(window.location.search).get("b");
    if (shareEncoded) {
      void decodeShareState(shareEncoded).then((shared) => {
        if (shared) {
          const merged = mergeSharedObjects(shared.objects);
          const zoom = Math.min(CAMERA_LIMITS.max, Math.max(CAMERA_LIMITS.min, shared.camera.zoom));
          const sharedCamera = { ...shared.camera, zoom };
          setObjects(merged);
          setCamera(sharedCamera);
          autoFittedRef.current = true;
          saveBoardState({ objects: merged, strokes: [], camera: sharedCamera });
          setToast("Loaded shared board.");
        } else {
          setToast("Share link was invalid — showing default board.");
        }
        setHydrated(true);
      });
      return;
    }
    const prime = window.setTimeout(() => {
      const stored = loadBoardState();
      if (stored) {
        setObjects(stored.objects);
        setStrokes(stored.strokes);
        const zoom = Math.min(CAMERA_LIMITS.max, Math.max(CAMERA_LIMITS.min, stored.camera.zoom));
        setCamera({ ...stored.camera, zoom });
        autoFittedRef.current = true;
      }
      setConnectors(loadConnectors());
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(prime);
  }, []);

  // Auto-fit once on desktop load
  useEffect(() => {
    if (!hydrated || isMobile || autoFittedRef.current) return;
    autoFittedRef.current = true;
    const frame = window.requestAnimationFrame(() => fitBoard());
    return () => window.cancelAnimationFrame(frame);
  });

  // Debounced autosave
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      saveBoardState({ objects, strokes, camera });
      saveConnectors(connectors);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [objects, strokes, connectors, camera, hydrated]);

  // Image paste (Cmd/Ctrl+V) support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const item = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith("image/"),
      );
      if (!item) return;
      const file = item.getAsFile();
      if (!file) return;
      e.preventDefault();
      void pinImageFile(file);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  // Keyboard shortcuts + Space-to-pan
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) {
        if (event.key === "Escape" && event.target instanceof HTMLElement) event.target.blur();
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        spaceDownRef.current = true;
        return;
      }
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if (key === "escape") {
        setSelectedId(null);
        setConnectFromId(null);
        setConnectCursor(null);
        setOpenMenu(null);
      } else if (key === "v") {
        setTool("hand");
        setConnectFromId(null);
      } else if (key === "p") {
        setTool("draw");
        setConnectFromId(null);
      } else if (key === "e") {
        setTool("erase");
        setConnectFromId(null);
      } else if (key === "c") {
        setTool("connect");
        setSelectedId(null);
      } else if (key === "n") {
        addNote();
      } else if (key === "0") {
        fitBoard();
      } else if ((key === "delete" || key === "backspace") && selected?.removable) {
        event.preventDefault();
        removeSelected();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") spaceDownRef.current = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  });

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const boardTransform = useMemo(
    () => `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.zoom})`,
    [camera],
  );

  function bringToFront(id: string) {
    setZOrder((prev) => [...prev.filter((item) => item !== id), id]);
  }

  function snapshot() {
    historyRef.current = [
      ...historyRef.current.slice(-29),
      {
        objects: clone(objects),
        strokes: clone(strokes),
        connectors: clone(connectors),
      },
    ];
    redoRef.current = [];
  }

  function commit(nextObjects: WorkbenchObject[], nextConnectors: BoardConnector[] = connectors) {
    snapshot();
    setObjects(nextObjects);
    if (nextConnectors !== connectors) setConnectors(nextConnectors);
  }

  function undo() {
    const previous = historyRef.current.pop();
    if (!previous) return;
    redoRef.current.push({
      objects: clone(objects),
      strokes: clone(strokes),
      connectors: clone(connectors),
    });
    setObjects(previous.objects);
    setStrokes(previous.strokes);
    setConnectors(previous.connectors);
    setToast("Undid last change.");
  }

  function redo() {
    const next = redoRef.current.pop();
    if (!next) return;
    historyRef.current.push({
      objects: clone(objects),
      strokes: clone(strokes),
      connectors: clone(connectors),
    });
    setObjects(next.objects);
    setStrokes(next.strokes);
    setConnectors(next.connectors);
    setToast("Redid change.");
  }

  function getContentBounds() {
    const pts = objects.flatMap((o) => [
      { x: o.x, y: o.y },
      { x: o.x + o.width, y: o.y + o.height },
    ]);
    for (const stroke of strokes) {
      for (const p of stroke.points) pts.push(p);
    }
    const pad = 64;
    return {
      left: Math.min(...pts.map((p) => p.x)) - pad,
      top: Math.min(...pts.map((p) => p.y)) - pad,
      right: Math.max(...pts.map((p) => p.x)) + pad,
      bottom: Math.max(...pts.map((p) => p.y)) + pad,
    };
  }

  function fitBoard(targetObjects: WorkbenchObject[] = objects) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const pts = targetObjects.flatMap((o) => [
      { x: o.x, y: o.y },
      { x: o.x + o.width, y: o.y + o.height },
    ]);
    const pad = 56;
    const bounds = {
      left: Math.min(...pts.map((p) => p.x)) - pad,
      top: Math.min(...pts.map((p) => p.y)) - pad,
      right: Math.max(...pts.map((p) => p.x)) + pad,
      bottom: Math.max(...pts.map((p) => p.y)) + pad,
    };
    setCamera(
      computeFitCamera(
        bounds,
        viewport.clientWidth,
        viewport.clientHeight,
        { top: 76, right: 32, bottom: 92, left: 32 },
        0.96,
        CAMERA_LIMITS.min,
      ),
    );
  }

  function viewportCenter(width: number, height: number): Point {
    const viewport = viewportRef.current;
    if (!viewport) return { x: 480, y: 260 };
    return {
      x: (viewport.clientWidth * 0.5 - camera.x) / camera.zoom - width * 0.5,
      y: (viewport.clientHeight * 0.5 - camera.y) / camera.zoom - height * 0.5,
    };
  }

  function jumpToWorld(wx: number, wy: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setCamera((curr) => ({
      ...curr,
      x: viewport.clientWidth * 0.5 - wx * curr.zoom,
      y: viewport.clientHeight * 0.5 - wy * curr.zoom,
    }));
  }

  function resetBoard() {
    historyRef.current = [];
    redoRef.current = [];
    clearBoardState();
    clearConnectors();
    const fresh = clone(DEFAULT_WORKBENCH_OBJECTS);
    setObjects(fresh);
    setStrokes([]);
    setConnectors([...DEFAULT_CONNECTORS]);
    setSelectedId(null);
    setConnectFromId(null);
    setZOrder([]);
    setActiveLayout("fieldNotes");
    setOpenMenu(null);
    setToast("Reset to default layout.");
    fitBoard(fresh);
  }

  function selectLayout(name: LayoutName) {
    const next = clone(WORKBENCH_LAYOUTS[name]);
    commit(next);
    setActiveLayout(name);
    setSelectedId(null);
    setOpenMenu(null);
    void playSound("/sounds/pop.mp3", { volume: 0.22, playbackRate: 1.1 }).catch(() => {});
    fitBoard(next);
  }

  function toWorld(clientX: number, clientY: number): Point {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - camera.x) / camera.zoom,
      y: (clientY - rect.top - camera.y) / camera.zoom,
    };
  }

  async function pinImageFile(file: File, worldPos?: Point) {
    try {
      const dataUrl = await compressImageFile(file);
      const w = 248;
      const h = 280;
      const pos = worldPos ? { x: worldPos.x - w * 0.5, y: worldPos.y - h * 0.5 } : viewportCenter(w, h);
      const cleanName = file.name.replace(/\.[^/.]+$/, "").slice(0, 28) || "Uploaded photo";
      const obj: WorkbenchObject = {
        id: `upload-${Date.now()}`,
        type: "photo",
        title: cleanName,
        subtitle: "Added by you",
        src: dataUrl,
        x: pos.x,
        y: pos.y,
        width: w,
        height: h,
        rotation: (Math.random() - 0.5) * 4,
        variant: "polaroid",
        removable: true,
      };
      commit([...objects, obj]);
      setSelectedId(obj.id);
      bringToFront(obj.id);
      setOpenMenu(null);
      setToast("Pinned photo to board.");
    } catch {
      setToast("Could not load that image.");
    }
  }

  function handleCanvasDrop(e: ReactDragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDropActive(false);
    const file = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith("image/"));
    if (!file) return;
    void pinImageFile(file, toWorld(e.clientX, e.clientY));
  }

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    const factor = event.deltaY > 0 ? 0.9 : 1.11;
    const nextZoom = Math.min(CAMERA_LIMITS.max, Math.max(CAMERA_LIMITS.min, camera.zoom * factor));
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const wx = (px - camera.x) / camera.zoom;
    const wy = (py - camera.y) / camera.zoom;
    setCamera({ x: px - wx * nextZoom, y: py - wy * nextZoom, zoom: nextZoom });
  }

  function startPan(event: React.PointerEvent<HTMLDivElement>) {
    const canPan = spaceDownRef.current || tool === "hand";
    if (!canPan || event.button !== 0) return;
    if (!spaceDownRef.current && event.target !== viewportRef.current && event.target !== worldRef.current) {
      return;
    }
    setSelectedId(null);
    setOpenMenu(null);
    event.currentTarget.setPointerCapture(event.pointerId);
    panRef.current = {
      start: { x: event.clientX, y: event.clientY },
      origin: { x: camera.x, y: camera.y },
    };
  }

  function eraseAt(point: Point) {
    const threshold = 18 / camera.zoom;
    setStrokes((items) => {
      const next = items.filter(
        (stroke) =>
          !stroke.points.some(
            (segmentPoint, index) =>
              index > 0 && distToSegment(point, stroke.points[index - 1], segmentPoint) < threshold,
          ),
      );
      if (next.length !== items.length && !eraseSnapshotTakenRef.current) {
        eraseSnapshotTakenRef.current = true;
        historyRef.current = [
          ...historyRef.current.slice(-29),
          { objects: clone(objects), strokes: clone(items), connectors: clone(connectors) },
        ];
        redoRef.current = [];
      }
      return next;
    });
  }

  function moveCanvas(event: React.PointerEvent<HTMLDivElement>) {
    if (panRef.current) {
      const { start, origin } = panRef.current;
      setCamera((curr) => ({
        ...curr,
        x: origin.x + event.clientX - start.x,
        y: origin.y + event.clientY - start.y,
      }));
      return;
    }
    if (resizeRef.current) {
      const rz = resizeRef.current;
      const w = Math.max(160, rz.originW + (event.clientX - rz.start.x) / camera.zoom);
      const h = Math.max(120, rz.originH + (event.clientY - rz.start.y) / camera.zoom);
      const node = cardRefs.current.get(rz.id);
      if (node) {
        node.style.width = `${w}px`;
        node.style.height = `${h}px`;
      }
      return;
    }
    if (connectFromId) {
      setConnectCursor(toWorld(event.clientX, event.clientY));
      return;
    }
    if (erasingRef.current) {
      eraseAt(toWorld(event.clientX, event.clientY));
      return;
    }
    if (tool === "draw" && activeStroke.length) {
      const nextPoint = toWorld(event.clientX, event.clientY);
      setActiveStroke((pts) => [...pts, nextPoint]);
    }
  }

  function endCanvas(event: React.PointerEvent<HTMLDivElement>) {
    if (panRef.current) panRef.current = null;
    if (resizeRef.current) {
      const rz = resizeRef.current;
      const width = Math.max(160, Math.round(rz.originW + (event.clientX - rz.start.x) / camera.zoom));
      const height = Math.max(120, Math.round(rz.originH + (event.clientY - rz.start.y) / camera.zoom));
      resizeRef.current = null;
      commit(objects.map((entry) => (entry.id === rz.id ? { ...entry, width, height } : entry)));
    }
    erasingRef.current = false;
    eraseSnapshotTakenRef.current = false;
    if (tool === "draw" && activeStroke.length > 1) {
      snapshot();
      setStrokes((items) => [
        ...items,
        { id: `stroke-${Date.now()}`, points: activeStroke, color: penColor, width: penWidth },
      ]);
      setActiveStroke([]);
    } else if (tool === "draw") {
      setActiveStroke([]);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function startDraw(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    setOpenMenu(null);
    if (spaceDownRef.current) {
      startPan(event);
      return;
    }
    if (tool === "connect") {
      setConnectFromId(null);
      setConnectCursor(null);
      return;
    }
    if (tool === "erase") {
      event.currentTarget.setPointerCapture(event.pointerId);
      erasingRef.current = true;
      eraseSnapshotTakenRef.current = false;
      eraseAt(toWorld(event.clientX, event.clientY));
      return;
    }
    if (tool !== "draw") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setActiveStroke([toWorld(event.clientX, event.clientY)]);
  }

  function handleCardPointerDown(event: React.PointerEvent<HTMLDivElement>, object: WorkbenchObject) {
    if (spaceDownRef.current) {
      startPan(event);
      return;
    }
    if (tool === "connect") {
      event.stopPropagation();
      if (!connectFromId) {
        setConnectFromId(object.id);
        setConnectCursor(toWorld(event.clientX, event.clientY));
        void playSound("/sounds/click-003.mp3", { volume: 0.14 }).catch(() => {});
      } else if (connectFromId === object.id) {
        setConnectFromId(null);
        setConnectCursor(null);
      } else {
        const exists = connectors.some(
          (c) =>
            (c.fromId === connectFromId && c.toId === object.id) ||
            (c.fromId === object.id && c.toId === connectFromId),
        );
        if (!exists) {
          snapshot();
          setConnectors((prev) => [
            ...prev,
            { id: `conn-${Date.now()}`, fromId: connectFromId, toId: object.id },
          ]);
          void playSound("/sounds/pop.mp3", { volume: 0.2, playbackRate: 1.2 }).catch(() => {});
          setToast("Connected cards.");
        }
        setConnectFromId(null);
        setConnectCursor(null);
      }
      return;
    }
    if (tool !== "hand" || event.button !== 0 || isTypingTarget(event.target)) return;
    event.stopPropagation();
    setOpenMenu(null);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: object.id,
      start: { x: event.clientX, y: event.clientY },
      origin: { x: object.x, y: object.y },
    };
    setSelectedId(object.id);
    bringToFront(object.id);
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    let x = drag.origin.x + (event.clientX - drag.start.x) / camera.zoom;
    let y = drag.origin.y + (event.clientY - drag.start.y) / camera.zoom;
    if (event.shiftKey) {
      x = snapToGrid(x, 16);
      y = snapToGrid(y, 16);
    }
    const node = cardRefs.current.get(drag.id);
    const object = objects.find((entry) => entry.id === drag.id);
    if (node && object) {
      node.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${object.rotation ?? 0}deg)`;
    }
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const moved = Math.hypot(event.clientX - drag.start.x, event.clientY - drag.start.y) > 2;
    let x = drag.origin.x + (event.clientX - drag.start.x) / camera.zoom;
    let y = drag.origin.y + (event.clientY - drag.start.y) / camera.zoom;
    if (event.shiftKey) {
      x = snapToGrid(x, 16);
      y = snapToGrid(y, 16);
    }
    dragRef.current = null;
    if (moved) {
      commit(objects.map((entry) => (entry.id === drag.id ? { ...entry, x, y } : entry)));
      void playSound("/sounds/click-003.mp3", { volume: 0.14, playbackRate: 1.05 }).catch(() => {});
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function addCatalogAsset(assetId: string) {
    const asset = PLAYGROUND_ASSET_CATALOG.find((entry) => entry.id === assetId);
    if (!asset) return;
    const pos = viewportCenter(asset.width, asset.height);
    const object: WorkbenchObject = {
      ...asset,
      id: `${asset.id}-${Date.now()}`,
      x: pos.x,
      y: pos.y,
      rotation: (Math.random() - 0.5) * 4,
      removable: true,
    };
    commit([...objects, object]);
    setSelectedId(object.id);
    bringToFront(object.id);
    setOpenMenu(null);
    setToast(`Added ${asset.title}.`);
  }

  function spawnWidget(presetId: string) {
    const preset = WIDGET_PRESETS.find((entry) => entry.id === presetId);
    if (!preset) return;
    const pos = viewportCenter(preset.width, preset.height);
    const object: WorkbenchObject = {
      id: `${preset.id}-${Date.now()}`,
      type: preset.kind,
      title: preset.title,
      subtitle: preset.subtitle,
      href: preset.href,
      x: pos.x,
      y: pos.y,
      width: preset.width,
      height: preset.height,
      rotation: 0,
      removable: true,
    };
    commit([...objects, object]);
    setSelectedId(object.id);
    bringToFront(object.id);
    setOpenMenu(null);
    void playSound("/sounds/pop.mp3", { volume: 0.2, playbackRate: 1.15 }).catch(() => {});
    setToast(`Pinned ${preset.title}.`);
  }

  function addNote(atWorld?: Point) {
    const pos = atWorld ? { x: atWorld.x - 134, y: atWorld.y - 94 } : viewportCenter(268, 188);
    const object: WorkbenchObject = {
      id: `note-${Date.now()}`,
      type: "note",
      title: "Note",
      content: "Double-click to write something down.",
      x: pos.x,
      y: pos.y,
      width: 268,
      height: 188,
      rotation: -1,
      variant: "paper",
      tone: "sand",
      removable: true,
    };
    commit([...objects, object]);
    setSelectedId(object.id);
    bringToFront(object.id);
    setTool("hand");
    setOpenMenu(null);
  }

  function updateSelected(updates: Partial<WorkbenchObject>) {
    if (!selected) return;
    commit(objects.map((entry) => (entry.id === selected.id ? { ...entry, ...updates } : entry)));
  }

  function duplicateSelected() {
    if (!selected) return;
    const copy: WorkbenchObject = {
      ...selected,
      id: `${selected.id}-${Date.now()}`,
      x: selected.x + 32,
      y: selected.y + 32,
      removable: true,
    };
    commit([...objects, copy]);
    setSelectedId(copy.id);
    bringToFront(copy.id);
  }

  function removeSelected() {
    if (!selected?.removable) return;
    const nextObjects = objects.filter((entry) => entry.id !== selected.id);
    const nextConnectors = connectors.filter(
      (c) => c.fromId !== selected.id && c.toId !== selected.id,
    );
    commit(nextObjects, nextConnectors);
    setSelectedId(null);
  }

  function removeConnector(id: string) {
    snapshot();
    setConnectors((prev) => prev.filter((c) => c.id !== id));
    setToast("Removed connection.");
  }

  async function shareBoard() {
    try {
      const encoded = await encodeShareState(objects, camera);
      const url = `${window.location.origin}/playground/canvas?b=${encoded}`;
      await navigator.clipboard.writeText(url);
      setToast("Share link copied.");
    } catch {
      setToast("Could not copy link.");
    }
  }

  async function exportPng() {
    setOpenMenu(null);
    try {
      const blob = await exportBoardToPng({
        objects,
        strokes,
        connectors,
        bounds: getContentBounds(),
        isDark: document.documentElement.classList.contains("dark"),
        gridStyle,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "rishabh-whiteboard.png";
      link.click();
      URL.revokeObjectURL(url);
      setToast("Exported PNG.");
    } catch {
      setToast("Could not export PNG.");
    }
  }

  function exportJson() {
    setOpenMenu(null);
    const blob = new Blob([JSON.stringify({ version: 2, objects, strokes, connectors }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rishabh-whiteboard.json";
    link.click();
    URL.revokeObjectURL(url);
    setToast("Exported JSON.");
  }

  const toggleMenu = (name: Exclude<OpenMenu, null>) => {
    setOpenMenu((curr) => (curr === name ? null : name));
  };

  if (isMobile) return <PlaygroundMobile />;

  const byId = new Map(objects.map((o) => [o.id, o]));
  const connectFrom = connectFromId ? byId.get(connectFromId) : undefined;
  const gridSize = `${40 * camera.zoom}px`;
  const gridBgStyle: React.CSSProperties =
    gridStyle === "dots"
      ? {
          backgroundImage: "radial-gradient(circle, var(--wb-dot) 1px, transparent 1px)",
          backgroundSize: `${gridSize} ${gridSize}`,
          backgroundPosition: `${camera.x}px ${camera.y}px`,
        }
      : {
          backgroundImage:
            "linear-gradient(var(--wb-line) 1px, transparent 1px), linear-gradient(90deg, var(--wb-line) 1px, transparent 1px)",
          backgroundSize: `${gridSize} ${gridSize}`,
          backgroundPosition: `${camera.x}px ${camera.y}px`,
        };

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setDropActive(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDropActive(false);
      }}
      onDrop={handleCanvasDrop}
      className="relative h-[100dvh] w-full overflow-hidden bg-[var(--page-bg)] text-zinc-900 [--wb-dot:rgba(92,78,62,0.2)] [--wb-line:rgba(120,100,76,0.095)] dark:text-zinc-100 dark:[--wb-dot:rgba(255,255,255,0.12)] dark:[--wb-line:rgba(255,255,255,0.045)]"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void pinImageFile(f);
          e.currentTarget.value = "";
        }}
      />

      {/* Drop overlay */}
      {dropActive && (
        <div className="pointer-events-none absolute inset-4 z-50 flex items-center justify-center rounded-2xl border-2 border-dashed border-[#8f4426]/65 bg-[var(--surface-bg)]/70 backdrop-blur-sm dark:border-[#d08962]/70">
          <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#8f4426] dark:text-[#d08962]">
            drop image to pin onto whiteboard
          </p>
        </div>
      )}

      {/* Floating minimal top-left pill */}
      <div className="pointer-events-none absolute left-4 top-4 z-30 flex items-center gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-xl border border-black/[0.09] bg-[var(--surface-bg)]/90 py-1.5 pl-1.5 pr-3.5 shadow-[0_6px_20px_rgba(24,20,16,0.08)] backdrop-blur-md dark:border-white/[0.11] dark:shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
          <Link
            href="/playground"
            aria-label="Back to playground"
            className="grid h-7 w-7 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-black/[0.05] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-zinc-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" aria-hidden="true" />
          <span className="font-serif text-[16px] leading-none text-zinc-900 dark:text-zinc-50">
            Whiteboard
          </span>
          <span className="hidden items-center gap-1.5 font-mono text-[9px] tracking-[0.06em] text-zinc-400 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/80" aria-hidden="true" />
            saved
          </span>
        </div>
      </div>

      {/* Floating minimal top-right controls */}
      <div className="absolute right-4 top-4 z-30 flex items-center gap-1.5">
        <div className="relative flex items-center gap-1 rounded-xl border border-black/[0.09] bg-[var(--surface-bg)]/90 p-1 shadow-[0_6px_20px_rgba(24,20,16,0.08)] backdrop-blur-md dark:border-white/[0.11] dark:shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
          <button
            type="button"
            onClick={() => toggleMenu("layouts")}
            aria-expanded={openMenu === "layouts"}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-mono text-[10px] tracking-[0.05em] text-zinc-700 transition-colors hover:bg-black/[0.05] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
          >
            <Layers3 className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            Layouts
            <ChevronDown className="h-3 w-3 opacity-60" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setGridStyle((g) => (g === "dots" ? "lines" : "dots"))}
            title={`Switch to ${gridStyle === "dots" ? "line" : "dot"} grid`}
            aria-label={`Switch to ${gridStyle === "dots" ? "line" : "dot"} grid`}
            className="grid h-8 w-8 place-items-center rounded-lg text-zinc-600 transition-colors hover:bg-black/[0.05] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-zinc-50"
          >
            <Grid3x3 className="h-3.5 w-3.5" />
          </button>

          <ThemeToggle className="grid h-8 w-8 place-items-center rounded-lg text-zinc-600 transition-colors hover:bg-black/[0.05] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-zinc-50" />

          <span className="mx-0.5 h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" aria-hidden="true" />

          <button
            type="button"
            onClick={shareBoard}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-mono text-[10px] tracking-[0.05em] text-zinc-700 transition-colors hover:bg-black/[0.05] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            Share
          </button>

          <button
            type="button"
            onClick={() => toggleMenu("export")}
            aria-expanded={openMenu === "export"}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 font-mono text-[10px] font-medium tracking-[0.05em] text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export
          </button>

          {openMenu === "layouts" && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-52 rounded-xl border border-black/[0.09] bg-[var(--surface-bg)] p-1.5 shadow-[0_14px_34px_rgba(24,20,16,0.14)] dark:border-white/[0.12] dark:shadow-[0_16px_38px_rgba(0,0,0,0.5)]">
              <p className="px-2.5 pb-1.5 pt-1 font-mono text-[9px] tracking-[0.12em] text-zinc-400">
                arrangements
              </p>
              {(
                [
                  ["fieldNotes", "01", "Studio wall"],
                  ["projectWall", "02", "Aligned grid"],
                  ["afterHours", "03", "Scattered desk"],
                ] as const
              ).map(([name, num, label]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => selectLayout(name)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12px] transition-colors ${
                    activeLayout === name
                      ? "bg-black/[0.05] font-medium text-zinc-950 dark:bg-white/[0.09] dark:text-zinc-50"
                      : "text-zinc-600 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <span>
                    <span className="mr-2 font-mono text-[9px] text-zinc-400">{num}</span>
                    {label}
                  </span>
                </button>
              ))}
              <div className="my-1 h-px bg-black/[0.07] dark:bg-white/[0.09]" />
              <button
                type="button"
                onClick={resetBoard}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-zinc-500 transition-colors hover:bg-black/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset board
              </button>
            </div>
          )}

          {openMenu === "export" && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-44 rounded-xl border border-black/[0.09] bg-[var(--surface-bg)] p-1.5 shadow-[0_14px_34px_rgba(24,20,16,0.14)] dark:border-white/[0.12] dark:shadow-[0_16px_38px_rgba(0,0,0,0.5)]">
              <button
                type="button"
                onClick={exportPng}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-zinc-700 transition-colors hover:bg-black/[0.05] dark:text-zinc-200 dark:hover:bg-white/[0.07]"
              >
                <Download className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                Download PNG
              </button>
              <button
                type="button"
                onClick={exportJson}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-zinc-700 transition-colors hover:bg-black/[0.05] dark:text-zinc-200 dark:hover:bg-white/[0.07]"
              >
                <FileJson className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                Export JSON
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Infinite Canvas Viewport */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onDoubleClick={(e) => {
          if (e.target === viewportRef.current || e.target === worldRef.current) {
            addNote(toWorld(e.clientX, e.clientY));
          }
        }}
        onPointerDown={(event) => {
          if (tool === "hand" || spaceDownRef.current) startPan(event);
          else startDraw(event);
        }}
        onPointerMove={moveCanvas}
        onPointerUp={endCanvas}
        style={gridBgStyle}
        className={`relative h-full w-full touch-none overflow-hidden ${
          tool === "hand"
            ? "cursor-grab active:cursor-grabbing"
            : tool === "erase"
              ? "cursor-cell"
              : "cursor-crosshair"
        }`}
      >
        <div
          ref={worldRef}
          style={{
            width: 1,
            height: 1,
            transform: boardTransform,
            transformOrigin: "0 0",
            willChange: "transform",
            overflow: "visible",
          }}
          className="absolute left-0 top-0"
        >
          {/* Smart connectors behind cards */}
          <svg
            className="absolute left-0 top-0 overflow-visible"
            style={{ zIndex: 4 }}
            width="1"
            height="1"
            aria-hidden="true"
          >
            {connectors.map((conn) => {
              const from = byId.get(conn.fromId);
              const to = byId.get(conn.toId);
              if (!from || !to) return null;
              const geom = computeConnectorPath(from, to);
              const deg = (geom.angle * 180) / Math.PI;
              return (
                <g
                  key={conn.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (tool === "erase" || tool === "connect") removeConnector(conn.id);
                  }}
                  className={`text-[#8f4426]/55 transition-colors dark:text-[#d08962]/60 ${
                    tool === "erase" || tool === "connect"
                      ? "pointer-events-auto cursor-pointer hover:text-red-500"
                      : "pointer-events-none"
                  }`}
                >
                  <path
                    d={geom.d}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={14}
                  />
                  <path
                    d={geom.d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                  />
                  <circle cx={geom.startX} cy={geom.startY} r={3} fill="currentColor" />
                  <polygon
                    points="4,0 -5,-4 -5,4"
                    fill="currentColor"
                    transform={`translate(${geom.endX},${geom.endY}) rotate(${deg})`}
                  />
                </g>
              );
            })}
            {connectFrom && connectCursor && (
              <path
                d={
                  computeConnectorPath(connectFrom, {
                    x: connectCursor.x - 4,
                    y: connectCursor.y - 4,
                    width: 8,
                    height: 8,
                  }).d
                }
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeDasharray="4 4"
                className="pointer-events-none text-[#8f4426] dark:text-[#d08962]"
              />
            )}
          </svg>

          {/* Draggable objects */}
          {objects.map((object) => {
            const rank = zOrder.indexOf(object.id);
            const zIndex = rank >= 0 ? 15 + rank : object.type === "label" ? 5 : 10;
            return (
              <WorkbenchCard
                key={object.id}
                object={object}
                zIndex={zIndex}
                selected={selectedId === object.id}
                connectingFrom={connectFromId === object.id}
                connectMode={tool === "connect"}
                setRef={(node) => {
                  if (node) cardRefs.current.set(object.id, node);
                  else cardRefs.current.delete(object.id);
                }}
                onSelect={() => {
                  if (tool === "connect") return;
                  setSelectedId(object.id);
                  bringToFront(object.id);
                }}
                onPointerDown={(event) => handleCardPointerDown(event, object)}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onResizeStart={(event) => {
                  event.stopPropagation();
                  viewportRef.current?.setPointerCapture(event.pointerId);
                  resizeRef.current = {
                    id: object.id,
                    start: { x: event.clientX, y: event.clientY },
                    originW: object.width,
                    originH: object.height,
                  };
                }}
                onEdit={(content) => updateSelected({ content })}
              />
            );
          })}

          {/* Ink layer sits above cards */}
          <svg
            className="pointer-events-none absolute left-0 top-0 overflow-visible"
            style={{ zIndex: 200 }}
            width="1"
            height="1"
            aria-hidden="true"
          >
            <g className="dark:hidden">
              {[
                ...strokes,
                ...(activeStroke.length > 1
                  ? [{ id: "active", points: activeStroke, color: penColor, width: penWidth }]
                  : []),
              ].map((stroke) => (
                <path
                  key={stroke.id}
                  d={buildSmoothStrokePath(stroke.points)}
                  fill="none"
                  stroke={resolveStrokeColor(stroke.color, false)}
                  strokeWidth={stroke.width ?? 3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={stroke.color === "#faf8f3" ? 0.6 : 0.88}
                />
              ))}
            </g>
            <g className="hidden dark:block">
              {[
                ...strokes,
                ...(activeStroke.length > 1
                  ? [{ id: "active-dark", points: activeStroke, color: penColor, width: penWidth }]
                  : []),
              ].map((stroke) => (
                <path
                  key={stroke.id}
                  d={buildSmoothStrokePath(stroke.points)}
                  fill="none"
                  stroke={resolveStrokeColor(stroke.color, true)}
                  strokeWidth={stroke.width ?? 3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.9}
                />
              ))}
            </g>
          </svg>
        </div>
      </div>

      {/* Live Frosted Radar Minimap (bottom-left on desktop) */}
      <div className="absolute bottom-4 left-4 z-30">
        <WhiteboardMinimap
          objects={objects}
          camera={camera}
          viewportWidth={viewportSize.w}
          viewportHeight={viewportSize.h}
          onJump={jumpToWorld}
        />
      </div>

      {/* Contextual Floating Selection Toolbar */}
      {selected && tool === "hand" && !openMenu && (
        <div
          aria-label="Selected card actions"
          className="absolute bottom-[74px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-black/[0.09] bg-[var(--surface-bg)]/95 p-1.5 shadow-[0_12px_30px_rgba(24,20,16,0.14)] backdrop-blur-md dark:border-white/[0.12] dark:shadow-[0_14px_34px_rgba(0,0,0,0.48)]"
        >
          <span className="max-w-[120px] truncate px-2 font-mono text-[10px] font-medium text-zinc-700 dark:text-zinc-200">
            {selected.title}
          </span>
          <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" aria-hidden="true" />
          <ToolButton
            onClick={() => updateSelected({ rotation: Math.round((selected.rotation ?? 0) - 5) })}
            label="Rotate left"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </ToolButton>
          <ToolButton
            onClick={() => updateSelected({ rotation: Math.round((selected.rotation ?? 0) + 5) })}
            label="Rotate right"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </ToolButton>
          <ToolButton
            onClick={() => updateSelected({ rotation: 0 })}
            label="Straighten (0°)"
          >
            <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
          </ToolButton>
          <ToolButton onClick={() => bringToFront(selected.id)} label="Bring to front">
            <ArrowUpToLine className="h-3.5 w-3.5" />
          </ToolButton>
          {selected.type === "note" && (
            <>
              <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" aria-hidden="true" />
              <div className="flex items-center gap-1 px-1" role="group" aria-label="Note color">
                {NOTE_TONES.map((tone) => {
                  const active =
                    tone.id === "dark"
                      ? selected.variant === "dark"
                      : selected.variant !== "dark" && (selected.tone ?? "cream") === tone.id;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      title={tone.label}
                      aria-label={`${tone.label} note`}
                      aria-pressed={active}
                      onClick={() =>
                        tone.id === "dark"
                          ? updateSelected({ variant: "dark", tone: undefined })
                          : updateSelected({ variant: "paper", tone: tone.id })
                      }
                      className={`h-4 w-4 rounded-full border transition-transform ${
                        active
                          ? "scale-125 border-zinc-900 dark:border-zinc-100"
                          : "border-black/20 dark:border-white/25"
                      }`}
                      style={{ backgroundColor: tone.swatch }}
                    />
                  );
                })}
              </div>
            </>
          )}
          <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" aria-hidden="true" />
          <ToolButton onClick={duplicateSelected} label="Duplicate">
            <Copy className="h-3.5 w-3.5" />
          </ToolButton>
          {selected.removable && (
            <ToolButton onClick={removeSelected} label="Remove">
              <Trash2 className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
            </ToolButton>
          )}
          <ToolButton onClick={() => setSelectedId(null)} label="Close">
            <X className="h-3.5 w-3.5" />
          </ToolButton>
        </div>
      )}

      {/* Connect mode hint pill */}
      {tool === "connect" && !openMenu && (
        <div className="pointer-events-none absolute bottom-[74px] left-1/2 z-30 -translate-x-1/2 rounded-full border border-black/[0.09] bg-[var(--surface-bg)]/95 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.04em] text-zinc-600 shadow-sm backdrop-blur-md dark:border-white/[0.12] dark:text-zinc-300">
          {connectFromId
            ? "click a second card to connect · esc to cancel"
            : "click two cards to link · click an arrow to delete"}
        </div>
      )}

      {/* Draw pen options floating pill */}
      {tool === "draw" && !openMenu && (
        <div className="absolute bottom-[74px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-black/[0.09] bg-[var(--surface-bg)]/95 px-3 py-2 shadow-[0_12px_30px_rgba(24,20,16,0.14)] backdrop-blur-md dark:border-white/[0.12] dark:shadow-[0_14px_34px_rgba(0,0,0,0.48)]">
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Ink color">
            {PEN_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                role="radio"
                aria-checked={penColor === color}
                aria-label={`Ink color ${color}`}
                onClick={() => setPenColor(color)}
                className={`h-4 w-4 rounded-full border transition-transform ${
                  penColor === color
                    ? "scale-125 border-zinc-900 ring-1 ring-black/15 dark:border-zinc-100"
                    : "border-black/15 dark:border-white/20"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" aria-hidden="true" />
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Ink width">
            {PEN_WIDTHS.map((width) => (
              <button
                key={width}
                type="button"
                role="radio"
                aria-checked={penWidth === width}
                aria-label={`Ink width ${width}`}
                onClick={() => setPenWidth(width)}
                className={`grid h-6 w-6 place-items-center rounded-md transition-colors ${
                  penWidth === width
                    ? "bg-black/[0.08] dark:bg-white/[0.14]"
                    : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                }`}
              >
                <span
                  className="rounded-full bg-current"
                  style={{ width: width + 2, height: width + 2 }}
                />
              </button>
            ))}
          </div>
          {strokes.length > 0 && (
            <>
              <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  snapshot();
                  setStrokes([]);
                  setToast("Cleared ink.");
                }}
                className="font-mono text-[10px] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                Clear
              </button>
            </>
          )}
        </div>
      )}

      {/* Popovers */}
      {openMenu === "library" && (
        <div className="absolute bottom-[74px] left-1/2 z-40 w-[calc(100%-24px)] max-w-2xl -translate-x-1/2 rounded-2xl border border-black/[0.09] bg-[var(--surface-bg)] p-3.5 shadow-[0_18px_44px_rgba(24,20,16,0.16)] dark:border-white/[0.12] dark:shadow-[0_18px_48px_rgba(0,0,0,0.55)]">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold">Photos &amp; badges</p>
              <p className="text-[11px] text-zinc-500">Click, paste (⌘V), or drag any image onto the board.</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] px-2.5 py-1.5 font-mono text-[10px] text-zinc-700 transition-colors hover:border-black/25 dark:border-white/[0.12] dark:text-zinc-200 dark:hover:border-white/30"
              >
                <Upload className="h-3 w-3" />
                Upload
              </button>
              <ToolButton onClick={() => setOpenMenu(null)} label="Close library">
                <X className="h-4 w-4" />
              </ToolButton>
            </div>
          </div>
          <div className="grid max-h-[46vh] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5">
            {PLAYGROUND_ASSET_CATALOG.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => addCatalogAsset(asset.id)}
                className="group overflow-hidden rounded-lg border border-black/[0.08] text-left transition-all hover:-translate-y-0.5 hover:border-black/25 dark:border-white/[0.1] dark:hover:border-white/30"
              >
                <div className="relative aspect-[1.2] overflow-hidden bg-zinc-200 dark:bg-zinc-900">
                  <Image
                    src={asset.src}
                    alt={asset.title}
                    fill
                    className={`transition-transform duration-300 group-hover:scale-[1.04] ${
                      asset.id === "gssoc" ? "object-contain p-1" : "object-cover"
                    }`}
                    sizes="160px"
                  />
                </div>
                <p className="truncate px-2 py-1.5 text-[10px] font-medium">{asset.title}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {openMenu === "widgets" && (
        <div className="absolute bottom-[74px] left-1/2 z-40 w-[calc(100%-24px)] max-w-md -translate-x-1/2 rounded-2xl border border-black/[0.09] bg-[var(--surface-bg)] p-3.5 shadow-[0_18px_44px_rgba(24,20,16,0.16)] dark:border-white/[0.12] dark:shadow-[0_18px_48px_rgba(0,0,0,0.55)]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold">Widgets &amp; links</p>
              <p className="text-[11px] text-zinc-500">Pin live cards onto the board.</p>
            </div>
            <ToolButton onClick={() => setOpenMenu(null)} label="Close widgets">
              <X className="h-4 w-4" />
            </ToolButton>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {WIDGET_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => spawnWidget(preset.id)}
                className="rounded-lg border border-black/[0.08] p-2.5 text-left transition-colors hover:border-black/25 hover:bg-black/[0.025] dark:border-white/[0.1] dark:hover:border-white/30 dark:hover:bg-white/[0.04]"
              >
                <span className="flex items-center gap-1.5 text-[11px] font-semibold">
                  {preset.kind === "link" ? (
                    <Link2 className="h-3.5 w-3.5 text-zinc-500" />
                  ) : preset.kind === "clock" ? (
                    <Clock3 className="h-3.5 w-3.5 text-zinc-500" />
                  ) : (
                    <Radio className="h-3.5 w-3.5 text-zinc-500" />
                  )}
                  {preset.title}
                </span>
                <span className="mt-0.5 block truncate font-mono text-[9px] text-zinc-400">
                  {preset.kind}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {openMenu === "shortcuts" && (
        <div className="absolute bottom-14 right-4 z-40 w-60 rounded-xl border border-black/[0.09] bg-[var(--surface-bg)] p-3 shadow-[0_14px_34px_rgba(24,20,16,0.14)] dark:border-white/[0.12] dark:shadow-[0_16px_38px_rgba(0,0,0,0.5)]">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[9px] tracking-[0.12em] text-zinc-400">shortcuts</span>
            <button
              type="button"
              onClick={() => setOpenMenu(null)}
              aria-label="Close shortcuts"
              className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <dl className="space-y-1.5 font-mono text-[10px]">
            {[
              ["V", "Move / select"],
              ["C", "Connect cards"],
              ["P", "Draw ink"],
              ["E", "Erase ink / arrow"],
              ["N", "New note"],
              ["2×click", "Note at cursor"],
              ["Space", "Hold to pan"],
              ["Shift", "Snap while drag"],
              ["⌘V", "Paste image"],
              ["0", "Fit board"],
              ["⌘Z", "Undo"],
            ].map(([key, desc]) => (
              <div key={key} className="flex items-center justify-between">
                <dt className="text-zinc-500 dark:text-zinc-400">{desc}</dt>
                <dd className="rounded border border-black/[0.1] bg-black/[0.03] px-1.5 py-0.5 text-[9px] text-zinc-700 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-zinc-300">
                  {key}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Sleek Bottom Floating Tool Dock */}
      <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-black/[0.09] bg-[var(--surface-bg)]/92 p-1.5 shadow-[0_12px_32px_rgba(24,20,16,0.12)] backdrop-blur-md dark:border-white/[0.12] dark:shadow-[0_14px_36px_rgba(0,0,0,0.48)]">
        <ToolButton
          active={tool === "hand"}
          onClick={() => {
            setTool("hand");
            setConnectFromId(null);
            setOpenMenu(null);
          }}
          label="Move (V)"
        >
          <Hand className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          active={tool === "connect"}
          onClick={() => {
            setTool("connect");
            setSelectedId(null);
            setOpenMenu(null);
          }}
          label="Connect cards (C)"
        >
          <Spline className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          active={tool === "draw"}
          onClick={() => {
            setTool("draw");
            setSelectedId(null);
            setConnectFromId(null);
            setOpenMenu(null);
          }}
          label="Draw ink (P)"
        >
          <PenLine className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          active={tool === "erase"}
          onClick={() => {
            setTool("erase");
            setSelectedId(null);
            setConnectFromId(null);
            setOpenMenu(null);
          }}
          label="Erase ink / arrow (E)"
        >
          <Eraser className="h-4 w-4" />
        </ToolButton>
        <ToolButton onClick={() => addNote()} label="Add note (N)">
          <StickyNote className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          active={openMenu === "library"}
          onClick={() => toggleMenu("library")}
          label="Add photo"
        >
          <ImagePlus className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          active={openMenu === "widgets"}
          onClick={() => toggleMenu("widgets")}
          label="Add widget"
        >
          <MousePointerClick className="h-4 w-4" />
        </ToolButton>

        <span className="mx-1 h-4 w-px bg-black/[0.09] dark:bg-white/[0.11]" aria-hidden="true" />

        <ToolButton onClick={undo} label="Undo">
          <Undo2 className="h-4 w-4" />
        </ToolButton>
        <ToolButton onClick={redo} label="Redo">
          <Redo2 className="h-4 w-4" />
        </ToolButton>

        <span className="mx-1 h-4 w-px bg-black/[0.09] dark:bg-white/[0.11]" aria-hidden="true" />

        <ToolButton
          onClick={() => setCamera((v) => ({ ...v, zoom: Math.max(CAMERA_LIMITS.min, v.zoom * 0.85) }))}
          label="Zoom out"
        >
          <Minus className="h-3.5 w-3.5" />
        </ToolButton>
        <button
          type="button"
          onClick={() => fitBoard()}
          title="Fit board (0)"
          className="min-w-[42px] rounded-lg px-1.5 py-1 text-center font-mono text-[10px] tabular-nums text-zinc-600 transition-colors hover:bg-black/[0.05] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
        >
          {Math.round(camera.zoom * 100)}%
        </button>
        <ToolButton
          onClick={() => setCamera((v) => ({ ...v, zoom: Math.min(CAMERA_LIMITS.max, v.zoom * 1.18) }))}
          label="Zoom in"
        >
          <Plus className="h-3.5 w-3.5" />
        </ToolButton>
        <ToolButton onClick={() => fitBoard()} label="Fit board (0)">
          <Expand className="h-3.5 w-3.5" />
        </ToolButton>
      </div>

      {/* Help shortcuts toggle */}
      <button
        type="button"
        onClick={() => toggleMenu("shortcuts")}
        aria-label="Keyboard shortcuts"
        className="absolute bottom-4 right-4 z-30 grid h-8 w-8 place-items-center rounded-full border border-black/[0.09] bg-[var(--surface-bg)]/90 text-zinc-500 shadow-sm backdrop-blur-md transition-colors hover:text-zinc-950 dark:border-white/[0.11] dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>

      {/* Quiet status toast */}
      {toast && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute left-4 top-[62px] z-40 rounded-lg border border-black/[0.09] bg-[var(--surface-bg)]/95 px-3 py-1.5 font-mono text-[10px] text-zinc-700 shadow-sm backdrop-blur-md dark:border-white/[0.11] dark:text-zinc-200"
        >
          {toast}
        </div>
      )}
    </section>
  );
}

function PlaygroundMobile() {
  const groups = [
    { title: "01 · BUILD", subtitle: "Things I have shipped", ids: ["field-view", "traceon"] },
    { title: "02 · OPERATE", subtitle: "How I work", ids: ["note-systems", "rishabh-avatar"] },
    { title: "03 · CONTRIBUTE", subtitle: "Open source & community", ids: ["gssoc", "ssoc", "outside-the-editor"] },
    { title: "04 · AFTER HOURS", subtitle: "Off the clock", ids: ["note-stack", "shinchan"] },
  ];
  const byId = new Map(DEFAULT_WORKBENCH_OBJECTS.map((o) => [o.id, o]));

  return (
    <section className="min-h-[100dvh] bg-[var(--page-bg)] pb-16 pt-16 text-zinc-900 dark:text-zinc-100">
      <div className="mx-auto max-w-md space-y-5 px-4 pt-3">
        <Link
          href="/playground"
          className="group inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-[var(--surface-bg)] px-2.5 py-1.5 text-[12px] text-zinc-600 dark:border-white/[0.1] dark:text-zinc-300"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          Playground
        </Link>

        <div>
          <h1 className="font-serif text-[28px] leading-none text-zinc-900 dark:text-zinc-50">
            Whiteboard
          </h1>
          <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Open on desktop to pan, drag, connect cards, draw ink notes, and export a PNG.
          </p>
        </div>

        {groups.map((group) => (
          <div key={group.title} className="space-y-4">
            <div className="border-b border-black/[0.08] pb-2 pt-3 dark:border-white/[0.09]">
              <p className="font-mono text-[9px] tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
                {group.title}
              </p>
              <p className="mt-0.5 text-[15px] font-medium tracking-tight">{group.subtitle}</p>
            </div>
            {group.ids.map((id) => {
              const obj = byId.get(id);
              return obj ? <MobileCard key={obj.id} object={obj} /> : null;
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

function MobileCard({ object }: { readonly object: WorkbenchObject }) {
  if (object.type === "note") {
    const isDark = object.variant === "dark";
    const toneClass = isDark
      ? "border-zinc-800 bg-[#141416] text-zinc-100"
      : NOTE_TONE_CLASSES[object.tone ?? "cream"];
    return (
      <div className={`rounded-xl border p-4 ${toneClass}`}>
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#8f4426] dark:text-[#d08962]">
          {object.title}
        </p>
        <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed opacity-85">
          {object.content}
        </p>
      </div>
    );
  }
  if ((object.type === "photo" || object.type === "project") && object.src) {
    return (
      <figure
        className={`rounded-lg p-2 ${
          object.variant === "polaroid"
            ? "bg-[#fdfbf7] pb-3.5 text-zinc-900 shadow-[0_10px_24px_rgba(32,26,21,0.12)] ring-1 ring-black/[0.06] dark:bg-zinc-100"
            : "border border-black/[0.09] bg-[#141416] text-zinc-100 dark:border-white/[0.1]"
        }`}
      >
        <div className="relative aspect-[1.25] overflow-hidden rounded-[4px] bg-zinc-200 dark:bg-zinc-800">
          <Image src={object.src} alt={object.title} fill className="object-cover" sizes="90vw" />
        </div>
        <figcaption className="px-1 pt-2">
          <p className="text-[12px] font-semibold tracking-tight">{object.title}</p>
          <p className="mt-0.5 text-[10px] opacity-65">{object.subtitle}</p>
        </figcaption>
      </figure>
    );
  }
  if (object.type === "achievement" && object.src) {
    const isRounded = object.id.startsWith("ssoc");
    return (
      <div className="flex items-center gap-3.5 rounded-xl border border-black/[0.09] bg-[var(--surface-bg)] p-3 dark:border-white/[0.1]">
        <div
          className={`relative h-14 w-14 shrink-0 ${
            isRounded ? "overflow-hidden rounded-lg ring-1 ring-black/[0.08]" : ""
          }`}
        >
          <Image
            src={object.src}
            alt={object.title}
            fill
            className={isRounded ? "object-cover" : "object-contain"}
            sizes="56px"
          />
        </div>
        <div>
          <p className="text-[13px] font-semibold">{object.title}</p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{object.subtitle}</p>
        </div>
      </div>
    );
  }
  return null;
}

function ToolButton({
  active,
  onClick,
  label,
  children,
}: Readonly<{
  active?: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}>) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid h-8 w-8 place-items-center rounded-lg transition-colors active:scale-95 ${
        active
          ? "bg-zinc-900 text-zinc-50 shadow-sm dark:bg-zinc-100 dark:text-zinc-950"
          : "text-zinc-500 hover:bg-black/[0.05] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-zinc-50"
      }`}
    >
      {children}
    </button>
  );
}

function WorkbenchCard({
  object,
  zIndex,
  selected,
  connectingFrom,
  connectMode,
  setRef,
  onSelect,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onResizeStart,
  onEdit,
}: Readonly<{
  object: WorkbenchObject;
  zIndex: number;
  selected: boolean;
  connectingFrom: boolean;
  connectMode: boolean;
  setRef: (node: HTMLDivElement | null) => void;
  onSelect: () => void;
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
  onResizeStart: (event: React.PointerEvent<HTMLButtonElement>) => void;
  onEdit: (content: string) => void;
}>) {
  const [editing, setEditing] = useState(false);

  if (object.type === "label") {
    return (
      <div
        ref={setRef}
        style={{
          width: object.width,
          height: object.height,
          zIndex,
          transform: `translate3d(${object.x}px, ${object.y}px, 0)`,
        }}
        className="pointer-events-none absolute select-none"
      >
        <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
          {object.title}
        </p>
        <p className="mt-0.5 text-[14px] font-medium tracking-tight text-zinc-800 dark:text-zinc-200">
          {object.subtitle}
        </p>
        <div className="mt-2 h-px w-full bg-black/[0.09] dark:bg-white/[0.1]" />
      </div>
    );
  }

  const isPolaroid = object.variant === "polaroid";
  const isDark = object.variant === "dark";
  const isAchievement = object.type === "achievement";
  const isRoundedBadge = object.id.startsWith("ssoc");
  const isDataUrl = Boolean(object.src?.startsWith("data:"));

  const surfaceClass = isAchievement
    ? "bg-transparent border-transparent shadow-none text-zinc-900 dark:text-zinc-100"
    : isPolaroid
      ? "rounded-[4px] border border-black/[0.06] bg-[#fdfbf7] p-2 pb-3 text-zinc-900 shadow-[0_16px_34px_rgba(32,26,21,0.14)] dark:border-white/[0.15] dark:bg-zinc-100 dark:text-zinc-900 dark:shadow-[0_18px_40px_rgba(0,0,0,0.48)]"
      : isDark
        ? "rounded-[10px] border border-zinc-800 bg-[#141416] text-zinc-100 shadow-[0_18px_38px_rgba(0,0,0,0.34)]"
        : object.type === "note"
          ? `rounded-[10px] border shadow-[0_14px_30px_rgba(32,26,21,0.1)] dark:shadow-[0_16px_34px_rgba(0,0,0,0.42)] ${NOTE_TONE_CLASSES[object.tone ?? "cream"]}`
          : "rounded-[10px] border border-black/[0.09] bg-[var(--surface-bg)] text-zinc-900 shadow-[0_14px_30px_rgba(32,26,21,0.1)] dark:border-white/[0.12] dark:text-zinc-100 dark:shadow-[0_16px_34px_rgba(0,0,0,0.42)]";

  return (
    <div
      ref={setRef}
      tabIndex={0}
      aria-label={`${object.type}: ${object.title}`}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onKeyDown={(event) => {
        if (isTypingTarget(event.target)) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          onSelect();
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={{
        width: object.width,
        height: object.height,
        zIndex,
        transform: `translate3d(${object.x}px, ${object.y}px, 0) rotate(${object.rotation ?? 0}deg)`,
        willChange: "transform",
      }}
      className={`group absolute select-none transition-shadow duration-200 ${
        connectMode ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"
      } ${surfaceClass} ${
        connectingFrom
          ? "ring-2 ring-emerald-500/80 ring-offset-2 ring-offset-[var(--page-bg)]"
          : selected
            ? "ring-2 ring-[#8f4426]/80 ring-offset-2 ring-offset-[var(--page-bg)] dark:ring-[#d08962]/85"
            : "hover:shadow-[0_22px_44px_rgba(32,26,21,0.18)] dark:hover:shadow-[0_24px_48px_rgba(0,0,0,0.6)]"
      }`}
    >
      {/* Masking tape tab on polaroids */}
      {isPolaroid && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 h-5 w-14 -translate-x-1/2 rotate-1 bg-[#e8dfc8]/80 shadow-sm dark:bg-[#d8ceb8]/75"
        />
      )}

      {/* Subtle quick link chip on Traceon */}
      {object.id === "traceon" && !connectMode && (
        <Link
          href="/projects/traceon"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 font-mono text-[9px] text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black group-hover:opacity-100"
        >
          open
          <span className="sr-only"> {object.title}</span>
          <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
        </Link>
      )}

      {(object.type === "photo" || object.type === "project") && object.src && (
        <div className="flex h-full flex-col">
          <div
            className={`relative min-h-0 flex-1 overflow-hidden bg-zinc-200 dark:bg-zinc-800 ${
              isPolaroid ? "rounded-[2px]" : "rounded-t-[9px]"
            }`}
          >
            {isDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- user-uploaded base64 image
              <img
                src={object.src}
                alt={object.title}
                draggable={false}
                className="pointer-events-none h-full w-full object-cover"
              />
            ) : (
              <Image
                src={object.src}
                alt={object.title}
                fill
                className="pointer-events-none object-cover"
                sizes="360px"
              />
            )}
          </div>
          <div className={isPolaroid ? "px-1 pt-2.5" : "px-3.5 py-2.5"}>
            <p className="truncate text-[12px] font-semibold tracking-tight">{object.title}</p>
            <p
              className={`mt-0.5 truncate font-mono text-[9px] ${
                isPolaroid ? "!text-zinc-700" : isDark ? "!text-zinc-300" : "text-zinc-600 dark:text-zinc-300"
              }`}
            >
              {object.subtitle}
            </p>
          </div>
        </div>
      )}

      {isAchievement && object.src && (
        <div className="flex h-full flex-col items-center justify-center rounded-[12px] border border-black/[0.08] bg-[var(--surface-bg)]/85 p-4 text-center shadow-[0_12px_28px_rgba(32,26,21,0.1)] backdrop-blur-sm dark:border-white/[0.1] dark:shadow-[0_14px_30px_rgba(0,0,0,0.4)]">
          <div
            className={`relative h-28 w-28 ${
              isRoundedBadge
                ? "overflow-hidden rounded-xl shadow-md ring-1 ring-black/[0.08]"
                : "drop-shadow-[0_8px_16px_rgba(24,20,16,0.2)]"
            }`}
          >
            <Image
              src={object.src}
              alt={object.title}
              fill
              className={`pointer-events-none ${isRoundedBadge ? "object-cover" : "object-contain"}`}
              sizes="112px"
            />
          </div>
          <p className="mt-3 text-[12px] font-semibold tracking-tight">{object.title}</p>
          <p className="mt-0.5 font-mono text-[9px] text-zinc-500 dark:text-zinc-400">
            {object.subtitle}
          </p>
        </div>
      )}

      {object.type === "note" && (
        <div className="flex h-full flex-col p-4">
          <p
            className={`font-mono text-[9px] font-medium uppercase tracking-[0.14em] ${
              isDark ? "text-[#d08962]" : "text-[#8f4426] dark:text-[#d08962]"
            }`}
          >
            {object.title}
          </p>
          {editing ? (
            <textarea
              autoFocus
              value={object.content}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => onEdit(event.target.value)}
              onBlur={() => setEditing(false)}
              className="mt-2.5 min-h-0 flex-1 resize-none bg-transparent text-[12.5px] leading-relaxed outline-none"
            />
          ) : (
            <button
              type="button"
              onDoubleClick={(event) => {
                event.stopPropagation();
                setEditing(true);
              }}
              className="mt-2.5 whitespace-pre-line text-left text-[12.5px] leading-relaxed opacity-90"
            >
              {object.content}
            </button>
          )}
          <p
            className={`mt-auto pt-2 font-mono text-[8px] transition-opacity ${
              isDark ? "!text-zinc-300" : "text-zinc-600 dark:text-zinc-300"
            }`}
          >
            double-click to edit
          </p>
        </div>
      )}

      {(object.type === "link" || object.type === "clock" || object.type === "music") && (
        <WidgetBody object={object} />
      )}

      {/* Corner resize handle when selected */}
      {selected && !connectMode && !isAchievement && (
        <button
          type="button"
          aria-label="Resize card"
          onPointerDown={onResizeStart}
          onClick={(e) => e.stopPropagation()}
          className="absolute -bottom-1.5 -right-1.5 z-30 h-3.5 w-3.5 cursor-nwse-resize rounded-sm border-2 border-[#fdfbf7] bg-[#8f4426] shadow-sm dark:border-[#0f0f10] dark:bg-[#d08962]"
        />
      )}
    </div>
  );
}
