// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import {
  gripOffset,
  integrateMotion,
  rescaleVelocity,
} from "../examples/contact-charge/integration.js";

import { projectBlast } from "../examples/contact-charge/overload.js";
import { createPairImpulse } from "../examples/contact-charge/impulses.js";
import { contact } from "../examples/contact-charge/contacts.js";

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
test("a full discharge survives integration and transfers a stronger first hit", () => {
  const a = body(), b = body(), size = 20;
  for (const o of [a, b]) Object.assign(o, { inv: 1, inertia: 0.04 });
  projectBlast({ sx: 1, sy: 0, members: [a] }, size, { blastPercent: 137 });
  assert.ok(Math.abs(a.vx / size - 21.92) < 1e-10);
  advance(a);
  assert.ok(a.vx > 21 * size);
  const incoming = a.vx;
  const hit = createPairImpulse({ unit: size, radius: () => 10, options: contact });
  hit(a, b, { nx: 1, ny: 0, armA: 0, armB: 0, separation: 1, rest: 0 }, false);
  assert.ok(Math.abs(b.vx - incoming * 0.825) < 1e-8);
  advance(b);
  assert.ok(b.vx > 17 * size);
  for (let i = 0; i < 120; i++) advance(b);
  assert.equal(b.blastLimit, 0);
  b.vx = 30 * size;
  advance(b);
  assert.ok(Math.abs(Math.hypot(b.vx, b.vy) / size - 12) < 1e-10);
});

test("a 50% resize preserves discharge speed through the next physics step", () => {
  const a = body(), reference = body();
  for (const o of [a, reference]) {
    projectBlast({ sx: 1, sy: 0, members: [o] }, 20, { blastPercent: 137 });
  }
  rescaleVelocity(a, 1.5, 1.5);
  advance(reference);
  integrateMotion(a, dt, 0, 30, settings, null, 480, 270);
  assert.ok(Math.abs(a.vx - 1.5 * reference.vx) < 1e-9);
  assert.ok(Math.abs(a.blastLimit - 1.5 * reference.blastLimit) < 1e-9);
});

test("unequal resize factors preserve a partial limit along the velocity vector", () => {
  const a = { vx: -300, vy: 400, blastLimit: 450 };
  rescaleVelocity(a, 2, 0.5);
  assert.equal(a.vx, -600);
  assert.equal(a.vy, 200);
  assert.ok(Math.abs(a.blastLimit - 0.9 * Math.hypot(600, 200)) < 1e-9);
  rescaleVelocity(a, 0.5, 2);
  assert.ok(Math.abs(a.blastLimit - 450) < 1e-9);
});

test("shrinking a vertical launch restores the cruise limit when it slows down", () => {
  const a = body();
  projectBlast({ sx: 0, sy: -1, members: [a] }, 20, { blastPercent: 137 });
  rescaleVelocity(a, 1, 0.5);
  assert.ok(Math.abs(a.blastLimit - 219.2) < 1e-9);
  advance(a);
  assert.equal(a.blastLimit, 0);
});

test("resize does not give ordinary or stationary cubes a discharge allowance", () => {
  const ordinary = { vx: 10, vy: -20 };
  rescaleVelocity(ordinary, 2, 0.5);
  assert.deepEqual(ordinary, { vx: 20, vy: -10 });
  const stopped = { vx: 0, vy: 0, blastLimit: 400 };
  rescaleVelocity(stopped, 2, 0.5);
  assert.equal(stopped.blastLimit, 0);
});

test("grabbing a launched cube cancels its extra speed allowance", () => {
  const a = body();
  projectBlast({ sx: 1, sy: 0, members: [a] }, 20, { blastPercent: 150 });
  advance(a, { body: a, grip: [0, 0, 0], X: a.cx, Y: a.cy });
  assert.equal(a.blastLimit, 0);
});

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

import { createPlaySettings, createProfiles } from "../examples/contact-charge/settings.js";

test("either electrical switch disables the slow-cube boost without resetting motion", () => {
  const profiles = createProfiles();
  const options = createPlaySettings();
  const step = (a, enabled) =>
    integrateMotion(a, dt, 0, 20, options, null, 320, 180, enabled);
  const a = body();
  for (const key of ["impacts", "electricity"]) {
    const initial = profiles.current;
    step(a, profiles.electric);
    profiles.save({ ...initial, [key]: { ...initial[key], enabled: false } });
    const baseline = { ...a };
    step(baseline, false);
    step(a, profiles.electric);
    assert.deepEqual(a, baseline);
    profiles.save(initial);
    step(baseline, false);
    step(a, profiles.electric);
    assert.ok(a.vx > baseline.vx);
  }
});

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
