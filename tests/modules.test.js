// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { createFrameLoop } from "../src/lifecycle.js";
import { projectCube } from "../src/projection.js";
import * as domain from "../src/domain.js";
import * as math from "../src/math.js";
import * as motion from "../src/motion.js";
import { createSceneOptions, presets } from "../examples/contact-charge/settings.js";

test("domain delegates to the same functions used by the card", () => {
  for (const [name, value] of Object.entries({ ...math, ...motion }))
    assert.equal(domain[name], value);
});
test("projection preserves face size at rest and does not share results", () => {
  const shape = projectCube(12, 8, 0);
  assert.deepEqual(shape.slice(0, 4), [[-6,-4],[6,-4],[6,4],[-6,4]]);
  assert.notEqual(shape[0], projectCube(12, 8, 0)[0]);
  assert.ok(projectCube(12, 8, 3.14).flat().every(Number.isFinite));
});
test("contact options stay local to the example", () => {
  assert.equal(presets[0].charge.enabled, true);
  assert.equal(createSceneOptions().charge.enabled, false);
  assert.throws(() => createSceneOptions({charge:{chargeMs:NaN}}), RangeError);
  assert.throws(() => createSceneOptions({impacts:{branches:8}}), RangeError);
  assert.equal(Object.hasOwn(domain.MarklhorPreset, "charge"), false);
});
test("frame zero, stale callbacks, parking and disposal are instance-local", () => {
  const jobs = [], cancelled = [], times = [];
  const clock = {
    requestAnimationFrame: fn => jobs.push(fn) - 1,
    cancelAnimationFrame: id => cancelled.push(id),
  };
  let visible = true;
  const a = createFrameLoop(t => times.push(t), () => visible, clock);
  const b = createFrameLoop(t => times.push(t), () => true, clock);
  a.wake();
  a.wake();
  b.wake();
  assert.equal(jobs.length, 2);
  a.park();
  a.wake();
  jobs[0](1);
  jobs[1](2);
  visible = false;
  jobs[2](3);
  a.wake();
  visible = true;
  a.wake();
  a.dispose();
  a.dispose();
  a.wake();
  jobs[3](4);
  b.wake();
  jobs[4](5);
  assert.deepEqual(times, [2, 5]);
  assert.deepEqual(cancelled, [0, 3]);
});
