// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import {
  interact,
  releaseGrip,
} from "../examples/contact-charge/interaction.js";
import { bindPointer } from "../examples/contact-charge/pointer.js";
function fixture() {
  const pieces = [0, 1].map((i) => ({
    i,
    px: 5,
    py: 5,
    motion: true,
    opacity: 1,
    projected: [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ],
  }));
  const state = { hold: null, sample: null };
  const scene = {
    pieces,
    order: pieces,
    tw: 10,
    th: 10,
    settings: { minOpacity: 0.32, restoreFloor: 0.4 },
    timer: { elapsed: 10000, rate: 0.71 },
    orbit: { start: 9000 },
    brake: null,
    game: null,
    startGame() {
      scene.game = {
        bodies: pieces.map(() => ({ vx: 0, vy: 0, omega: 0, seed: 0 })),
      };
    },
  };
  const send = (change = {}, capture = () => true) =>
    interact(
      state,
      scene,
      { id: 5, X: 5, Y: 5, now: 100, down: true, ...change },
      capture,
    );
  return { state, scene, send };
}
test("O18.9 front face, exclusive ownership, no cross-scene grip", () => {
  const { state, send } = fixture();
  send();
  assert.equal(state.hold.index, 1);
  assert.deepEqual(state.hold.grip, [0, 0, 1]);
  send({ down: false, id: 6, X: 60, now: 110 });
  assert.equal(state.hold.X, 5);
  assert.equal(fixture().state.hold, null);
});
test("O18.9 failed capture and transparent faces cannot start a game", () => {
  const { state, scene, send } = fixture();
  send({}, () => false);
  assert.equal(state.hold, null);
  assert.equal(scene.game, null);
  scene.pieces.forEach((p) => (p.opacity = 0.31));
  send();
  assert.equal(state.hold, null);
  assert.equal(scene.game, null);
});
test("O18.9 release velocity follows O17, cancellation never throws a cube", () => {
  for (const throwing of [true, false]) {
    const { state, send } = fixture();
    send();
    send({ down: false, X: 100, now: 130 });
    const body = state.hold.body;
    let releases = 0;
    const release = () =>
      releaseGrip(state, throwing, 130, 10, () => releases++);
    assert.equal(release(), 5);
    assert.equal(release(), undefined);
    assert.equal(releases, Number(throwing));
    assert.ok(Math.abs(body.vx - (throwing ? 60.5 : 0)) < 1e-8);
  }
});
test("O18.9 braking precedes play, quick sweeps touch visible material only", () => {
  const { scene, send } = fixture();
  scene.timer.elapsed = 8700;
  send({ down: false });
  assert.deepEqual(scene.brake, {
    origin: 8700,
    duration: 600,
    peak: 9000,
    turn: 9300,
    armed: false,
  });
  assert.equal(scene.game, null);
  scene.timer.elapsed = 10000;
  send({ down: false, now: 400, X: -40 });
  send({ down: false, now: 450, X: 40 });
  assert.ok(scene.game.bodies[0].vx > 0);
});
test("O18.9 native touch, links and right button stay free, cancellation restores selection", () => {
  const stage = {
    style: { userSelect: "text" },
    clientTop: 1,
    getBoundingClientRect: () => ({ left: 3, top: 4 }),
    setPointerCapture(id) {
      this.id = id;
    },
    hasPointerCapture(id) {
      return this.id === id;
    },
    releasePointerCapture() {
      this.id = null;
    },
  };
  const handlers = {},
    events = [];
  let prevented = 0;
  const port = bindPointer({
    stage,
    window: {},
    listen: (_, type, fn) => (handlers[type] = fn),
    enabled: () => true,
    input: (p, capture) => {
      events.push(p);
      return capture();
    },
    end: (id, launch) => events.push([id, launch]),
    leave: () => {},
  });
  const press = (opts) =>
    handlers.pointerdown({
      type: "pointerdown",
      pointerId: 2,
      pointerType: "mouse",
      button: 0,
      target: { closest: () => false },
      clientX: 8,
      clientY: 11,
      preventDefault() {
        prevented++;
      },
      ...opts,
    });
  press({ pointerType: "touch" });
  press({ button: 2 });
  press({ target: { closest: () => true } });
  assert.equal(events.length, 0);
  press({});
  assert.equal(events[0].X, 5);
  assert.equal(events[0].Y, 6);
  assert.equal(prevented, 1);
  assert.equal(stage.style.userSelect, "none");
  handlers.pointercancel({ pointerId: 2 });
  assert.deepEqual(events[1], [2, false]);
  port.release(2);
  assert.equal(stage.style.userSelect, "text");
  stage.setPointerCapture = () => {
    throw new Error("lost");
  };
  press({});
  assert.equal(prevented, 1);
});
