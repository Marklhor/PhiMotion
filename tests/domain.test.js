import test from "node:test";
import assert from "node:assert/strict";
import {
  crossedIcons,
  isRowSweep,
  sweepHeight,
  tileProfile,
  options,
  Motion,
  Governor,
  scatter,
  level,
} from "../src/domain.js";
test("cube colours and trajectories belong to the texture, not the current slot", () => {
  const pixels = new Uint8ClampedArray(10 * 10 * 4);
  const set = (x, y, rgb) => pixels.set([...rgb, 255], 4 * (10 * y + x));
  set(0, 0, [255, 0, 0]);
  set(1, 0, [255, 0, 0]);
  set(0, 1, [0, 0, 255]);
  set(9, 9, [0, 0, 255]);
  const first = tileProfile(pixels, 10);
  assert.equal(first.palette[0], "#ff0000");
  assert.equal(first.palette[1], "#ff0000");
  assert.equal(first.palette[23], "#0000ff");
  assert.equal(first.palette[24], "#0000ff");
  assert.deepEqual(tileProfile(pixels, 10), first);
  set(9, 9, [255, 215, 0]);
  const other = tileProfile(pixels, 10);
  assert.notDeepEqual(
    scatter(4, 0.3, 0.5, 0.5, 1, first.seed),
    scatter(4, 0.3, 0.5, 0.5, 1, other.seed),
  );
  assert.equal(tileProfile(new Uint8ClampedArray(400), 10), null);
});
test("sweeps require rapid horizontal travel between different icons", () => {
  const a = { id: 0, x: 20, y: 25, h: 36, time: 100 };
  const b = { ...a, id: 1, x: 80, time: 180 };
  assert.ok(isRowSweep(a, b));
  assert.ok(isRowSweep(b, { ...a, time: 250 }));
  assert.ok(!isRowSweep(a, { ...b, time: 500 }));
  assert.ok(!isRowSweep(a, { ...b, y: 110 }));
  assert.ok(!isRowSweep(a, { ...b, id: 0 }));
});
test("a flick rises after release, rejoins smoothly and lands after five seconds", () => {
  const o = { launch: 0, landing: 10 };
  assert.equal(sweepHeight(o, 0, 5000), 0);
  assert.ok(sweepHeight(o, 155, 5000) > 0.99);
  assert.equal(sweepHeight(o, 5010, 5000), 0);
  const half = sweepHeight(o, 2510, 5000);
  assert.equal(half, 0.5);
  const again = { launchFrom: half, launch: 2510, landing: null };
  assert.equal(sweepHeight(again, 2510, 5000), half);
  assert.equal(sweepHeight(again, 2665, 5000), 1);
});
test("a fast swipe crosses only intervening icons in travel order", () => {
  const boxes = [0, 50, 100, 150].map((x) => ({ x, y: 0, w: 36, h: 36 }));
  const from = { x: 10, y: 15 },
    to = { x: 170, y: 15 };
  assert.deepEqual(
    crossedIcons(boxes, from, to).map((p) => p.x),
    [68, 118],
  );
  assert.deepEqual(
    crossedIcons(boxes, to, from).map((p) => p.x),
    [118, 68],
  );
  assert.deepEqual(
    crossedIcons(boxes, { x: 10, y: 38 }, { x: 170, y: 38 }),
    [],
  );
  assert.deepEqual(crossedIcons(boxes, from, { x: 49, y: 15 }), []);
});
test("A-B-A keeps progress and grants only one forward owner", () => {
  const m = new Motion(3, options({ durationMs: 1000 }));
  m.enter(0);
  m.tick(600);
  m.enter(1);
  m.tick(1000);
  assert.equal(m.progress[0], 0.48);
  m.enter(0);
  m.tick(100);
  assert.ok(m.progress[0] > 0.48 && m.progress[1] < 1);
  m.enter(-1);
  m.tick(5000);
  assert.deepEqual([...m.progress], [0, 0, 0]);
});
test("fast swipes stay below normal playback speed and keep the five-second return", () => {
  const m = new Motion(2, options());
  m.enter(0, 5000);
  m.tick(100);
  assert.ok(m.progress[0] > 0 && m.progress[0] < 0.034);
  const fast = m.progress[0];
  m.enter(1, 100);
  m.tick(100);
  assert.ok(m.progress[1] > 0 && m.progress[1] < fast);
  m.tick(4899);
  assert.ok(m.progress[0] > 0);
  m.tick(2);
  assert.equal(m.progress[0], 0);
});
test("repeatable reverse path", () =>
  assert.deepEqual(
    scatter(8, 0.33, 0.2, 0.6, 1),
    scatter(8, 0.33, 0.2, 0.6, 1),
  ));
test("performance hysteresis", () => {
  let g = new Governor(options());
  for (let n = 0; n < 100; n++) g.sample(21);
  assert.ok(g.suspended);
  for (let n = 0; n < 350; n++) g.sample(17);
  assert.ok(!g.suspended);
});
test("distinct icons and sliding windows", () => {
  let hits = new Map();
  for (let i = 0; i < 13; i++) hits.set(i, i * 500);
  assert.equal(level(hits, 6000), 13);
  assert.equal(level(hits, 15000), 0);
});
test("reject invalid config", () => {
  for (const x of [NaN, Infinity, -1, "1"])
    assert.throws(() => options({ durationMs: x }));
  assert.throws(() => options({ foo: 1 }));
});
