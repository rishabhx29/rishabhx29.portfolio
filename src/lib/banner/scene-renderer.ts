import { type CloudSpriteEntry, buildVolumetricCloudSprite } from "./cloud-sprites";
import {
  type BirdSpec,
  type CloudSpec,
  type SceneLayout,
  type ShootingStar,
  type ThemePalette,
  DUSK_PALETTE,
  NIGHT_PALETTE,
  clamp,
  interpolatePalette,
  lerp,
  mixColor,
  rgba,
} from "./scene-math";
import { disposeTrainCaches, drawDetailedViaductAndTrains } from "./train-renderer";

export interface RenderState {
  time: number;
  nightFactor: number;
  parallaxX: number;
  parallaxY: number;
  breezeGust: number;
  pointerX: number;
  pointerY: number;
  shootingStars: readonly ShootingStar[];
  birdBurstTime: number;
}

export interface SkylineAssets {
  dusk: HTMLImageElement | null;
  night: HTMLImageElement | null;
}

interface BeaconAnchor {
  nx: number;
  ny: number;
  phase: number;
  speed: number;
  side: "left" | "center" | "right";
}

// Measured directly from the extracted 1344×437 skyline matte spire tips.
const SKYLINE_BEACONS: readonly BeaconAnchor[] = [
  { nx: 0.1622, ny: 0.0549, phase: 0.0, speed: 2.0, side: "left" },
  { nx: 0.1034, ny: 0.2334, phase: 2.1, speed: 1.7, side: "left" },
  { nx: 0.7999, ny: 0.1899, phase: 4.3, speed: 2.2, side: "right" },
];

export class LivingBannerRenderer {
  private moonCanvas: HTMLCanvasElement | null = null;
  private duskCloudSprites = new Map<string, CloudSpriteEntry>();
  private nightCloudSprites = new Map<string, CloudSpriteEntry>();
  private assets: SkylineAssets = { dusk: null, night: null };

  constructor(private readonly ctx: CanvasRenderingContext2D) {}

  public setSkylineAssets(assets: SkylineAssets): void {
    this.assets = assets;
  }

  private ensureMoonCanvas(radius: number): HTMLCanvasElement | null {
    const target = Math.max(24, Math.ceil(radius * 3));
    if (this.moonCanvas && this.moonCanvas.width === target) return this.moonCanvas;
    const off = document.createElement("canvas");
    off.width = target;
    off.height = target;
    const mctx = off.getContext("2d");
    if (!mctx) return null;

    const cx = target * 0.5;
    const cy = target * 0.5;
    const grad = mctx.createRadialGradient(
      cx - radius * 0.25,
      cy - radius * 0.25,
      radius * 0.1,
      cx,
      cy,
      radius,
    );
    grad.addColorStop(0, "rgba(255, 253, 246, 1)");
    grad.addColorStop(0.75, "rgba(232, 238, 250, 0.98)");
    grad.addColorStop(1, "rgba(196, 208, 232, 0.92)");
    mctx.fillStyle = grad;
    mctx.beginPath();
    mctx.arc(cx, cy, radius, 0, Math.PI * 2);
    mctx.fill();

    mctx.fillStyle = "rgba(166, 178, 206, 0.28)";
    mctx.beginPath();
    mctx.arc(cx - radius * 0.34, cy + radius * 0.16, radius * 0.19, 0, Math.PI * 2);
    mctx.arc(cx - radius * 0.18, cy - radius * 0.32, radius * 0.12, 0, Math.PI * 2);
    mctx.arc(cx - radius * 0.42, cy - radius * 0.08, radius * 0.09, 0, Math.PI * 2);
    mctx.fill();

    mctx.globalCompositeOperation = "destination-out";
    mctx.fillStyle = "rgba(0,0,0,1)";
    mctx.beginPath();
    mctx.arc(cx + radius * 0.44, cy - radius * 0.18, radius * 0.92, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = "source-over";

    this.moonCanvas = off;
    return off;
  }

  private cloudKey(spec: CloudSpec): string {
    return `${spec.variant}-${spec.layer}-${Math.round(spec.width / 8) * 8}`;
  }

  private getCloudSprite(
    spec: CloudSpec,
    isNight: boolean,
    create = false,
  ): CloudSpriteEntry | null {
    const cache = isNight ? this.nightCloudSprites : this.duskCloudSprites;
    const key = this.cloudKey(spec);
    const cached = cache.get(key);
    if (cached) return cached;
    if (!create) return null;

    const entry = buildVolumetricCloudSprite(
      spec,
      isNight ? NIGHT_PALETTE : DUSK_PALETTE,
      isNight ? 1 : 0,
    );
    if (entry) cache.set(key, entry);
    return entry;
  }

  /**
   * Builds at most `budget` missing volumetric sprites for the active theme.
   * Spreading this across animation frames keeps the first long task under
   * Lighthouse's 50ms TBT threshold on throttled mobile CPUs.
   */
  public warmCloudSprites(
    layout: SceneLayout,
    nightFactor: number,
    budget = 1,
  ): boolean {
    const night = clamp(nightFactor, 0, 1);
    const needDusk = night < 0.98;
    const needNight = night > 0.02;
    let remaining = budget;

    const fill = (isNight: boolean) => {
      if (remaining <= 0) return;
      for (const cloud of layout.clouds) {
        if (remaining <= 0) return;
        if (this.getCloudSprite(cloud, isNight, false)) continue;
        this.getCloudSprite(cloud, isNight, true);
        remaining -= 1;
      }
    };

    if (needDusk) fill(false);
    if (needNight) fill(true);

    if (remaining < budget) return false;

    return layout.clouds.every((cloud) => {
      const duskReady = !needDusk || Boolean(this.getCloudSprite(cloud, false, false));
      const nightReady = !needNight || Boolean(this.getCloudSprite(cloud, true, false));
      return duskReady && nightReady;
    });
  }

  public dispose(): void {
    this.duskCloudSprites.clear();
    this.nightCloudSprites.clear();
    this.moonCanvas = null;
    disposeTrainCaches();
  }

  public render(layout: SceneLayout, state: RenderState): void {
    const ctx = this.ctx;
    const { width, height } = layout.horizon;
    const night = clamp(state.nightFactor, 0, 1);
    const dusk = 1 - night;
    const palette = interpolatePalette(night);

    ctx.clearRect(0, 0, width, height);

    // 1. Sky atmosphere: stars/Milky Way (night), Rayleigh glow, sun/moon
    if (night > 0.01) {
      this.drawMilkyWayAndStars(layout, state, night);
    }
    this.drawHorizonAtmosphere(layout, palette, night, state.parallaxX, state.parallaxY);
    if (dusk > 0.01) {
      this.drawSun(layout, palette, dusk, night, state.time, state.parallaxX, state.parallaxY);
    }
    if (night > 0.12) {
      this.drawMoon(layout, palette, clamp((night - 0.12) / 0.78, 0, 1), state.parallaxX, state.parallaxY);
    }

    // 2. Soft smoky drifting Beer-Lambert vapor clouds behind the skyline
    this.drawClouds(layout, "back", state.time, state.parallaxX * 0.22, state.parallaxY * 0.14, night);
    this.drawClouds(layout, "mid", state.time, state.parallaxX * 0.34, state.parallaxY * 0.2, night);
    this.drawClouds(layout, "front", state.time, state.parallaxX * 0.44, state.parallaxY * 0.24, night);

    // 3. Soft sunlit mist veil behind the valley hills
    this.drawMist(layout, palette, "back", state.time, state.parallaxX * 0.35, dusk);

    // 4. Photorealistic pixel-aligned architectural skyline (dusk <-> night cross-fade)
    this.drawPhotorealSkyline(layout, state, palette, night);

    // 5. Distant dusk birds gliding above the valley
    if (dusk > 0.02) {
      this.drawBirds(layout, palette, dusk, state);
    }

    // 6. Subtle valley mist hugging the lower apartments behind the viaduct
    this.drawMist(layout, palette, "mid", state.time, state.parallaxX * 0.56, dusk);

    // 7. Ultra-detailed concrete viaduct, precision catenary & articulated commuter trains
    drawDetailedViaductAndTrains({
      ctx,
      width,
      height,
      deckLeftY: layout.horizon.viaductLeftY + state.parallaxY * 0.56,
      deckRightY: layout.horizon.viaductRightY + state.parallaxY * 0.56,
      piersX: layout.viaductPiersX,
      polesX: layout.catenaryPolesX,
      palette,
      night,
      time: state.time,
      s: layout.horizon.sceneScale,
      px: state.parallaxX * 0.88,
    });

    // 8. Low atmospheric mist blending the viaduct piers effortlessly into the page canvas
    this.drawMist(layout, palette, "low", state.time, state.parallaxX * 1.0, dusk);

    // 9. Gentle edge vignette. Film grain is skipped — the 128² pattern blit
    // on a full banner each frame is measurable TBT on throttled mobile CPUs
    // and invisible at banner scale.
    this.drawEdgeVignette(width, height, night);
  }

  private drawHorizonAtmosphere(
    layout: SceneLayout,
    palette: ThemePalette,
    night: number,
    px: number,
    py: number,
  ): void {
    const ctx = this.ctx;
    const { width, height, sunX, sunY } = layout.horizon;

    const band = ctx.createLinearGradient(0, height * 0.22, 0, height * 0.86);
    band.addColorStop(0, rgba(palette.horizonGlow, 0));
    band.addColorStop(0.55, rgba(palette.horizonGlow, lerp(0.14, 0.06, night)));
    band.addColorStop(1, rgba(palette.horizonGlow, lerp(0.24, 0.12, night)));
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, width, height);

    const cx = width * sunX + px * 0.14;
    const cy = height * sunY + py * 0.1;
    const r = Math.max(width * 0.46, height * 1.5);
    const grad = ctx.createRadialGradient(cx, cy, height * 0.05, cx, cy, r);
    grad.addColorStop(0, rgba(palette.horizonGlow, lerp(0.32, 0.18, night)));
    grad.addColorStop(0.45, rgba(palette.horizonGlow, lerp(0.12, 0.06, night)));
    grad.addColorStop(1, rgba(palette.horizonGlow, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Warm city light-pollution domes behind flanking skyscraper clusters at night.
    if (night > 0.08) {
      for (const domeX of [0.16, 0.82]) {
        const dx = width * domeX + px * 0.35;
        const dy = height * 0.66;
        const dr = Math.min(280, width * 0.25);
        const dg = ctx.createRadialGradient(dx, dy, 8, dx, dy, dr);
        dg.addColorStop(0, `rgba(224, 152, 92, ${(0.11 * night).toFixed(3)})`);
        dg.addColorStop(0.5, `rgba(148, 108, 102, ${(0.05 * night).toFixed(3)})`);
        dg.addColorStop(1, "rgba(148, 108, 102, 0)");
        ctx.fillStyle = dg;
        ctx.fillRect(dx - dr, dy - dr, dr * 2, dr * 1.4);
      }
    }
  }

  private drawMilkyWayAndStars(
    layout: SceneLayout,
    state: RenderState,
    night: number,
  ): void {
    const ctx = this.ctx;
    const { width, height } = layout.horizon;
    const { time, parallaxX, parallaxY, shootingStars } = state;

    ctx.save();
    ctx.save();
    ctx.translate(width * 0.44 + parallaxX * 0.05, height * 0.16);
    ctx.rotate(-0.2);
    const mw = ctx.createRadialGradient(0, 0, 10, 0, 0, width * 0.42);
    mw.addColorStop(0, `rgba(168, 186, 224, ${(0.07 * night).toFixed(3)})`);
    mw.addColorStop(0.5, `rgba(128, 146, 192, ${(0.025 * night).toFixed(3)})`);
    mw.addColorStop(1, "rgba(128, 146, 192, 0)");
    ctx.scale(1, 0.22);
    ctx.fillStyle = mw;
    ctx.beginPath();
    ctx.arc(0, 0, width * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (const s of layout.stars) {
      const twinkle = 0.62 + 0.38 * Math.sin(time * s.twinkleSpeed + s.twinklePhase);
      const a = s.alpha * twinkle * night;
      if (a < 0.03) continue;
      const sx = s.xRatio * width + parallaxX * 0.08;
      const sy = s.yRatio * height + parallaxY * 0.06;
      const color =
        s.hue === "gold"
          ? "255, 236, 198"
          : s.hue === "blue"
            ? "204, 224, 255"
            : "248, 250, 255";

      ctx.fillStyle = `rgba(${color}, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.fill();

      if (s.radius > 1.55 && twinkle > 0.85) {
        const sp = s.radius * 3.0;
        ctx.strokeStyle = `rgba(${color}, ${(a * 0.45).toFixed(3)})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(sx - sp, sy);
        ctx.lineTo(sx + sp, sy);
        ctx.moveTo(sx, sy - sp);
        ctx.lineTo(sx, sy + sp);
        ctx.stroke();
      }
    }

    for (const st of shootingStars) {
      const progress = clamp(st.life / st.maxLife, 0, 1);
      const fade = Math.sin(progress * Math.PI);
      const speedLen = Math.hypot(st.vx, st.vy) || 1;
      const nx = st.vx / speedLen;
      const ny = st.vy / speedLen;
      const tailX = st.x - nx * st.length;
      const tailY = st.y - ny * st.length;

      const grad = ctx.createLinearGradient(tailX, tailY, st.x, st.y);
      grad.addColorStop(0, "rgba(255, 250, 236, 0)");
      grad.addColorStop(0.65, `rgba(226, 236, 255, ${(fade * 0.48 * night).toFixed(3)})`);
      grad.addColorStop(1, `rgba(255, 252, 240, ${(fade * 0.96 * night).toFixed(3)})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(st.x, st.y);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 248, ${(fade * night).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSun(
    layout: SceneLayout,
    palette: ThemePalette,
    dusk: number,
    night: number,
    time: number,
    px: number,
    py: number,
  ): void {
    const ctx = this.ctx;
    const { width, height, sunX, sunY, sceneScale } = layout.horizon;
    const cx = width * sunX + px * 0.16;
    const cy = height * (sunY + night * 0.24) + py * 0.12;
    const radius = 28 * sceneScale;

    ctx.save();
    ctx.globalAlpha = dusk;

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 9; i++) {
      const angle = -Math.PI * 0.92 + i * 0.21 + Math.sin(time * 0.07 + i) * 0.02;
      const rayLen = height * (1.0 + (i % 2) * 0.34);
      const halfSpread = 0.042 + (i % 3) * 0.012;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle - halfSpread) * rayLen, Math.sin(angle - halfSpread) * rayLen);
      ctx.lineTo(Math.cos(angle + halfSpread) * rayLen, Math.sin(angle + halfSpread) * rayLen);
      ctx.closePath();
      const rg = ctx.createRadialGradient(0, 0, radius * 0.7, 0, 0, rayLen);
      rg.addColorStop(0, rgba(palette.sunHalo, 0.08));
      rg.addColorStop(0.55, rgba(palette.sunHalo, 0.024));
      rg.addColorStop(1, rgba(palette.sunHalo, 0));
      ctx.fillStyle = rg;
      ctx.fill();
    }
    ctx.restore();

    const halo = ctx.createRadialGradient(cx, cy, radius * 0.22, cx, cy, radius * 5.0);
    halo.addColorStop(0, rgba(palette.sunCore, 0.85));
    halo.addColorStop(0.24, rgba(palette.sunHalo, 0.45));
    halo.addColorStop(0.58, rgba(palette.sunHalo, 0.13));
    halo.addColorStop(1, rgba(palette.sunHalo, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 5.0, 0, Math.PI * 2);
    ctx.fill();

    const disc = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    disc.addColorStop(0, "rgba(255, 253, 244, 0.99)");
    disc.addColorStop(0.74, rgba(palette.sunCore, 0.95));
    disc.addColorStop(1, rgba(palette.sunHalo, 0.6));
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawMoon(
    layout: SceneLayout,
    palette: ThemePalette,
    night: number,
    px: number,
    py: number,
  ): void {
    const ctx = this.ctx;
    const { width, height, moonX, moonY, sceneScale } = layout.horizon;
    const cx = width * moonX + px * 0.16;
    const cy = height * (moonY + (1 - night) * 0.2) + py * 0.12;
    const radius = 17.5 * sceneScale;

    ctx.save();
    ctx.globalAlpha = night;

    const halo = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 5.2);
    halo.addColorStop(0, rgba(palette.moonCore, 0.36));
    halo.addColorStop(0.32, "rgba(176, 198, 236, 0.13)");
    halo.addColorStop(1, "rgba(176, 198, 236, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 5.2, 0, Math.PI * 2);
    ctx.fill();

    const moon = this.ensureMoonCanvas(radius);
    if (moon) {
      ctx.drawImage(moon, cx - moon.width * 0.5, cy - moon.height * 0.5);
    }
    ctx.restore();
  }

  private drawClouds(
    layout: SceneLayout,
    layer: CloudSpec["layer"],
    time: number,
    px: number,
    py: number,
    night: number,
  ): void {
    const ctx = this.ctx;
    const { width, height } = layout.horizon;
    const wrapMargin = 380;
    const span = width + wrapMargin * 2;
    const dusk = 1 - night;

    for (const c of layout.clouds) {
      if (c.layer !== layer) continue;
      const rawX = (c.xOffset * span + time * c.speed) % span;
      const x = rawX - wrapMargin + px;
      const y = c.yRatio * height + py;

      if (dusk > 0.02) {
        const sprite = this.getCloudSprite(c, false);
        if (sprite) {
          ctx.save();
          ctx.globalAlpha = c.opacity * dusk;
          ctx.drawImage(sprite.canvas, x - sprite.logicalW * 0.5, y - sprite.logicalH * 0.5, sprite.logicalW, sprite.logicalH);
          ctx.restore();
        }
      }
      if (night > 0.02) {
        const sprite = this.getCloudSprite(c, true);
        if (sprite) {
          ctx.save();
          ctx.globalAlpha = c.opacity * 0.62 * night;
          ctx.drawImage(sprite.canvas, x - sprite.logicalW * 0.5, y - sprite.logicalH * 0.5, sprite.logicalW, sprite.logicalH);
          ctx.restore();
        }
      }
    }
  }

  /**
   * Composites the photorealistic pixel-aligned dusk/night architectural skyline
   * with zero horizontal distortion on buildings:
   * - Mobile/narrow screens center-cover the panoramic vista.
   * - Desktop/ultrawide screens smoothly widen the open valley gap between the
   *   undistorted left and right architectural wings so spires, balconies, AND
   *   distant Sahyadri ridges frame the viewport naturally at any width.
   */
  private drawPhotorealSkyline(
    layout: SceneLayout,
    state: RenderState,
    palette: ThemePalette,
    night: number,
  ): void {
    const duskImg = this.assets.dusk;
    const nightImg = this.assets.night;
    if (!duskImg && !nightImg) return;

    const ref = duskImg ?? nightImg!;
    const natW = ref.naturalWidth || 1344;
    const natH = ref.naturalHeight || 437;
    const { width, height, sceneScale: s } = layout.horizon;
    const px = state.parallaxX * 0.58;
    const py = state.parallaxY * 0.36;
    const dusk = 1 - night;

    const drawPass = (img: HTMLImageElement, alpha: number) => {
      if (alpha <= 0.01) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.globalAlpha = alpha;

      const scaleY = height / (natH * 0.80);
      const drawH = natH * scaleY;
      const fullW = natW * scaleY;
      const dy = height - drawH * 0.84 + py;

      if (width <= fullW * 1.04) {
        // Narrow/mobile viewport: clean undistorted center cover.
        const drawW = Math.max(fullW, width * 1.05);
        const adjH = (drawW / natW) * natH;
        const dx = (width - drawW) * 0.5 + px;
        const adjY = height - adjH * 0.82 + py;
        ctx.drawImage(img, dx, adjY, drawW, adjH);
        ctx.restore();
        return;
      }

      // Desktop / ultrawide: draw center valley hills first, then crisp undistorted left & right wings.
      // Only the gentle misty hills stretch slightly — zero distortion on any building!
      const valleySx = natW * 0.34;
      const valleySw = natW * 0.32;
      const wingLeftSw = natW * 0.44;
      const wingRightSx = natW * 0.56;
      const wingRightSw = natW * 0.44;
      const leftDrawW = wingLeftSw * scaleY;
      const rightDrawW = wingRightSw * scaleY;

      // Center valley backdrop stretched subtly behind the two flanking wings.
      const valleyDestX = leftDrawW * 0.65 + px;
      const valleyDestW = Math.max(100, width - (leftDrawW + rightDrawW) * 0.65);
      ctx.drawImage(img, valleySx, 0, valleySw, natH, valleyDestX, dy, valleyDestW, drawH);

      // Left architectural wing (Art Deco spire + concrete apartments + glass towers).
      ctx.drawImage(img, 0, 0, wingLeftSw, natH, px - 14, dy, leftDrawW, drawH);

      // Right architectural wing (chamfered glass skyscrapers + spire + sandstone apartments).
      ctx.drawImage(img, wingRightSx, 0, wingRightSw, natH, width - rightDrawW + px + 14, dy, rightDrawW, drawH);

      ctx.restore();
    };

    if (duskImg && dusk > 0.01) drawPass(duskImg, dusk);
    if (nightImg && night > 0.01) drawPass(nightImg, night);

    // Subtle pulsing aviation beacons anchored to exact measured spire tips.
    const scaleY = height / (natH * 0.80);
    const drawH = natH * scaleY;
    const fullW = natW * scaleY;
    const dy = height - drawH * 0.84 + py;

    if (width > fullW * 1.04) {
      const wingRightSx = natW * 0.56;
      const rightDrawW = (natW - wingRightSx) * scaleY;

      for (const b of SKYLINE_BEACONS) {
        let bx: number;
        if (b.side === "left") {
          bx = px - 14 + b.nx * natW * scaleY;
        } else {
          bx = width - rightDrawW + px + 14 + (b.nx * natW - wingRightSx) * scaleY;
        }
        const by = dy + b.ny * drawH;
        const pulse = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(state.time * b.speed + b.phase), 3);
        this.drawBeacon(bx, by, palette.beaconColor, pulse * lerp(0.52, 0.95, night), s);
      }
    } else {
      const drawW = Math.max(fullW, width * 1.05);
      const adjH = (drawW / natW) * natH;
      const dx = (width - drawW) * 0.5 + px;
      const adjY = height - adjH * 0.82 + py;
      for (const b of SKYLINE_BEACONS) {
        const bx = dx + b.nx * drawW;
        const by = adjY + b.ny * adjH;
        const pulse = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(state.time * b.speed + b.phase), 3);
        this.drawBeacon(bx, by, palette.beaconColor, pulse * lerp(0.52, 0.95, night), s);
      }
    }
  }

  private drawBeacon(x: number, y: number, color: readonly [number, number, number], intensity: number, s: number): void {
    const ctx = this.ctx;
    const glowR = 6.2 * s;
    const g = ctx.createRadialGradient(x, y, 0.3, x, y, glowR);
    g.addColorStop(0, rgba(color, intensity * 0.9));
    g.addColorStop(0.35, rgba(color, intensity * 0.34));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = rgba([255, 214, 200], intensity);
    ctx.beginPath();
    ctx.arc(x, y, 1.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawMist(
    layout: SceneLayout,
    palette: ThemePalette,
    layer: "back" | "mid" | "low",
    time: number,
    px: number,
    dusk: number,
  ): void {
    const ctx = this.ctx;
    const { width, height } = layout.horizon;
    const span = width + 520;
    for (const m of layout.mist) {
      if (m.layer !== layer) continue;
      const rx = ((m.xOffset * span + time * m.speed) % span) - 260 + px;
      const ry = m.yRatio * height + Math.sin(time * 0.25 + m.xOffset * 12) * 3;
      const grad = ctx.createRadialGradient(rx, ry, m.height * 0.12, rx, ry, m.width * 0.55);
      const alpha = m.alpha * lerp(0.36, 0.72, dusk);
      grad.addColorStop(0, rgba(palette.mistTint, alpha));
      grad.addColorStop(0.55, rgba(palette.mistTint, alpha * 0.38));
      grad.addColorStop(1, rgba(palette.mistTint, 0));
      ctx.save();
      ctx.translate(rx, ry);
      ctx.scale(1, m.height / m.width);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, m.width * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawBirds(
    layout: SceneLayout,
    palette: ThemePalette,
    dusk: number,
    state: RenderState,
  ): void {
    const ctx = this.ctx;
    const { width, height } = layout.horizon;
    const span = width + 220;
    const burst = clamp((state.time - state.birdBurstTime) / 2.2, 0, 1);
    const burstActive = state.birdBurstTime > 0 && burst < 1;

    ctx.save();
    ctx.strokeStyle = rgba(palette.birdColor, 0.6 * dusk);
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";

    for (let i = 0; i < layout.birds.length; i++) {
      const b: BirdSpec = layout.birds[i];
      const bx = ((b.xOffset * span + state.time * b.speed) % span) - 110 + state.parallaxX * 0.4;
      let by =
        b.yRatio * height +
        Math.sin(state.time * 0.6 + b.wingPhase) * b.driftAmp +
        state.parallaxY * 0.25;
      if (burstActive) {
        by -= Math.sin(burst * Math.PI) * (10 + (i % 3) * 8);
      }

      const flap = Math.sin(state.time * b.wingSpeed * (burstActive ? 1.8 : 1) + b.wingPhase);
      const wingW = 5.0 * b.scale;
      const wingH = (1.5 + flap * 2.4) * b.scale;
      ctx.beginPath();
      ctx.moveTo(bx - wingW, by - wingH);
      ctx.quadraticCurveTo(bx - wingW * 0.42, by - wingH * 0.55 - 1.1 * b.scale, bx, by);
      ctx.quadraticCurveTo(bx + wingW * 0.42, by - wingH * 0.55 - 1.1 * b.scale, bx + wingW, by - wingH);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawEdgeVignette(width: number, height: number, night: number): void {
    const ctx = this.ctx;
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.42,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.68,
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, `rgba(${mixColor([68, 52, 48], [6, 8, 14], night).join(", ")}, ${lerp(0.08, 0.2, night).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
}
