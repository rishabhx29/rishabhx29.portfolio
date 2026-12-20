export type WorkbenchObjectType =
  | "photo"
  | "project"
  | "achievement"
  | "note"
  | "label"
  | "link"
  | "clock"
  | "music";

export interface WorkbenchObject {
  id: string;
  type: WorkbenchObjectType;
  title: string;
  subtitle?: string;
  content?: string;
  src?: string;
  href?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  variant?: "paper" | "polaroid" | "stamp" | "dark";
  tone?: "cream" | "sand" | "sage" | "slate";
  removable?: boolean;
}

export type WidgetKind = Extract<WorkbenchObjectType, "link" | "clock" | "music">;

export const WIDGET_PRESETS: readonly {
  id: string;
  kind: WidgetKind;
  title: string;
  subtitle: string;
  href?: string;
  width: number;
  height: number;
  content?: string;
}[] = [
  {
    id: "link-github",
    kind: "link",
    title: "GitHub",
    subtitle: "@rishabhx29",
    href: "https://github.com/rishabhx29",
    width: 220,
    height: 108,
  },
  {
    id: "link-linkedin",
    kind: "link",
    title: "LinkedIn",
    subtitle: "Rishabh Tripathi",
    href: "https://www.linkedin.com/in/rishabh-tripathi-728a77317",
    width: 220,
    height: 108,
  },
  {
    id: "link-mail",
    kind: "link",
    title: "Say hello",
    subtitle: "rishabh.j.tripathi2903@gmail.com",
    href: "/contact",
    width: 220,
    height: 108,
  },
  {
    id: "widget-clock",
    kind: "clock",
    title: "Local time",
    subtitle: "My desk clock",
    width: 200,
    height: 116,
  },
  {
    id: "widget-music",
    kind: "music",
    title: "Desk radio",
    subtitle: "Flying — on loop",
    width: 240,
    height: 96,
  },
];

export interface PlaygroundAssetCatalogItem {
  id: string;
  type: Extract<WorkbenchObjectType, "photo" | "achievement" | "project">;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  variant: NonNullable<WorkbenchObject["variant"]>;
}

export const PLAYGROUND_ASSET_CATALOG: PlaygroundAssetCatalogItem[] = [
  {
    id: "field-view",
    type: "photo",
    title: "Field notes: altitude",
    subtitle: "A reminder to keep the system view wide.",
    src: "/Playground/1.jpeg",
    alt: "Green hills and a lake seen from a mountain viewpoint",
    width: 276,
    height: 330,
    variant: "polaroid",
  },
  {
    id: "outside-the-editor",
    type: "photo",
    title: "Outside the editor",
    subtitle: "Curiosity survives the build.",
    src: "/Playground/2.jpeg",
    alt: "Rishabh seated on a rock during a hike",
    width: 264,
    height: 350,
    variant: "polaroid",
  },
  {
    id: "field-capture-03",
    type: "photo",
    title: "Field capture 03",
    subtitle: "A small piece of the wider context.",
    src: "/Playground/3.jpeg",
    alt: "Personal field photograph from Rishabh's playground collection",
    width: 250,
    height: 300,
    variant: "polaroid",
  },
  {
    id: "field-capture-04",
    type: "photo",
    title: "Field capture 04",
    subtitle: "Proof that side quests count.",
    src: "/Playground/4.jpeg",
    alt: "Personal field photograph from Rishabh's playground collection",
    width: 250,
    height: 300,
    variant: "polaroid",
  },
  {
    id: "field-capture-05",
    type: "photo",
    title: "Field capture 05",
    subtitle: "One more note from outside the build.",
    src: "/Playground/5.jpeg",
    alt: "Personal field photograph from Rishabh's playground collection",
    width: 250,
    height: 300,
    variant: "polaroid",
  },
  {
    id: "resume-snapshot",
    type: "project",
    title: "Resume snapshot",
    subtitle: "The short version, pinned to the wall.",
    src: "/Playground/Rishabh-Tripathi-Resume.png",
    alt: "Screenshot of Rishabh Tripathi's resume",
    width: 268,
    height: 330,
    variant: "paper",
  },
  {
    id: "rishabh-avatar",
    type: "photo",
    title: "Rishabh Tripathi",
    subtitle: "Full-stack & systems engineer",
    src: "/Playground/Rishabh-Avatar.jpg",
    alt: "Portrait of Rishabh Tripathi",
    width: 230,
    height: 274,
    variant: "paper",
  },
  {
    id: "traceon",
    type: "project",
    title: "Traceon",
    subtitle: "Distributed telemetry & logging",
    src: "/project-image/Traceon.png",
    alt: "Traceon project banner",
    width: 340,
    height: 220,
    variant: "dark",
  },
  {
    id: "gssoc",
    type: "achievement",
    title: "GSSoC 2026",
    subtitle: "Open-source contributor",
    src: "/Playground/Gssoc-badge.webp",
    alt: "GirlScript Summer of Code badge",
    width: 196,
    height: 214,
    variant: "stamp",
  },
  {
    id: "ssoc",
    type: "achievement",
    title: "Social Summer of Code",
    subtitle: "Community engineering",
    src: "/Playground/ssoc-badge.webp",
    alt: "Social Summer of Code badge",
    width: 196,
    height: 214,
    variant: "stamp",
  },
  {
    id: "shinchan",
    type: "photo",
    title: "Side quest",
    subtitle: "Keep it quiet.",
    src: "/Playground/SHINCHAN IS HACKER.jpg",
    alt: "Playful Shinchan hacker illustration",
    width: 214,
    height: 248,
    variant: "polaroid",
  },
];

const item = (id: string, x: number, y: number, rotation = 0): WorkbenchObject => {
  const asset = PLAYGROUND_ASSET_CATALOG.find((entry) => entry.id === id);
  if (!asset) throw new Error(`Unknown playground asset: ${id}`);
  return { ...asset, x, y, rotation, removable: false };
};

/**
 * Authored studio wall — carefully spaced on a 4-column drafting grid with
 * generous gutters and zero overlapping cards so it opens crisp and centered.
 * Bounding box: roughly x=[0..1296], y=[0..700].
 */
export const DEFAULT_WORKBENCH_OBJECTS: WorkbenchObject[] = [
  // Row 1 headings
  { id: "label-build", type: "label", title: "01 · BUILD", subtitle: "Things I have shipped", x: 0, y: 0, width: 616, height: 48, variant: "paper" },
  { id: "label-operate", type: "label", title: "02 · OPERATE", subtitle: "How I work", x: 668, y: 0, width: 600, height: 48, variant: "paper" },

  // Row 1 cards (y=68, generous 34–40px horizontal gutters)
  item("field-view", 0, 68, -2),
  item("traceon", 306, 82, 1),
  {
    id: "note-systems",
    type: "note",
    title: "Systems note",
    content: "Clear boundaries, predictable failure modes, and interfaces that feel obvious after the hard work is done.",
    x: 678,
    y: 78,
    width: 296,
    height: 204,
    rotation: 1,
    variant: "paper",
  },
  item("rishabh-avatar", 1012, 68, 2),

  // Row 2 headings
  { id: "label-contribute", type: "label", title: "03 · CONTRIBUTE", subtitle: "Open source & community", x: 0, y: 428, width: 730, height: 48, variant: "paper" },
  { id: "label-after-hours", type: "label", title: "04 · AFTER HOURS", subtitle: "Off the clock", x: 760, y: 428, width: 510, height: 48, variant: "paper" },

  // Row 2 cards (y=492, zero overlap with Row 1 bottom <= 398)
  item("gssoc", 0, 502, -3),
  item("ssoc", 224, 508, 2),
  item("outside-the-editor", 454, 492, -1.5),
  {
    id: "note-stack",
    type: "note",
    title: "Working stack",
    content: "TypeScript · React · Next.js\nNode.js · Python · MongoDB\n\nPractical tools for thoughtful products and systems.",
    x: 760,
    y: 500,
    width: 274,
    height: 208,
    rotation: -1,
    variant: "dark",
  },
  item("shinchan", 1064, 494, 2.5),
];

const PROJECT_WALL_POSITIONS: Record<string, { x: number; y: number; rotation: number }> = {
  "label-build": { x: 0, y: 0, rotation: 0 },
  "traceon": { x: 0, y: 64, rotation: 0 },
  "field-view": { x: 376, y: 64, rotation: 0 },
  "note-systems": { x: 688, y: 64, rotation: 0 },
  "note-stack": { x: 1020, y: 64, rotation: 0 },
  "label-operate": { x: 0, y: 420, rotation: 0 },
  "label-contribute": { x: 266, y: 420, rotation: 0 },
  "label-after-hours": { x: 760, y: 420, rotation: 0 },
  "rishabh-avatar": { x: 0, y: 484, rotation: 0 },
  "gssoc": { x: 266, y: 484, rotation: 0 },
  "ssoc": { x: 498, y: 484, rotation: 0 },
  "outside-the-editor": { x: 730, y: 484, rotation: 0 },
  "shinchan": { x: 1028, y: 484, rotation: 0 },
};

const AFTER_HOURS_POSITIONS: Record<string, { x: number; y: number; rotation: number }> = {
  "label-after-hours": { x: 0, y: 0, rotation: 0 },
  "label-build": { x: 560, y: 0, rotation: 0 },
  "label-operate": { x: 0, y: 414, rotation: 0 },
  "label-contribute": { x: 560, y: 414, rotation: 0 },
  "outside-the-editor": { x: 16, y: 68, rotation: -3 },
  "shinchan": { x: 312, y: 92, rotation: 4 },
  "field-view": { x: 568, y: 68, rotation: -2 },
  "traceon": { x: 882, y: 102, rotation: 2 },
  "rishabh-avatar": { x: 16, y: 482, rotation: -2 },
  "note-systems": { x: 278, y: 496, rotation: 1.5 },
  "gssoc": { x: 616, y: 490, rotation: -4 },
  "ssoc": { x: 842, y: 496, rotation: 3 },
  "note-stack": { x: 1068, y: 490, rotation: -1 },
};

export const WORKBENCH_LAYOUTS = {
  fieldNotes: DEFAULT_WORKBENCH_OBJECTS,
  projectWall: DEFAULT_WORKBENCH_OBJECTS.map((entry) => {
    const pos = PROJECT_WALL_POSITIONS[entry.id];
    if (!pos) return { ...entry, rotation: 0 };
    return {
      ...entry,
      x: pos.x,
      y: pos.y,
      rotation: pos.rotation,
    };
  }),
  afterHours: DEFAULT_WORKBENCH_OBJECTS.map((entry) => {
    const pos = AFTER_HOURS_POSITIONS[entry.id];
    if (!pos) return entry;
    return {
      ...entry,
      x: pos.x,
      y: pos.y,
      rotation: pos.rotation,
    };
  }),
} as const;
