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

test("fast strokes end on departure, including all intermediate return frames", () => {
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
  render(ctx, scene);
  scene.progress[0] = 0.26;
  render(ctx, scene);
  assert.ok(strokes > 0);
  strokes = 0;
  scene.active = -1;
  for (const t of [0.25, 0.15, 0.05, 0.01, 0.001, 0]) {
    scene.progress[0] = t;
    if (t < 0.2) scene.pointer = null;
    render(ctx, scene);
    assert.equal(strokes, 0);
  }
});
