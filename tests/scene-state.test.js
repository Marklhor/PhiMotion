// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { createSceneClock } from "../src/lifecycle.js";
import {
  createProfiles,
  createPlaySettings,
  ranges,
  chargeRanges,
  presets,
} from "../examples/contact-charge/settings.js";

test("pause + offscreen + zero speed exclude the same interval once", () => {
  const c = createSceneClock();
  c.start(10);
  assert.equal(c.step(20), 10);
  c.pause(true);
  c.sync(20, true);
  c.setRate(0);
  c.sync(30, false);
  c.pause(false);
  c.sync(55, true);
  assert.equal(c.step(95), 0);
  c.setRate(0.5);
  assert.equal(c.sync(100, true), 80);
  assert.equal(c.sync(100, true), 0);
  c.step(120);
  assert.equal(c.elapsed, 20);
});
test("monotonic samples, independent game time and resume ramp", () => {
  const c = createSceneClock();
  c.start(100);
  c.step(120);
  c.step(115);
  c.step(130, true);
  assert.equal(c.elapsed, 20);
  c.resumeAfterGame(false);
  c.step(330);
  assert.equal(c.elapsed, 120);
  c.step(530);
  assert.equal(c.elapsed, 320);
});
test("separate lifecycle, terminal disposal and bounded speed", () => {
  const a = createSceneClock(),
    b = createSceneClock();
  for (const n of [NaN, -0.1, 1.1, "1"]) assert.throws(() => a.setRate(n));
  a.start(0);
  a.dispose();
  a.start(50);
  assert.equal(a.running, false);
  assert.equal(a.step(100), 0);
  assert.equal(b.disposed, false);
});
test("the electric demo starts and resets with the 56% Fusion profile", () => {
  const profiles = createProfiles();
  const initial = profiles.current;
  assert.equal(initial.speedPercent, 56);
  assert.equal(initial.charge.chargeMs, 904);
  assert.equal(initial.charge.blastPercent, 137);
  assert.equal(initial.electricity.materials.steel, 147);
  assert.equal(initial.electricity.bindings.button, "steel");
  assert.equal(initial.impacts.style, "fusion");
  assert.equal(initial.impacts.contactRays, 14);
  assert.equal(initial.impacts.obstacleIntensityPercent, 42);
  profiles.save({ ...initial, speedPercent: 85 });
  assert.deepEqual(profiles.save(profiles.defaults), initial);
});

test("electric motion follows the selected profile, reset and independent switches", () => {
  const p = createProfiles();
  const other = createProfiles();
  const toggle = (key, enabled) => p.save({
    ...p.current, [key]: { ...p.current[key], enabled },
  });
  assert.equal(p.electric, true);
  toggle("charge", false);
  assert.equal(p.electric, true);
  toggle("electricity", false);
  toggle("impacts", false);
  toggle("electricity", true);
  assert.equal(p.electric, false);
  assert.equal(other.electric, true);
  p.save(p.defaults);
  assert.equal(p.electric, true);
  p.select(1, 56);
  assert.equal(p.electric, false);
  p.select(0, 71);
  assert.equal(p.electric, true);
  assert.equal(p.current.speedPercent, 56);
});

test("invalid profile cannot replace current, zero speed survives switching", () => {
  const a = createProfiles(),
    b = createProfiles();
  const v = a.save({ ...a.current, charge: { contactPercent: 9 } });
  assert.throws(() => a.save({ charge: { contactPercent: 101 } }));
  assert.throws(() => a.select(-1, 30));
  assert.equal(a.current, v);
  assert.equal(b.current.charge.contactPercent, 6);
  assert.equal(a.select(1, 0).speedPercent, 0);
  assert.equal(a.select(0, 51).charge.contactPercent, 9);
  assert.equal(a.defaults, presets[0]);
});
test("immutable ranges, play settings and return limits", () => {
  assert.throws(() => {
    ranges.branches[1] = 100;
  });
  assert.throws(() => {
    chargeRanges.contactPercent[0] = -1;
  });
  assert.throws(() => createPlaySettings({ drag: NaN }));
  assert.throws(() => createPlaySettings({ minReturn: 3000, maxReturn: 1000 }));
  assert.throws(() => createPlaySettings({ restoreFloor: 0 }));
  assert.equal(createPlaySettings({ drag: 2 }).drag, 2);
  assert.equal(createPlaySettings().minReturn, 618);
});
