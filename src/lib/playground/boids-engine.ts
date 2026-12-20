export interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  leader: boolean;
}

export interface SwarmObstacle {
  x: number;
  y: number;
  r: number;
}

export interface SwarmParams {
  cohesion: number;
  alignment: number;
  separation: number;
  maxSpeed: number;
  toolMode: "attract" | "repel" | "obstacle";
}

export interface SwarmPointer {
  x: number;
  y: number;
  active: boolean;
}

export function createBoids(count: number, width: number, height: number, seed = 2903): Boid[] {
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const boids: Boid[] = [];
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const speed = 1.6 + rand() * 1.4;
    boids.push({
      x: rand() * width,
      y: rand() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      leader: i % 11 === 0,
    });
  }
  return boids;
}

export function stepSwarm(
  boids: Boid[],
  obstacles: readonly SwarmObstacle[],
  width: number,
  height: number,
  params: SwarmParams,
  pointer: SwarmPointer,
): void {
  const neighborDist = 58;
  const sepDist = 24;
  const neighborDistSq = neighborDist * neighborDist;
  const sepDistSq = sepDist * sepDist;
  const count = boids.length;

  for (let i = 0; i < count; i++) {
    const b = boids[i];
    let cohX = 0;
    let cohY = 0;
    let aliX = 0;
    let aliY = 0;
    let sepX = 0;
    let sepY = 0;
    let neighbors = 0;

    for (let j = 0; j < count; j++) {
      if (i === j) continue;
      const other = boids[j];
      const dx = other.x - b.x;
      const dy = other.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > neighborDistSq || d2 === 0) continue;
      neighbors++;
      cohX += other.x;
      cohY += other.y;
      aliX += other.vx;
      aliY += other.vy;
      if (d2 < sepDistSq) {
        const inv = 1 / Math.sqrt(d2);
        sepX -= dx * inv;
        sepY -= dy * inv;
      }
    }

    let ax = 0;
    let ay = 0;

    if (neighbors > 0) {
      cohX = cohX / neighbors - b.x;
      cohY = cohY / neighbors - b.y;
      aliX /= neighbors;
      aliY /= neighbors;

      ax += cohX * 0.0045 * params.cohesion;
      ay += cohY * 0.0045 * params.cohesion;
      ax += (aliX - b.vx) * 0.045 * params.alignment;
      ay += (aliY - b.vy) * 0.045 * params.alignment;
      ax += sepX * 0.14 * params.separation;
      ay += sepY * 0.14 * params.separation;
    }

    // Soft obstacle avoidance.
    for (const obs of obstacles) {
      const dx = b.x - obs.x;
      const dy = b.y - obs.y;
      const safeR = obs.r + 26;
      const d2 = dx * dx + dy * dy;
      if (d2 < safeR * safeR && d2 > 0.01) {
        const d = Math.sqrt(d2);
        const push = ((safeR - d) / safeR) * 0.9;
        ax += (dx / d) * push;
        ay += (dy / d) * push;
      }
    }

    // Pointer interaction (attract / repel swarm).
    if (pointer.active && params.toolMode !== "obstacle") {
      const dx = pointer.x - b.x;
      const dy = pointer.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 190 * 190 && d2 > 4) {
        const d = Math.sqrt(d2);
        const dir = params.toolMode === "attract" ? 1 : -1;
        const strength = (params.toolMode === "attract" ? 0.18 : 0.42) * (1 - d / 190);
        ax += (dx / d) * strength * dir;
        ay += (dy / d) * strength * dir;
      }
    }

    // Gentle edge turnback so agents stay fluidly inside the stage.
    const margin = 42;
    if (b.x < margin) ax += 0.24;
    else if (b.x > width - margin) ax -= 0.24;
    if (b.y < margin) ay += 0.24;
    else if (b.y > height - margin) ay -= 0.24;

    b.vx += ax;
    b.vy += ay;

    const speed = Math.hypot(b.vx, b.vy);
    const minSpeed = 1.25;
    if (speed > params.maxSpeed) {
      b.vx = (b.vx / speed) * params.maxSpeed;
      b.vy = (b.vy / speed) * params.maxSpeed;
    } else if (speed < minSpeed && speed > 0.001) {
      b.vx = (b.vx / speed) * minSpeed;
      b.vy = (b.vy / speed) * minSpeed;
    }

    b.x += b.vx;
    b.y += b.vy;

    // Hard clamp safety net if pushed hard by an obstacle.
    if (b.x < 4) b.x = 4;
    if (b.x > width - 4) b.x = width - 4;
    if (b.y < 4) b.y = 4;
    if (b.y > height - 4) b.y = height - 4;
  }
}
