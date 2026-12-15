import test from "node:test";
import assert from "node:assert/strict";
import {
  crossedIcons,
  options,
  Motion,
  Governor,
  scatter,
  level,
} from "../src/domain.js";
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
