// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { createPerformanceController as create } from "phimotion/performance";

function frames(q, count, ms) {
  for (let i = 0; i < count; i++) q.sample(ms);
}
test("W27 W17 sustained pressure, safe transition and eight second recovery", () => {
  const q = create();
  q.measure(800, 500, 2);
  frames(q, 30, 50);
  assert.equal(q.commitResolution("transition"), false);
  assert.equal(q.getSnapshot().quality, "minimal");
  frames(q, 10, 50);
  assert.throws(() => q.commitResolution("grip"));
  q.setInteraction(true);
  assert.equal(q.commitResolution("transition"), false);
  q.setInteraction(false);
  assert.equal(q.commitResolution("transition"), true);
  assert.equal(q.getSnapshot().effectivePixelRatio, 1.75);
  assert.equal(q.commitResolution("transition"), false);
  frames(q, 450, 1000 / 60);
  assert.equal(q.commitResolution("transition"), false);
  frames(q, 30, 1000 / 60);
  assert.equal(q.commitResolution("transition"), true);
  assert.equal(q.getSnapshot().effectivePixelRatio, 2);
});
test("W27 Q06 reset, hidden gap, disposal and independent snapshots", () => {
  const a = create(),
    b = create();
  for (const q of [a, b]) q.measure(320, 180, 2);
  const initial = b.getSnapshot();
  assert.ok(Object.isFrozen(initial));
  frames(a, 30, 50);
  a.sample(1100);
  frames(a, 10, 50);
  assert.equal(a.commitResolution("parked"), false);
  frames(a, 40, 50);
  a.resetMeasurements();
  assert.equal(a.commitResolution("transition"), false);
  frames(a, 40, 50);
  assert.equal(a.commitResolution("parked"), true);
  a.dispose();
  a.dispose();
  assert.throws(() => a.sample(16), /disposed/);
  assert.throws(() => a.getSnapshot(), /disposed/);
  assert.deepEqual(b.getSnapshot(), initial);
});
test("W27 bounded RGBA plans include rounding, aspect, DPR and all surfaces", () => {
  const budget = {
    maxPixels: 100003,
    maxTextureBytes: 500003,
    maxPixelRatio: 1.75,
  };
  const q = create({ budget });
  budget.maxPixels = 1;
  for (const [w, h] of [
    [333.4, 199.7],
    [1, 15000],
    [4200, 3],
    [800, 500],
    [32, 32],
  ]) {
    for (const dpr of [0.75, 1, 1.25, 2, 3])
      for (const n of [1, 2, 4]) {
        const s = q.measure(w, h, dpr, n);
        assert.ok(s.effectivePixelRatio <= Math.min(dpr, 1.75));
        assert.ok(
          s.width > 0 && s.height > 0 && Math.max(s.width, s.height) <= 4096,
        );
        assert.equal(s.width, Math.ceil(w * s.effectivePixelRatio));
        assert.equal(s.height, Math.ceil(h * s.effectivePixelRatio));
        assert.ok(s.width * s.height <= 100003);
        assert.equal(s.estimatedBytes, s.width * s.height * 4 * n);
        assert.ok(s.estimatedBytes <= 500003);
      }
  }
  assert.equal(q.measure(32, 32, 2).width, 56);
  assert.equal(create().measure(800, 500, 2, 2).estimatedBytes, 12800000);
});
test("W27 reject malformed options, impossible allocation and invalid input atomically", () => {
  for (const bad of [
    null,
    [],
    { bad: 1 },
    { performance: { targetFps: NaN } },
    { budget: null },
    { budget: { maxPixels: Infinity } },
    { budget: { maxPixels: 1.5 } },
    { budget: { maxPixelRatio: 0 } },
    { budget: { maxTextureBytes: 3 } },
    { budget: { bad: true } },
    JSON.parse('{"__proto__":{}}'),
    Object.create({ budget: {} }),
  ])
    assert.throws(() => create(bad));
  const q = create({ budget: { maxTextureBytes: 4 } });
  assert.equal(q.getSnapshot().estimatedBytes, 0);
  assert.equal(q.commitResolution("transition"), false);
  const s = q.measure(1, 1);
  for (const args of [
    [1, 1, 1, 2],
    [0, 2],
    [1, NaN],
    [1, 1, Infinity],
    [1, 1, 2, 0],
    [1, 1, 2, 1.1],
  ])
    assert.throws(() => q.measure(...args));
  assert.throws(() => q.setInteraction(1));
  assert.deepEqual(q.getSnapshot(), s);
});
test("W27 fixed resolution preserves detail adaptation and hardware ceiling", () => {
  const q = create({ performance: { adaptiveResolution: false } });
  q.measure(800, 500, 1.25);
  frames(q, 40, 50);
  assert.equal(q.commitResolution("transition"), false);
  assert.equal(q.getSnapshot().quality, "minimal");
  assert.equal(q.getSnapshot().effectivePixelRatio, 1.25);
});

test("W27 two autonomous scenes do not share interaction or resolution state", () => {
  const a = create(),
    b = create();
  for (const q of [a, b]) {
    q.measure(640, 280, 2, 2);
    frames(q, 40, 50);
  }
  a.setInteraction(true);
  assert.equal(b.commitResolution("transition"), true);
  assert.equal(a.commitResolution("transition"), false);
  assert.equal(a.getSnapshot().width, 1280);
  assert.equal(b.getSnapshot().width, 1120);
  b.dispose();
  a.setInteraction(false);
  assert.equal(a.commitResolution("transition"), true);
});

test("W28 count unequal panel and texture pixels, rounding each independently", () => {
  const q = create({
    budget: { maxTextureBytes: 4 * (800 * 500 + 200 * 150) },
  });
  const a = q.measurePair(800, 500, 200, 150, 2);
  assert.equal(a.width, 800);
  assert.equal(a.height, 500);
  assert.equal(a.textureWidth, 200);
  assert.equal(a.textureHeight, 150);
  assert.equal(a.estimatedBytes, 1720000);
  for (const n of [0, NaN, -1, Infinity])
    assert.throws(() => q.measurePair(800, 500, n, 150));
  assert.deepEqual(q.getSnapshot(), a);
  for (const dpr of [0.8, 1, 1.25, 2, 3]) {
    const b = q.measurePair(150.25, 230.75, 1200.4, 250.5, dpr);
    assert.equal(
      b.estimatedBytes,
      4 * (b.width * b.height + b.textureWidth * b.textureHeight),
    );
    assert.ok(b.estimatedBytes <= 1720000);
    assert.equal(b.textureWidth, Math.ceil(1200.4 * b.effectivePixelRatio));
  }
  assert.equal(q.measure(400, 200, 2).textureWidth, undefined);
  assert.throws(() =>
    create({ budget: { maxTextureBytes: 4 } }).measurePair(1, 1, 1, 1),
  );
});
