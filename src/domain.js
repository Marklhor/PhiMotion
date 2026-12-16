// SPDX-License-Identifier: MPL-2.0
export const golden = Math.PI * (3 - Math.sqrt(5));
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => x * x * (3 - 2 * x);
export const random = (i) => {
  const x = Math.sin(47.133 * i + 19) * 27491;
  return x - Math.floor(x);
};
export const MarklhorTheme = Object.freeze([
  "#e98232",
  "#8dbcf4",
  "#b19be8",
  "#ffab65",
  "#afca91",
  "#e5e8ef",
  "#1c2029",
]);
export const MarklhorPreset = Object.freeze({
  durationMs: 2584,
  returnMs: 5000,
  reverseMs: 3000,
  idleMs: 21000,
  holdMs: 500,
  doubleMs: 250,
  dragMs: 180,
  tolerancePx: 10,
  targetX: 6 / 7,
  targetY: 0.08,
  spread: 1,
  bevel: 0.08,
  seed: 42,
  suspendFps: 50,
  resumeFps: 55,
  theme: MarklhorTheme,
});
const ranges = {
  targetX: [0, 1],
  targetY: [0, 1],
  spread: [0.1, 2],
  bevel: [0, 0.2],
  seed: [0, 1e6],
  suspendFps: [31, 59],
  resumeFps: [32, 60],
  tolerancePx: [1, 50],
};
export function options(input = {}) {
  const result = { ...MarklhorPreset };
  for (const [k, v] of Object.entries(input)) {
    if (!Object.hasOwn(result, k)) throw new TypeError(k);
    if (k === "theme") {
      if (
        !Array.isArray(v) ||
        v.length !== 7 ||
        !Array.from(v).every(
          (s) => typeof s === "string" && /^#[a-f0-9]{6}$/i.test(s),
        )
      )
        throw new TypeError(k);
      result.theme = Object.freeze([...v]);
      continue;
    }
    const [min, max] = ranges[k] ?? [50, 120000];
    if (!Number.isFinite(v) || v < min || v > max) throw new RangeError(k);
    result[k] = v;
  }
  if (result.dragMs >= result.holdMs || result.resumeFps <= result.suspendFps)
    throw new RangeError("thresholds");
  return Object.freeze(result);
}
// Require two different icons on one row, in either direction.
export function isRowSweep(previous, current) {
  return (
    previous &&
    previous.id !== current.id &&
    Math.abs(previous.y - current.y) < Math.min(previous.h, current.h) / 2 &&
    Math.abs(current.x - previous.x) >=
      0.42 * Math.max(1, current.time - previous.time)
  );
}

export function sweepHeight(origin, clock, returnMs) {
  if (origin.launch == null) return 0;
  const rise = smooth(clamp((clock - origin.launch) / 155));
  const fall =
    origin.landing == null
      ? 0
      : smooth(clamp((clock - origin.landing) / returnMs));
  const from = origin.launchFrom ?? 0;
  return (from + (1 - from) * rise) * (1 - fall);
}

// Clip a pointer segment to the interior of each skipped target, in travel order.
export function crossedIcons(boxes, from, to) {
  const crossings = [];
  for (const box of boxes) {
    const { x, y, w, h } = box.hit ?? box;
    const dx = to.x - from.x,
      dy = to.y - from.y;
    if (
      (!dx && (from.x < x || from.x >= x + w)) ||
      (!dy && (from.y < y || from.y >= y + h))
    )
      continue;
    const left = dx ? (x - from.x) / dx : -Infinity;
    const right = dx ? (x + w - from.x) / dx : Infinity;
    const top = dy ? (y - from.y) / dy : -Infinity;
    const bottom = dy ? (y + h - from.y) / dy : Infinity;
    const entry = Math.max(Math.min(left, right), Math.min(top, bottom));
    const exit = Math.min(Math.max(left, right), Math.max(top, bottom));
    if (entry > 0 && exit < 1 && entry < exit) {
      const t = (entry + exit) / 2;
      crossings.push({ x: from.x + t * dx, y: from.y + t * dy, t });
    }
  }
  return crossings.sort((a, b) => a.t - b.t);
}

export class Motion {
  constructor(n, config) {
    if (!Number.isInteger(n) || n < 1 || n > 64) throw new RangeError("icons");
    this.config = config;
    this.progress = new Float64Array(n);
    this.rate = new Float64Array(n);
    this.active = -1;
  }
  enter(id, speed) {
    if (this.active === id) return;
    if (this.active >= 0)
      this.rate[this.active] =
        -this.progress[this.active] / this.config.returnMs;
    this.active = id;
    if (id < 0) return;
    // Keep drag timing independent from the distance travelled by fragments.
    const pace =
      speed === undefined ? 1 : 0.65 + 0.2 * clamp((speed - 150) / 600);
    this.rate[id] = pace / this.config.durationMs;
  }
  tick(ms) {
    for (let i = 0; i < this.rate.length; i++)
      this.progress[i] = clamp(this.progress[i] + this.rate[i] * ms);
  }
}
export function level(hits, now) {
  let five = 0,
    eight = 0;
  for (const time of hits.values()) {
    if (now - time < 5000) five++;
    if (now - time < 8000) eight++;
  }
  return eight >= 13 ? 13 : five >= 8 ? 8 : five >= 5 ? 5 : five >= 3 ? 3 : 0;
}
export class Governor {
  constructor(config) {
    this.config = config;
    this.suspended = false;
    this.clear();
  }
  clear() {
    this.elapsed = 0;
    this.frames = 0;
    this.slow = 0;
    this.fast = 0;
  }
  sample(ms) {
    this.elapsed += ms;
    this.frames++;
    if (this.elapsed < 500) return;
    const fps = (1000 * this.frames) / this.elapsed;
    this.fast = fps >= this.config.resumeFps ? this.fast + this.elapsed : 0;
    this.slow = fps < this.config.suspendFps ? this.slow + this.elapsed : 0;
    if (fps < 30 || this.slow >= 2000) this.suspended = true;
    if (this.fast >= 5000) this.suspended = false;
    this.elapsed = this.frames = 0;
  }
}
// Sample a square RGBA raster in row-major order. Select an actual source
// colour from the strongest alpha-weighted cluster, never a blended grey.
export function tileProfile(pixels, size) {
  const colors = Array(25).fill(null);
  let seed = 2166136261;
  for (let tile = 0; tile < 25; tile++) {
    const bins = new Map();
    const length = size / 5;
    const start = ((tile % 5) + Math.floor(tile / 5) * size) * length;
    let best = 0;
    for (let y = 0; y < length; y++)
      for (let x = 0; x < length; x++) {
        const n = (start + y * size + x) * 4;
        const a = pixels[n + 3];
        if (!a) continue;
        const rgb = (pixels[n] << 16) | (pixels[n + 1] << 8) | pixels[n + 2];
        const key = rgb & 0xf0f0f0;
        const weight = (bins.get(key) ?? 0) + a;
        bins.set(key, weight);
        if (weight > best) {
          best = weight;
          colors[tile] = rgb;
        }
      }
    seed = Math.imul(seed ^ (colors[tile] ?? -1) ^ best, 16777619) >>> 0;
  }
  const visible = colors
    .map((color, i) => (color === null ? -1 : i))
    .filter((i) => i >= 0);
  if (!visible.length) return null;
  const palette = colors.map((color, i) => {
    if (color === null) {
      const distance = (j) =>
        ((i % 5) - (j % 5)) ** 2 + (Math.floor(i / 5) - Math.floor(j / 5)) ** 2;
      const nearest = visible.reduce((a, b) =>
        distance(a) <= distance(b) ? a : b,
      );
      color = colors[nearest];
    }
    return "#" + color.toString(16).padStart(6, "0");
  });
  return { palette, seed: seed % 1000003 };
}

// Normalized offset, rotation and opacity. Same inputs in either direction.
export function scatter(i, t, x, y, energy, seed = 0) {
  const distance = Math.hypot(
    ((i % 5) + 0.5) / 5 - x,
    (Math.floor(i / 5) + 0.5) / 5 - y,
  );
  const u = clamp((t - (distance * 0.095) / energy) * 1.18);
  const a = golden * i + u * 5.2 + (seed ? random(seed) * 2 * Math.PI : 0),
    radius = Math.sin(Math.PI * u) * (1 - u * 0.73) * energy;
  return [
    smooth(u),
    Math.cos(a) * radius,
    Math.sin(a) * radius,
    u * 4 * (0.5 + random(i + seed)),
    clamp((1 - u) * 3.5),
  ];
}
