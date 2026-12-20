export type RGB = readonly [number, number, number];

export interface HorizonLayout {
  width: number;
  height: number;
  isCompact: boolean;
  /** Y baseline where distant city and mid buildings rest (before bottom fade). */
  groundY: number;
  /** Y position of the distant ridge valley baseline. */
  ridgeY: number;
  /** Elevated viaduct deck Y at the left edge of the viewport. */
  viaductLeftY: number;
  /** Elevated viaduct deck Y at the right edge of the viewport. */
  viaductRightY: number;
  /** Vertical scale multiplier for architecture/train proportions. */
  sceneScale: number;
  /** Sun anchor in dusk mode (normalized 0..1 of viewport). */
  sunX: number;
  sunY: number;
  /** Crescent moon anchor in night mode (normalized 0..1 of viewport). */
  moonX: number;
  moonY: number;
  /** Horizontal span (normalized 0..1) kept low/open for the central valley vista. */
  vistaMinX: number;
  vistaMaxX: number;
}

export interface BuildingWindow {
  rx: number;
  ry: number;
  rw: number;
  rh: number;
  phase: number;
  period: number;
  baseLit: number;
  tone: "warm" | "amber" | "cream" | "cool";
  /** Optional subtle interior shade / curtain split for residential realism. */
  blindRatio?: number;
}

export interface RooftopDetail {
  kind:
    | "water-tank"
    | "antenna"
    | "lattice-mast"
    | "ac-unit"
    | "vent"
    | "dish"
    | "parapet-rail"
    | "penthouse"
    | "solar-array"
    | "helipad-glow";
  rx: number;
  width: number;
  height: number;
  hasBeacon?: boolean;
  beaconPhase?: number;
  emitsSteam?: boolean;
  steamPhase?: number;
}

export interface BuildingSpec {
  id: string;
  layer: "far" | "sub" | "mid";
  x: number;
  width: number;
  height: number;
  style: "art-deco" | "glass" | "glass-sloped" | "brutalist" | "residential" | "slab" | "spire";
  slopeDir?: "left" | "right";
  hasBalconies?: boolean;
  officeBands?: readonly number[];
  shadeSeed: number;
  /** Slight architectural tint shift (-1..1). */
  tintShift: number;
  /** Optional setbacks for Art Deco / stepped silhouettes. */
  setbacks: ReadonlyArray<{ inset: number; heightRatio: number }>;
  /** Whether the sunlit right face or left face catches the horizon light. */
  litSide: "left" | "right";
  windows: readonly BuildingWindow[];
  details: readonly RooftopDetail[];
}

export interface CanopyCluster {
  xRatio: number;
  radius: number;
  heightRatio: number;
  toneShift: number;
}

export interface TrafficLightSpec {
  xOffset: number;
  lane: "east" | "west";
  speed: number;
  size: number;
  alpha: number;
}

export interface HighPlaneSpec {
  yRatio: number;
  speed: number;
  phase: number;
  direction: 1 | -1;
}

export interface CloudSpec {
  layer: "back" | "mid" | "front";
  /** Initial x offset normalized over wrap span. */
  xOffset: number;
  /** Y position as fraction of banner height. */
  yRatio: number;
  width: number;
  height: number;
  speed: number;
  opacity: number;
  seed: number;
  variant: 0 | 1 | 2;
}

export interface StarSpec {
  xRatio: number;
  yRatio: number;
  radius: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  hue: "white" | "gold" | "blue";
}

export interface BirdSpec {
  xOffset: number;
  yRatio: number;
  speed: number;
  wingPhase: number;
  wingSpeed: number;
  scale: number;
  driftAmp: number;
}

export interface FireflySpec {
  anchorXRatio: number;
  anchorYRatio: number;
  radiusX: number;
  radiusY: number;
  speed: number;
  phase: number;
  glowPhase: number;
  size: number;
}

export interface FoliageStem {
  xOffset: number;
  baseYOffset: number;
  length: number;
  angle: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  kind: "leaf" | "palm" | "vine" | "bush";
  leaves: number;
  hueShift: number;
}

export interface TerraceCorner {
  side: "left" | "right";
  width: number;
  ledgeTopY: number;
  ledgeOuterTopY: number;
  parapetWidth: number;
  pots: ReadonlyArray<{ xOffset: number; radius: number; height: number; stems: readonly FoliageStem[] }>;
  vines: readonly FoliageStem[];
  fairyLightCount: number;
  fairySag: number;
}

export interface MistRibbon {
  layer: "back" | "mid" | "low";
  xOffset: number;
  yRatio: number;
  width: number;
  height: number;
  speed: number;
  alpha: number;
}

export interface DustMote {
  xRatio: number;
  yRatio: number;
  speedX: number;
  speedY: number;
  phase: number;
  size: number;
  alpha: number;
}

export interface HillPoint {
  xRatio: number;
  yOffset: number;
}

export interface SceneLayout {
  horizon: HorizonLayout;
  ridges: readonly [readonly HillPoint[], readonly HillPoint[], readonly HillPoint[]];
  farBuildings: readonly BuildingSpec[];
  subBuildings: readonly BuildingSpec[];
  midBuildings: readonly BuildingSpec[];
  canopy: readonly CanopyCluster[];
  traffic: readonly TrafficLightSpec[];
  highPlane: HighPlaneSpec;
  viaductPiersX: readonly number[];
  catenaryPolesX: readonly number[];
  clouds: readonly CloudSpec[];
  stars: readonly StarSpec[];
  birds: readonly BirdSpec[];
  fireflies: readonly FireflySpec[];
  terraces: readonly TerraceCorner[];
  mist: readonly MistRibbon[];
  dustMotes: readonly DustMote[];
}

export interface TrainState {
  /** Normalized progress along the track (can be outside 0..1 while offscreen). */
  headX: number;
  direction: 1 | -1;
  active: boolean;
  carCount: number;
  carLength: number;
  gap: number;
  totalLength: number;
}

export interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

export interface ThemePalette {
  horizonGlow: RGB;
  sunCore: RGB;
  sunHalo: RGB;
  moonCore: RGB;
  ridgeBack: RGB;
  ridgeMid: RGB;
  ridgeFront: RGB;
  ridgeRim: RGB;
  farCityBase: RGB;
  farCityLit: RGB;
  midCityBase: RGB;
  midCityShade: RGB;
  midCityLit: RGB;
  midCityRim: RGB;
  viaductDeck: RGB;
  viaductTop: RGB;
  viaductShade: RGB;
  viaductRail: RGB;
  mistTint: RGB;
  cloudBody: RGB;
  cloudLit: RGB;
  cloudShadow: RGB;
  terraceWall: RGB;
  terraceTop: RGB;
  foliageDark: RGB;
  foliageMid: RGB;
  foliageLight: RGB;
  birdColor: RGB;
  trainBody: RGB;
  trainRoof: RGB;
  trainStripe: RGB;
  trainWindow: RGB;
  trainHeadlight: RGB;
  beaconColor: RGB;
  bottomFade: RGB;
}

export const DUSK_PALETTE: ThemePalette = {
  horizonGlow: [247, 210, 166],
  sunCore: [255, 244, 212],
  sunHalo: [246, 189, 134],
  moonCore: [242, 244, 250],
  ridgeBack: [173, 152, 166],
  ridgeMid: [138, 129, 152],
  ridgeFront: [108, 108, 133],
  ridgeRim: [238, 188, 148],
  farCityBase: [112, 114, 139],
  farCityLit: [204, 163, 142],
  midCityBase: [78, 86, 110],
  midCityShade: [57, 65, 88],
  midCityLit: [189, 143, 118],
  midCityRim: [244, 196, 146],
  viaductDeck: [92, 92, 104],
  viaductTop: [158, 143, 136],
  viaductShade: [60, 62, 76],
  viaductRail: [72, 68, 76],
  mistTint: [247, 224, 198],
  cloudBody: [232, 196, 182],
  cloudLit: [255, 234, 200],
  cloudShadow: [150, 143, 169],
  terraceWall: [66, 62, 70],
  terraceTop: [122, 104, 96],
  foliageDark: [44, 62, 52],
  foliageMid: [66, 92, 68],
  foliageLight: [118, 138, 92],
  birdColor: [64, 58, 74],
  trainBody: [234, 226, 214],
  trainRoof: [126, 124, 132],
  trainStripe: [186, 102, 78],
  trainWindow: [255, 214, 136],
  trainHeadlight: [255, 232, 178],
  beaconColor: [232, 86, 72],
  bottomFade: [247, 245, 240],
};

export const NIGHT_PALETTE: ThemePalette = {
  horizonGlow: [122, 88, 96],
  sunCore: [255, 226, 182],
  sunHalo: [212, 138, 110],
  moonCore: [238, 243, 255],
  ridgeBack: [40, 50, 74],
  ridgeMid: [30, 39, 60],
  ridgeFront: [22, 30, 48],
  ridgeRim: [88, 104, 138],
  farCityBase: [26, 35, 54],
  farCityLit: [56, 68, 94],
  midCityBase: [20, 26, 40],
  midCityShade: [14, 18, 29],
  midCityLit: [44, 54, 76],
  midCityRim: [108, 128, 166],
  viaductDeck: [31, 37, 50],
  viaductTop: [62, 74, 96],
  viaductShade: [17, 20, 29],
  viaductRail: [22, 26, 36],
  mistTint: [64, 72, 98],
  cloudBody: [42, 54, 78],
  cloudLit: [92, 108, 138],
  cloudShadow: [18, 25, 42],
  terraceWall: [16, 19, 26],
  terraceTop: [46, 52, 66],
  foliageDark: [12, 20, 22],
  foliageMid: [22, 36, 34],
  foliageLight: [42, 62, 54],
  birdColor: [18, 24, 38],
  trainBody: [142, 154, 174],
  trainRoof: [58, 66, 82],
  trainStripe: [186, 104, 80],
  trainWindow: [255, 210, 122],
  trainHeadlight: [255, 232, 172],
  beaconColor: [248, 84, 74],
  bottomFade: [15, 15, 16],
};

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

export function mixColor(a: RGB, b: RGB, t: number): RGB {
  const k = clamp(t, 0, 1);
  return [
    Math.round(lerp(a[0], b[0], k)),
    Math.round(lerp(a[1], b[1], k)),
    Math.round(lerp(a[2], b[2], k)),
  ];
}

export function rgba(color: RGB, alpha: number): string {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${clamp(alpha, 0, 1).toFixed(4)})`;
}

export function interpolatePalette(nightFactor: number): ThemePalette {
  const t = clamp(nightFactor, 0, 1);
  return {
    horizonGlow: mixColor(DUSK_PALETTE.horizonGlow, NIGHT_PALETTE.horizonGlow, t),
    sunCore: mixColor(DUSK_PALETTE.sunCore, NIGHT_PALETTE.sunCore, t),
    sunHalo: mixColor(DUSK_PALETTE.sunHalo, NIGHT_PALETTE.sunHalo, t),
    moonCore: mixColor(DUSK_PALETTE.moonCore, NIGHT_PALETTE.moonCore, t),
    ridgeBack: mixColor(DUSK_PALETTE.ridgeBack, NIGHT_PALETTE.ridgeBack, t),
    ridgeMid: mixColor(DUSK_PALETTE.ridgeMid, NIGHT_PALETTE.ridgeMid, t),
    ridgeFront: mixColor(DUSK_PALETTE.ridgeFront, NIGHT_PALETTE.ridgeFront, t),
    ridgeRim: mixColor(DUSK_PALETTE.ridgeRim, NIGHT_PALETTE.ridgeRim, t),
    farCityBase: mixColor(DUSK_PALETTE.farCityBase, NIGHT_PALETTE.farCityBase, t),
    farCityLit: mixColor(DUSK_PALETTE.farCityLit, NIGHT_PALETTE.farCityLit, t),
    midCityBase: mixColor(DUSK_PALETTE.midCityBase, NIGHT_PALETTE.midCityBase, t),
    midCityShade: mixColor(DUSK_PALETTE.midCityShade, NIGHT_PALETTE.midCityShade, t),
    midCityLit: mixColor(DUSK_PALETTE.midCityLit, NIGHT_PALETTE.midCityLit, t),
    midCityRim: mixColor(DUSK_PALETTE.midCityRim, NIGHT_PALETTE.midCityRim, t),
    viaductDeck: mixColor(DUSK_PALETTE.viaductDeck, NIGHT_PALETTE.viaductDeck, t),
    viaductTop: mixColor(DUSK_PALETTE.viaductTop, NIGHT_PALETTE.viaductTop, t),
    viaductShade: mixColor(DUSK_PALETTE.viaductShade, NIGHT_PALETTE.viaductShade, t),
    viaductRail: mixColor(DUSK_PALETTE.viaductRail, NIGHT_PALETTE.viaductRail, t),
    mistTint: mixColor(DUSK_PALETTE.mistTint, NIGHT_PALETTE.mistTint, t),
    cloudBody: mixColor(DUSK_PALETTE.cloudBody, NIGHT_PALETTE.cloudBody, t),
    cloudLit: mixColor(DUSK_PALETTE.cloudLit, NIGHT_PALETTE.cloudLit, t),
    cloudShadow: mixColor(DUSK_PALETTE.cloudShadow, NIGHT_PALETTE.cloudShadow, t),
    terraceWall: mixColor(DUSK_PALETTE.terraceWall, NIGHT_PALETTE.terraceWall, t),
    terraceTop: mixColor(DUSK_PALETTE.terraceTop, NIGHT_PALETTE.terraceTop, t),
    foliageDark: mixColor(DUSK_PALETTE.foliageDark, NIGHT_PALETTE.foliageDark, t),
    foliageMid: mixColor(DUSK_PALETTE.foliageMid, NIGHT_PALETTE.foliageMid, t),
    foliageLight: mixColor(DUSK_PALETTE.foliageLight, NIGHT_PALETTE.foliageLight, t),
    birdColor: mixColor(DUSK_PALETTE.birdColor, NIGHT_PALETTE.birdColor, t),
    trainBody: mixColor(DUSK_PALETTE.trainBody, NIGHT_PALETTE.trainBody, t),
    trainRoof: mixColor(DUSK_PALETTE.trainRoof, NIGHT_PALETTE.trainRoof, t),
    trainStripe: mixColor(DUSK_PALETTE.trainStripe, NIGHT_PALETTE.trainStripe, t),
    trainWindow: mixColor(DUSK_PALETTE.trainWindow, NIGHT_PALETTE.trainWindow, t),
    trainHeadlight: mixColor(DUSK_PALETTE.trainHeadlight, NIGHT_PALETTE.trainHeadlight, t),
    beaconColor: mixColor(DUSK_PALETTE.beaconColor, NIGHT_PALETTE.beaconColor, t),
    bottomFade: mixColor(DUSK_PALETTE.bottomFade, NIGHT_PALETTE.bottomFade, t),
  };
}

/** Smoothly eases dusk (0) <-> night (1) roughly matching the 700ms view transition. */
export function easeNightFactor(current: number, target: number, dtSeconds: number): number {
  if (Math.abs(target - current) < 0.001) return target;
  const dt = clamp(dtSeconds, 0, 0.1);
  const k = 1 - Math.exp(-dt * 5.2);
  return lerp(current, target, k);
}

/**
 * Computes responsive banner horizon anchors so mobile (390x190), desktop
 * (1280x300 / 1440x300), and ultrawide (1920x300) frame the sun, hills,
 * skyline flanks, viaduct, and commuter train cleanly.
 */
export function computeHorizonLayout(width: number, height: number): HorizonLayout {
  const safeW = Math.max(240, width);
  const safeH = Math.max(120, height);
  const isCompact = safeW < 640;
  const sceneScale = clamp(safeH / 300, 0.58, 1.2);

  return {
    width: safeW,
    height: safeH,
    isCompact,
    groundY: safeH * 0.94,
    ridgeY: safeH * (isCompact ? 0.59 : 0.62),
    // Subtle slight tilt echoes the reference viaduct perspective without breaking mobile framing.
    viaductLeftY: safeH * (isCompact ? 0.72 : 0.73),
    viaductRightY: safeH * (isCompact ? 0.67 : 0.66),
    sceneScale,
    sunX: isCompact ? 0.52 : 0.55,
    sunY: isCompact ? 0.49 : 0.505,
    moonX: isCompact ? 0.53 : 0.61,
    moonY: isCompact ? 0.37 : 0.33,
    vistaMinX: isCompact ? 0.30 : 0.34,
    vistaMaxX: isCompact ? 0.70 : 0.68,
  };
}

/** Evaluates the viaduct deck top Y at any screen X coordinate. */
export function viaductYAt(horizon: HorizonLayout, x: number): number {
  const t = x / Math.max(1, horizon.width);
  return lerp(horizon.viaductLeftY, horizon.viaductRightY, t);
}

/**
 * Continuous two-way elevated commuter schedule.
 * Keeps the hero train gliding peacefully across the viaduct with natural brief rests.
 */
export function computeTrainState(
  timeSeconds: number,
  width: number,
  sceneScale: number,
  options: {
    cycleSeconds?: number;
    direction?: 1 | -1;
    carCount?: number;
    timeOffset?: number;
  } = {},
): TrainState {
  const cycleSeconds = options.cycleSeconds ?? 26;
  const direction = options.direction ?? 1;
  const carCount = options.carCount ?? 5;
  const carLength = 54 * sceneScale;
  const gap = 3 * sceneScale;
  const totalLength = carCount * carLength + (carCount - 1) * gap;
  const travelSpan = width + totalLength + 180 * sceneScale;
  const travelSeconds = cycleSeconds * 0.88;
  const offset = options.timeOffset ?? 8.2;
  const phase = (((timeSeconds + offset) % cycleSeconds) + cycleSeconds) % cycleSeconds;

  if (phase > travelSeconds) {
    return {
      headX: direction === 1 ? width + totalLength + 160 : -totalLength - 160,
      direction,
      active: false,
      carCount,
      carLength,
      gap,
      totalLength,
    };
  }

  const p = phase / travelSeconds;
  const startMargin = 120 * sceneScale;
  const headX =
    direction === 1
      ? -startMargin + p * travelSpan
      : width + startMargin - p * travelSpan;

  return {
    headX,
    direction,
    active: true,
    carCount,
    carLength,
    gap,
    totalLength,
  };
}

function buildRidge(
  rng: () => number,
  baseOffset: number,
  amp: number,
  segments: number,
  vistaDip: number,
): HillPoint[] {
  const pts: HillPoint[] = [];
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  for (let i = 0; i <= segments; i++) {
    const xRatio = i / segments;
    const centerDist = Math.abs(xRatio - 0.54) / 0.5;
    const valley = clamp(centerDist, 0, 1);
    const wave =
      Math.sin(xRatio * Math.PI * 3.1 + p1) * 0.48 +
      Math.sin(xRatio * Math.PI * 7.2 + p2) * 0.28 +
      Math.sin(xRatio * Math.PI * 13.7 + p3) * 0.14;
    const slope = -Math.pow(valley, 1.35) * vistaDip;
    pts.push({
      xRatio,
      yOffset: baseOffset + wave * amp + slope,
    });
  }
  return pts;
}

function generateWindows(
  rng: () => number,
  width: number,
  height: number,
  style: BuildingSpec["style"],
  layer: BuildingSpec["layer"],
): BuildingWindow[] {
  const windows: BuildingWindow[] = [];
  const isFar = layer === "far";
  const isGlass = style === "glass" || style === "glass-sloped";
  const cols = Math.max(2, Math.floor((width - 8) / (isFar ? 7.5 : isGlass ? 6.2 : style === "brutalist" ? 8.2 : 8.0)));
  const rows = Math.max(3, Math.floor((height - 14) / (isFar ? 8.5 : isGlass ? 8.2 : 8.8)));
  const padX = isFar ? 3.5 : 4.5;
  const padTop = style === "art-deco" ? 16 : style === "glass-sloped" ? 18 : 9;
  const cellW = (width - padX * 2) / cols;
  const cellH = (height - padTop - 10) / rows;
  const tones: readonly BuildingWindow["tone"][] = ["warm", "amber", "cream", "cool"];

  for (let r = 0; r < rows; r++) {
    const rowBias = rng() * 0.24;
    const isLitOfficeRow = isGlass && layer === "mid" && rng() < 0.16;
    for (let c = 0; c < cols; c++) {
      const chance = isFar ? 0.22 : layer === "sub" ? 0.28 : isGlass ? (isLitOfficeRow ? 0.72 : 0.36) : 0.34;
      if (rng() > chance + rowBias) continue;
      // Glass towers sometimes have wide office window ribbons.
      const isBand = isGlass && rng() < (isLitOfficeRow ? 0.5 : 0.24) && c < cols - 1;
      const rw = isBand ? cellW * 1.48 : Math.max(1.8, cellW * (isGlass ? 0.66 : 0.48));
      const rh = Math.max(1.8, cellH * (isFar ? 0.36 : isGlass ? 0.54 : 0.48));
      const tonePick = rng();
      const tone = isLitOfficeRow
        ? tonePick < 0.55 ? "cream" : "cool"
        : tonePick < 0.42 ? tones[0] : tonePick < 0.74 ? tones[1] : tonePick < 0.9 ? tones[2] : tones[3];
      windows.push({
        rx: padX + c * cellW + (cellW - rw) * 0.5,
        ry: padTop + r * cellH + (cellH - rh) * 0.5,
        rw,
        rh,
        phase: rng() * Math.PI * 2,
        period: 7 + rng() * 16,
        baseLit: 0.44 + rng() * 0.56,
        tone,
        blindRatio: layer === "mid" && !isGlass && rng() < 0.42 ? 0.25 + rng() * 0.45 : undefined,
      });
      if (isBand) c++;
    }
  }
  return windows;
}

function createBuilding(
  rng: () => number,
  id: string,
  layer: BuildingSpec["layer"],
  x: number,
  width: number,
  height: number,
  style: BuildingSpec["style"],
  sunScreenX: number,
): BuildingSpec {
  const litSide: "left" | "right" = x + width * 0.5 < sunScreenX ? "right" : "left";
  const setbacks: Array<{ inset: number; heightRatio: number }> = [];
  if (style === "art-deco") {
    setbacks.push({ inset: 0.14, heightRatio: 0.22 }, { inset: 0.3, heightRatio: 0.16 });
  } else if (style === "spire") {
    setbacks.push({ inset: 0.18, heightRatio: 0.18 });
  } else if (style === "slab" && rng() < 0.5) {
    setbacks.push({ inset: 0.12, heightRatio: 0.14 });
  }

  const officeBands: number[] = [];
  if (layer === "mid" && (style === "glass" || style === "glass-sloped")) {
    const bandCount = 1 + Math.floor(rng() * 2);
    for (let i = 0; i < bandCount; i++) {
      officeBands.push(0.2 + rng() * 0.55);
    }
  }

  const details: RooftopDetail[] = [];
  if (layer === "mid") {
    if (style === "art-deco" || style === "spire") {
      details.push({
        kind: "antenna",
        rx: width * 0.5,
        width: 1.8,
        height: style === "art-deco" ? 26 : 20,
        hasBeacon: true,
        beaconPhase: rng() * Math.PI * 2,
      });
    } else if (style === "residential") {
      details.push({
        kind: "parapet-rail",
        rx: 2,
        width: width - 4,
        height: 3.5,
      });
      if (rng() < 0.78) {
        details.push({
          kind: "water-tank",
          rx: width * (0.18 + rng() * 0.52),
          width: 9 + rng() * 4,
          height: 11 + rng() * 3,
        });
      }
      if (rng() < 0.6) {
        details.push({
          kind: "solar-array",
          rx: width * (0.14 + rng() * 0.24),
          width: width * 0.34,
          height: 5.5,
        });
      }
      if (rng() < 0.55) {
        details.push({
          kind: "ac-unit",
          rx: width * (0.55 + rng() * 0.25),
          width: 7,
          height: 4,
        });
      }
      if (rng() < 0.38) {
        details.push({
          kind: "vent",
          rx: width * (0.3 + rng() * 0.4),
          width: 4,
          height: 6,
          emitsSteam: true,
          steamPhase: rng() * Math.PI * 2,
        });
      }
    } else if (style === "glass") {
      details.push({
        kind: "penthouse",
        rx: width * 0.16,
        width: width * 0.56,
        height: 7.5,
      });
      if (rng() < 0.5) {
        details.push({
          kind: "helipad-glow",
          rx: width * 0.2,
          width: width * 0.6,
          height: 2,
          beaconPhase: rng() * Math.PI * 2,
        });
      }
      if (rng() < 0.55) {
        details.push({
          kind: "antenna",
          rx: width * 0.78,
          width: 1.4,
          height: 14,
          hasBeacon: true,
          beaconPhase: rng() * Math.PI * 2,
        });
      }
    } else if (style === "glass-sloped") {
      details.push({
        kind: "antenna",
        rx: litSide === "right" ? width * 0.76 : width * 0.24,
        width: 1.5,
        height: 15,
        hasBeacon: true,
        beaconPhase: rng() * Math.PI * 2,
      });
    } else if (style === "slab" || style === "brutalist") {
      details.push({
        kind: "penthouse",
        rx: width * 0.24,
        width: width * 0.36,
        height: 6.5,
      });
      if (rng() < 0.6) {
        details.push({
          kind: "dish",
          rx: width * (0.62 + rng() * 0.18),
          width: 6,
          height: 6,
        });
      }
      if (rng() < 0.42) {
        details.push({
          kind: "vent",
          rx: width * (0.12 + rng() * 0.2),
          width: 4.5,
          height: 5,
          emitsSteam: true,
          steamPhase: rng() * Math.PI * 2,
        });
      }
    }
  }

  return {
    id,
    layer,
    x,
    width,
    height,
    style,
    slopeDir: style === "glass-sloped" ? (rng() < 0.5 ? "right" : "left") : undefined,
    hasBalconies: layer === "mid" && (style === "residential" || style === "brutalist"),
    officeBands,
    shadeSeed: rng(),
    tintShift: rng() * 2 - 1,
    setbacks,
    litSide,
    windows: generateWindows(rng, width, height, style, layer),
    details,
  };
}

function buildFoliageCluster(
  rng: () => number,
  count: number,
  kind: FoliageStem["kind"],
  spread: number,
  scale: number,
): FoliageStem[] {
  const stems: FoliageStem[] = [];
  for (let i = 0; i < count; i++) {
    stems.push({
      xOffset: (rng() - 0.5) * spread,
      baseYOffset: rng() * 4 * scale,
      length:
        kind === "vine"
          ? (24 + rng() * 34) * scale
          : kind === "palm"
            ? (26 + rng() * 24) * scale
            : (16 + rng() * 18) * scale,
      angle:
        kind === "vine"
          ? (rng() - 0.5) * 0.25
          : ((i / Math.max(1, count - 1)) - 0.5) * (kind === "palm" ? 1.7 : 1.25) + (rng() - 0.5) * 0.22,
      swayPhase: rng() * Math.PI * 2,
      swaySpeed: 0.75 + rng() * 0.65,
      swayAmp: kind === "vine" ? 0.08 + rng() * 0.06 : 0.05 + rng() * 0.045,
      kind,
      leaves: kind === "vine" ? 5 + Math.floor(rng() * 4) : 3 + Math.floor(rng() * 4),
      hueShift: rng() * 2 - 1,
    });
  }
  return stems;
}

/**
 * Generates the complete deterministic city diorama layout for a given viewport size.
 */
export function buildSceneLayout(width: number, height: number, seed = 202604): SceneLayout {
  const rng = mulberry32(seed);
  const horizon = computeHorizonLayout(width, height);
  const s = horizon.sceneScale;
  const sunScreenX = width * horizon.sunX;

  const ridges: [HillPoint[], HillPoint[], HillPoint[]] = [
    buildRidge(rng, -42 * s, 18 * s, 28, 30 * s),
    buildRidge(rng, -24 * s, 15 * s, 28, 22 * s),
    buildRidge(rng, -8 * s, 11 * s, 28, 15 * s),
  ];

  // Far skyline across the full width, keeping the central vista noticeably lower.
  const farBuildings: BuildingSpec[] = [];
  let fx = -20;
  let fIdx = 0;
  while (fx < width + 24) {
    const bw = (20 + rng() * 26) * s;
    const xRatio = (fx + bw * 0.5) / Math.max(1, width);
    const inVista = xRatio > horizon.vistaMinX && xRatio < horizon.vistaMaxX;
    const bh = inVista ? (28 + rng() * 24) * s : (52 + rng() * 58) * s;
    const style = rng() < 0.35 ? "glass" : rng() < 0.6 ? "slab" : "residential";
    farBuildings.push(createBuilding(rng, `far-${fIdx++}`, "far", fx, bw, bh, style, sunScreenX));
    fx += bw + (4 + rng() * 14) * s;
  }

  // Intermediate sub-skyline adds true 3-plane atmospheric city depth.
  const subBuildings: BuildingSpec[] = [];
  let sx = -16;
  let sIdx = 0;
  while (sx < width + 20) {
    const bw = (24 + rng() * 30) * s;
    const xRatio = (sx + bw * 0.5) / Math.max(1, width);
    const inVista = xRatio > horizon.vistaMinX - 0.02 && xRatio < horizon.vistaMaxX + 0.02;
    const bh = inVista ? (24 + rng() * 20) * s : (46 + rng() * 48) * s;
    const stylePick = rng();
    const style: BuildingSpec["style"] =
      stylePick < 0.3 ? "glass" : stylePick < 0.5 ? "brutalist" : stylePick < 0.78 ? "residential" : "slab";
    subBuildings.push(createBuilding(rng, `sub-${sIdx++}`, "sub", sx, bw, bh, style, sunScreenX));
    sx += bw + (8 + rng() * 18) * s;
  }

  // Hero midground skyline anchored to left & right flanks with an iconic Art Deco tower.
  const midBuildings: BuildingSpec[] = [];
  let mIdx = 0;

  const addHero = (
    xRatio: number,
    wPx: number,
    hPx: number,
    style: BuildingSpec["style"],
    extraMast = false,
  ) => {
    const bw = wPx * s;
    const bh = hPx * s;
    const bx = xRatio * width - bw * 0.5;
    const building = createBuilding(rng, `mid-${mIdx++}`, "mid", bx, bw, bh, style, sunScreenX);
    if (extraMast) {
      building.details = [
        ...building.details,
        {
          kind: "lattice-mast",
          rx: bw * 0.25,
          width: 10 * s,
          height: 36 * s,
          hasBeacon: true,
          beaconPhase: rng() * Math.PI * 2,
        },
      ];
    }
    midBuildings.push(building);
  };

  if (horizon.isCompact) {
    addHero(0.09, 44, 114, "residential", true);
    addHero(0.21, 48, 128, "art-deco");
    addHero(0.35, 34, 78, "brutalist");
    addHero(0.68, 36, 84, "glass-sloped");
    addHero(0.82, 46, 124, "glass");
    addHero(0.94, 48, 102, "residential");
  } else {
    // Inner left hero cluster (keeps the top-left status pill clear against pure sky).
    addHero(0.175, 56, 166, "art-deco");
    addHero(0.265, 50, 124, "glass-sloped");
    addHero(0.118, 46, 136, "glass");
    addHero(0.072, 54, 108, "residential", true);
    addHero(0.325, 42, 80, "brutalist");

    // Inner right hero cluster (frames right side without crushing the open valley).
    addHero(0.71, 46, 120, "glass-sloped");
    addHero(0.768, 52, 148, "glass");
    addHero(0.848, 50, 108, "residential");
    addHero(0.912, 54, 142, "spire");
    addHero(0.655, 38, 76, "brutalist");

    // Wide desktop/ultrawide wings keep edges lush and lived-in.
    if (width >= 1000) {
      addHero(0.036, 52, 104, "slab");
      addHero(0.962, 52, 106, "slab");
    }
    if (width >= 1320) {
      addHero(0.012, 48, 128, "residential");
      addHero(0.988, 48, 124, "residential");
      addHero(0.22, 36, 96, "residential");
      addHero(0.735, 40, 88, "slab");
    }
    if (width >= 1650) {
      addHero(0.095, 44, 132, "glass");
      addHero(0.935, 44, 128, "glass-sloped");
    }
  }

  // Sort slightly by height so taller towers stand behind lower foreground blocks.
  midBuildings.sort((a, b) => b.height - a.height);

  // Soft misty valley tree canopy behind the viaduct piers.
  const canopy: CanopyCluster[] = [];
  const treeCount = horizon.isCompact ? 20 : 42;
  for (let i = 0; i < treeCount; i++) {
    canopy.push({
      xRatio: (i + rng() * 0.8) / treeCount,
      radius: (14 + rng() * 16) * s,
      heightRatio: 0.74 + rng() * 0.08,
      toneShift: rng() * 2 - 1,
    });
  }

  // Subtle distant street/highway headlights & taillights creeping behind viaduct piers.
  const traffic: TrafficLightSpec[] = [];
  const trafficCount = horizon.isCompact ? 10 : 22;
  for (let i = 0; i < trafficCount; i++) {
    const lane: "east" | "west" = i % 2 === 0 ? "east" : "west";
    traffic.push({
      xOffset: rng(),
      lane,
      speed: 22 + rng() * 26,
      size: (1.0 + rng() * 0.9) * s,
      alpha: 0.48 + rng() * 0.42,
    });
  }

  const highPlane: HighPlaneSpec = {
    yRatio: horizon.isCompact ? 0.16 : 0.14,
    speed: 9.5,
    phase: 0.34,
    direction: 1,
  };

  // Viaduct piers & overhead catenary poles evenly spaced across viewport.
  const pierSpacing = (horizon.isCompact ? 115 : 158) * s;
  const viaductPiersX: number[] = [];
  for (let px = pierSpacing * 0.48; px < width + 20; px += pierSpacing) {
    viaductPiersX.push(px);
  }
  const poleSpacing = (horizon.isCompact ? 82 : 108) * s;
  const catenaryPolesX: number[] = [];
  for (let cx = poleSpacing * 0.35; cx < width + 40; cx += poleSpacing) {
    catenaryPolesX.push(cx);
  }

  // Layered drifting volumetric FBM clouds (larger majestic silhouettes).
  const clouds: CloudSpec[] = [];
  const cloudDefs: Array<{ layer: CloudSpec["layer"]; count: number; minY: number; maxY: number; w: number; h: number; sp: number; op: number }> = [
    { layer: "back", count: horizon.isCompact ? 3 : 6, minY: 0.16, maxY: 0.40, w: 268, h: 74, sp: 3.8, op: 0.68 },
    { layer: "mid", count: horizon.isCompact ? 3 : 5, minY: 0.13, maxY: 0.33, w: 224, h: 66, sp: 6.4, op: 0.84 },
    { layer: "front", count: horizon.isCompact ? 2 : 3, minY: 0.09, maxY: 0.24, w: 210, h: 40, sp: 9.8, op: 0.48 },
  ];
  for (const def of cloudDefs) {
    for (let i = 0; i < def.count; i++) {
      clouds.push({
        layer: def.layer,
        xOffset: (i + rng() * 0.55) / def.count,
        yRatio: lerp(def.minY, def.maxY, rng()),
        width: def.w * (0.78 + rng() * 0.5) * s,
        height: def.h * (0.8 + rng() * 0.42) * s,
        speed: def.sp * (0.82 + rng() * 0.36),
        opacity: def.op * (0.8 + rng() * 0.28),
        seed: rng() * 1000,
        variant: (i % 3) as 0 | 1 | 2,
      });
    }
  }

  // Multi-magnitude twinkling starfield for night mode.
  const stars: StarSpec[] = [];
  const starCount = horizon.isCompact ? 46 : Math.min(130, Math.round(width * 0.075));
  for (let i = 0; i < starCount; i++) {
    const pick = rng();
    stars.push({
      xRatio: rng(),
      yRatio: Math.pow(rng(), 1.35) * 0.58,
      radius: pick < 0.72 ? 0.65 + rng() * 0.45 : pick < 0.93 ? 1.1 + rng() * 0.5 : 1.7 + rng() * 0.35,
      alpha: 0.35 + rng() * 0.65,
      twinklePhase: rng() * Math.PI * 2,
      twinkleSpeed: 0.7 + rng() * 2.1,
      hue: pick < 0.68 ? "white" : pick < 0.86 ? "blue" : "gold",
    });
  }

  // Small distant flock of dusk birds.
  const birds: BirdSpec[] = [];
  const birdCount = horizon.isCompact ? 5 : 8;
  for (let i = 0; i < birdCount; i++) {
    birds.push({
      xOffset: 0.48 + (i - birdCount * 0.5) * 0.024 + (rng() - 0.5) * 0.015,
      yRatio: 0.26 + (rng() - 0.5) * 0.14,
      speed: 14 + rng() * 8,
      wingPhase: rng() * Math.PI * 2,
      wingSpeed: 4.4 + rng() * 1.8,
      scale: (0.72 + rng() * 0.55) * s,
      driftAmp: 3 + rng() * 5,
    });
  }

  // Drifting warm fireflies near the terrace corners in night mode.
  const fireflies: FireflySpec[] = [];
  const fireflyCount = horizon.isCompact ? 8 : 16;
  for (let i = 0; i < fireflyCount; i++) {
    const onLeft = i % 2 === 0;
    fireflies.push({
      anchorXRatio: onLeft ? 0.02 + rng() * 0.16 : 0.82 + rng() * 0.16,
      anchorYRatio: 0.58 + rng() * 0.24,
      radiusX: (10 + rng() * 22) * s,
      radiusY: (6 + rng() * 14) * s,
      speed: 0.35 + rng() * 0.45,
      phase: rng() * Math.PI * 2,
      glowPhase: rng() * Math.PI * 2,
      size: (1.2 + rng() * 1.3) * s,
    });
  }

  // Drifting translucent mist ribbons between mountain, far city, and viaduct.
  const mist: MistRibbon[] = [];
  const mistLayers: Array<{ layer: MistRibbon["layer"]; count: number; yMin: number; yMax: number; sp: number; alpha: number }> = [
    { layer: "back", count: 5, yMin: 0.53, yMax: 0.63, sp: 6.5, alpha: 0.22 },
    { layer: "mid", count: 5, yMin: 0.64, yMax: 0.74, sp: 10.5, alpha: 0.18 },
    { layer: "low", count: 4, yMin: 0.76, yMax: 0.87, sp: 13.5, alpha: 0.24 },
  ];
  for (const ml of mistLayers) {
    for (let i = 0; i < ml.count; i++) {
      mist.push({
        layer: ml.layer,
        xOffset: (i + rng() * 0.4) / ml.count,
        yRatio: lerp(ml.yMin, ml.yMax, rng()),
        width: (260 + rng() * 220) * s,
        height: (36 + rng() * 28) * s,
        speed: ml.sp * (0.8 + rng() * 0.4),
        alpha: ml.alpha * (0.75 + rng() * 0.45),
      });
    }
  }

  // Soft sunlit floating dust motes (dusk mode).
  const dustMotes: DustMote[] = [];
  const moteCount = horizon.isCompact ? 12 : 24;
  for (let i = 0; i < moteCount; i++) {
    dustMotes.push({
      xRatio: rng(),
      yRatio: 0.2 + rng() * 0.62,
      speedX: 3 + rng() * 5,
      speedY: -1.5 + rng() * 3,
      phase: rng() * Math.PI * 2,
      size: (0.9 + rng() * 1.4) * s,
      alpha: 0.2 + rng() * 0.4,
    });
  }

  // Foreground terrace balconies framing far left & far right edges only.
  const terraceWidth = horizon.isCompact ? Math.min(64, width * 0.16) : Math.min(182, width * 0.125);
  const terraces: TerraceCorner[] = [
    {
      side: "left",
      width: terraceWidth,
      ledgeTopY: height * (horizon.isCompact ? 0.78 : 0.79),
      ledgeOuterTopY: height * (horizon.isCompact ? 0.71 : 0.715),
      parapetWidth: terraceWidth * 0.42,
      pots: [
        {
          xOffset: terraceWidth * 0.24,
          radius: 9.5 * s,
          height: 15 * s,
          stems: buildFoliageCluster(rng, horizon.isCompact ? 5 : 7, "palm", 16 * s, s),
        },
        {
          xOffset: terraceWidth * 0.64,
          radius: 8 * s,
          height: 12 * s,
          stems: buildFoliageCluster(rng, horizon.isCompact ? 4 : 6, "bush", 14 * s, s * 0.95),
        },
      ],
      vines: buildFoliageCluster(rng, horizon.isCompact ? 3 : 5, "vine", terraceWidth * 0.56, s),
      fairyLightCount: horizon.isCompact ? 5 : 9,
      fairySag: 13 * s,
    },
    {
      side: "right",
      width: terraceWidth,
      ledgeTopY: height * (horizon.isCompact ? 0.77 : 0.78),
      ledgeOuterTopY: height * (horizon.isCompact ? 0.695 : 0.70),
      parapetWidth: terraceWidth * 0.42,
      pots: [
        {
          xOffset: terraceWidth * 0.34,
          radius: 8 * s,
          height: 12 * s,
          stems: buildFoliageCluster(rng, horizon.isCompact ? 4 : 6, "bush", 14 * s, s * 0.95),
        },
        {
          xOffset: terraceWidth * 0.74,
          radius: 10 * s,
          height: 16 * s,
          stems: buildFoliageCluster(rng, horizon.isCompact ? 5 : 7, "palm", 16 * s, s),
        },
      ],
      vines: buildFoliageCluster(rng, horizon.isCompact ? 3 : 5, "vine", terraceWidth * 0.54, s),
      fairyLightCount: horizon.isCompact ? 5 : 9,
      fairySag: 14 * s,
    },
  ];

  return {
    horizon,
    ridges,
    farBuildings,
    subBuildings,
    midBuildings,
    canopy,
    traffic,
    highPlane,
    viaductPiersX,
    catenaryPolesX,
    clouds,
    stars,
    birds,
    fireflies,
    terraces,
    mist,
    dustMotes,
  };
}
