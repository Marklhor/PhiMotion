// SPDX-License-Identifier: MPL-2.0
import {
  options,
  crossedIcons,
  isRowSweep,
  sweepHeight,
  Motion,
  Governor,
  clamp,
  random,
  level,
  smooth,
} from "./domain.js";
import { render } from "./render.js";
export { MarklhorTheme, MarklhorPreset } from "./domain.js";
export function createPhiMotion(root, settings = {}, onState = () => {}) {
  const config = options(settings),
    images = [...root.querySelectorAll("img:not([data-pm-reserve])")],
    reserve = [...root.querySelectorAll("img[data-pm-reserve]")],
    count = images.length;
  const motion = new Motion(count, config),
    governor = new Governor(config);
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  if (!ctx || [...images, ...reserve].some((img) => !img.naturalWidth))
    throw Error("Missing canvas or textures");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "pm-surface";
  const abort = new AbortController(),
    listen = (el, key, fn) =>
      el.addEventListener(key, fn, { signal: abort.signal });
  let stable = 0;
  // Initial page composition can span several refreshes. Start measuring
  // sustained playback only after the first five frames, without delaying input.
  let startupFrames = 5;
  let frame = 0,
    last = null,
    visible = true,
    state = "playing",
    gesture,
    manualPlay = false,
    hold,
    tap,
    beforeTap,
    rewind,
    cycle = 0,
    idle = 0,
    cooldown = 0,
    settle = 0,
    retries = 0,
    probe;
  const ids = images.map((_, i) => i),
    hits = new Map();
  let remaining = reserve.length;
  const scene = {
    config,
    images: images.slice(),
    progress: motion.progress,
    origins: ids.map(() => ({ x: 0.5, y: 0.5, energy: 1, finished: -500 })),
    offsets: new Float32Array(count * 50),
    clock: 0,
    delta: 0,
    reverse: 0,
    egg: { ids: new Set(), strength: 0, level: 0 },
  };
  function shuffle() {
    const next = [...scene.order];
    const selected = ids.slice();
    for (let i = selected.length - 1; i > 0; i--) {
      const j = Math.floor(random(config.seed + cycle * count + i) * (i + 1));
      [selected[i], selected[j]] = [selected[j], selected[i]];
    }
    const batch = selected.slice(0, stable < 2000 ? 2 : 4);
    batch.forEach(
      (id, i) => (next[id] = scene.order[batch[(i + 1) % batch.length]]),
    );
    scene.next = next;
    // Draw without replacement. Only completed cycles consume a reserve image.
    if (reserve.length && batch.length > 1) {
      const index = Math.floor(Math.random() * remaining);
      scene.incoming = { id: batch[0], image: reserve[index], index };
    }
  }
  function acceptIncoming() {
    const incoming = scene.incoming;
    if (!incoming) return;
    const { id, image, index } = incoming;
    // Exhaust the current pool in random order before recycling outgoing logos.
    remaining--;
    reserve[index] = reserve[remaining];
    reserve[remaining] = scene.images[id];
    if (!remaining) remaining = reserve.length;
    scene.images[id] = image;
    scene.incoming = null;
  }
  function reset() {
    manualPlay = false;
    scene.origins.forEach((o) =>
      Object.assign(o, {
        x: 0.5,
        y: 0.5,
        energy: 1,
        dragRate: 0,
        captured: 0,
        launch: null,
        launchFrom: 0,
        landing: null,
        finished: -500,
      }),
    );
    motion.enter(-1);
    motion.progress.fill(0);
    motion.rate.fill(0);
    scene.offsets.fill(0);
    hits.clear();
    scene.egg = { ids: new Set(), strength: 0, level: 0 };
    Object.assign(scene, {
      phase: 0,
      mode: "auto",
      order: [...ids],
      reverse: 0,
      pointer: null,
      active: -1,
    });
    shuffle();
  }
  reset();
  function measure() {
    const area = root.getBoundingClientRect(),
      width = area.width,
      rise =
        parseFloat(getComputedStyle(root).getPropertyValue("--pm-rise")) ||
        Math.min(92, Math.max(38, width * 0.115)),
      height = area.height + rise + 10;
    if (!width || !area.height) return;
    const ratio = Math.min(
      2,
      devicePixelRatio,
      4096 / width,
      4096 / height,
      Math.sqrt(2400000 / (width * height)),
    );
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    canvas.style.cssText =
      "position:absolute;pointer-events:none;left:0;top:-" +
      rise +
      "px;width:" +
      width +
      "px;height:" +
      height +
      "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const boxes = images.map((img) => {
      const r = img.getBoundingClientRect();
      const cell = img.closest("[data-pm-cell]")?.getBoundingClientRect();
      const hit = cell
        ? {
            x: cell.left - area.left,
            y: cell.top - area.top + rise,
            w: cell.width,
            h: cell.height,
          }
        : null;
      return {
        x: r.left - area.left,
        y: r.top - area.top + rise,
        hit,
        contain: img.dataset.pmFit === "contain",
        w: r.width,
        h: r.height,
      };
    });
    // Reserve only the empty lane between this row and the one above.
    for (const box of boxes) {
      let top = 0;
      for (const other of boxes)
        if (other.y + other.h <= box.y) top = Math.max(top, other.y + other.h);
      box.clearance = box.y - top;
    }
    Object.assign(scene, { width, height, boxes, rise });
    draw();
  }
  function draw() {
    if (scene.width) render(ctx, scene);
  }
  function emit() {
    onState(state, governor.suspended);
  }
  function wake() {
    if (
      !frame &&
      visible &&
      !document.hidden &&
      !abort.signal.aborted &&
      !probe
    )
      frame = requestAnimationFrame(step);
  }
  function set(value) {
    state = value;
    emit();
    wake();
  }
  function stop() {
    cancel();
    settle = 0;
    reset();
    set("stopped");
    draw();
  }
  function play() {
    if (state === "stopped") reset();
    set("playing");
  }
  function pause() {
    manualPlay = false;
    set("paused");
  }
  function reverse() {
    if (rewind) return;
    rewind = {
      elapsed: 0,
      phase: scene.phase,
      progress: motion.progress.slice(),
      state,
      start: scene.reverse,
      egg: scene.egg.strength,
    };
    wake();
  }
  function release() {
    if (!rewind) return;
    const prior = rewind.state;
    rewind = null;
    if (scene.reverse >= 1) reset();
    set(prior);
  }
  function step(now) {
    frame = 0;
    const ms = last === null ? 0 : now - last;
    last = now;
    if (startupFrames > 0) startupFrames--;
    else if (ms > 0) governor.sample(ms);
    if (governor.suspended) {
      if (!canvas.hidden || (governor.elapsed === 0 && !governor.fast && ms)) {
        canvas.hidden = true;
        cancel();
        cancelAnimationFrame(frame);
        frame = 0;
        root.classList.remove("pm-active");
        emit();
        const delays = [5, 8, 13, 21, 34, 55];
        probe = setTimeout(
          () => {
            probe = null;
            last = null;
            governor.clear();
            wake();
          },
          1000 * delays[Math.min(5, retries++)],
        );
        last = null;
        stable = 0;
        return;
      }

      wake();
      return;
    }
    if (canvas.hidden) {
      clearPress();
      reset();
      canvas.hidden = false;
      root.classList.add("pm-active");
      emit();
    }
    stable += ms;
    if (stable > 10000) retries = 0;
    scene.delta = Math.min(100, ms);
    const dt = scene.delta;
    settle -= dt;
    if (rewind) {
      rewind.elapsed += dt;
      const f = clamp(rewind.elapsed / config.reverseMs);
      scene.reverse = rewind.start + (1 - rewind.start) * f;
      scene.phase = rewind.phase * (1 - f);
      scene.egg.strength = rewind.egg * (1 - f);
      motion.progress.set(rewind.progress.map((v) => v * (1 - f)));
    } else if (
      !gesture?.pending &&
      (state === "playing" || (scene.mode === "manual" && manualPlay))
    ) {
      scene.clock += dt;
      if (scene.reverse)
        scene.reverse = Math.max(0, scene.reverse - dt / config.reverseMs);
      if (scene.mode === "auto") {
        scene.phase += dt / (config.durationMs * 2);
        if (scene.phase >= 1) {
          scene.phase -= 1;
          acceptIncoming();
          scene.order = scene.next;
          cycle++;
          shuffle();
        }
      } else {
        motion.tick(dt);
        motion.progress.forEach((v, i) => {
          if (!v && motion.rate[i] < 0) {
            motion.rate[i] = 0;
            scene.origins[i].finished = scene.clock;
            scene.origins[i].launch = null;
            scene.origins[i].launchFrom = 0;
            scene.origins[i].landing = null;
          }
        });
        if (
          !gesture &&
          state === "playing" &&
          scene.clock - idle >= config.idleMs
        ) {
          reset();
        }
      }
      const egg = scene.egg;
      if (egg.level) {
        const t = (scene.clock - egg.start) / egg.duration;
        egg.strength = smooth(clamp(Math.min(t * 4, (1 - t) * 4)));
        if (t >= 1) {
          if (egg.level >= 8) cooldown = scene.clock + 21000;
          egg.level = 0;
          egg.ids.clear();
        }
      }
    }
    draw();
    if (
      state !== "playing" &&
      manualPlay &&
      scene.mode === "manual" &&
      !gesture &&
      !motion.progress.some(Boolean) &&
      !scene.egg.level
    )
      manualPlay = false;
    const running = rewind
      ? scene.reverse < 1
      : !gesture?.pending &&
        (state === "playing" ||
          (manualPlay &&
            scene.mode === "manual" &&
            (motion.progress.some(Boolean) || scene.egg.level || gesture)));
    if (running || settle > 0 || gesture?.drag) wake();
    else last = null;
  }
  function slotAt(pt) {
    return (
      scene.boxes?.findIndex((box) => {
        const b = box.hit ?? box;
        return (
          pt.x >= b.x && pt.x < b.x + b.w && pt.y >= b.y && pt.y < b.y + b.h
        );
      }) ?? -1
    );
  }
  // The governor may pause the canvas. Provide direct feedback without
  // scheduling animation frames or restarting the automatic cycle.
  let fallbackImage = null;
  function showFallback(e) {
    const rect = root.getBoundingClientRect();
    const slot = slotAt({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top + scene.rise,
    });
    fallbackImage?.classList.remove("pm-pressed");
    fallbackImage = images[slot];
    fallbackImage?.classList.add("pm-pressed");
  }
  function clearPress() {
    scene.pressed = -1;
    fallbackImage?.classList.remove("pm-pressed");
    fallbackImage = null;
  }
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  // A short crossing may start and finish between two animation frames.
  function finishContact() {
    const id = motion.active;
    if (id < 0) return;
    if (scene.origins[id].launch != null)
      scene.origins[id].landing = scene.clock;
    if (!scene.origins[id].dragRate) return;
    if (motion.progress[id] < 0.04) {
      scene.origins[id].quickPass = true;
      motion.progress[id] = 0.04;
    }
  }
  function drag(pt, speed, time) {
    scene.pointer = pt;
    manualPlay = true;
    if (scene.mode === "auto") {
      motion.progress.set(
        ids.map((i) => {
          const v = clamp((scene.phase - 0.05 * (i % 3)) * 1.12);
          return scene.order[i] === scene.next[i] ? 0 : 2 * Math.min(v, 1 - v);
        }),
      );
      motion.rate.set(motion.progress.map((v) => -v / config.returnMs));
      if (scene.phase > 0.5) {
        if (
          scene.incoming &&
          (scene.phase - 0.05 * (scene.incoming.id % 3)) * 1.12 > 0.5
        )
          acceptIncoming();
        scene.order = scene.next;
      }
      scene.incoming = null;
      scene.mode = "manual";
    }
    const slot = slotAt(pt);
    const id = scene.order.indexOf(slot);
    if (motion.active === id) return;
    finishContact();
    motion.enter(id, speed);
    scene.trailId = -1;
    scene.active = id;
    if (id < 0) return;
    const b = scene.boxes[slot],
      energy = 0.9 + 0.18 * clamp((speed - 150) / 600);
    if (!motion.progress[id])
      scene.origins[id] = {
        x: clamp((pt.x - b.x) / b.w),
        y: clamp((pt.y - b.y) / b.h),
        energy,
        dragRate: motion.rate[id],
        finished: -500,
      };
    const selected = scene.origins[id];
    if (selected.landing != null) {
      selected.launchFrom = sweepHeight(selected, scene.clock, config.returnMs);
      selected.launch = scene.clock;
      selected.landing = null;
    }
    const current = { id, time, x: b.x + b.w / 2, y: b.y + b.h / 2, h: b.h };
    const previous = gesture.lastContact;
    if (isRowSweep(previous, current)) {
      for (const index of [previous.id, id]) {
        const origin = scene.origins[index];
        if (origin.launch == null) {
          // Capture automatic fragments where they are, then bring them
          // back over their slot instead of leaving them at the common target.
          if (!origin.dragRate) {
            origin.captured = motion.progress[index];
            origin.captureTime = scene.clock;
            origin.dragRate = 0.8 / config.durationMs;
            motion.progress[index] = 0.04;
            if (index !== id) motion.rate[index] = -0.04 / config.returnMs;
          }
          origin.launch = scene.clock;
          origin.landing = index === id ? null : scene.clock;
        }
      }
    }
    gesture.lastContact = current;
    hits.set(id, scene.clock);
    const n = level(hits, scene.clock);
    if (n > scene.egg.level && scene.clock >= cooldown)
      scene.egg = {
        level: n,
        start: scene.clock,
        strength: 0,
        duration: { 3: 610, 5: 987, 8: 4181, 13: 5000 }[n],
        ids: new Set(hits.keys()),
      };
  }
  function cancel() {
    clearTimeout(tap);
    clearTimeout(hold);
    tap = null;
    clearPress();
    gesture = null;
    scene.pointer = null;
    finishContact();
    motion.enter(-1);
    scene.active = -1;
    idle = scene.clock;
    settle = 610;
    release();
    wake();
  }
  listen(root, "pointerdown", (e) => {
    if (gesture || e.button !== 0 || !e.isPrimary) return;
    if (governor.suspended) {
      root.setPointerCapture(e.pointerId);
      showFallback(e);
      return;
    }
    const second = !!tap;
    clearTimeout(tap);
    tap = null;
    if (!second) beforeTap = state;
    const pt = point(e);
    scene.pressed = slotAt(pt);
    gesture = {
      id: e.pointerId,
      second,
      pending: true,
      pt,
      first: pt,
      start: e.timeStamp,
      time: e.timeStamp,
      turn: 0,
    };
    root.setPointerCapture(e.pointerId);
    hold = setTimeout(() => {
      clearPress();
      gesture.pending = false;
      gesture.long = true;
      reverse();
    }, config.holdMs);
    wake();
  });
  listen(root, "pointermove", (e) => {
    if (governor.suspended && e.isPrimary && e.buttons & 1) {
      showFallback(e);
      return;
    }
    const g = gesture;
    if (!g || e.pointerId !== g.id) return;
    const pt = point(e),
      dx = pt.x - g.pt.x,
      dy = pt.y - g.pt.y;
    if (!g.drag) {
      if (Math.hypot(pt.x - g.first.x, pt.y - g.first.y) < config.tolerancePx)
        return;
      clearTimeout(hold);
      if (
        getComputedStyle(root).touchAction.includes("pan-y") &&
        e.pointerType === "touch" &&
        e.timeStamp - g.start < config.dragMs &&
        Math.abs(dy) > Math.abs(dx)
      ) {
        cancel();
        return;
      }
      if (g.long) {
        release();
        g.long = false;
      }
      clearPress();
      g.pending = false;
      g.drag = true;
      hits.clear();
      drag(g.first, 300, g.start);
    }
    const angle = Math.atan2(dy, dx);
    if (g.angle !== undefined && dx * dx + dy * dy > 4)
      g.turn += Math.atan2(
        Math.sin(angle - g.angle),
        Math.cos(angle - g.angle),
      );
    if (Math.abs(g.turn) > 2.1)
      pt.spin = Math.sign(g.turn) * Math.min(1.6, Math.abs(g.turn) / 4);
    g.angle = angle;
    const distance = Math.hypot(dx, dy);
    const speed = (1000 * distance) / Math.max(1, e.timeStamp - g.time);
    // Follow the actual segment even when the browser coalesces pointer events.
    if (distance > 12) {
      for (const point of crossedIcons(scene.boxes, g.pt, pt))
        drag(point, speed, g.time + point.t * (e.timeStamp - g.time));
    }
    drag(pt, speed, e.timeStamp);
    g.pt = pt;
    g.time = e.timeStamp;
    wake();
  });
  listen(root, "pointerup", (e) => {
    if (e.isPrimary) clearPress();
    const g = gesture;
    if (!g || g.id !== e.pointerId) return;
    clearTimeout(hold);
    gesture = null;
    if (g.drag || g.long) {
      cancel();
      return;
    }
    if (g.second) {
      beforeTap === "playing" ? pause() : play();
    } else {
      stop();
      // Only recognition of a possible second tap needs a timer.
      tap = setTimeout(() => {
        tap = null;
      }, config.doubleMs);
    }
    wake();
  });
  listen(root, "pointercancel", (e) => {
    if (e.isPrimary) clearPress();
    if (gesture?.id === e.pointerId) cancel();
  });
  listen(root, "lostpointercapture", (e) => {
    if (e.isPrimary) clearPress();
    if (gesture?.id === e.pointerId) cancel();
  });
  listen(window, "blur", () => {
    clearPress();
    if (gesture) cancel();
  });
  listen(root, "dragstart", (e) => e.preventDefault());
  listen(root, "contextmenu", (e) => {
    if (gesture) e.preventDefault();
  });
  function visibility() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
    governor.clear();
    if (!visible || document.hidden) cancel();
    else wake();
  }
  listen(document, "visibilitychange", visibility);
  const size = new ResizeObserver(measure),
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visibility();
    });
  root.append(canvas);
  root.classList.add("pm-active");
  measure();
  size.observe(root);
  observer.observe(root);
  wake();
  return {
    play,
    pause,
    stop,
    reverse,
    release,
    getState: () => state,
    destroy() {
      clearPress();
      abort.abort();
      cancelAnimationFrame(frame);
      clearTimeout(probe);
      clearTimeout(tap);
      clearTimeout(hold);
      size.disconnect();
      observer.disconnect();
      canvas.remove();
      root.classList.remove("pm-active");
    },
  };
}
