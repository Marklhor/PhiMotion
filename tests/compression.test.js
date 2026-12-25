// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { compression } from "../examples/contact-charge/compression.js";
import {
  advanceCharge,
  projectBlast,
} from "../examples/contact-charge/overload.js";
import { createResidualCharge } from "../examples/contact-charge/residual-charge.mjs";
const cfg = {
  pressurePercent: 35,
  chargeMs: 1000,
  decayMs: 1000,
  residualMs: 1500,
  releasePercent: 50,
  blastPercent: 100,
};
const metal = { value: () => 100, metal: () => 100 };
function fixture(count = 1) {
  const bodies = Array.from({ length: count }, (_, id) => ({
    id,
    cx: 5 + 10 * (count - id - 1),
    cy: 50,
    x: 0,
    y: 0,
    hx: 5,
    hy: 5,
    edges: [5, 0, 0, 1, 0, 5, 1, 0, 0, 0, 0, 0],
    layer: 0,
  }));
  const hold = { body: bodies[0], grip: [0, 0, 0], X: bodies[0].cx - 4, Y: 50 };
  const game = {
    bodies,
    dwell: new Float64Array(count * count),
    button: { cx: 150, cy: 50, rx: 0, ry: 0, clearance: 2, corner: 1 },
  };
  const load = (m = metal) =>
    compression(bodies, hold, 10, 200, 100, game, m, cfg);
  const state = { hold, q: 0, links: [] },
    energy = createResidualCharge(cfg);
  const step = (dt, result = load()) =>
    advanceCharge(state, result, dt, cfg, energy);
  return { load, hold, game, bodies, energy, state, step };
}
test("M wall and N corner count each support once", () => {
  const { load, hold } = fixture();
  assert.equal(load().force, 1);
  hold.body.cy = 5;
  hold.Y = 1;
  const l = load();
  assert.deepEqual([...l.supports], ["left", "top"]);
  assert.equal(l.sy, 4);
  assert.equal(l.sx, 4);
});
test("O button compression and R insulation", () => {
  const { load, game, hold } = fixture();
  game.button.cx = 10;
  hold.body.cx = 17;
  hold.X = 13;
  assert.deepEqual([...load().supports], ["button"]);
  assert.equal(load({ ...metal, value: () => 0 }).force, 0);
  assert.equal(load({ ...metal, metal: () => 0 }), null);
});
test("P three bodies transmit load, an insulating middle body stops conduction", () => {
  const { load } = fixture(3);
  assert.equal(load().members.length, 3);
  assert.equal(load().force, 1);
  assert.equal(
    load({ ...metal, metal: (b) => (b.id === 1 ? 0 : 100) }).force,
    0,
  );
});
test("Q search never includes more than 12 members", () => {
  const { load, bodies, hold } = fixture(14);
  bodies.forEach((b) => (b.cx = 18 - b.id));
  hold.X = 14;
  assert.equal(load().members.length, 12);
});
test("S disjoint supports reset charge, shared support keeps it", () => {
  const { step, state, hold } = fixture();
  step(0.2);
  hold.body.cy = 5;
  hold.Y = 1;
  step(0.2);
  assert.equal(state.q, 0.4);
  hold.body.cx = 50;
  hold.X = 50;
  step(0.2);
  assert.ok(Math.abs(state.q - 0.6) < 1e-10);
  hold.body.cy = 50;
  hold.Y = 50;
  hold.body.cx = 5;
  hold.X = 1;
  step(0.1);
  assert.equal(state.q, 0.1);
});
test("T release before blast and U recover residual once", () => {
  const { step, state, energy, hold } = fixture();
  assert.equal(step(0.99), false);
  hold.X = 5;
  step(0.01);
  assert.equal(energy.read(hold.body), 0.495);
  hold.X = 1;
  step(0.1);
  assert.equal(state.q, 0.595);
  assert.equal(energy.read(hold.body), 0);
});
test("V independent scenes and W stopped time preserve charge", () => {
  const a = fixture(),
    b = fixture();
  a.step(0.4);
  b.step(0.2);
  a.step(0);
  assert.equal(a.state.q, 0.4);
  assert.equal(b.state.q, 0.2);
});
test("X exact trip point and projection order, speed and spin", () => {
  const { load, step, bodies } = fixture(3);
  assert.equal(step(0.75), false);
  assert.equal(step(0.25), true);
  const l = load();
  projectBlast(l, 10, cfg);
  bodies.forEach((b, i) => {
    const angle = 1.23 * ((i + 0.5) / 3 - 0.5);
    assert.equal(b.vx, Math.cos(angle) * 160);
    assert.equal(b.vy, Math.sin(angle) * 160);
    assert.equal(b.turn, i % 2 ? 5 : -5);
  });
});
