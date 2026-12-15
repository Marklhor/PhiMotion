// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { render } from "../src/render.js";
import { options } from "../src/domain.js";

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
        assert.equal(
          x + w / 2,
          (dest.x + dest.w / 2) * (1 - reverse) +
            (home.x + home.w / 2) * reverse,
        );
        assert.equal(y + h / 2, 20);
        if (reverse === 0) assert.ok(w <= dest.w && h <= dest.h);
        if (reverse === 1)
          assert.deepEqual([x, y, w, h], [home.x, home.y, home.w, home.h]);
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

test("drag reaches the former 250 ms pose at 100 ms and rejoins the curve at 800 ms", () => {
  const { scene, ctx } = movingIcon();
  Object.assign(scene.origins[0], {
    dragRate: 0.85 / scene.config.durationMs,
    energy: 1.08,
  });
  function sample(ms) {
    scene.progress[0] = (ms * 0.85) / scene.config.durationMs;
    let base;
    ctx.drawImage = (...args) => {
      if (args.length === 5) base = { width: args[3], alpha: ctx.globalAlpha };
    };
    render(ctx, scene);
    return base;
  }
  const first = sample(100);
  assert.ok(first.width < 42 && first.width > 40);
  function originalAlpha(ms) {
    const p = (ms * 0.85) / scene.config.durationMs;
    const x = Math.min(1, (p * (0.32 + 0.68 * p) * 1.08) / 0.13);
    return 1 - (x * x * (3 - 2 * x)) ** 2;
  }
  assert.ok(Math.abs(first.alpha - originalAlpha(250)) < 1e-10);
  const mid = sample(400);
  assert.ok(mid.alpha < sample(250).alpha && sample(250).alpha < first.alpha);
  assert.ok(sample(600).alpha < mid.alpha);
  assert.equal(sample(800), undefined);
  assert.deepEqual(sample(400), mid);
});

test("nearby pointers cannot pull an intact logo or disturb returning fragments", () => {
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

test("dispersion reveals moving fragments over a continuous logo in both directions", () => {
  const { scene, ctx } = movingIcon();
  scene.pointer = null;
  scene.origins[0].energy = 1;
  function sample(t) {
    scene.progress[0] = t;
    const draws = [];
    ctx.drawImage = (...args) => draws.push([args.length, ctx.globalAlpha]);
    render(ctx, scene);
    return draws;
  }
  const first = sample(0.001);
  assert.equal(first.length, 1);
  assert.equal(first[0][0], 5);
  assert.ok(first[0][1] > 0.99);
  const mid = sample(0.065);
  assert.equal(mid[0][0], 5);
  assert.ok(mid[0][1] > 0 && mid[0][1] < 1);
  assert.ok(mid.length > 1 && mid.length < 26);
  assert.equal(sample(0.25).filter(([size]) => size === 5).length, 0);
  assert.deepEqual(sample(0.065), mid);
  assert.deepEqual(sample(0.001), first);
  scene.egg = { ids: new Set([0]), strength: 1, level: 8 };
  assert.ok(
    sample(0.03)[0][1] > 0.97,
    "a group effect must not break apart a barely touched icon",
  );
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
