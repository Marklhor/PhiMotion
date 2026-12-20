// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import test from "node:test";
import {
  advancePlay,
  advanceReturn,
} from "../examples/contact-charge/stepping.js";
import { createSceneClock } from "../src/lifecycle.js";

const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} vs ${expected}`);
for (const fps of [30, 60, 90, 120, 144]) {
  test(`play and return at ${fps} Hz include the last fractional step`, () => {
    const game = { age: 0 };
    const back = { time: 0, duration: 480.25 };
    let seconds = 0;
    for (let frame = 1; frame <= fps; frame++) {
      const ms = (frame * 1000) / fps - ((frame - 1) * 1000) / fps;
      advancePlay(game, ms, 0.5, 120, (step) => {
        assert.ok(step > 0 && step <= 1 / 120);
        seconds += step;
        near(game.age, seconds / 2);
      });
      const done = advanceReturn(back, ms, 0.5, 120, (step, scale) => {
        assert.equal(scale, 0.5);
        assert.ok(step > 0 && step <= 1000 / 120);
        back.time += step;
      });
      near(back.time, Math.min((500 * frame) / fps, back.duration));
      assert.equal(done, back.duration - back.time < 1e-6);
    }
    near(seconds, 1);
    near(game.age, 0.5);
  });
}
test("a stall discards excess play time without debt, but return consumes scaled time", () => {
  const game = { age: 0 },
    back = { time: 0, duration: 500 };
  const solve = () => {};
  advancePlay(game, 750, 1, 120, solve);
  near(game.age, 0.1);
  advancePlay(game, 10, 1, 120, solve);
  near(game.age, 0.11);
  const step = (ms) => {
    back.time += ms;
  };
  assert.equal(advanceReturn(back, 750, 0.5, 120, step), false);
  near(back.time, 375);
  assert.equal(advanceReturn(back, 750, 0.5, 120, step), true);
  near(back.time, 500);
  assert.equal(advanceReturn(back, 16, 1, 120, assert.fail), true);
});
test("zero elapsed time, pause and separate clocks do not move a parked scene", () => {
  const clock = createSceneClock();
  clock.start(0);
  clock.pause(true);
  const a = { age: 1 },
    b = { age: 0 };
  advancePlay(a, clock.step(750, true), 1, 120, assert.fail);
  advancePlay(b, 50, 1, 120, () => {});
  assert.equal(a.age, 1);
  near(b.age, 0.05);
  assert.equal(
    advanceReturn({ time: 0, duration: 20 }, 0, 1, 120, assert.fail),
    false,
  );
});
