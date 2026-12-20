import { type CloudSpec, type ThemePalette, clamp, lerp, mixColor, mulberry32, smoothstep } from "./scene-math";

export interface CloudSpriteEntry {
  canvas: HTMLCanvasElement;
  logicalW: number;
  logicalH: number;
}

/** Smooth 2D quintic value noise with seeded permutation table. */
function makeNoise2D(seed: number): (x: number, y: number) => number {
  const rng = mulberry32(seed);
  const size = 64;
  const table = new Float32Array(size * size);
  for (let i = 0; i < table.length; i++) table[i] = rng();

  const sample = (ix: number, iy: number) => {
    const x = ((ix % size) + size) % size;
    const y = ((iy % size) + size) % size;
    return table[y * size + x];
  };

  return (x: number, y: number) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);

    const a = sample(x0, y0);
    const b = sample(x0 + 1, y0);
    const c = sample(x0, y0 + 1);
    const d = sample(x0 + 1, y0 + 1);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  };
}

function fbm(
  noise: (x: number, y: number) => number,
  x: number,
  y: number,
  octaves: number,
): number {
  let sum = 0;
  let amp = 0.54;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * freq, y * freq);
    norm += amp;
    freq *= 2.07;
    amp *= 0.48;
    const rx = x * 0.8 - y * 0.6;
    const ry = x * 0.6 + y * 0.8;
    x = rx;
    y = ry;
  }
  return sum / norm;
}

function envelopeAt(u: number, v: number, lobes: ReadonlyArray<{ cx: number; cy: number; rx: number; ry: number; w: number }>): number {
  // Smooth metaball-like sum avoids hard ridge creases between overlapping lobes.
  let energy = 0;
  for (const l of lobes) {
    const dx = (u - l.cx) / l.rx;
    const dy = (v - l.cy) / l.ry;
    const dist2 = dx * dx + dy * dy;
    if (dist2 < 2.2) {
      energy += Math.exp(-dist2 * 2.1) * l.w;
    }
  }
  return clamp(energy, 0, 1);
}

/**
 * Generates soft, smoky, domain-warped FBM vapor clouds using smooth
 * Beer-Lambert optical scattering — zero cutout edges, zero hollow outlines.
 */
export function buildVolumetricCloudSprite(
  spec: CloudSpec,
  palette: ThemePalette,
  nightFactor: number,
): CloudSpriteEntry | null {
  // Soft vapor sprites are drawn with bilinear filtering, so ~0.55x resolution
  // looks identical/softer while cutting pixel count by ~3.6x.
  const resScale = 0.55;
  const pad = 34;
  const logicalW = Math.ceil(spec.width + pad * 2);
  const logicalH = Math.ceil(spec.height + pad * 2);
  const cw = Math.max(64, Math.round(logicalW * resScale));
  const ch = Math.max(32, Math.round(logicalH * resScale));

  const off = document.createElement("canvas");
  off.width = cw;
  off.height = ch;
  const ctx = off.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(cw, ch);
  const data = img.data;
  const noise = makeNoise2D(Math.floor(spec.seed * 137) + spec.variant * 1013 + 31);
  const warpNoise = makeNoise2D(Math.floor(spec.seed * 71) + spec.variant * 577 + 89);
  const isWispy = spec.layer === "front" || spec.variant === 2;
  const night = clamp(nightFactor, 0, 1);

  // Direction toward low setting sun (dusk) or upper-right moon (night).
  const sunDx = lerp(0.32, 0.22, night);
  const sunDy = lerp(0.38, -0.3, night);

  const shadowCol = mixColor(palette.cloudShadow, [52, 58, 86], lerp(0.08, 0.28, night));
  const midCol = palette.cloudBody;
  const litCol = mixColor(palette.cloudLit, [255, 244, 224], lerp(0.42, 0.1, night));

  const lobes =
    spec.variant === 0
      ? [
          { cx: 0.24, cy: 0.60, rx: 0.22, ry: 0.26, w: 0.62 },
          { cx: 0.43, cy: 0.48, rx: 0.25, ry: 0.34, w: 0.78 },
          { cx: 0.61, cy: 0.46, rx: 0.24, ry: 0.34, w: 0.72 },
          { cx: 0.77, cy: 0.60, rx: 0.21, ry: 0.25, w: 0.56 },
        ]
      : spec.variant === 1
        ? [
            { cx: 0.27, cy: 0.58, rx: 0.23, ry: 0.26, w: 0.62 },
            { cx: 0.50, cy: 0.44, rx: 0.27, ry: 0.36, w: 0.80 },
            { cx: 0.73, cy: 0.58, rx: 0.22, ry: 0.26, w: 0.58 },
          ]
        : [
            { cx: 0.22, cy: 0.54, rx: 0.22, ry: 0.18, w: 0.52 },
            { cx: 0.50, cy: 0.50, rx: 0.34, ry: 0.22, w: 0.68 },
            { cx: 0.78, cy: 0.54, rx: 0.22, ry: 0.18, w: 0.50 },
          ];

  // Low-frequency domain-warped density evaluation -> silky swirling smoke wisps.
  const evalSmoke = (u: number, v: number): number => {
    const edgeFade =
      smoothstep(0.0, 0.22, u) *
      smoothstep(1.0, 0.78, u) *
      smoothstep(0.0, 0.22, v) *
      smoothstep(1.0, 0.80, v);
    if (edgeFade <= 0.002) return 0;

    const env = envelopeAt(u, v, lobes) * edgeFade;
    if (env <= 0.008) return 0;

    // Gentle curl-like smoke advection pulls cloud filaments smoothly along wind direction.
    const sx = isWispy ? 5.0 : 3.2;
    const sy = isWispy ? 2.6 : 2.8;
    const wx = (fbm(warpNoise, u * sx * 0.7, v * sy * 0.7, 3) - 0.5) * (isWispy ? 0.24 : 0.15);
    const wy = (fbm(warpNoise, u * sx * 0.7 + 4.7, v * sy * 0.7 + 2.3, 3) - 0.5) * (isWispy ? 0.14 : 0.11);

    const n = fbm(noise, (u + wx + (0.6 - v) * (isWispy ? 0.35 : 0.16)) * sx, (v + wy) * sy, 5);
    // Wide soft smoke ramp — never clips into a hard sticker silhouette!
    const vapor = smoothstep(0.26, 0.84, env * (0.48 + n * 1.15));
    // Softly feather bottom condensation zone instead of hard clipping.
    const bottomSoft = isWispy ? 1 : smoothstep(0.92, 0.62, v);
    return vapor * bottomSoft;
  };

  // Lightweight shadow density evaluation (no domain warp, 2 octaves) avoids
  // running 3 extra 11-octave warped FBM passes per pixel during first paint.
  const evalShadow = (u: number, v: number): number => {
    const edgeFade =
      smoothstep(0.0, 0.22, u) *
      smoothstep(1.0, 0.78, u) *
      smoothstep(0.0, 0.22, v) *
      smoothstep(1.0, 0.80, v);
    if (edgeFade <= 0.002) return 0;

    const env = envelopeAt(u, v, lobes) * edgeFade;
    if (env <= 0.008) return 0;

    const sx = isWispy ? 5.0 : 3.2;
    const sy = isWispy ? 2.6 : 2.8;
    const n = fbm(noise, u * sx, v * sy, 2);
    const vapor = smoothstep(0.26, 0.84, env * (0.48 + n * 1.15));
    const bottomSoft = isWispy ? 1 : smoothstep(0.92, 0.62, v);
    return vapor * bottomSoft;
  };

  for (let y = 0; y < ch; y++) {
    const v = y / (ch - 1);
    for (let x = 0; x < cw; x++) {
      const u = x / (cw - 1);
      const d = evalSmoke(u, v);
      if (d <= 0.005) continue;

      // Multi-step Beer-Lambert optical scattering toward sun/moon (no hollow outline!).
      const s1 = evalShadow(u + sunDx * 0.06, v + sunDy * 0.06);
      const s2 = evalShadow(u + sunDx * 0.14, v + sunDy * 0.14);
      const s3 = evalShadow(u + sunDx * 0.24, v + sunDy * 0.24);
      const opticalDepth = s1 * 0.52 + s2 * 0.32 + s3 * 0.16;
      const transmittance = Math.exp(-opticalDepth * lerp(1.55, 2.05, night));

      // Warm golden-cream bounce along thin sunlit edges & underside in dusk mode.
      const scatter = clamp(transmittance * 0.85 + (1 - d) * 0.15, 0, 1);
      let rgb = mixColor(shadowCol, midCol, smoothstep(0.15, 0.78, scatter));
      rgb = mixColor(rgb, litCol, Math.pow(scatter, 1.9) * lerp(0.84, 0.44, night));

      // Soft smoky translucent falloff so clouds breathe like mist & vapor.
      const alpha = Math.pow(d, isWispy ? 1.85 : 1.55) * (isWispy ? 0.56 : lerp(0.76, 0.46, night));
      const idx = (y * cw + x) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = Math.round(clamp(alpha, 0, 1) * 255);
    }
  }

  ctx.putImageData(img, 0, 0);
  return { canvas: off, logicalW, logicalH };
}
