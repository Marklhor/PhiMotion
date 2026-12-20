// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import {
  gripOffset,
  integrateMotion,
} from "../examples/contact-charge/integration.js";

const settings = Object.freeze({ drag: 1.35, recall: 0.055 });
const dt = 1 / 120;
function body() {
  return {
    alive: true,
    x: 0,
    y: 0,
    cx: 100,
    cy: 80,
    vx: 0,
    vy: 0,
    hx: 10,
    hy: 10,
    edges: new Float64Array([10, 0, 0, 0, 0, 10, 0, 0, 2, 3, 0, 0]),
    lift: 0,
    seed: 0,
    turn: 0,
    roll: 0,
    angle: 0,
    omega: 0,
  };
}
function advance(a, hold = null, step = dt) {
  integrateMotion(a, step, 0, 20, settings, hold, 320, 180);
}
test("free drift uses the updated velocity, local drag and recall", () => {
  const a = body();
  a.x = 2;
  a.vx = 10;
  advance(a);
  const vx = 10 + (20 * 0.87 - 0.055 * 2 - 1.35 * 10) * dt;
  assert.equal(a.vx, vx);
  assert.equal(a.x, 2 + vx * dt);
  assert.equal(a.y, 0);
  assert.equal(a.lift, 1 - Math.exp(-dt * 18));
});
test("projection is shared by the grip, torque and pressure", () => {
  const a = body();
  const hold = { body: a, grip: [0.5, -0.5, 1], X: 107, Y: 88 };
  assert.equal(gripOffset(a, hold, 0), 7);
  assert.equal(gripOffset(a, hold, 1), -2);
  advance(a, hold);
  assert.equal(a.vx, 0);
  assert.equal(a.vy, 20);
  assert.equal(a.turn, dt * ((0.23 * (7 * 2400)) / 400) * Math.exp(-2.2 * dt));
  assert.equal(a.roll, a.turn * dt);
});
test("a foreign grip cannot drive another body and inactive bodies stay inert", () => {
  const a = body(),
    b = body();
  advance(a, { body: b, grip: [1, 1, 1], X: 0, Y: 0 });
  advance(b);
  assert.deepEqual(a, b);
  a.alive = false;
  const before = structuredClone(a);
  advance(a);
  assert.deepEqual(a, before);
});
test("speed caps, edge clamping and angular damping survive a partial step", () => {
  for (const held of [false, true]) {
    const a = body();
    a.vx = 10000;
    a.turn = 10;
    a.omega = 12;
    const h = held ? { body: a, grip: [0, 0, 0], X: 900, Y: 80 } : null;
    advance(a, h, dt / 2);
    assert.ok(Math.abs(a.vx - 20 * (held ? 22 : 12)) < 1e-10);
    assert.equal(a.turn, 6 * Math.exp((-2.2 * dt) / 2));
    assert.equal(a.omega, 5);
  }
  const a = body();
  a.cx = 309;
  advance(a, { body: a, grip: [0, 0, 0], X: 999, Y: 80 });
  assert.equal(a.vx, 2);
});

import { createPlaySettings } from "../examples/contact-charge/settings.js";

test("electric drift accelerates calm cubes only", () => {
  const run = (vx, electric, boost = 2.4, hold = null, step = dt) => {
    const b = { ...body(), vx };
    integrateMotion(b, step, 0, 20, createPlaySettings({ calmBoost: boost }), hold, 300, 200, electric);
    return b;
  };
  assert.throws(() => createPlaySettings({ calmSpeed: 0 }), RangeError);
  assert.throws(() => createPlaySettings({ calmBoost: Infinity }), RangeError);
  assert.ok(run(0, true).vx > 2 * run(0, false).vx);
  assert.deepEqual(run(0, true, 1), run(0, false));
  assert.deepEqual(run(60, true), run(60, false));
  assert.deepEqual(run(0, true, 2.4, {}), run(0, false));
  assert.deepEqual(run(0, true, 2.4, null, 0), run(0, false, 1, null, 0));
});
