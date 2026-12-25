// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import {
  surfaceOptions,
  surfacePose,
  createSurfaceMotion,
} from "phimotion/surfaces";
import {
  streamPhase,
  random,
  MarklhorPreset,
  flightDistance,
  explosion,
} from "../src/domain.js";

test("surface options are bounded and independent of image settings", () => {
  const opts = { attraction: "point", targetX: 0.75 };
  const c = surfaceOptions(opts);
  opts.targetX = 0;
  assert.equal(c.targetX, 0.75);
  assert.ok(Object.isFrozen(c));
  assert.equal(surfaceOptions().attraction, "line");
  for (const bad of [
    false,
    null,
    [],
    new Date(),
    Object.create({ targetX: 1 }),
    { __bad: 1 },
    { attraction: "url" },
    { spread: Infinity },
    { bandRatio: NaN },
    { targetX: -1 },
    { restMs: -1 },
    { settleMs: 1 },
    { maxActive: 2.1 },
    { maxActive: 401 },
  ])
    assert.throws(() => surfaceOptions(bad));
  assert.throws(() => createSurfaceMotion([]), RangeError);
});
test("line has independent destinations and point has one destination", () => {
  for (const attraction of ["point", "line"]) {
    const config = surfaceOptions({ attraction, targetX: 0.75 });
    const poses = [20, 320].map((x) =>
      surfacePose(config, 4, 91, 1, x, 100, 400, 210, true),
    );
    for (const pose of poses) assert.equal(pose.y, 210);
    if (attraction === "point") assert.ok(poses.every((p) => p.x === 300));
    else assert.equal(poses[1].x - poses[0].x, 300);
  }
});
test("forward and backward motion reuse the reference burst, phase and stretch", () => {
  const c = surfaceOptions();
  for (const small of [true, false])
    for (let i = 0; i < 50; i++) {
      const seed = 1009,
        at = (t) => surfacePose(c, i, seed, t, 70, 100, 320, 400, small);
      const path = Array.from({ length: 101 }, (_, n) => at(n / 100));
      for (let n = 100; n >= 0; n--) {
        const p = at(n / 100);
        assert.deepEqual(p, path[n]);
        const u = streamPhase(
          n / 100,
          Math.floor(random(i + seed + 12) * 25),
          0,
          MarklhorPreset,
        );
        const [, dx, dy, r] = explosion(
          i % 25,
          u,
          1,
          seed + Math.floor(i / 25),
        );
        const distance = flightDistance(u, MarklhorPreset);
        assert.equal(p.spin, r);
        assert.equal(p.travel, distance);
        assert.equal(
          p.y,
          100 + 300 * distance + dy * (49 * (small ? 0.79 : 1)) * 0.72,
        );
        assert.ok(Number.isFinite(p.x) && Number.isFinite(dx));
        if (n) assert.ok(p.travel >= path[n - 1].travel);
      }
    }
});
function environment(t) {
  const doc = new EventTarget(),
    win = new EventTarget(),
    media = new EventTarget();
  const paints = [],
    frames = new Map();
  let seq = 0,
    selection = false;
  const canvasList = [];
  class Card {
    ownerDocument = doc;
    dataset = {};
    style = {
      clipPath: "inset(0px)",
      getPropertyPriority: () => "",
      setProperty(k, v) {
        this.clipPath = v;
      },
    };
    contains(el) {
      return this === el;
    }
    querySelector() {
      return null;
    }
    getBoundingClientRect() {
      return {
        width: 330,
        height: 400,
        left: 0,
        right: 330,
        top: 540,
        bottom: 940,
      };
    }
  }
  doc.createElement = () => {
    const canvas = new EventTarget();
    canvasList.push(canvas);
    const ctx = new Proxy(
      {
        fillRect() {
          paints.push(1);
        },
      },
      { get: (t, k) => t[k] ?? (() => {}) },
    );
    return Object.assign(canvas, {
      style: {},
      setAttribute() {},
      getContext: () => ctx,
      remove() {
        canvas.removed = true;
      },
    });
  };
  doc.body = { append() {} };
  win.getSelection = () => ({ isCollapsed: !selection });
  const globals = {
    HTMLElement: Card,
    document: doc,
    window: win,
    innerHeight: 800,
    innerWidth: 390,
    scrollY: 0,
    devicePixelRatio: 3,
    matchMedia: () => media,
    location: { origin: "https://local.test" },
    getComputedStyle: () => ({ objectPosition: "50% 50%", objectFit: "cover" }),
    requestAnimationFrame: (fn) => {
      frames.set(++seq, fn);
      return seq;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  };
  for (const [key, value] of Object.entries(globals)) {
    const prev = Object.getOwnPropertyDescriptor(globalThis, key);
    t.after(() => {
      if (prev) Object.defineProperty(globalThis, key, prev);
      else delete globalThis[key];
    });
    Object.defineProperty(globalThis, key, {
      value,
      writable: true,
      configurable: true,
    });
  }
  function tick(time = performance.now()) {
    const pending = [...frames.values()];
    frames.clear();
    for (const cb of pending) cb(time);
  }
  function scroll(delta = 10) {
    globalThis.scrollY += delta;
    win.dispatchEvent(new Event("scroll"));
    tick();
  }
  return { Card, doc, win, media, frames, paints, canvasList, tick, scroll,
    select(value) { selection = value; } };
}

test("surface budget, reduced motion, reading safeguards, fallback and Q06", (t) => {
  const { Card, doc, media, frames, paints, canvasList, tick, scroll, select } = environment(t);
  const a = new Card(),
    b = new Card(),
    d = new Card();
  const first = createSurfaceMotion([a, b], { maxActive: 40 });
  const second = createSurfaceMotion([d]);
  assert.throws(() => createSurfaceMotion([a]), TypeError);
  scroll();
  tick(performance.now() + 100);
  assert.ok(first.status().active > 0 && first.status().active <= 40);
  assert.ok(second.status().active > 0 && second.status().active <= 120);
  assert.ok(paints.length);
  assert.match(a.style.clipPath, /polygon/);
  first.pause();
  assert.equal(a.style.clipPath, "inset(0px)");
  assert.match(d.style.clipPath, /polygon/);
  first.play();
  scroll();
  tick(performance.now() + 100);
  canvasList[0].dispatchEvent(new Event("contextlost"));
  assert.equal(a.style.clipPath, "inset(0px)");
  assert.ok(first.status().failed);
  canvasList[0].dispatchEvent(new Event("contextrestored"));
  assert.equal(first.status().failed, false);
  select(true);
  scroll();
  assert.equal(frames.size, 0);
  select(false);
  media.matches = true;
  scroll();
  assert.equal(frames.size, 0);
  media.matches = false;
  doc.activeElement = a;
  scroll();
  assert.equal(a.style.clipPath, "inset(0px)");
  doc.activeElement = null;
  scroll(700);
  assert.equal(frames.size, 0);
  scroll();
  tick(performance.now() + 450);
  assert.equal(frames.size, 0);
  first.destroy();
  first.destroy();
  assert.ok(canvasList[0].removed);
  scroll();
  assert.equal(frames.size, 1);
  second.destroy();
  assert.equal(frames.size, 0);
  const third = createSurfaceMotion([a]);
  scroll();
  third.destroy();
  assert.equal(a.style.clipPath, "inset(0px)");
});

test("one frame per scroll burst, no stale paints after pause or destruction", (t) => {
  const { Card, win, canvasList, frames, scroll, tick } = environment(t);
  const card = new Card();
  const scene = createSurfaceMotion([card]);
  card.style.clipPath = "inset(5px)";
  scroll();
  const stale = [...frames.values()][0];
  for (let i = 0; i < 10; i++) {
    globalThis.scrollY++;
    win.dispatchEvent(new Event("scroll"));
  }
  assert.equal(frames.size, 1);
  scene.pause();
  assert.equal(card.style.clipPath, "inset(5px)");
  assert.equal(frames.size, 0);
  scene.play();
  scroll();
  stale(performance.now());
  assert.equal(frames.size, 1);
  tick(performance.now() + 50);
  assert.ok(scene.status().active > 0);
  scene.destroy();
  scene.play();
  scene.pause();
  scroll();
  assert.equal(frames.size, 0);
  assert.equal(canvasList[0].width, 0);
  assert.equal(canvasList[0].height, 0);
  assert.equal(card.style.clipPath, "inset(5px)");
});

test("slow frames lower detail, then change density only at rest", (t) => {
  const { Card, canvasList, win, tick, scroll } = environment(t);
  const scene = createSurfaceMotion([new Card()]);
  const start = performance.now() + 100;
  let now = start;
  t.mock.method(performance, "now", () => now);
  scroll();
  assert.equal(canvasList[0].width, 780);
  for (let i = 1; i <= 45; i++) {
    now = start + i * 50;
    globalThis.scrollY++;
    win.dispatchEvent(new Event("scroll"));
    tick(now);
  }
  assert.ok(scene.status().level > 0);
  assert.equal(canvasList[0].width, 780);
  scene.pause();
  scene.play();
  scroll();
  assert.ok(canvasList[0].width < 780);
  assert.ok(scene.status().active > 0);
  scene.destroy();
});

test("local texture, external image fallback and HTML recovery on draw failure", (t) => {
  const { Card, canvasList, frames, scroll, tick } = environment(t);
  const card = new Card();
  const img = {
    complete: true, naturalWidth: 330, naturalHeight: 400,
    src: "https://local.test/photo.jpg",
    getBoundingClientRect: () => card.getBoundingClientRect(),
  };
  card.querySelector = () => img;
  const scene = createSurfaceMotion([card]);
  const ctx = canvasList[0].getContext("2d");
  let draws = 0;
  ctx.drawImage = () => { draws++; };
  let now = 100;
  t.mock.method(performance, "now", () => now);
  scroll();
  now += 80;
  tick();
  assert.ok(draws > 0);
  img.src = "https://external.test/photo.jpg";
  draws = 0;
  now += 16;
  scroll();
  assert.equal(draws, 0);
  assert.match(card.style.clipPath, /polygon/);
  ctx.fillRect = () => { throw Error("Canvas unavailable"); };
  now += 16;
  scroll();
  assert.equal(scene.status().failed, true);
  assert.equal(card.style.clipPath, "inset(0px)");
  assert.equal(frames.size, 0);
  assert.ok(canvasList[0].hidden);
  scene.destroy();
});

test("invalid groups and canvas allocation failure leave the card reusable", (t) => {
  const { Card, doc, frames, scroll } = environment(t);
  const a = new Card(), b = new Card();
  a.contains = el => el === b;
  assert.throws(() => createSurfaceMotion([a, b]), TypeError);
  assert.throws(() => createSurfaceMotion([a, a]), RangeError);
  const create = doc.createElement;
  doc.createElement = () => ({ ...create(), getContext: () => null });
  const failed = createSurfaceMotion([b]);
  assert.ok(failed.status().failed && failed.status().destroyed);
  doc.createElement = create;
  const scene = createSurfaceMotion([b]);
  scroll();
  assert.equal(frames.size, 1);
  scene.destroy();
});

test("live attraction changes retain the canvas, timing and validated budget", (t) => {
  const { Card, canvasList, frames, scroll, tick } = environment(t);
  const scene = createSurfaceMotion([new Card()]);
  let now = 100;
  t.mock.method(performance, "now", () => now);
  scroll();
  now += 60;
  tick();
  assert.ok(scene.status().active > 0);
  const canvas = canvasList[0];
  scene.configure({ attraction: "point", targetX: 0.8, maxActive: 48 });
  assert.throws(() => scene.configure({ targetX: 2 }), RangeError);
  now += 20;
  tick();
  assert.ok(scene.status().active > 0 && scene.status().active <= 48);
  assert.equal(canvasList.length, 1);
  assert.equal(canvas.hidden, false);
  assert.equal(frames.size, 1);
  scene.pause();
  scene.configure({ attraction: "line" });
  assert.equal(frames.size, 0);
  scene.destroy();
});
