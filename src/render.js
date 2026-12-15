// SPDX-License-Identifier: MPL-2.0
import { golden, random, clamp, smooth, scatter } from "./domain.js";
const weights = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 4, 4, 5, 6,
];
const faces = [
  [0, 1, 2, 3],
  [5, 4, 7, 6],
  [1, 5, 6, 2],
  [4, 0, 3, 7],
  [4, 5, 1, 0],
  [3, 2, 6, 7],
];
const corners = [
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
];
function cube(
  ctx,
  img,
  i,
  x,
  y,
  w,
  h,
  r,
  alpha,
  config,
  progress,
  light,
  relief = 1,
) {
  if (alpha <= 0) return;
  const a = Math.cos(r),
    b = Math.sin(r),
    c = Math.cos(r * 0.71),
    d = Math.sin(r * 0.71);
  const vertices = corners.map(([u, v, z]) => [
    ((u * a + z * b) * w) / 2,
    ((v * c + (u * b - z * a) * d) * h) / 2,
  ]);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r * 0.44);
  ctx.globalAlpha = alpha;
  const base =
    img.dataset?.pmEffect === "prism"
      ? config.theme[1 + (i % 2)]
      : config.theme[weights[(i * 7 + Math.floor(config.seed)) % 25]];
  for (let j = 0; j < 6; j++) {
    const [p, q, , s] = faces[j].map((k) => vertices[k]);
    const ux = q[0] - p[0],
      uy = q[1] - p[1],
      vx = s[0] - p[0],
      vy = s[1] - p[1];
    const normal = (ux * vy - uy * vx) / (w * h);
    if (normal < 0.005) continue;
    ctx.save();
    ctx.transform(ux, uy, vx, vy, ...p);
    if (!j) {
      const sw = img.naturalWidth / 5,
        sh = img.naturalHeight / 5;
      ctx.drawImage(
        img,
        (i % 5) * sw,
        Math.floor(i / 5) * sh,
        sw,
        sh,
        0,
        0,
        1,
        1,
      );
    } else {
      ctx.globalAlpha = alpha * relief;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 1, 1);
      ctx.globalAlpha = alpha * relief * progress * 0.78;
      ctx.fillStyle = config.theme[progress > 0.66 ? 2 : 1];
      ctx.fillRect(0, 0, 1, 1);
      ctx.globalAlpha = alpha * relief * (1 - normal) * 0.45;
      ctx.fillStyle = "#101524";
      ctx.fillRect(0, 0, 1, 1);
    }
    const intensity = Math.min(1, Math.abs(r) * 3);
    ctx.globalAlpha =
      alpha * relief * intensity * (0.28 + light + 0.22 * Math.cos(r * 3 + j));
    const bevel = config.bevel;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1, bevel);
    ctx.fillRect(0, 0, bevel, 1);
    ctx.fillStyle = "#101524";
    ctx.fillRect(1 - bevel, 0, bevel, 1);
    ctx.fillRect(0, 1 - bevel, 1, bevel);
    ctx.restore();
  }
  ctx.restore();
}
// Advance the 250 ms pose to 100 ms, then taper the lead to zero by 800 ms.
// Use the original rate so returning and re-entering follow the same path.
function contactProgress(progress, rate) {
  const end = Math.min(1, 800 * rate);
  if (progress >= end) return progress;
  const time = progress / end;
  const lead =
    time < 0.125 ? 1 - (1 - 8 * time) ** 2 : 1 - smooth((time - 0.125) / 0.875);
  return progress + end * (150 / 800) * lead;
}

export function render(ctx, scene) {
  const {
    width,
    height,
    boxes,
    images,
    config,
    phase,
    order,
    next,
    mode,
    progress,
    pointer,
    origins,
    egg,
    clock,
    reverse,
    offsets,
  } = scene;
  // The backing store rounds fractional CSS dimensions up to whole pixels.
  // Clear it in device space, including the last row and column.
  ctx.save();
  ctx.resetTransform();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  const targetX = width * config.targetX,
    targetY = height * config.targetY + 8;
  // Only the icon currently under the pointer can leave motion streaks.
  const trailId = mode === "manual" && pointer && !reverse ? scene.active : -1;
  const previous = (scene.trail ??= new Float32Array(50));
  const continuing = trailId >= 0 && scene.trailId === trailId;
  scene.trailId = trailId;
  for (let k = 0; k < images.length; k++) {
    const start = boxes[order[k]],
      end = boxes[next[k]];
    const origin = origins[k];
    const raw =
      mode === "auto"
        ? order[k] === next[k]
          ? 0
          : clamp((phase - 0.05 * (k % 3)) * 1.12)
        : progress[k];
    // Ease fresh drags in both directions without resetting an interrupted return.
    const dragged = mode === "manual" && origin.dragRate > 0;
    const position = dragged ? contactProgress(raw, origin.dragRate) : raw;
    const t = dragged ? position * (0.32 + 0.68 * position) : position;
    const rebuild = mode === "auto" && t > 0.5;
    const img =
      rebuild && scene.incoming?.id === k ? scene.incoming.image : images[k];
    const effect = img.dataset?.pmEffect;
    const slot = boxes[k];
    let home = slot;
    if (slot.contain) {
      const scale = Math.min(
        slot.w / img.naturalWidth,
        slot.h / img.naturalHeight,
      );
      const w = img.naturalWidth * scale,
        h = img.naturalHeight * scale;
      home = {
        x: slot.x + (slot.w - w) / 2,
        y: slot.y + (slot.h - h) / 2,
        w,
        h,
      };
    }
    const box = rebuild ? end : start;
    // The slot determines the available space, never the texture's aspect ratio.
    const fit = Math.min(1, box.w / home.w, box.h / home.h);
    const scale = fit + (1 - fit) * reverse;
    const w = home.w * scale,
      h = home.h * scale;
    const x =
      (box.x + (box.w - home.w * fit) / 2) * (1 - reverse) + home.x * reverse;
    const y =
      (box.y + (box.h - home.h * fit) / 2) * (1 - reverse) + home.y * reverse;
    // A quick sweep can trigger a group effect before any cube has detached.
    const wave = egg.ids.has(k) ? egg.strength : 0;
    const special = wave * smooth(clamp((t - 0.09) / 0.17));
    if (!special && (t === 0 || (t === 1 && rebuild))) {
      // Highlight completion without ever enlarging the assembled logo.
      const pulse = clamp(1 - (clock - origin.finished) / 377);
      if (pulse) {
        ctx.save();
        ctx.filter = "brightness(" + (1 + 0.06 * pulse) + ")";
      }
      ctx.drawImage(img, x, y, w, h);
      if (pulse) ctx.restore();
      continue;
    }
    // Keep a continuous texture until the fragments have room to separate.
    // Derive the blend from progress so reversing retraces the same transition.
    const departure = mode === "auto" ? t * 2 : t;
    const reveal = rebuild
      ? 1
      : Math.max(special, smooth(clamp((departure * origin.energy) / 0.13)));
    if (reveal < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - reveal * reveal;
      const lift = (wave - special) * Math.min(h * 0.06, 4);
      // Give immediate contact feedback while the texture is still intact.
      const inset = dragged
        ? 0.018 * smooth(clamp(position / 0.05)) * (1 - reveal)
        : 0;
      ctx.drawImage(
        img,
        x + w * inset,
        y - lift + h * inset,
        w * (1 - 2 * inset),
        h * (1 - 2 * inset),
      );
      ctx.restore();
    }
    for (let i = 0; i < 25; i++) {
      const j = k * 25 + i,
        row = Math.floor(i / 5),
        col = i % 5;
      let px = x + ((col + 0.5) * w) / 5,
        py = y + ((row + 0.5) * h) / 5;
      let rotation, alpha, u;
      if (rebuild) {
        const rowStart = [7, 4, 2, 1, 0][row] / 13;
        const stagger = effect === "steps" ? col / 4 : random(j + config.seed);
        const startTime = rowStart + stagger * 0.055;
        // Transparent corners must land with the visible part of the last row.
        const endTime = row === 0 ? 1 : startTime + 0.39;
        u = 1 - clamp(((t - 0.5) * 2 - startTime) / (endTime - startTime));
        px += (random(j) * 2 - 1) * w * u;
        py += h * (u - 0.12 * Math.sin(u * 6) * clamp(1 - u * 3));
        if (row === 0) py -= h * 0.23 * Math.sin(Math.PI * u);
        rotation = u * 2;
        alpha = 1 - u;
      } else {
        // Brief crossings can end before the random stagger has elapsed.
        const first =
          dragged &&
          origin.quickPass &&
          Math.min(4, Math.floor(origin.x * 5)) === col &&
          Math.min(4, Math.floor(origin.y * 5)) === row;
        const delay = first
          ? 0
          : (random(j + config.seed) * 0.035) / origin.energy;
        const fraction = clamp((departure - delay) / (1 - delay));
        const [f, dx, dy, r, opacity] = scatter(
          i,
          fraction,
          origin.x,
          origin.y,
          origin.energy,
        );
        u = f;
        rotation = r;
        alpha = opacity;
        const pull = Math.sin(Math.PI * clamp(fraction * 6));
        // Let the cubes separate locally before travelling across a wide row.
        const travel = dragged ? smooth(f) : f;
        const spread = dragged ? 0.4 + 0.6 * smooth(clamp(fraction / 0.28)) : 1;
        px +=
          (targetX - px) * travel +
          dx * w * config.spread * spread +
          (origin.x - (col + 0.5) / 5) * w * 0.12 * pull;
        py +=
          (targetY - py) * travel +
          dy * h * 0.76 * spread +
          (origin.y - (row + 0.5) / 5) * h * 0.12 * pull;
        if (t === 1 && scene.active === k) {
          px += Math.cos(i * golden + clock * 0.002) * 12;
          py += Math.sin(i * golden + clock * 0.002) * 12;
          alpha = 0.18;
        }
      }
      if (effect) {
        const envelope = Math.sin(Math.PI * u);
        if (effect === "float")
          py -= h * 0.1 * envelope * Math.sin(3 * Math.PI * u);
        if (!rebuild && effect === "radial") {
          px += (col - 2) * w * 0.07 * envelope;
          py += (row - 2) * h * 0.07 * envelope;
        }
        if (!rebuild && effect === "spiral") {
          px -= (row - 2) * w * 0.08 * envelope;
          py += (col - 2) * h * 0.08 * envelope;
          rotation += envelope * 0.4;
        }
      }
      if (special) {
        const bloom =
          egg.level === 13 ? clamp((clock - egg.start) / egg.duration) : 0;
        const a =
            j * golden +
            clock * 0.001 +
            (bloom > 0.3
              ? (j % 2 ? 1 : -1) * Math.sin(bloom * Math.PI) * 2
              : 0),
          rad =
            Math.sqrt((j + 1) / (25 * images.length)) *
            Math.min(width * 0.4, height * 0.35) *
            (1 + 0.22 * Math.sin(5 * a) * Math.sin(bloom * Math.PI));
        if (egg.level >= 8) {
          px += (width * 0.5 + Math.cos(a) * rad - px) * special;
          py += (height * 0.45 + Math.sin(a) * rad - py) * special;
        } else py += Math.sin(a) * special * 12;
        alpha += (1 - alpha) * special;
        rotation += Math.sin(a) * special;
      }
      if (!rebuild)
        alpha *= Math.max(special, reveal * smooth(clamp(rotation / 0.12)));
      const dist =
        pointer && k === scene.active
          ? Math.hypot(px - pointer.x, py - pointer.y)
          : Infinity;
      let force = clamp(1 - dist / 55),
        angle = pointer ? Math.atan2(py - pointer.y, px - pointer.x) : 0;
      if (pointer?.spin) {
        angle += pointer.spin;
        force = clamp(1 - dist / 144);
      }
      const offset = j * 2;
      for (let n = 0; n < 2; n++) {
        const goal =
          force *
          34 *
          smooth(clamp(departure / (pointer?.spin ? 0.16 : 0.25))) *
          (n ? Math.sin(angle) : Math.cos(angle));
        offsets[offset + n] +=
          (goal - offsets[offset + n]) *
          clamp(scene.delta / (force ? 60 : 120));
      }
      px += offsets[offset];
      py += offsets[offset + 1];
      if (k === trailId) {
        const lastX = previous[i * 2],
          lastY = previous[i * 2 + 1];
        previous[i * 2] = px;
        previous[i * 2 + 1] = py;
        const distance = Math.hypot(px - lastX, py - lastY);
        if (
          continuing &&
          origin.energy > 1.03 &&
          alpha > 0 &&
          distance > 0.5 &&
          distance < w / 2
        ) {
          ctx.save();
          ctx.globalAlpha = 0.16 * alpha * clamp(distance / 4);
          ctx.strokeStyle = config.theme[3];
          ctx.lineWidth = Math.min(3, w / 20);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(lastX, lastY);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.restore();
        }
      }
      cube(
        ctx,
        img,
        i,
        px,
        py,
        w / 5,
        h / 5,
        rotation + force * 0.45 * reveal,
        alpha,
        config,
        u,
        force * 0.3,
        rebuild ? smooth(clamp(u / 0.24)) : 1,
      );
    }
  }
}
