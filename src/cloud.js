// SPDX-License-Identifier: MPL-2.0
import { clamp, golden, smooth } from "./domain.js";

// Coordinates are canvas-local CSS pixels. Only visible, loose fragments qualify.
export class Cloud {
  constructor(count, config) {
    this.config = config;
    this.textures = new Array(count);
    this.radii = new Float32Array(count * 25);
    this.centers = new Float32Array(count * 50);
    this.clear();
  }
  clear() {
    this.centers.fill(NaN);
    this.grip = this.wave = null;
  }
  distanceSquared(pt, id) {
    const x = this.centers[2 * id] - pt.x,
      y = this.centers[2 * id + 1] - pt.y;
    return x * x + y * y;
  }
  hit(pt, reach) {
    return this.radii.some(
      (radius, id) => this.distanceSquared(pt, id) < (reach ?? radius) ** 2,
    );
  }
  bindTexture(icon, texture) {
    if (this.textures[icon] === texture) return;
    this.textures[icon] = texture;
    const grip = this.grip;
    if (!grip) return;
    for (const id of grip.members.keys())
      if (Math.floor(id / 25) === icon) grip.members.delete(id);
    grip.excluded.add(icon);
  }
  prune() {
    const members = this.grip?.members;
    if (!members) return;
    for (const id of members.keys())
      if (!Number.isFinite(this.centers[2 * id])) members.delete(id);
  }
  near(point, radius) {
    const found = [];
    for (let id = 0; id < this.radii.length; id++) {
      const d = this.distanceSquared(point, id);
      if (d < radius * radius) found.push({ id, d });
    }
    return found.sort((a, b) => a.d - b.d);
  }
  pulse(point) {
    this.wave = { ...point, elapsed: 0 };
  }
  begin(pt, touch, free) {
    this.grip = {
      ...pt,
      touch,
      free,
      members: new Map(),
      excluded: new Set(),
      limit: touch ? this.config.touchGrabCount : this.config.grabCount,
      radius: touch ? this.config.touchGrabRadius : this.config.grabRadius,
      path: [pt],
      decay: 1,
      phase: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      release: null,
    };
    this.move(pt, 0);
  }
  spin(turn) {
    return Math.abs(turn) > 2.1
      ? this.config.spinScale *
          Math.sign(turn) *
          Math.min(1.6, Math.abs(turn) / 4)
      : 0;
  }
  move(pt, turn) {
    const g = this.grip;
    if (!g || g.release !== null) return;
    const dx = pt.x - g.x,
      dy = pt.y - g.y;
    if (dx || dy) {
      const dt = Math.max(1, pt.time - g.time || 16);
      const mix = 1 - Math.exp(-dt / 24);
      g.vx += ((16 * dx) / dt - g.vx) * mix;
      g.vy += ((16 * dy) / dt - g.vy) * mix;
      g.time = pt.time;
      g.decay = 1;
      if (g.free) {
        const prev = g.path.at(-1);
        const x = pt.x - prev.x,
          y = pt.y - prev.y,
          dist = Math.hypot(x, y);
        const steps = Math.floor(dist / 5);
        for (let i = Math.max(1, steps - 41); i <= steps; i++) {
          g.path.push({
            x: prev.x + x * ((5 * i) / dist),
            y: prev.y + y * ((5 * i) / dist),
          });
        }
        if (g.path.length > 42) g.path.splice(0, g.path.length - 42);
      }
    }
    g.x = pt.x;
    g.y = pt.y;
    g.spin = this.spin(turn);
    if (g.members.size < g.limit) {
      // At most 25 ranks. Rebuild after pruning or texture changes.
      let used = 0;
      for (const rank of g.members.values()) used |= 1 << rank;
      for (const { id } of this.near(pt, g.radius)) {
        if (g.excluded.has(Math.floor(id / 25))) continue;
        if (g.members.has(id)) continue;
        const bit = (used + 1) & ~used;
        g.members.set(id, 31 - Math.clz32(bit));
        used |= bit;
        if (g.members.size === g.limit) break;
      }
    }
  }
  release() {
    const g = this.grip;
    if (g) g.release ??= 0;
  }
  tick(dt) {
    if (this.wave && (this.wave.elapsed += dt) > 450) this.wave = null;
    const g = this.grip;
    if (!g) return;
    // Independent of pointer events and of the frozen playback clock.
    g.phase += dt * 0.0011 * this.config.spinScale;
    g.angle += dt * 0.005 * g.spin;
    if (g.release === null) {
      const damping = Math.exp(-dt / 240);
      g.decay *= damping * damping;
      g.spin *= damping;
    } else if ((g.release += dt) >= this.config.throwMs) this.grip = null;
  }
  displacement(id, x, y, width, height) {
    const g = this.grip;
    const rank = g?.members.get(id);
    if (rank !== undefined) {
      const t = (g.release ?? 0) / this.config.throwMs;
      const angle =
        rank * golden + g.angle + g.phase * this.config.orbitalDirection;
      const r =
        ((g.touch ? 24 : 12) + Math.sqrt(rank) * 6) *
        (1 + 0.08 * Math.sin(2 * g.phase));
      const anchor = g.path[Math.max(0, g.path.length - 1 - rank * 2)];
      const speed = Math.hypot(g.vx, g.vy);
      const decay = g.decay;
      // The drawn trail contracts continuously as the hand comes to rest.
      const trail = g.free
        ? (clamp(speed / 16) * decay) / (1 + Math.abs(g.spin))
        : 0;
      const inertia =
        ((this.config.inertia * 70) / Math.max(10, speed)) *
        decay *
        (t - (g.free ? 0 : (rank / g.limit) * 0.55) * (1 - t));
      // Shift the orbit centre near edges rather than flattening its arc.
      function axis(pos, prev, v, unit, limit) {
        const radius = Math.min(r, Math.max(0, limit / 2 - 7));
        const edge = radius + 7;
        return (
          Math.max(
            edge,
            Math.min(limit - edge, pos + (prev - pos) * trail + v * inertia),
          ) +
          unit * radius
        );
      }
      const dx = axis(g.x, anchor.x, g.vx, Math.cos(angle), width) - x;
      const dy = axis(g.y, anchor.y, g.vy, Math.sin(angle), height) - y;
      const amount = 1 - smooth(t);
      return [
        dx * amount,
        dy * amount,
        g.release === null ? (g.touch ? 100 : 80) : 65,
        amount * Math.sin(g.phase * (1 + (id % 7) / 5)),
      ];
    }
    if (this.wave) {
      const { x: cx, y: cy, elapsed } = this.wave;
      const dx = x - cx,
        dy = y - cy,
        d = Math.hypot(dx, dy);
      const t = clamp((elapsed - d * 1.6) / 290);
      if (d < 94 && t > 0 && t < 1) {
        const angle = d ? Math.atan2(dy, dx) : id * golden;
        const force = 52 * (1 - d / 94) * Math.sin(t * Math.PI);
        return [force * Math.cos(angle), force * Math.sin(angle), 42];
      }
    }
    return null;
  }
}
