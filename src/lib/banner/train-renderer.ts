import {
  type ThemePalette,
  computeTrainState,
  lerp,
  mixColor,
  mulberry32,
  rgba,
} from "./scene-math";

let concretePattern: CanvasPattern | null = null;

function ensureConcretePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (concretePattern) return concretePattern;
  const off = document.createElement("canvas");
  off.width = 64;
  off.height = 32;
  const cctx = off.getContext("2d");
  if (!cctx) return null;
  const img = cctx.createImageData(64, 32);
  const rng = mulberry32(44201);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 120 + Math.floor((rng() - 0.5) * 44);
    img.data[i] = v;
    img.data[i + 1] = v - 1;
    img.data[i + 2] = v - 3;
    img.data[i + 3] = 20 + Math.floor(rng() * 18);
  }
  cctx.putImageData(img, 0, 0);
  concretePattern = ctx.createPattern(off, "repeat");
  return concretePattern;
}

export function disposeTrainCaches(): void {
  concretePattern = null;
}

export interface ViaductDrawParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  deckLeftY: number;
  deckRightY: number;
  piersX: readonly number[];
  polesX: readonly number[];
  palette: ThemePalette;
  night: number;
  time: number;
  s: number;
  px: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawDetailedViaductAndTrains(p: ViaductDrawParams): void {
  const { ctx, width, height, deckLeftY, deckRightY, piersX, polesX, palette, night, time, s, px } = p;
  const deckH = 16 * s;
  const yAt = (x: number) => lerp(deckLeftY, deckRightY, (x - px) / Math.max(1, width));

  // 1. Concrete Y-piers with bearing pads, fluting, & soft underside occlusion.
  for (const rawX of piersX) {
    const pierX = rawX + px;
    const topY = yAt(pierX) + deckH - 2;
    const halfW = 7.0 * s;

    // Elastomeric bearing pads under box girder.
    ctx.fillStyle = rgba(palette.viaductShade, 0.99);
    ctx.fillRect(pierX - halfW * 2.15, topY - 1.2 * s, halfW * 4.3, 3.6 * s);
    ctx.fillStyle = rgba([20, 22, 30], 0.55);
    ctx.fillRect(pierX - halfW * 1.45, topY - 1.2 * s, 3.2 * s, 2.2 * s);
    ctx.fillRect(pierX + halfW * 1.45 - 3.2 * s, topY - 1.2 * s, 3.2 * s, 2.2 * s);

    const pierGrad = ctx.createLinearGradient(0, topY, 0, height);
    pierGrad.addColorStop(0, rgba(palette.viaductShade, 0.99));
    pierGrad.addColorStop(0.55, rgba(palette.viaductDeck, 0.92));
    pierGrad.addColorStop(1, rgba(palette.mistTint, 0.14));
    ctx.fillStyle = pierGrad;
    ctx.beginPath();
    ctx.moveTo(pierX - halfW * 2.0, topY + 1.8 * s);
    ctx.lineTo(pierX + halfW * 2.0, topY + 1.8 * s);
    ctx.lineTo(pierX + halfW * 1.02, topY + 12.2 * s);
    ctx.lineTo(pierX + halfW * 0.88, height + 10);
    ctx.lineTo(pierX - halfW * 0.88, height + 10);
    ctx.lineTo(pierX - halfW * 1.02, topY + 12.2 * s);
    ctx.closePath();
    ctx.fill();

    // Sunlit bevel + opposite recessed shadow flute on pier column.
    ctx.fillStyle = rgba(palette.viaductTop, lerp(0.38, 0.18, night));
    ctx.fillRect(pierX - halfW * 0.86, topY + 12 * s, 2.0 * s, height - topY);
    ctx.fillStyle = rgba(palette.viaductShade, 0.35);
    ctx.fillRect(pierX + halfW * 0.45, topY + 12 * s, 2.0 * s, height - topY);
  }

  // 2. Precision catenary masts, cantilever braces, ceramic insulators & dropper hangers.
  const poleH = 31 * s;
  const wirePts: Array<{ x: number; y: number }> = [];
  const poleXs: number[] = [];
  for (const rawX of polesX) {
    const mx = rawX + px;
    poleXs.push(mx);
    const baseY = yAt(mx);
    const topY = baseY - poleH;
    wirePts.push({ x: mx, y: topY + 3 * s });

    // H-beam mast with faint sunlit rim.
    ctx.strokeStyle = rgba(palette.viaductShade, 0.84);
    ctx.lineWidth = Math.max(1.1, 1.8 * s);
    ctx.beginPath();
    ctx.moveTo(mx, baseY);
    ctx.lineTo(mx, topY);
    ctx.stroke();

    ctx.strokeStyle = rgba(palette.midCityRim, lerp(0.28, 0.12, night));
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(mx - 0.8 * s, baseY);
    ctx.lineTo(mx - 0.8 * s, topY + 2 * s);
    ctx.stroke();

    // Cantilever registration arm + diagonal strut.
    ctx.strokeStyle = rgba(palette.viaductShade, 0.8);
    ctx.lineWidth = Math.max(0.8, 1.05 * s);
    ctx.beginPath();
    ctx.moveTo(mx - 5.2 * s, topY + 3 * s);
    ctx.lineTo(mx + 6.0 * s, topY + 3 * s);
    ctx.moveTo(mx, topY + 9.5 * s);
    ctx.lineTo(mx + 5.6 * s, topY + 3.2 * s);
    ctx.moveTo(mx, topY + 6.8 * s);
    ctx.lineTo(mx - 4.4 * s, topY + 3.1 * s);
    ctx.stroke();

    // Ribbed porcelain insulator stacks.
    ctx.fillStyle = rgba(mixColor(palette.midCityRim, [226, 232, 240], 0.4), 0.72);
    ctx.fillRect(mx - 1.4 * s, topY + 2.0 * s, 2.8 * s, 1.3 * s);
    ctx.fillRect(mx + 1.8 * s, topY + 2.3 * s, 1.8 * s, 1.2 * s);
  }

  if (wirePts.length >= 2) {
    // Sagging messenger cable.
    ctx.strokeStyle = rgba(palette.viaductShade, lerp(0.5, 0.58, night));
    ctx.lineWidth = 0.82;
    ctx.beginPath();
    ctx.moveTo(wirePts[0].x, wirePts[0].y);
    for (let i = 1; i < wirePts.length; i++) {
      const a = wirePts[i - 1];
      const b = wirePts[i];
      ctx.quadraticCurveTo((a.x + b.x) * 0.5, (a.y + b.y) * 0.5 + 4.4 * s, b.x, b.y);
    }
    ctx.stroke();

    // Flat contact wire + evenly spaced vertical dropper wires.
    ctx.strokeStyle = rgba(palette.viaductShade, 0.36);
    ctx.lineWidth = 0.62;
    ctx.beginPath();
    ctx.moveTo(wirePts[0].x, wirePts[0].y + 5.6 * s);
    for (let i = 1; i < wirePts.length; i++) {
      const a = wirePts[i - 1];
      const b = wirePts[i];
      ctx.lineTo(b.x, b.y + 5.6 * s);
      for (let k = 1; k <= 4; k++) {
        const t = k / 5;
        const dx = lerp(a.x, b.x, t);
        const sagY =
          (1 - t) * (1 - t) * a.y +
          2 * (1 - t) * t * ((a.y + b.y) * 0.5 + 4.4 * s) +
          t * t * b.y;
        const contactY = lerp(a.y, b.y, t) + 5.6 * s;
        ctx.moveTo(dx, sagY);
        ctx.lineTo(dx, contactY);
      }
    }
    ctx.stroke();
  }

  // 3. Secondary distant westbound commuter train.
  const backTrain = computeTrainState(time, width, s, {
    cycleSeconds: 34,
    direction: -1,
    carCount: 4,
    timeOffset: 21,
  });
  if (backTrain.active) {
    drawArticulatedTrain(ctx, backTrain, yAt, poleXs, palette, night, s * 0.86, px, -3.4 * s, 0.78);
  }

  // 4. Primary hero articulated eastbound commuter train.
  const heroTrain = computeTrainState(time, width, s, {
    cycleSeconds: 24,
    direction: 1,
    carCount: 5,
    timeOffset: 8.6,
  });
  if (heroTrain.active) {
    drawArticulatedTrain(ctx, heroTrain, yAt, poleXs, palette, night, s, px, 0, 1);
  }

  // 5. Box-girder concrete viaduct deck with textured concrete grain & weathering.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-40, yAt(-40));
  ctx.lineTo(width + 40, yAt(width + 40));
  ctx.lineTo(width + 40, yAt(width + 40) + deckH);
  ctx.lineTo(-40, yAt(-40) + deckH);
  ctx.closePath();

  const deckGrad = ctx.createLinearGradient(0, Math.min(deckLeftY, deckRightY), 0, Math.max(deckLeftY, deckRightY) + deckH);
  deckGrad.addColorStop(0, rgba(palette.viaductTop, 0.99));
  deckGrad.addColorStop(0.22, rgba(palette.viaductDeck, 0.99));
  deckGrad.addColorStop(0.74, rgba(mixColor(palette.viaductDeck, palette.viaductShade, 0.55), 0.99));
  deckGrad.addColorStop(1, rgba(palette.viaductShade, 0.99));
  ctx.fillStyle = deckGrad;
  ctx.fill();

  const concrete = ensureConcretePattern(ctx);
  if (concrete) {
    ctx.clip();
    ctx.globalAlpha = lerp(0.55, 0.35, night);
    ctx.fillStyle = concrete;
    ctx.fillRect(-40, Math.min(deckLeftY, deckRightY) - 4, width + 80, deckH + 40);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Parapet coping shadow + expansion seams + drainage scuppers with faint moisture drips.
  ctx.strokeStyle = rgba(palette.viaductShade, 0.6);
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(-40, yAt(-40) + 3.4 * s);
  ctx.lineTo(width + 40, yAt(width + 40) + 3.4 * s);
  ctx.stroke();

  for (let x = 0; x < width + 40; x += 56 * s) {
    const sy = yAt(x);
    ctx.strokeStyle = rgba(palette.viaductShade, 0.38);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(x, sy + 2.6 * s);
    ctx.lineTo(x, sy + deckH);
    ctx.stroke();

    // Scupper + subtle weathered rain-drip streak below it.
    const scX = x + 28 * s;
    const scY = sy + 4.4 * s;
    ctx.fillStyle = rgba(palette.viaductShade, 0.62);
    ctx.fillRect(scX, scY, 2.4 * s, 1.5 * s);
    ctx.fillStyle = rgba(palette.viaductShade, 0.16);
    ctx.fillRect(scX + 0.3 * s, scY + 1.5 * s, 1.8 * s, 8.2 * s);
  }

  // Sunlit/moonlit top parapet edge.
  ctx.strokeStyle = rgba(palette.midCityRim, lerp(0.64, 0.36, night));
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-40, yAt(-40) + 0.5);
  ctx.lineTo(width + 40, yAt(width + 40) + 0.5);
  ctx.stroke();

  // Double-cable steel safety guardrail + vertical stanchion posts.
  ctx.strokeStyle = rgba(palette.viaductRail, 0.62);
  ctx.lineWidth = 0.72;
  ctx.beginPath();
  ctx.moveTo(-40, yAt(-40) - 3.0 * s);
  ctx.lineTo(width + 40, yAt(width + 40) - 3.0 * s);
  ctx.moveTo(-40, yAt(-40) - 1.5 * s);
  ctx.lineTo(width + 40, yAt(width + 40) - 1.5 * s);
  for (let x = 0; x < width + 40; x += 16 * s) {
    const sy = yAt(x);
    ctx.moveTo(x, sy);
    ctx.lineTo(x, sy - 3.0 * s);
  }
  ctx.stroke();

  // Warm ambient light cast by passing hero train onto the parapet lip & steel rail.
  if (heroTrain.active) {
    const trainMidX = heroTrain.headX + px - heroTrain.totalLength * 0.5;
    const midY = yAt(trainMidX);
    const wash = ctx.createRadialGradient(
      trainMidX,
      midY + 1,
      4,
      trainMidX,
      midY + 1,
      heroTrain.totalLength * 0.58,
    );
    wash.addColorStop(0, rgba(palette.trainWindow, lerp(0.24, 0.48, night)));
    wash.addColorStop(1, rgba(palette.trainWindow, 0));
    ctx.fillStyle = wash;
    ctx.fillRect(
      trainMidX - heroTrain.totalLength * 0.66,
      midY - 6 * s,
      heroTrain.totalLength * 1.32,
      20 * s,
    );
  }
}

function drawArticulatedTrain(
  ctx: CanvasRenderingContext2D,
  train: ReturnType<typeof computeTrainState>,
  yAt: (x: number) => number,
  poleXs: readonly number[],
  palette: ThemePalette,
  night: number,
  s: number,
  px: number,
  yLift: number,
  opacity: number,
): void {
  const carH = 16.4 * s;
  const dir = train.direction;
  const headScreenX = train.headX + px;

  ctx.save();
  ctx.globalAlpha = opacity;

  // Dual volumetric LED headlight shafts + subtle crisp horizontal flare at night.
  const headY = yAt(headScreenX) - carH * 0.34 + yLift;
  const beamLen = (dir === 1 ? 168 : -168) * s;
  const beamH = 34 * s;
  const slope = yAt(headScreenX + beamLen) - yAt(headScreenX);
  const beamGrad = ctx.createLinearGradient(headScreenX, headY, headScreenX + beamLen, headY + slope);
  beamGrad.addColorStop(0, rgba(palette.trainHeadlight, lerp(0.38, 0.66, night)));
  beamGrad.addColorStop(0.38, rgba(palette.trainHeadlight, lerp(0.14, 0.25, night)));
  beamGrad.addColorStop(1, rgba(palette.trainHeadlight, 0));
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(headScreenX, headY - 1.8 * s);
  ctx.lineTo(headScreenX + beamLen, headY + slope - beamH * 0.6);
  ctx.lineTo(headScreenX + beamLen, headY + slope + beamH * 0.45);
  ctx.lineTo(headScreenX, headY + 2.4 * s);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < train.carCount; i++) {
    const carLen = train.carLength;
    const step = carLen + train.gap;
    const rearX = dir === 1 ? headScreenX - (i + 1) * step + train.gap : headScreenX + i * step;
    const frontX = rearX + carLen;
    const midX = (rearX + frontX) * 0.5;
    const baseY = yAt(midX) + yLift;
    const angle = Math.atan2(yAt(frontX) - yAt(rearX), carLen);

    ctx.save();
    ctx.translate(midX, baseY);
    ctx.rotate(angle);

    const hw = carLen * 0.5;
    const isLead = (dir === 1 && i === 0) || (dir === -1 && i === train.carCount - 1);
    const isTail = (dir === 1 && i === train.carCount - 1) || (dir === -1 && i === 0);

    // Contact shadow hugging the rail beneath each car.
    ctx.fillStyle = "rgba(8, 10, 16, 0.55)";
    ctx.fillRect(-hw + 1, -0.7 * s, carLen - 2, 1.5 * s);

    // Undercarriage chassis + twin detailed bogie wheel trucks (wheels, axle hubs, springs).
    ctx.fillStyle = rgba(palette.viaductShade, 0.96);
    ctx.fillRect(-hw + 2 * s, -3.0 * s, carLen - 4 * s, 2.8 * s);
    for (const bogieOff of [-hw * 0.63, hw * 0.63]) {
      ctx.fillStyle = "rgba(18, 20, 28, 0.98)";
      ctx.fillRect(bogieOff - 6.2 * s, -2.8 * s, 12.4 * s, 2.5 * s);
      // Coiled suspension spring notch.
      ctx.fillStyle = "rgba(94, 102, 118, 0.55)";
      ctx.fillRect(bogieOff - 1.0 * s, -2.5 * s, 2.0 * s, 1.6 * s);
      // Flanged steel wheel discs + bright axle hub glints.
      for (const wx of [bogieOff - 3.6 * s, bogieOff + 3.6 * s]) {
        ctx.fillStyle = "rgba(42, 46, 56, 0.98)";
        ctx.beginPath();
        ctx.arc(wx, -0.95 * s, 1.3 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(palette.midCityRim, 0.42);
        ctx.beginPath();
        ctx.arc(wx, -0.95 * s, 0.45 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Roof equipment: ribbed HVAC pods, brake resistor grid, & VHF antenna fin.
    for (const [rx, rw] of [[-hw * 0.52, hw * 0.48], [hw * 0.14, hw * 0.42]] as const) {
      ctx.fillStyle = rgba(mixColor(palette.trainRoof, palette.viaductShade, 0.2), 0.96);
      ctx.fillRect(rx, -carH - 1.6 * s, rw, 1.7 * s);
      ctx.fillStyle = "rgba(24, 26, 36, 0.45)";
      for (let lx = rx + 2 * s; lx < rx + rw - 1.5 * s; lx += 3.0 * s) {
        ctx.fillRect(lx, -carH - 1.3 * s, 1.5 * s, 0.9 * s);
      }
    }
    if (isLead) {
      const fx = dir === 1 ? hw * 0.48 : -hw * 0.56;
      ctx.fillStyle = rgba(palette.viaductShade, 0.9);
      ctx.fillRect(fx, -carH - 2.3 * s, 2.2 * s, 1.2 * s);
    }

    // Aerodynamic car shell path.
    ctx.beginPath();
    const noseSlant = 6.8 * s;
    if (isLead && dir === 1) {
      ctx.moveTo(-hw, -2.1 * s);
      ctx.lineTo(hw + 0.5 * s, -2.1 * s);
      ctx.quadraticCurveTo(hw + 2.4 * s, -carH * 0.55, hw - noseSlant, -carH);
      ctx.lineTo(-hw, -carH);
    } else if (isLead && dir === -1) {
      ctx.moveTo(-hw - 0.5 * s, -2.1 * s);
      ctx.lineTo(hw, -2.1 * s);
      ctx.lineTo(hw, -carH);
      ctx.lineTo(-hw + noseSlant, -carH);
      ctx.quadraticCurveTo(-hw - 2.4 * s, -carH * 0.55, -hw - 0.5 * s, -2.1 * s);
    } else if (isTail && dir === 1) {
      ctx.moveTo(-hw + 2.4 * s, -2.1 * s);
      ctx.lineTo(hw, -2.1 * s);
      ctx.lineTo(hw, -carH);
      ctx.lineTo(-hw + 2.4 * s, -carH);
      ctx.quadraticCurveTo(-hw - 0.2 * s, -carH * 0.55, -hw + 2.4 * s, -2.1 * s);
    } else if (isTail && dir === -1) {
      ctx.moveTo(-hw, -2.1 * s);
      ctx.lineTo(hw - 2.4 * s, -2.1 * s);
      ctx.quadraticCurveTo(hw + 0.2 * s, -carH * 0.55, hw - 2.4 * s, -carH);
      ctx.lineTo(-hw, -carH);
    } else {
      ctx.rect(-hw, -carH, carLen, carH - 2.1 * s);
    }
    ctx.closePath();

    // Brushed stainless/ivory horizontal metallic curvature gradient.
    const bodyGrad = ctx.createLinearGradient(0, -carH, 0, -2.1 * s);
    bodyGrad.addColorStop(0, rgba(mixColor(palette.trainBody, [255, 252, 244], 0.34), 1));
    bodyGrad.addColorStop(0.18, rgba(palette.trainBody, 1));
    bodyGrad.addColorStop(0.56, rgba(mixColor(palette.trainBody, palette.viaductDeck, 0.16), 1));
    bodyGrad.addColorStop(0.68, rgba(mixColor(palette.trainBody, [255, 248, 232], 0.18), 1));
    bodyGrad.addColorStop(0.86, rgba(mixColor(palette.trainBody, palette.viaductShade, 0.36), 1));
    bodyGrad.addColorStop(1, rgba(palette.viaductShade, 0.98));
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Roof cap & crisp livery stripe with twin ivory pinstripe.
    ctx.fillStyle = rgba(palette.trainRoof, 0.96);
    ctx.fillRect(-hw + (isTail && dir === 1 ? 2.4 * s : 0), -carH, carLen - (isLead || isTail ? noseSlant : 0), 2.1 * s);
    ctx.fillStyle = rgba(palette.trainStripe, lerp(0.92, 0.78, night));
    ctx.fillRect(-hw + 1, -carH * 0.35, carLen - 2, 1.85 * s);
    ctx.fillStyle = rgba([255, 248, 232], 0.42);
    ctx.fillRect(-hw + 1, -carH * 0.4, carLen - 2, 0.55 * s);
    ctx.fillStyle = rgba([255, 248, 232], 0.25);
    ctx.fillRect(-hw + 1, -carH * 0.22, carLen - 2, 0.45 * s);

    // Subtle dark continuous window belt molding along the car side.
    ctx.fillStyle = rgba([32, 36, 48], 0.36);
    ctx.fillRect(-hw + 2.5 * s, -carH + 3.4 * s, carLen - (isLead ? noseSlant + 3 * s : 5 * s), 6.2 * s);

    // Twin recessed sliding passenger doors with center seam, kickplate, & tall door glass.
    for (const doorX of [-hw + 14.2 * s, -hw + 33.8 * s]) {
      if (doorX + 6.8 * s > hw - (isLead ? 7.5 * s : 2.5 * s)) continue;
      ctx.strokeStyle = rgba(palette.viaductShade, 0.52);
      ctx.lineWidth = 0.72;
      ctx.strokeRect(doorX, -carH + 3.1 * s, 7.2 * s, carH - 5.7 * s);
      // Center rubber meeting seam between sliding leaves.
      ctx.beginPath();
      ctx.moveTo(doorX + 3.6 * s, -carH + 3.1 * s);
      ctx.lineTo(doorX + 3.6 * s, -2.6 * s);
      ctx.stroke();
      // Stainless door kickplate.
      ctx.fillStyle = rgba(palette.midCityRim, 0.35);
      ctx.fillRect(doorX + 0.6 * s, -3.5 * s, 6.0 * s, 0.7 * s);
    }

    // Rounded-corner tinted windows with glowing cabin ceiling strip, grab poles & passenger silhouettes.
    const winY = -carH + 4.0 * s;
    const winH = 5.0 * s;
    const winSlots = [-hw + 5.2 * s, -hw + 14.9 * s, -hw + 24.1 * s, -hw + 34.5 * s, -hw + 43.2 * s];
    for (let w = 0; w < winSlots.length; w++) {
      const wx = winSlots[w];
      if (wx + 6.4 * s > hw - (isLead ? 7.6 * s : 2.2 * s)) continue;
      const isDoorWin = w === 1 || w === 3;
      const winW = isDoorWin ? 5.8 * s : 6.6 * s;

      if (night > 0.14) {
        ctx.fillStyle = rgba(palette.trainWindow, 0.28 * night);
        ctx.fillRect(wx - 1.6, winY - 1.3, winW + 3.2, winH + 2.6);
      }

      // Dark rubber gasket frame.
      drawRoundedRect(ctx, wx - 0.35 * s, winY - 0.35 * s, winW + 0.7 * s, winH + 0.7 * s, 0.9 * s);
      ctx.fillStyle = "rgba(28, 32, 42, 0.85)";
      ctx.fill();

      // Warm lit interior glass gradient.
      drawRoundedRect(ctx, wx, winY, winW, winH, 0.65 * s);
      const wg = ctx.createLinearGradient(0, winY, 0, winY + winH);
      wg.addColorStop(0, "rgba(255, 250, 224, 0.99)");
      wg.addColorStop(0.22, rgba(palette.trainWindow, 0.98));
      wg.addColorStop(1, rgba(mixColor(palette.trainWindow, [152, 108, 60], 0.42), 0.94));
      ctx.fillStyle = wg;
      ctx.fill();

      // Interior ceiling LED bar + door divider or grab pole/passengers.
      ctx.fillStyle = "rgba(255, 255, 240, 0.85)";
      ctx.fillRect(wx + 0.6 * s, winY + 0.3 * s, winW - 1.2 * s, 0.6 * s);

      if (isDoorWin) {
        ctx.fillStyle = "rgba(38, 36, 44, 0.72)";
        ctx.fillRect(wx + winW * 0.5 - 0.3 * s, winY, 0.6 * s, winH);
      } else if ((i + w) % 2 === 1) {
        // Seated/standing silhouette depth.
        ctx.fillStyle = "rgba(62, 46, 38, 0.42)";
        ctx.beginPath();
        ctx.arc(wx + winW * 0.38, winY + winH * 0.46, 1.1 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(wx + winW * 0.22, winY + winH * 0.65, 2.1 * s, winH * 0.35);
      } else {
        ctx.fillStyle = "rgba(86, 62, 44, 0.36)";
        ctx.fillRect(wx + winW * 0.52, winY + 0.5 * s, 0.6 * s, winH - 0.8 * s);
      }

      // Crisp diagonal dusk/sky specular glass glint.
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.beginPath();
      ctx.moveTo(wx + 0.4 * s, winY + winH);
      ctx.lineTo(wx + winW * 0.45, winY);
      ctx.lineTo(wx + winW * 0.65, winY);
      ctx.lineTo(wx + winW * 0.22, winY + winH);
      ctx.closePath();
      ctx.fill();
    }

    // Articulated single-arm pantograph on insulators + occasional electric micro-arc at night.
    if (i === 1 || i === 3) {
      // Ceramic base insulators.
      ctx.fillStyle = rgba(palette.midCityRim, 0.75);
      ctx.fillRect(-3.8 * s, -carH - 0.8 * s, 1.4 * s, 0.9 * s);
      ctx.fillRect(1.8 * s, -carH - 0.8 * s, 1.4 * s, 0.9 * s);
      ctx.strokeStyle = rgba(palette.viaductShade, 0.92);
      ctx.lineWidth = Math.max(0.8, 0.95 * s);
      ctx.beginPath();
      ctx.moveTo(-3.1 * s, -carH - 0.8 * s);
      ctx.lineTo(2.4 * s, -carH - 5.2 * s);
      ctx.lineTo(-0.8 * s, -carH - 10.2 * s);
      // Carbon collector bow.
      ctx.moveTo(-4.4 * s, -carH - 10.2 * s);
      ctx.lineTo(2.6 * s, -carH - 10.2 * s);
      ctx.stroke();

      if (night > 0.45 && poleXs.some((pxVal) => Math.abs(midX - pxVal) < 5 * s)) {
        const sg = ctx.createRadialGradient(-0.8 * s, -carH - 10.2 * s, 0.2, -0.8 * s, -carH - 10.2 * s, 8.5 * s);
        sg.addColorStop(0, `rgba(224, 246, 255, ${(0.95 * night).toFixed(3)})`);
        sg.addColorStop(0.35, `rgba(116, 198, 255, ${(0.48 * night).toFixed(3)})`);
        sg.addColorStop(1, "rgba(116, 198, 255, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(-0.8 * s, -carH - 10.2 * s, 8.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Lead cab: curved glass windshield, wiper blade, amber destination matrix, bumper & headlamps.
    if (isLead) {
      const lx = dir === 1 ? hw - 0.6 * s : -hw + 0.6 * s;
      ctx.fillStyle = rgba([28, 42, 62], 0.92);
      ctx.beginPath();
      if (dir === 1) {
        ctx.moveTo(hw - noseSlant + 0.7 * s, -carH + 2.8 * s);
        ctx.lineTo(hw - 0.5 * s, -carH * 0.44);
        ctx.lineTo(hw - 4.4 * s, -carH * 0.44);
        ctx.lineTo(hw - 6.4 * s, -carH + 2.8 * s);
      } else {
        ctx.moveTo(-hw + noseSlant - 0.7 * s, -carH + 2.8 * s);
        ctx.lineTo(-hw + 0.5 * s, -carH * 0.44);
        ctx.lineTo(-hw + 4.4 * s, -carH * 0.44);
        ctx.lineTo(-hw + 6.4 * s, -carH + 2.8 * s);
      }
      ctx.closePath();
      ctx.fill();

      // Windshield diagonal sky reflection + wiper blade.
      ctx.strokeStyle = "rgba(218, 232, 248, 0.34)";
      ctx.lineWidth = 0.75 * s;
      ctx.beginPath();
      ctx.moveTo(dir === 1 ? hw - 4.8 * s : -hw + 4.8 * s, -carH + 3.4 * s);
      ctx.lineTo(dir === 1 ? hw - 2.0 * s : -hw + 2.0 * s, -carH * 0.48);
      ctx.stroke();

      ctx.strokeStyle = "rgba(18, 22, 30, 0.85)";
      ctx.lineWidth = 0.55 * s;
      ctx.beginPath();
      ctx.moveTo(dir === 1 ? hw - 1.8 * s : -hw + 1.8 * s, -carH * 0.46);
      ctx.lineTo(dir === 1 ? hw - 4.2 * s : -hw + 4.2 * s, -carH * 0.68);
      ctx.stroke();

      // Amber destination LED strip.
      ctx.fillStyle = "rgba(255, 202, 92, 0.96)";
      ctx.fillRect(dir === 1 ? hw - 6.4 * s : -hw + 2.6 * s, -carH + 1.9 * s, 3.6 * s, 1.15 * s);

      // Dual LED headlamp flare + faint horizontal anamorphic streak at night.
      const flare = ctx.createRadialGradient(lx, -carH * 0.33, 0.2, lx, -carH * 0.33, 7.2 * s);
      flare.addColorStop(0, "rgba(255, 253, 236, 1)");
      flare.addColorStop(0.32, rgba(palette.trainHeadlight, 0.62));
      flare.addColorStop(1, rgba(palette.trainHeadlight, 0));
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(lx, -carH * 0.33, 7.2 * s, 0, Math.PI * 2);
      ctx.fill();

      if (night > 0.3) {
        const streak = ctx.createLinearGradient(lx - 14 * s, -carH * 0.33, lx + 14 * s, -carH * 0.33);
        streak.addColorStop(0, "rgba(255, 240, 200, 0)");
        streak.addColorStop(0.5, `rgba(255, 244, 212, ${(0.55 * night).toFixed(3)})`);
        streak.addColorStop(1, "rgba(255, 240, 200, 0)");
        ctx.fillStyle = streak;
        ctx.fillRect(lx - 14 * s, -carH * 0.33 - 0.55 * s, 28 * s, 1.1 * s);
      }
    }

    if (isTail) {
      const tx = dir === 1 ? -hw + 1.2 * s : hw - 1.2 * s;
      const glow = ctx.createRadialGradient(tx, -carH * 0.36, 0.3, tx, -carH * 0.36, 7.2 * s);
      glow.addColorStop(0, "rgba(255, 86, 76, 0.96)");
      glow.addColorStop(0.4, "rgba(248, 72, 62, 0.38)");
      glow.addColorStop(1, "rgba(248, 72, 62, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tx, -carH * 0.36, 7.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Corrugated rubber gangway bellows with vertical pleat shading between cars.
    if (i < train.carCount - 1) {
      const cx = dir === 1 ? -hw - train.gap * 0.5 : hw + train.gap * 0.5;
      ctx.fillStyle = rgba([26, 28, 36], 0.94);
      ctx.fillRect(cx - train.gap * 0.52, -carH + 1.8 * s, train.gap * 1.04, carH - 4.0 * s);
      ctx.fillStyle = rgba(palette.midCityRim, 0.24);
      ctx.fillRect(cx - 0.35 * s, -carH + 2.0 * s, 0.7 * s, carH - 4.4 * s);
    }

    ctx.restore();
  }
  ctx.restore();
}
