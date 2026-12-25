// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { Cloud } from "../src/cloud.js";
import { render, releaseSurfaces } from "../src/render.js";
import { options, dragProgress } from "../src/domain.js";

for (const reverse of [0, 0.5, 1]) {
  test(
    "swapping Visual Studio and Office preserves proportions, reverse=" +
      reverse,
    () => {
      const boxes = [
        { x: 0, y: 0, w: 64, h: 40 },
        { x: 80, y: 0, w: 32, h: 40 },
      ];
      const scene = {
        boxes,
        images: [0, 1],
        order: [1, 0],
        next: [1, 0],
        mode: "auto",
        phase: 0,
        reverse,
        width: 140,
        height: 80,
        origins: [{ finished: 20 }, { finished: 20 }],
        clock: 20,
        egg: { ids: new Set() },
        config: options(),
      };
      const draws = [];
      const ctx = {
        canvas: { width: 176, height: 101 },
        resetTransform() {},
        clearRect(...rect) {
          assert.deepEqual(rect, [0, 0, 176, 101]);
        },
        save() {},
        restore() {},
        drawImage(...args) {
          draws.push(args);
        },
      };
      render(ctx, scene);
      assert.equal(draws.length, 2);
      for (const [id, x, y, w, h] of draws) {
        const home = boxes[id],
          dest = boxes[1 - id];
        assert.equal(w / h, home.w / home.h);
        assert.ok(w <= home.w && h <= home.h);
        assert.equal(x + w / 2, dest.x + dest.w / 2);
        assert.equal(y + h / 2, dest.y + dest.h / 2);
        const scale = Math.min(1, dest.w / home.w, dest.h / home.h);
        assert.deepEqual([w, h], [home.w * scale, home.h * scale]);
      }
    },
  );
}

function movingIcon() {
  const scene = {
    boxes: [{ x: 10, y: 20, w: 42, h: 42 }],
    images: [{ naturalWidth: 80, naturalHeight: 80 }],
    order: [0],
    next: [0],
    mode: "manual",
    progress: [0.25],
    reverse: 0,
    width: 150,
    height: 100,
    origins: [{ x: 0.5, y: 0.5, energy: 1.8 }],
    clock: 20,
    egg: { ids: new Set() },
    config: options(),
    active: 0,
    pointer: { x: 10, y: 20 },
    offsets: new Float32Array(50),
    delta: 16,
  };
  const noop = () => {};
  let strokes = 0;
  const ctx = {
    canvas: { width: 150, height: 100 },
    save: noop,
    restore: noop,
    resetTransform: noop,
    clearRect: noop,
    translate: noop,
    rotate: noop,
    transform: noop,
    drawImage: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    stroke() {
      strokes++;
    },
    fillRect(x, y, w, h) {
      assert.ok(w <= 1 && h <= 1, "unexpected rectangle outside cube face");
    },
  };
  return { scene, ctx, strokes: () => strokes };
}

test("drag reaches the former 160 ms pose at 100 ms and rejoins the curve at 800 ms", () => {
  const { scene } = movingIcon();
  Object.assign(scene.origins[0], {
    dragRate: 0.65 / scene.config.durationMs,
    energy: 1.08,
  });
  const origin = scene.origins[0];
  const sample = (ms) => dragProgress(origin, ms * origin.dragRate);
  function original(ms) {
    const p = ms * origin.dragRate;
    return p * (0.32 + 0.68 * p);
  }
  assert.ok(Math.abs(sample(100) - original(160)) < 1e-10);
  assert.ok(
    sample(100) < sample(250) &&
      sample(250) < sample(400) &&
      sample(400) < sample(600),
  );
  assert.ok(Math.abs(sample(800) - original(800)) < 1e-10);
});

test("press and group effects draw a whole logo only at rest", () => {
  const { scene, ctx } = movingIcon();
  scene.egg = { ids: new Set([0]), strength: 1, level: 5 };
  scene.origins[0].dragRate = 0.65 / scene.config.durationMs;
  scene.origins[0].energy = 1.08;
  scene.pointer = null;
  for (const progress of [0, 0.01, 0.06, 0.12, 0.2, 0.12, 0.01, 0]) {
    scene.pressed = progress === 0 ? 0 : -1;
    scene.progress[0] = progress;
    const logos = [];
    ctx.drawImage = (_, ...args) => {
      if (args.length === 4) logos.push(args);
    };
    render(ctx, scene);
    assert.deepEqual(logos, progress === 0 ? [[10, 20, 42, 42]] : []);
  }
});

test("a fast swipe pushes detached tiles outward and they settle without moving the logo", () => {
  const { scene, ctx } = movingIcon();
  scene.pointer = null;
  scene.active = -1;
  scene.detail = 4;
  scene.delta = 48;
  const centers = [];
  ctx.translate = (x, y) => centers.push([x, y]);
  render(ctx, scene);
  const [[x, y]] = centers;
  scene.brush = {
    startX: x - 100,
    startY: y - 10,
    x: x + 100,
    y: y - 10,
    radius: 48,
  };
  centers.length = 0;
  render(ctx, scene);
  assert.ok(Math.abs(centers[0][0] - x) < 0.001);
  assert.ok(centers[0][1] > y + 10);
  scene.brush = null;
  for (let i = 0; i < 20; i++) render(ctx, scene);
  assert.ok(scene.offsets.every((n) => n === 0));
  scene.brush = { startX: x, startY: y, x, y, radius: 64 };
  render(ctx, scene);
  assert.ok(scene.offsets.some((n) => Math.abs(n) > 1));
  scene.progress[0] = 0;
  render(ctx, scene);
  assert.ok(scene.offsets.every((n) => n === 0));
});

test("a stale icon pointer alone cannot attract neighbouring logos", () => {
  const { scene, ctx } = movingIcon();
  scene.active = -1;
  scene.pointer = { x: 53, y: 41, spin: 1 };
  scene.progress[0] = 0;
  const draws = [];
  ctx.drawImage = (_, ...args) => draws.push(args);
  render(ctx, scene);
  assert.deepEqual(draws, [[10, 20, 42, 42]]);
  scene.progress[0] = 0.25;
  render(ctx, scene);
  assert.ok(scene.offsets.every((value) => value === 0));
  scene.active = 0;
  scene.pointer.x = 51;
  render(ctx, scene);
  assert.ok(scene.offsets.some((value) => value !== 0));
});

test("fast strokes end on departure, including all intermediate return frames", () => {
  const { scene, ctx, strokes } = movingIcon();
  render(ctx, scene);
  scene.progress[0] = 0.26;
  render(ctx, scene);
  const count = strokes();
  assert.ok(count > 0);
  scene.active = -1;
  for (const t of [0.25, 0.15, 0.05, 0.01, 0.001, 0]) {
    scene.progress[0] = t;
    if (t < 0.2) scene.pointer = null;
    render(ctx, scene);
    assert.equal(strokes(), count);
  }
});

test("stationary and moving pieces cover each source cell exactly once", () => {
  const { scene, ctx } = movingIcon();
  scene.pointer = null;
  scene.detail = 4;
  scene.active = -1;
  for (const progress of [0.001, 0.065, 0.25, 0.065, 0.001]) {
    scene.progress[0] = progress;
    const coverage = new Uint8Array(25);
    ctx.drawImage = (img, sx, sy, sw, sh, ...dest) => {
      assert.equal(dest.length, 4);
      for (let i = 0; i < 25; i++) {
        const x = ((i % 5) + 0.5) * 16,
          y = (Math.floor(i / 5) + 0.5) * 16;
        if (x >= sx && x < sx + sw && y >= sy && y < sy + sh) coverage[i]++;
      }
    };
    render(ctx, scene);
    assert.ok(coverage.every((n) => n === 1));
  }
});

test("F38 no full logo under an explosion or a renewed hover during return", () => {
  for (const detail of [0, 1, 2, 3, 4]) {
    const { scene, ctx } = movingIcon();
    scene.pointer = null;
    scene.detail = detail;
    scene.sheets = new WeakMap([
      [scene.images[0], { width: 160, height: 160 }],
    ]);
    const o = scene.origins[0];
    Object.assign(o, {
      energy: 1.08,
      dragRate: 0.65 / scene.config.durationMs,
    });
    let whole = 0,
      pieces = 0;
    ctx.drawImage = (...args) => {
      if (args.length === 5) whole++;
      else pieces++;
    };
    for (const v of [0.03, 0.12, 0.2]) {
      scene.progress[0] = v;
      render(ctx, scene);
      assert.equal(whole, 0);
    }
    o.startAt = 0.1;
    o.resume = Float64Array.from({ length: 25 }, (_, i) => 0.12 - i * 0.003);
    scene.progress[0] = 0;
    pieces = 0;
    render(ctx, scene);
    assert.equal(whole, 0);
    assert.ok(pieces > 0);
  }
});
test("a returning logo never appears underneath its loose fragments", () => {
  for (const detail of [0, 4]) {
    const { scene, ctx } = movingIcon();
    scene.detail = detail;
    scene.pointer = null;
    scene.active = -1;
    scene.rates = [-0.01];
    scene.ratio = 1.25;
    const draws = [];
    ctx.drawImage = (...args) => draws.push(args);
    for (const t of [0.12, 0.08, 0.045, 0.01, 0.001]) {
      draws.length = 0;
      scene.progress[0] = t;
      render(ctx, scene);
      assert.ok(draws.length > 0);
      assert.ok(draws.every((args) => args.length === 9));
      assert.ok(draws.every((args) => args[4] < 80));
    }
    scene.progress[0] = 0;
    draws.length = 0;
    render(ctx, scene);
    assert.deepEqual(draws, [[scene.images[0], 10, 20, 42, 42]]);
  }
});

test("coasting and return draw fragments without a logo behind them", () => {
  const { scene, ctx } = movingIcon();
  scene.detail = 4;
  scene.active = -1;
  scene.progress[0] = 0.005;
  scene.rates = [-0.01];
  Object.assign(scene.origins[0], {
    launch: 0,
    landing: 1100,
    dragRate: 0.00025,
  });
  let whole = 0;
  ctx.drawImage = (...args) => {
    if (args.length === 5) whole++;
  };
  scene.clock = 100;
  render(ctx, scene);
  assert.equal(whole, 0);
  for (const clock of [5200, 5600, 5900, 6090]) {
    scene.clock = clock;
    render(ctx, scene);
    assert.equal(whole, 0);
  }
});

test("automatic rebuild keeps emerging faces in bounds and eases opacity", () => {
  const { scene, ctx } = movingIcon();
  scene.pointer = null;
  scene.mode = "auto";
  scene.next = [1];
  scene.images[0].dataset = { pmEffect: "steps" };
  scene.boxes.push({ ...scene.boxes[0], x: 80 });
  // Bottom left starts first. Its row spans 39% of the rebuild.
  for (const height of [72, 140]) {
    scene.height = ctx.canvas.height = height;
    for (const progress of [0.01, 0.25, 0.5, 0.75]) {
      scene.phase = 0.5 + progress * 0.39 * (1 / 1.12 - 0.5);
      render(ctx, scene);
      const tiles = scene.origins[0].tiles;
      const offset = 20 * 6;
      const y = tiles[offset + 1] * height;
      const alpha = tiles[offset + 3];
      assert.ok(Math.abs(alpha - progress * (2 - progress)) < 1e-6);
      assert.ok(y + 0.18 * 42 <= height + 1e-5);
      if (height === 140 && progress === 0.5)
        assert.ok(Math.abs(y - (20 + 0.9 * 42 + 21)) < 1e-5);
    }
  }
});

test("a reserve texture appears only on automatic reconstruction", () => {
  const { scene, ctx } = movingIcon();
  scene.pointer = null;
  scene.mode = "auto";
  scene.next = [1];
  scene.boxes.push({ ...scene.boxes[0], x: 80 });
  const image = { naturalWidth: 128, naturalHeight: 128 };
  scene.incoming = { id: 0, image };
  const seen = new Set();
  ctx.drawImage = (img) => seen.add(img);
  for (const [t, expected] of [
    [0.08, scene.images[0]],
    [0.97, image],
    [1, image],
    [0.08, scene.images[0]],
  ]) {
    seen.clear();
    scene.phase = t / 1.12;
    render(ctx, scene);
    assert.deepEqual([...seen], [expected]);
  }
});

test("FP11 first stream rises above the row while a short stroke stays local", () => {
  const { scene, ctx } = movingIcon();
  scene.height = 144;
  scene.active = -1;
  scene.width = 1000;
  scene.boxes[0].y = 88;
  scene.detail = 4;
  scene.pointer = null;
  Object.assign(scene.origins[0], {
    launch: 0,
    launchFrom: 0,
    peak: 0.16,
    landing: 1100,
    dragRate: 0.00025,
  });
  scene.clock = 900;
  const points = [];
  ctx.translate = (x, y) => points.push([x, y]);
  render(ctx, scene);
  assert.ok(points.filter(([x, y]) => y < 80 && x > 35).length >= 3);
  assert.ok(points.every(([x, y]) => x < 260 && y >= 0));
});
test("the five top tiles land together before the whole texture takes over", () => {
  const { scene, ctx } = movingIcon();
  scene.pointer = null;
  scene.mode = "auto";
  scene.next = [1];
  scene.boxes.push({ ...scene.boxes[0], x: 80 });
  const rotations = [],
    draws = [];
  ctx.rotate = (angle) => rotations.push(angle);
  ctx.drawImage = (...args) => draws.push(args.length);
  for (const t of [0.98, 0.995, 0.9999, 1]) {
    rotations.length = draws.length = 0;
    scene.phase = t / 1.12;
    render(ctx, scene);
    if (t === 1) {
      assert.deepEqual(draws, [5]);
      assert.equal(rotations.length, 0);
    } else {
      assert.equal(rotations.length, 25);
      assert.ok(rotations.slice(0, 5).every((angle) => angle > 0));
      assert.ok(rotations.slice(5).every((angle) => angle === 0));
      assert.ok(!draws.includes(5));
    }
  }
});

test("FP13 incomplete logo draws every available cell exactly once, then restores full texture", () => {
  const config = options({ cloudInteraction: { enabled: true } }),
    cloud = new Cloud(1, config);
  const img = { naturalWidth: 100, naturalHeight: 100 };
  cloud.bindTexture(0, img);
  const holes = [0, 3, 7, 12, 24];
  for (const id of holes) cloud.centers.set([180, 35], 2 * id);
  cloud.begin({ x: 180, y: 35 }, false, true);
  const scene = {
    config,
    cloud,
    images: [img],
    boxes: [{ x: 0, y: 0, w: 100, h: 100 }],
    order: [0],
    next: [0],
    phase: 0,
    reverse: 0,
    mode: "auto",
    origins: [{ finished: -500 }],
    width: 300,
    height: 180,
    clock: 50,
    delta: 16,
    offsets: new Float32Array(50),
    egg: { ids: new Set() },
  };
  let full = 0,
    carried = 0;
  const cells = new Uint8Array(25);
  const ctx = new Proxy(
    {
      canvas: { width: 300, height: 180 },
      translate() {
        carried++;
      },
      drawImage(_img, ...args) {
        if (args.length === 4) full++;
        else if (args[7] === 20 && args[4] >= 0) {
          for (let j = 0; j < args[6] / 20; j++)
            cells[(args[5] / 20) * 5 + args[4] / 20 + j]++;
        }
      },
    },
    { get: (obj, key) => obj[key] ?? (() => {}) },
  );
  for (const dt of [0, 160, 110]) {
    if (dt === 160) cloud.release();
    cloud.tick(dt);
    cells.fill(0);
    carried = 0;
    render(ctx, scene);
    assert.equal(full, 0);
    assert.equal(carried, 5);
    assert.deepEqual(
      [...cells],
      Array.from({ length: 25 }, (_, i) => (holes.includes(i) ? 0 : 1)),
    );
  }
  cloud.tick(180);
  render(ctx, scene);
  assert.equal(full, 1);
  assert.equal(cloud.owned.size, 0);
});

test("J7 one surface per source, no reallocation across flights or source refresh", () => {
  const { scene, ctx } = movingIcon(),
    img = scene.images[0];
  scene.pointer = null;
  let created = 0,
    reads = 0,
    prepared = 0,
    crops = 0;
  const data = new Uint8ClampedArray(80 * 80 * 4).fill(255);
  img.ownerDocument = {
    createElement() {
      created++;
      return {
        getContext: () => ({
          drawImage() {
            prepared++;
          },
          getImageData() {
            reads++;
            return { data };
          },
        }),
      };
    },
  };
  img.src = "first.svg";
  ctx.drawImage = (source, ...args) => {
    if (args.length === 8) {
      assert.notEqual(source, img);
      assert.equal(source.width, 160);
      crops++;
    } else assert.equal(source, img);
  };
  scene.progress[0] = 0;
  render(ctx, scene);
  assert.equal(created, 0);
  for (let i = 0; i < 30; i++) {
    scene.progress[0] = i % 2 ? 0.22 : 0;
    render(ctx, scene);
  }
  assert.ok(crops > 25);
  assert.equal(created, 1);
  assert.equal(reads, 1);
  assert.equal(prepared, 2);
  img.src = "second.svg";
  render(ctx, scene);
  assert.equal(created, 1);
  assert.equal(reads, 2);
  assert.equal(prepared, 4);
  const other = { ...scene, profiles: undefined };
  render(ctx, other);
  assert.equal(created, 2);
});

test("fragment colors are validated, isolated and retained at every detail level", () => {
  const palette = ["#FA8A3C", "#C75B25", "#60BDF0", "#267AA8"];
  const config = options({ fragmentPalette: palette });
  assert.equal(options().fragmentPalette, null);
  assert.ok(Object.isFrozen(config.fragmentPalette));
  palette[0] = "invalid";
  assert.equal(config.fragmentPalette[0], "#FA8A3C");
  for (const fragmentPalette of [palette, [], Array(4), true, "#fff"])
    assert.throws(() => options({ fragmentPalette }), TypeError);
  for (let detail = 0; detail <= 4; detail++) {
    const { scene, ctx } = movingIcon();
    Object.assign(scene, { config, detail, active: -1, progress: [0.7] });
    const paints = new Set();
    ctx.fillRect = () => paints.add(ctx.fillStyle);
    render(ctx, scene);
    assert.ok(paints.has("#FA8A3C") && paints.has("#60BDF0"));
    paints.clear();
    scene.progress[0] = 0;
    render(ctx, scene);
    assert.equal(paints.size, 0);
  }
});

test("W21 release surfaces only once and only for the owning scene", () => {
  let closed = 0;
  const image = { width: 64 };
  const raster = { width: 160 };
  const fallback = { width: 160 };
  const sheet = { close() { closed++; } };
  const neighbour = { sheets: new Map([[image, { width: 160 }]]) };
  const scene = {
    profiles: new Map([[image, { raster }]]),
    sheets: new Map([[image, sheet], [{}, fallback]]),
  };
  releaseSurfaces(scene);
  releaseSurfaces(scene);
  assert.equal(closed, 1);
  assert.equal(raster.width, 0);
  assert.equal(fallback.width, 0);
  assert.equal(image.width, 64);
  assert.equal(neighbour.sheets.get(image).width, 160);
});

// W26: exercise the complete-icon path through the rendering adapter.
function textureFixture(textures = {}) {
  const allocations = [], draws = [];
  const img = {
    src: "blue.svg",
    ownerDocument: {
      createElement() {
        const surface = {
          getContext: () => ({
            clearRect() {}, setTransform() {}, drawImage() {},
          }),
        };
        allocations.push(surface);
        return surface;
      },
    },
  };
  const scene = {
    config: options({ rendering: { textures } }),
    boxes: [{ x: 0.25, y: 0, w: 42, h: 40 }],
    images: [img], order: [0], next: [0], mode: "auto",
    origins: [{ finished: 0 }], clock: 500, phase: 0,
    width: 120, height: 80, ratio: 2, egg: { ids: new Set() },
  };
  const ctx = {
    canvas: {}, save() {}, restore() {}, clearRect() {}, resetTransform() {},
    drawImage(...args) { draws.push(args); },
  };
  return { scene, img, allocations, draw() {
    render(ctx, scene);
    return draws.at(-1)[0];
  }};
}

test("W26 options reject unknown and unbounded settings", () => {
  const defaults = options().rendering.textures;
  assert.ok(Object.isFrozen(defaults));
  assert.equal(defaults.strategy, "auto");
  for (const textures of [null, [], { unexpected: true }, { strategy: "unsafe" },
    { padding: -1 }, { stagingSize: 513 }, { maxEntries: 65 },
    { maxEntries: 0 }, { padding: 1.1 }, { stagingSize: NaN }])
    assert.throws(() => options({ rendering: { textures } }));
  assert.throws(() => options({ rendering: { other: 1 } }));
});

test("W26 texture ownership, invalidation and repeated disposal", () => {
  const a = textureFixture(), b = textureFixture({ strategy: "adaptive" });
  const first = a.draw(), independent = b.draw();
  assert.notEqual(first, a.img);
  assert.equal(first, a.draw());
  a.img.src = "orange.svg";
  const themed = a.draw();
  assert.equal(first.width, 0);
  a.scene.ratio = 1;
  const resized = a.draw();
  assert.equal(themed.width, 0);
  a.scene.boxes[0].x += 0.5;
  assert.notEqual(resized, a.draw());
  releaseSurfaces(a.scene);
  releaseSurfaces(a.scene);
  assert.ok(a.allocations.every(s => s.width === 0));
  assert.equal(independent, b.draw());
  assert.ok(independent.width > 0);
  releaseSurfaces(b.scene);
});

test("W26 direct, oversized and failed preparations draw the SVG", () => {
  for (const settings of [{ strategy: "direct" }, { stagingSize: 64 }]) {
    const f = textureFixture(settings);
    assert.equal(f.draw(), f.img);
    assert.equal(f.allocations.length, 0);
  }
  for (const fail of [() => null, () => { throw Error("context"); }]) {
    const f = textureFixture();
    f.img.ownerDocument.createElement = () => ({ getContext: fail });
    assert.equal(f.draw(), f.img);
    assert.equal(f.draw(), f.img);
  }
});

test("W26 evicts before adding a new image and bounds retained surfaces", () => {
  const f = textureFixture({ maxEntries: 2 });
  const first = f.draw();
  for (let i = 0; i < 10; i++) {
    f.scene.images[0] = { ...f.img, src: i + ".svg" };
    f.draw();
  }
  assert.equal(first.width, 0);
  assert.equal(f.allocations.filter(s => s.width > 0).length, 3);
});

test("W26 cache loss selects direct rendering for this instance only", () => {
  const a = textureFixture(), b = textureFixture();
  const tile = a.draw(), other = b.draw();
  tile.oncontextlost();
  assert.equal(a.draw(), a.img);
  assert.equal(b.draw(), other);
  releaseSurfaces(a.scene);
  releaseSurfaces(b.scene);
});

test("W26 auto avoids a cache smaller than the visible set", () => {
  const f = textureFixture({ maxEntries: 1 });
  f.scene.images.push({ ...f.img, src: "second.svg" });
  f.scene.boxes.push({ ...f.scene.boxes[0], x: 52 });
  f.scene.origins.push({ finished: 0 });
  f.scene.order.push(1);
  f.scene.next.push(1);
  f.draw();
  assert.equal(f.allocations.length, 0);
});
