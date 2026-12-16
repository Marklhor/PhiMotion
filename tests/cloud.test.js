// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { Cloud } from "../src/cloud.js";
import { updateTurn, cycleProgress, rewardLevel } from "../src/domain.js";
import { options, level } from "../src/domain.js";

test("F44 texture changes and pruning preserve all 25 unique ranks", () => {
  const c = new Cloud(3, options({ touchGrabCount: 25 })),
    pt = { x: 100, y: 50 };
  for (let i = 0; i < 75; i++) c.centers.set([100 + (i % 25), 50], 2 * i);
  c.begin(pt, true, true);
  c.bindTexture(0, {});
  c.move(pt, 0);
  assert.equal(c.grip.members.size, 25);
  assert.equal(new Set(c.grip.members.values()).size, 25);
  assert.equal(Math.max(...c.grip.members.values()), 24);
  assert.ok([...c.grip.members.keys()].every((id) => id >= 25));
});
test("F44 freed orbital ranks are reused without moving survivors", () => {
  const c = new Cloud(1, options({ grabCount: 25 })),
    pt = { x: 100, y: 50 };
  c.centers.set([100, 50, 101, 50, 102, 50]);
  c.begin(pt, false, true);
  c.centers[0] = NaN;
  c.prune();
  c.centers.set([103, 50], 6);
  c.move(pt, 0);
  assert.deepEqual(
    [...c.grip.members],
    [
      [1, 1],
      [2, 2],
      [3, 0],
    ],
  );
});
for (const touch of [false, true])
  test(
    "bounded capture, orbit, drawing and release " +
      (touch ? "touch" : "mouse"),
    () => {
      const cloud = new Cloud(2, options());
      const pt = { x: 120, y: 60 };
      for (let i = 0; i < 30; i++) cloud.centers.set([120 + i, 60], 2 * i);
      cloud.begin(pt, touch, true);
      assert.equal(cloud.grip.members.size, touch ? 13 : 21);
      cloud.move({ x: 200, y: 40 }, 0);
      assert.ok(cloud.displacement(0, 120, 60, 350, 120)[0] > 60);
      const trailing = cloud.displacement(1, 121, 60, 350, 120)[0];
      assert.ok(
        trailing > 20 && trailing < cloud.displacement(0, 120, 60, 350, 120)[0],
      );
      assert.equal(cloud.displacement(29, 149, 60, 350, 120), null);
      cloud.move({ x: 210, y: 55 }, -3);
      cloud.tick(100);
      assert.ok(cloud.grip.angle < 0);
      cloud.release();
      cloud.tick(419);
      assert.ok(cloud.grip);
      cloud.tick(1);
      assert.equal(cloud.grip, null);
      cloud.clear();
      assert.equal(cloud.near(pt, 100).length, 0);
    },
  );
test("F06 grip edges stay inside the stage and direct contact stays exclusive", () => {
  for (const [x, y] of [
    [4, 4],
    [316, 4],
    [4, 116],
    [316, 116],
  ]) {
    const c = new Cloud(1, options());
    c.centers.set([x, y]);
    c.radii[0] = 4;
    assert.ok(c.hit({ x: x + 3.99, y }));
    assert.ok(!c.hit({ x: x + 4.01, y }));
    c.begin({ x, y }, true, true);
    for (let i = 0; i < 70; i++) {
      c.tick(50);
      const [dx, dy] = c.displacement(0, x, y, 320, 120);
      assert.ok(x + dx >= 4 && x + dx <= 316 && y + dy >= 4 && y + dy <= 116);
    }
  }
});
for (const free of [false, true])
  test(
    "F37 stationary grip orbits, breathes, rotates and releases, free=" + free,
    () => {
      const c = new Cloud(1, options());
      c.centers.set([160, 75, 165, 75]);
      c.begin({ x: 160, y: 75, time: 0 }, false, free);
      const offset = (i = 0) => c.displacement(i, 160, 75, 320, 150);
      const first = offset();
      c.tick(650);
      const held = offset();
      assert.ok(Math.abs(held[1] - first[1]) > 3);
      assert.ok(Math.abs(Math.hypot(...held.slice(0, 2)) - 12) > 0.1);
      assert.notEqual(held[3], offset(1)[3]);
      c.release();
      assert.deepEqual(offset().slice(0, 2), held.slice(0, 2));
      c.tick(420);
      assert.equal(offset(), null);
    },
  );
test("F05 stagger never changes the ownership of a slot around halfway", () => {
  for (let k = 0; k < 19; k++)
    for (let i = 0; i <= 1000; i++)
      assert.equal(cycleProgress(i / 1000, k) > 0.5, i > 500);
});
test("F07 reversals do not spin, both circular directions work", () => {
  for (const sign of [-1, 1]) {
    const g = { turn: 0, first: { x: 0, y: 0 } };
    for (let i = 0; i < 20; i++) updateTurn(g, { x: i % 2 ? 40 : 0, y: 0 });
    assert.equal(g.turn, 0);
    const arc = { turn: 0, first: { x: 40, y: 0 } };
    for (let i = 1; i <= 80; i++)
      updateTurn(arc, {
        x: 40 * Math.cos(i * 0.08),
        y: sign * 40 * Math.sin(i * 0.08),
      });
    assert.ok(sign * arc.turn > 5);
  }
});
test("F08 equal distance and duration give equal inertia and path", () => {
  const run = (n) => {
    const c = new Cloud(1, options());
    c.begin({ x: 0, y: 0, time: 0 }, false, true);
    for (let i = 1; i <= n; i++)
      c.move({ x: (240 * i) / n, y: 0, time: (400 * i) / n }, 0);
    return c.grip;
  };
  const a = run(4),
    b = run(400);
  assert.ok(Math.abs(a.vx - b.vx) < 0.001);
  assert.deepEqual(
    a.path.map((p) => Math.round(p.x)),
    b.path.map((p) => Math.round(p.x)),
  );
  assert.ok(a.path.length <= 42);
});
test("F10 successive levels and cooldown boundary", () => {
  const hits = new Map();
  for (let i = 1; i <= 13; i++) {
    hits.set(i, i * 300);
    const expected = [0, 3, 5, 8, 13].filter((n) => n <= i).at(-1);
    assert.equal(rewardLevel(level(hits, i * 300), true, i * 300, 0), expected);
  }
  const end = 3900 + options().rewardCooldownMs;
  for (const now of [end - 1, end]) {
    for (const id of hits.keys()) hits.set(id, now - id * 250);
    assert.equal(
      rewardLevel(level(hits, now), true, now, end),
      now < end ? 5 : 13,
    );
  }
});
test("F10 cooldown only gates upper levels", () => {
  assert.equal(rewardLevel(13, true, 500, 21000), 5);
  assert.equal(rewardLevel(3, true, 500, 21000), 3);
  assert.equal(rewardLevel(13, true, 21000, 21000), 13);
  assert.equal(rewardLevel(13, false, 31000, 21000), 5);
});
test("F06 F09 only visible fragments can be hit or retained", () => {
  const c = new Cloud(1, options());
  c.centers.set([10, 10]);
  c.radii[0] = 3;
  assert.ok(c.hit({ x: 11, y: 10 }));
  assert.ok(!c.hit({ x: 14, y: 10 }));
  c.begin({ x: 10, y: 10 }, false, true);
  c.centers.fill(NaN);
  c.prune();
  assert.equal(c.grip.members.size, 0);
});
test("F09 a new texture cannot inherit a captured tile", () => {
  const c = new Cloud(2, options());
  c.bindTexture(0, {});
  c.bindTexture(1, {});
  c.centers.set([10, 10]);
  c.centers.set([11, 10], 50);
  c.begin({ x: 10, y: 10 }, false, true);
  c.bindTexture(0, {});
  c.move({ x: 12, y: 10 }, 0);
  assert.deepEqual([...c.grip.members.keys()], [25]);
});
test("wave pushes nearby cubes out, then expires", () => {
  const c = new Cloud(1, options());
  c.pulse({ x: 25, y: 60 });
  c.tick(180);
  assert.ok(c.displacement(1, 15, 60, 300, 120)[0] < 0);
  assert.equal(c.displacement(2, 140, 60, 300, 120), null);
  c.tick(300);
  assert.equal(c.wave, null);
  for (const key of ["grabRadius", "touchGrabRadius", "throwMs"])
    assert.throws(() => options({ [key]: Infinity }));
});
