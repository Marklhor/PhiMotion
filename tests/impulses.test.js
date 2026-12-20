// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import {
  createPairImpulse,
  createSurfaceImpulses,
} from "../examples/contact-charge/impulses.js";
import { contact } from "../examples/contact-charge/contacts.js";
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, `${x} vs ${y}`);
const body = () => ({
  cx: 0,
  cy: 0,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  turn: 0,
  omega: 0,
  inv: 1,
  inertia: 0.04,
  clock: 1,
  shield: 0.5,
});
const radius = () => 5;
const pair = (impact, options = contact) =>
  createPairImpulse({ unit: 10, radius, options, impact });
const energy = (a) =>
  0.5 * ((a.vx ** 2 + a.vy ** 2) / a.inv + a.turn ** 2 / a.inertia);
test("central strike reports the incoming velocities before transfer and dissipates the calibrated energy", () => {
  const a = body(),
    b = body();
  a.vx = 100;
  const initial = energy(a);
  let hits = 0;
  const apply = pair((first, second, x, y, nx, ny, j) => {
    hits++;
    assert.deepEqual(
      [first.vx, second.vx, x, y, nx, ny, j],
      [100, 0, 5, 0, 1, 0, 82.5],
    );
  });
  apply(
    a,
    b,
    { nx: 1, ny: 0, armA: 0, armB: 0, separation: 1, rest: 0 },
    false,
  );
  near(a.vx, 17.5);
  near(b.vx, 82.5);
  near(energy(a) + energy(b), (initial * (1 + 0.65 ** 2)) / 2);
  apply(
    a,
    b,
    { nx: 1, ny: 0, armA: 0, armB: 0, separation: 1, rest: 0 },
    false,
  );
  assert.equal(hits, 1);
});
test("oblique strike conserves linear momentum and bounds friction and torque", () => {
  const a = body(),
    b = body();
  a.vx = 100;
  a.vy = 160;
  const e = energy(a);
  pair()(
    a,
    b,
    { nx: 1, ny: 0, armA: 2, armB: -2, separation: 1, rest: 0 },
    false,
  );
  near(a.vx + b.vx, 100);
  near(a.vy + b.vy, 160);
  near(b.vy, b.vx * contact.friction);
  near(a.turn, (2 * b.vx - 5 * b.vy) * a.inertia);
  near(b.turn, a.turn);
  assert.ok(energy(a) + energy(b) < e);
});
test("held mass, restitution and remaining sweep time respect each local clock", () => {
  const a = body(),
    b = body();
  a.vx = 100;
  a.inv = 1 / 2.8;
  b.clock = 0.25;
  pair()(
    a,
    b,
    { nx: 1, ny: 0, armA: 0, armB: 0, separation: 1, rest: 0.005 },
    true,
  );
  near(a.vx / a.inv + b.vx, 280);
  near(b.vx - a.vx, 76);
  near(a.x, (a.vx - 100) * 0.005);
  near(b.x, b.vx * 0.005 * 0.25);
});
test("solver settings remain isolated, zero friction allows sliding", () => {
  const slide = pair(undefined, { ...contact, friction: 0 }),
    normal = pair();
  for (const solve of [normal, slide, normal]) {
    const a = body(),
      b = body();
    a.vx = 100;
    a.vy = 50;
    solve(
      a,
      b,
      { nx: 1, ny: 0, armA: 0, armB: 0, separation: 1, rest: 0 },
      false,
    );
    near(b.vy, solve === slide ? 0 : 12.5);
  }
});
test("wall reports incoming speed, obstacle reports delta speed with return shield", () => {
  const events = [];
  const { wall, obstacle } = createSurfaceImpulses({
    radius,
    bounce: 0.5,
    impact: (a, b, x, y, nx, ny, p, kind) => events.push([kind, p, a.vx]),
  });
  const a = body();
  a.vx = -100;
  wall(a, false, 0, 10, -1, 0);
  near(a.vx, 50);
  a.vx = -100;
  wall(a, true, 0, 10, -1, 0);
  near(a.vx, 0);
  const button = {
    bounce: 0.18,
    kind: "button",
    cx: 0,
    cy: 0,
    rx: 10,
    ry: 10,
    corner: 2,
  };
  a.vx = -100;
  obstacle(a, button, 1, 0, 12, 0, false, true, 0);
  near(a.vx, -41);
  assert.deepEqual(events, [
    ["wall", 100, -100],
    ["wall", 100, -100],
    ["button", 59, -100],
  ]);
});
